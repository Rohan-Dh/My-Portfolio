import { clamp, createSceneState, focusPoint, HERO_SCENE, moveScenePointer, portraitPlacement, pressScene, stepScene } from "@/lib/hero-scene-model";
import { glassFragment, glassVertex, pointFragment, pointVertex } from "./hero-portrait-shaders";

type Program = { program: WebGLProgram; uniforms: Record<string, WebGLUniformLocation | null> };
type Palette = { background: number[]; ink: number[]; accentA: number[]; accentB: number[] };
type PortraitMask = { width: number; height: number; data: Uint8Array };
const orange = [1, 106 / 255, 26 / 255], pink = [1, 61 / 255, 127 / 255];
const isInteractive = (target: EventTarget | null) => target instanceof Element && !!target.closest("a,button,nav,input,textarea,select,label,[role=button]");

// ResizeObserver reports the initial box too. Rebuilding unchanged artwork duplicates
// image sampling, particle allocation and painting immediately after the first render.
function observeSizeChanges(host: HTMLElement, changed: () => void) {
  let width = host.clientWidth, height = host.clientHeight;
  const observer = new ResizeObserver(() => {
    const nextWidth = host.clientWidth, nextHeight = host.clientHeight;
    if (nextWidth === width && nextHeight === height) return;
    width = nextWidth; height = nextHeight; changed();
  });
  observer.observe(host);
  return observer;
}

function portraitContains(mask: PortraitMask, width: number, height: number, x: number, y: number) {
  if (x < 0 || y < 0 || x >= width || y >= height) return false;
  return mask.data[Math.floor(y * mask.height / height) * mask.width + Math.floor(x * mask.width / width)] === 1;
}

function compile(gl: WebGL2RenderingContext, vertex: string, fragment: string): Program {
  const program = gl.createProgram();
  if (!program) throw new Error("Hero program unavailable");
  const shaders: WebGLShader[] = [];
  try {
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type);
      if (!shader) throw new Error("Hero shader unavailable");
      shaders.push(shader); gl.shaderSource(shader, source); gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? "Hero shader failed");
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? "Hero link failed");
    const uniforms: Program["uniforms"] = {};
    for (let i = 0; i < gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS); i++) {
      const info = gl.getActiveUniform(program, i);
      if (info) uniforms[info.name] = gl.getUniformLocation(program, info.name);
    }
    return { program, uniforms };
  } catch (error) { gl.deleteProgram(program); throw error; }
  finally { shaders.forEach((shader) => gl.deleteShader(shader)); }
}

function hardwareGraphics() {
  const probe = document.createElement("canvas");
  const gl = probe.getContext("webgl2", { failIfMajorPerformanceCaveat: true });
  if (!gl) return false;
  const extension = gl.getExtension("WEBGL_debug_renderer_info");
  const name = String(gl.getParameter(extension ? extension.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
}

function paletteFor(host: HTMLElement): Palette {
  const dark = document.documentElement.classList.contains("dark");
  // The dark artwork matches the reference; the light palette preserves the site's paper theme.
  const background = dark ? [11 / 255, 10 / 255, 13 / 255] : [0.965, 0.945, 0.90];
  const ink = dark ? [243 / 255, 237 / 255, 231 / 255] : [0.12, 0.15, 0.18];
  host.style.setProperty("--scene-background", `rgb(${background.map((v) => Math.round(v * 255)).join(" ")})`);
  return { background, ink, accentA: orange, accentB: pink };
}

function prepareArtwork(host: HTMLElement, image: HTMLImageElement, width: number, height: number, dpr: number) {
  const rect = portraitPlacement(width, height, image.naturalWidth, image.naturalHeight);
  const sample = document.createElement("canvas"); sample.width = Math.ceil(width); sample.height = Math.ceil(height);
  const ctx = sample.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Hero sampling unavailable");
  ctx.filter = "grayscale(1)"; ctx.drawImage(image, rect.x, rect.y, rect.width, rect.height); ctx.filter = "none";
  const pixels = ctx.getImageData(0, 0, sample.width, sample.height).data;
  // Cache the real silhouette at one cell per ~4 CSS pixels. Frame updates only
  // read this small array; they never resample the image or read back the GPU.
  const maskWidth = Math.ceil(sample.width / 4), maskHeight = Math.ceil(sample.height / 4);
  const mask: PortraitMask = { width: maskWidth, height: maskHeight, data: new Uint8Array(maskWidth * maskHeight) };
  for (let y = 0; y < maskHeight; y++) for (let x = 0; x < maskWidth; x++) {
    const px = Math.min(sample.width - 1, Math.floor((x + 0.5) * sample.width / maskWidth));
    const py = Math.min(sample.height - 1, Math.floor((y + 0.5) * sample.height / maskHeight));
    mask.data[y * maskWidth + x] = pixels[(py * sample.width + px) * 4 + 3] > 64 ? 1 : 0;
  }
  const lightTheme = !document.documentElement.classList.contains("dark");
  const pixelAt = (x: number, y: number, alphaOnly = false) => {
    const offset = (clamp(Math.floor(y), 0, sample.height - 1) * sample.width + clamp(Math.floor(x), 0, sample.width - 1)) * 4;
    const alpha = pixels[offset + 3] / 255, luminance = pixels[offset] / 255;
    return alphaOnly ? alpha : (lightTheme ? 1 - luminance : luminance) * alpha;
  };
  const mobile = width < 760;
  const bgGap = HERO_SCENE.backgroundGap * (mobile ? 1.25 : 1);
  const bustGap = HERO_SCENE.portraitGap * (mobile ? 1.35 : 1);
  const capacity = Math.ceil(width / bgGap) * Math.ceil(height / bgGap) + Math.ceil(width / bustGap) * Math.ceil(height / bustGap);
  const points = new Float32Array(capacity * 5);
  let pointOffset = 0;
  let randomState = 7;
  const random = () => { randomState ^= randomState << 13; randomState ^= randomState >>> 17; randomState ^= randomState << 5; return (randomState >>> 0) / 4294967296; };
  const point = (x: number, y: number, brightness: number, layer: number) => {
    points[pointOffset++] = x; points[pointOffset++] = y; points[pointOffset++] = brightness;
    points[pointOffset++] = random(); points[pointOffset++] = layer;
  };
  for (let y = bgGap / 2; y < height; y += bgGap) for (let x = bgGap / 2; x < width; x += bgGap) {
    if (pixelAt(x, y, lightTheme) <= 0.07) point(x, y, 0, 0);
  }
  for (let y = bustGap / 2; y < height; y += bustGap) for (let x = bustGap / 2; x < width; x += bustGap) {
    // Dark paper uses light marks; light paper uses shadow marks, preserving a positive portrait.
    const light = pixelAt(x, y);
    if (light > 0.07) point(x, y, light, 1);
  }
  const colors = paletteFor(host);
  const sharp = document.createElement("canvas"); sharp.width = Math.round(width * dpr); sharp.height = Math.round(height * dpr);
  const smooth = sharp.getContext("2d");
  if (!smooth) throw new Error("Hero texture unavailable");
  smooth.fillStyle = `rgb(${colors.background.map((v) => Math.round(v * 255)).join(" ")})`; smooth.fillRect(0, 0, sharp.width, sharp.height);
  smooth.filter = "grayscale(1)"; smooth.drawImage(image, rect.x * dpr, rect.y * dpr, rect.width * dpr, rect.height * dpr); smooth.filter = "none";
  smooth.globalCompositeOperation = "multiply"; smooth.fillStyle = "#f3ede7"; smooth.fillRect(0, 0, sharp.width, sharp.height);
  smooth.globalCompositeOperation = "lighten"; smooth.fillStyle = document.documentElement.classList.contains("dark") ? "#0b0a0d" : "#000"; smooth.fillRect(0, 0, sharp.width, sharp.height);
  smooth.globalCompositeOperation = "source-over";
  return { points: points.subarray(0, pointOffset), sharp, colors, bgGap, bustGap, mask };
}

function staticArtwork(host: HTMLElement, canvas: HTMLCanvasElement, image: HTMLImageElement) {
  const width = host.clientWidth, height = host.clientHeight, dpr = Math.min(devicePixelRatio || 1, 1.5);
  const artwork = prepareArtwork(host, image, width, height, dpr);
  canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
  const ctx = canvas.getContext("2d"); if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const rgb = (values: number[]) => `rgb(${values.map((v) => Math.round(v * 255)).join(" ")})`;
  ctx.fillStyle = rgb(artwork.colors.background); ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = rgb(artwork.colors.ink);
  // Static square halftone is the unsupported/reduced-motion path, not a slow animation substitute.
  for (let i = 0; i < artwork.points.length; i += 5) {
    const x = artwork.points[i], y = artwork.points[i + 1], light = artwork.points[i + 2], seed = artwork.points[i + 3], kind = artwork.points[i + 4];
    const size = kind ? artwork.bustGap * (0.3 + 0.7 * light) : artwork.bgGap * (0.24 + 0.12 * seed);
    ctx.globalAlpha = kind ? (0.22 + 0.78 * Math.pow(light, 0.85)) : 0.16;
    ctx.fillRect(x - size / 2, y - size / 2, size, size);
  }
  ctx.globalAlpha = 1;
  const focus = focusPoint(width, height);
  const radius = portraitContains(artwork.mask, width, height, focus.x, focus.y)
    ? width < 760 ? HERO_SCENE.mobileRadius : HERO_SCENE.radius
    : width < 760 ? HERO_SCENE.mobileOutsideRadius : HERO_SCENE.outsideRadius;
  ctx.save(); ctx.shadowColor = "#0009"; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8;
  ctx.fillStyle = rgb(artwork.colors.background); ctx.beginPath(); ctx.arc(focus.x, focus.y, radius, 0, Math.PI * 2); ctx.fill();
  ctx.shadowColor = "transparent"; ctx.clip();
  const mag = HERO_SCENE.magnification;
  ctx.drawImage(artwork.sharp, focus.x - focus.x * mag, focus.y - focus.y * mag, width * mag, height * mag);
  const gloss = ctx.createRadialGradient(focus.x - radius * 0.42, focus.y - radius * 0.5, 0, focus.x - radius * 0.42, focus.y - radius * 0.5, radius * 0.6);
  gloss.addColorStop(0, "#ffffff66"); gloss.addColorStop(1, "#ffffff00"); ctx.fillStyle = gloss; ctx.fillRect(focus.x - radius, focus.y - radius, radius * 2, radius * 2); ctx.restore();
  const rim = ctx.createLinearGradient(focus.x - radius, 0, focus.x + radius, 0); rim.addColorStop(0, "#ff6a1a"); rim.addColorStop(1, "#ff3d7f");
  ctx.strokeStyle = rim; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(focus.x, focus.y, radius, 0, Math.PI * 2); ctx.stroke();
}

/** Full-hero renderer. It owns its resources and listeners; React only owns mounting/fallback markup. */
export function mountHeroPortrait(host: HTMLElement, canvas: HTMLCanvasElement, fallback: HTMLCanvasElement, image: HTMLImageElement, reduced: boolean, ready: (mode: "webgl" | "static") => void) {
  let destroyed = false, lost = false, frame = 0, timer = 0, visible = true, bounds: DOMRect | null = null;
  let width = host.clientWidth, height = host.clientHeight;
  let started = false, preparedForOpening = false, previous = 0, button: number[] | null = null, buttonMix = 0;
  const state = createSceneState(width, height, performance.now());
  host.dataset.sceneImpacts = "0";
  let reported: "webgl" | "static" | undefined;
  const report = (mode: "webgl" | "static") => { if (reported !== mode) { reported = mode; ready(mode); } };
  const disposers: (() => void)[] = [];
  const setPhotoVariables = () => {
    const rect = portraitPlacement(host.clientWidth, host.clientHeight, image.naturalWidth, image.naturalHeight);
    for (const [key, value] of Object.entries(rect)) host.style.setProperty(`--scene-photo-${key}`, `${value}px`);
  };
  setPhotoVariables();
  let gl: WebGL2RenderingContext | null = null;
  if (!reduced) { try { if (hardwareGraphics()) gl = canvas.getContext("webgl2", { alpha: false, antialias: false, premultipliedAlpha: true, powerPreference: "high-performance" }); } catch { /* composed static artwork */ } }
  const renderStatic = () => { setPhotoVariables(); staticArtwork(host, fallback, image); host.dataset.sceneMode = "static"; host.dataset.sceneRunning = "false"; host.dataset.heroPhase = "ready"; host.style.removeProperty("cursor"); report("static"); };
  let particles: Program | undefined, lens: Program | undefined;
  if (gl) {
    try { particles = compile(gl, pointVertex, pointFragment); lens = compile(gl, glassVertex, glassFragment); }
    catch {
      if (particles) gl.deleteProgram(particles.program);
      gl.getExtension("WEBGL_lose_context")?.loseContext(); gl = null;
    }
  }
  if (!gl || !particles || !lens) {
    renderStatic();
    const resize = observeSizeChanges(host, () => { clearTimeout(timer); timer = window.setTimeout(() => !destroyed && renderStatic(), 180); });
    let dark = document.documentElement.classList.contains("dark");
    const theme = new MutationObserver(() => { const next = document.documentElement.classList.contains("dark"); if (!destroyed && next !== dark) { dark = next; renderStatic(); } }); theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => { destroyed = true; clearTimeout(timer); resize.disconnect(); theme.disconnect(); };
  }
  const gpu = gl;
  const particleProgram = particles, lensProgram = lens;
  const pointsBuffer = gpu.createBuffer()!, triangleBuffer = gpu.createBuffer()!, fieldTexture = gpu.createTexture()!, sharpTexture = gpu.createTexture()!;
  let pointCount = 0, dpr = 1, backgroundGap = 6.5, portraitGap = 2.4;
  let portraitMask: PortraitMask = { width: 0, height: 0, data: new Uint8Array(0) };
  const portraitAt = (x: number, y: number) => portraitContains(portraitMask, width, height, x, y);
  let colors = paletteFor(host), cellsX = 160, cellsY = 100;
  let flowX = new Float32Array(0), flowY = new Float32Array(0), heat = new Float32Array(0), scratch = new Float32Array(0), packed = new Uint8Array(0);
  gpu.bindBuffer(gpu.ARRAY_BUFFER, triangleBuffer); gpu.bufferData(gpu.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gpu.STATIC_DRAW);
  const setupTexture = (texture: WebGLTexture) => {
    gpu.bindTexture(gpu.TEXTURE_2D, texture);
    gpu.texParameteri(gpu.TEXTURE_2D, gpu.TEXTURE_MIN_FILTER, gpu.LINEAR); gpu.texParameteri(gpu.TEXTURE_2D, gpu.TEXTURE_MAG_FILTER, gpu.LINEAR);
    gpu.texParameteri(gpu.TEXTURE_2D, gpu.TEXTURE_WRAP_S, gpu.CLAMP_TO_EDGE); gpu.texParameteri(gpu.TEXTURE_2D, gpu.TEXTURE_WRAP_T, gpu.CLAMP_TO_EDGE);
  };
  const build = () => {
    if (destroyed) return;
    if (lost) { renderStatic(); return; }
    width = Math.max(1, host.clientWidth); height = Math.max(1, host.clientHeight); bounds = null;
    dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(4_000_000 / (width * height)));
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    const artwork = prepareArtwork(host, image, width, height, dpr); colors = artwork.colors; portraitMask = artwork.mask;
    pointCount = artwork.points.length / 5; backgroundGap = artwork.bgGap; portraitGap = artwork.bustGap;
    gpu.bindBuffer(gpu.ARRAY_BUFFER, pointsBuffer); gpu.bufferData(gpu.ARRAY_BUFFER, artwork.points, gpu.STATIC_DRAW);
    setupTexture(sharpTexture); gpu.texImage2D(gpu.TEXTURE_2D, 0, gpu.RGBA, gpu.RGBA, gpu.UNSIGNED_BYTE, artwork.sharp);
    cellsX = 160; cellsY = Math.max(1, Math.round(cellsX * height / width));
    const cells = cellsX * cellsY; flowX = new Float32Array(cells); flowY = new Float32Array(cells); heat = new Float32Array(cells); scratch = new Float32Array(cells); packed = new Uint8Array(cells * 4);
    setupTexture(fieldTexture); gpu.texImage2D(gpu.TEXTURE_2D, 0, gpu.RGBA, cellsX, cellsY, 0, gpu.RGBA, gpu.UNSIGNED_BYTE, null);
    state.pointer = null; state.inside = false; button = null; setPhotoVariables();
  };
  const updateFlow = (delta: number) => {
    const factor = clamp(delta / (1000 / 60), 0.1, 3);
    for (let i = 0; i < flowX.length; i++) { flowX[i] *= Math.pow(0.915, factor); flowY[i] *= Math.pow(0.915, factor); heat[i] *= Math.pow(0.955, factor); }
    const pointer = state.pointer, cw = width / cellsX, ch = height / cellsY;
    if (pointer && !pointer.overControl && (pointer.dx || pointer.dy)) {
      const speed = Math.hypot(pointer.dx, pointer.dy);
      const left = clamp(Math.floor((pointer.x - 150) / cw), 0, cellsX - 1), right = clamp(Math.ceil((pointer.x + 150) / cw), 0, cellsX - 1);
      const top = clamp(Math.floor((pointer.y - 150) / ch), 0, cellsY - 1), bottom = clamp(Math.ceil((pointer.y + 150) / ch), 0, cellsY - 1);
      for (let y = top; y <= bottom; y++) for (let x = left; x <= right; x++) {
        const dx = (x + 0.5) * cw - pointer.x, dy = (y + 0.5) * ch - pointer.y, distance = Math.hypot(dx, dy) + 0.01;
        if (distance > 150) continue;
        const weight = Math.exp(-(distance * distance) / (2 * 60 * 60)), i = y * cellsX + x;
        flowX[i] += (pointer.dx * 0.55 + dx / distance * speed * 0.45) * weight;
        flowY[i] += (pointer.dy * 0.55 + dy / distance * speed * 0.45) * weight;
        heat[i] = Math.min(1, heat[i] + weight * Math.min(1, speed / 14) * 0.5);
      }
      pointer.dx = pointer.dy = 0;
    }
    for (const field of [flowX, flowY]) {
      for (let y = 0; y < cellsY; y++) for (let x = 0; x < cellsX; x++) {
        const i = y * cellsX + x;
        scratch[i] = field[i] * 0.6 + ((x ? field[i - 1] : field[i]) + (x + 1 < cellsX ? field[i + 1] : field[i]) + (y ? field[i - cellsX] : field[i]) + (y + 1 < cellsY ? field[i + cellsX] : field[i])) * 0.1;
      }
      field.set(scratch);
    }
    for (let i = 0; i < flowX.length; i++) { packed[i * 4] = clamp(flowX[i] / 84 + 0.5) * 255; packed[i * 4 + 1] = clamp(flowY[i] / 84 + 0.5) * 255; packed[i * 4 + 2] = clamp(heat[i]) * 255; packed[i * 4 + 3] = 0; }
    gpu.activeTexture(gpu.TEXTURE0); gpu.bindTexture(gpu.TEXTURE_2D, fieldTexture); gpu.texSubImage2D(gpu.TEXTURE_2D, 0, 0, 0, cellsX, cellsY, gpu.RGBA, gpu.UNSIGNED_BYTE, packed);
  };
  const attribute = (program: Program, name: string, count: number, stride: number, offset: number) => {
    const location = gpu.getAttribLocation(program.program, name); if (location < 0) return;
    gpu.enableVertexAttribArray(location); gpu.vertexAttribPointer(location, count, gpu.FLOAT, false, stride, offset);
  };
  const draw = (now: number) => {
    frame = 0; if (destroyed || !visible || document.hidden || gpu.isContextLost()) return;
    if (!started) {
      const root = document.documentElement;
      if (root.classList.contains("booting") && !root.classList.contains("boot-exiting")) { frame = requestAnimationFrame(draw); return; }
      const openingExit = preparedForOpening && root.classList.contains("boot-exiting");
      started = true; state.startedAt = openingExit ? now : now - HERO_SCENE.entrance; previous = now;
      // If preparation finished after the opening (or it was dismissed), swap the artwork
      // already assembled rather than fading visible content out for a second entrance.
      if (!openingExit) state.lens.scale = 1;
      host.dataset.heroPhase = "entering";
      if (openingExit) host.querySelectorAll<HTMLElement>(".hero-kicker,.hero-first-name,.hero-last-name,.hero-role,.hero-pitch,.hero-details,.hero-actions,.hero-work-link").forEach((el, i) => {
        const animation = el.animate([{ opacity: 0, filter: "blur(5px)" }, { opacity: 1, filter: "blur(0px)" }], { duration: 1100, delay: i * 180, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" });
        disposers.push(() => animation.cancel());
      });
    }
    const delta = Math.min(50, Math.max(1, now - previous)); previous = now;
    bounds = host.getBoundingClientRect();
    stepScene(state, width, height, now, delta, -bounds.top / bounds.height, portraitAt);
    updateFlow(delta); buttonMix += ((button ? 1 : 0) - buttonMix) * (1 - Math.pow(0.88, delta / (1000 / 60)));
    const elapsed = (now - state.startedAt) / 1000;
    gpu.viewport(0, 0, canvas.width, canvas.height); gpu.disable(gpu.SCISSOR_TEST);
    gpu.clearColor(colors.background[0], colors.background[1], colors.background[2], 1); gpu.clear(gpu.COLOR_BUFFER_BIT);
    gpu.enable(gpu.BLEND); gpu.blendFunc(gpu.ONE, gpu.ONE_MINUS_SRC_ALPHA);
    gpu.useProgram(particleProgram.program); gpu.bindBuffer(gpu.ARRAY_BUFFER, pointsBuffer);
    attribute(particleProgram, "origin", 2, 20, 0); attribute(particleProgram, "brightness", 1, 20, 8); attribute(particleProgram, "seed", 1, 20, 12); attribute(particleProgram, "layer", 1, 20, 16);
    const u = particleProgram.uniforms, home = focusPoint(width, height);
    gpu.uniform2f(u.viewport, width, height); gpu.uniform1f(u.pixelRatio, dpr); gpu.uniform1f(u.clock, elapsed); gpu.uniform1f(u.entrance, state.intro); gpu.uniform1f(u.exitProgress, state.scroll);
    gpu.uniform1f(u.portraitGap, portraitGap); gpu.uniform1f(u.backgroundGap, backgroundGap); gpu.uniform3f(u.impact, state.shock.x, state.shock.y, state.shock.at);
    gpu.uniform3fv(u.ink, colors.ink); gpu.uniform3fv(u.accentA, colors.accentA); gpu.uniform3fv(u.accentB, colors.accentB); gpu.uniform2f(u.home, home.x, home.y);
    gpu.uniform4fv(u.buttonBounds, button ?? [0, 0, 0, 0]); gpu.uniform1f(u.buttonStrength, buttonMix);
    gpu.activeTexture(gpu.TEXTURE0); gpu.bindTexture(gpu.TEXTURE_2D, fieldTexture); gpu.uniform1i(u.flowMap, 0); gpu.drawArrays(gpu.POINTS, 0, pointCount);
    const radius = (width < 760 ? HERO_SCENE.mobileRadius : HERO_SCENE.radius) * state.lens.radiusScale, scale = state.lens.scale * (1 - state.scroll);
    if (scale > 0.005) {
      // Limit expensive refraction shading to the glass and its shadow, not the full viewport.
      const extent = radius * scale * 1.2 + 55;
      const left = Math.max(0, Math.floor((state.lens.x - extent) * dpr)), right = Math.min(canvas.width, Math.ceil((state.lens.x + extent) * dpr));
      const top = Math.max(0, Math.floor((state.lens.y - extent) * dpr)), bottom = Math.min(canvas.height, Math.ceil((state.lens.y + extent) * dpr));
      gpu.enable(gpu.SCISSOR_TEST); gpu.scissor(left, Math.max(0, canvas.height - bottom), Math.max(0, right - left), Math.max(0, bottom - top));
      gpu.useProgram(lensProgram.program); gpu.bindBuffer(gpu.ARRAY_BUFFER, triangleBuffer); attribute(lensProgram, "corner", 2, 0, 0);
      const v = lensProgram.uniforms;
      gpu.uniform2f(v.resolution, canvas.width, canvas.height); gpu.uniform2f(v.velocity, state.lens.vx * dpr, state.lens.vy * dpr);
      gpu.uniform4f(v.glass, state.lens.x * dpr, state.lens.y * dpr, radius * dpr, scale); gpu.uniform1f(v.clock, elapsed); gpu.uniform1f(v.pixelRatio, dpr); gpu.uniform1f(v.magnification, HERO_SCENE.magnification);
      gpu.uniform3fv(v.accentA, colors.accentA); gpu.uniform3fv(v.accentB, colors.accentB); gpu.activeTexture(gpu.TEXTURE1); gpu.bindTexture(gpu.TEXTURE_2D, sharpTexture); gpu.uniform1i(v.photograph, 1); gpu.drawArrays(gpu.TRIANGLES, 0, 3); gpu.disable(gpu.SCISSOR_TEST);
    }
    host.dataset.sceneMode = state.mode; host.dataset.heroPhase = state.intro < 1 ? "entering" : "ready";
    host.dataset.sceneIntro = state.intro.toFixed(3); host.dataset.sceneScroll = state.scroll.toFixed(3); host.dataset.sceneLens = scale.toFixed(3);
    host.style.cursor = scale > 0.4 && state.pointer && !state.pointer.overControl && !state.navigation ? "none" : "";
    report("webgl"); frame = requestAnimationFrame(draw);
  };
  const resume = () => { if (!frame && !destroyed && !lost && visible && !document.hidden) { previous = performance.now(); frame = requestAnimationFrame(draw); } };
  const pointerMove = (event: PointerEvent) => { bounds ??= host.getBoundingClientRect(); moveScenePointer(state, event.clientX - bounds.left, event.clientY - bounds.top, performance.now(), isInteractive(event.target), event.pointerType); };
  const pointerLeave = () => { state.inside = false; state.pointer = null; };
  const pointerDown = (event: PointerEvent) => {
    if (lost) return;
    event.stopPropagation(); bounds ??= host.getBoundingClientRect();
    if (pressScene(state, event.clientX - bounds.left, event.clientY - bounds.top, performance.now(), event.pointerType, isInteractive(event.target))) host.dataset.sceneImpacts = String(state.shock.count);
  };
  host.addEventListener("pointermove", pointerMove, { passive: true }); host.addEventListener("pointerleave", pointerLeave); host.addEventListener("pointerdown", pointerDown);
  disposers.push(() => { host.removeEventListener("pointermove", pointerMove); host.removeEventListener("pointerleave", pointerLeave); host.removeEventListener("pointerdown", pointerDown); });
  const nav = document.querySelector("header");
  const navEnter = () => { state.navigation = true; }, navLeave = () => { state.navigation = false; };
  nav?.addEventListener("pointerenter", navEnter); nav?.addEventListener("pointerleave", navLeave);
  disposers.push(() => { nav?.removeEventListener("pointerenter", navEnter); nav?.removeEventListener("pointerleave", navLeave); });
  for (const control of host.querySelectorAll<HTMLElement>(".hero-button")) {
    const enter = () => { const r = control.getBoundingClientRect(), h = host.getBoundingClientRect(); button = [r.left - h.left, r.top - h.top, r.right - h.left, r.bottom - h.top]; };
    const move = (event: PointerEvent) => { if (event.pointerType === "touch") return; const r = control.getBoundingClientRect(); control.style.transform = `translate(${(event.clientX - r.left - r.width / 2) * 0.22}px,${(event.clientY - r.top - r.height / 2) * 0.3}px)`; };
    const leave = () => { control.style.removeProperty("transform"); button = null; };
    control.addEventListener("pointerenter", enter); control.addEventListener("pointermove", move); control.addEventListener("pointerleave", leave); control.addEventListener("focus", leave);
    disposers.push(() => { leave(); control.removeEventListener("pointerenter", enter); control.removeEventListener("pointermove", move); control.removeEventListener("pointerleave", leave); control.removeEventListener("focus", leave); });
  }
  const intersection = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; host.dataset.sceneRunning = String(!lost && visible && !document.hidden); if (visible) resume(); else { cancelAnimationFrame(frame); frame = 0; pointerLeave(); } }); intersection.observe(host);
  const onVisibility = () => { host.dataset.sceneRunning = String(!lost && visible && !document.hidden); if (document.hidden) { cancelAnimationFrame(frame); frame = 0; } else resume(); };
  document.addEventListener("visibilitychange", onVisibility);
  const onResize = () => { clearTimeout(timer); timer = window.setTimeout(() => { if (!destroyed) build(); }, 180); };
  const resize = observeSizeChanges(host, onResize);
  let dark = document.documentElement.classList.contains("dark");
  const theme = new MutationObserver(() => { const next = document.documentElement.classList.contains("dark"); if (next !== dark) { dark = next; onResize(); } }); theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  const contextLost = (event: Event) => { event.preventDefault(); lost = true; cancelAnimationFrame(frame); frame = 0; disposers.forEach((dispose) => dispose()); renderStatic(); };
  canvas.addEventListener("webglcontextlost", contextLost);
  build();
  preparedForOpening = document.documentElement.classList.contains("booting") && !document.documentElement.classList.contains("boot-exiting");
  if (preparedForOpening) {
    // Prepare the first GPU frame behind the opaque opening, before its wave starts lifting.
    gpu.clearColor(colors.background[0], colors.background[1], colors.background[2], 1);
    gpu.clear(gpu.COLOR_BUFFER_BIT); report("webgl");
  }
  resume();
  return () => {
    destroyed = true; cancelAnimationFrame(frame); clearTimeout(timer); intersection.disconnect(); resize.disconnect(); theme.disconnect();
    document.removeEventListener("visibilitychange", onVisibility); canvas.removeEventListener("webglcontextlost", contextLost); disposers.forEach((dispose) => dispose());
    gpu.deleteBuffer(pointsBuffer); gpu.deleteBuffer(triangleBuffer); gpu.deleteTexture(fieldTexture); gpu.deleteTexture(sharpTexture); gpu.deleteProgram(particleProgram.program); gpu.deleteProgram(lensProgram.program); gpu.getExtension("WEBGL_lose_context")?.loseContext();
    host.style.removeProperty("cursor");
  };
}
