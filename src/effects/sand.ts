/**
 * Sand: a port of the ink/glitter technique on vandanar.design (dark "sand" mode), adapted to draw transparently over
 * this site's own backgrounds and to take its tint from `--sand`.
 *
 * Two passes on the GPU:
 *  1. ADVECT: a low-res density texture is carried along a slow curl-noise current, softened, decayed, and fed by the
 *     pointer (amount scales with pointer speed, velocity pushes it) and by a few drifting "drops".
 *  2. DISPLAY: the density is rendered as glitter. A ~2px cell grid where each cell may hold one flake, only if the
 *     density there is high enough; flakes twinkle on their own clocks and flash when the density surface tilts toward
 *     a light. Two flake layers cross-fade every 0.7s while drifting with the current, so grains travel without smearing.
 */
const NOISE =
  "float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}" +
  "float noise(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);" +
  "return mix(mix(hash(i),hash(i+vec2(1.0,0.0)),f.x),mix(hash(i+vec2(0.0,1.0)),hash(i+vec2(1.0,1.0)),f.x),f.y);}";
const FLOW =
  "float field(vec2 p){return noise(p*1.7+vec2(0.0,uTime*0.06))+0.5*noise(p*3.4-vec2(uTime*0.05,0.0));}" +
  "vec2 curl(vec2 p){float e=0.02;float a=field(p+vec2(0.0,e)),b=field(p-vec2(0.0,e));float c=field(p+vec2(e,0.0)),d=field(p-vec2(e,0.0));return vec2(a-b,-(c-d))/(2.0*e);}";

const VS = "attribute vec2 aPos;void main(){gl_Position=vec4(aPos,0.0,1.0);}";

const ADVECT = `precision highp float;
uniform sampler2D uPrev;uniform vec2 uRes;uniform float uTime;uniform float uAspect;uniform float uDecay;
uniform vec4 uMouse;uniform vec2 uMouseVel;uniform vec4 uDrops[4];uniform vec4 uDropVel[4];
${NOISE}${FLOW}
void main(){
  vec2 uv=gl_FragCoord.xy/uRes;vec2 p=vec2(uv.x*uAspect,uv.y);
  vec2 vel=curl(p*1.6)*0.0017+curl(p*4.2+7.0)*0.0005;float add=0.0;
  vec2 d=(uv-uMouse.xy)*vec2(uAspect,1.0);float f=exp(-dot(d,d)/(uMouse.w*uMouse.w));
  vel+=uMouseVel*f;add+=uMouse.z*f;
  for(int i=0;i<4;i++){vec4 dr=uDrops[i];if(dr.z<=0.0)continue;vec2 dd=(uv-dr.xy)*vec2(uAspect,1.0);float ff=exp(-dot(dd,dd)/(dr.w*dr.w));vel+=uDropVel[i].xy*ff;add+=dr.z*ff;}
  vec2 src=uv-vel;vec2 px=1.0/uRes;float c0=texture2D(uPrev,src).r;
  float blur=(texture2D(uPrev,src+vec2(px.x,0.0)).r+texture2D(uPrev,src-vec2(px.x,0.0)).r+texture2D(uPrev,src+vec2(0.0,px.y)).r+texture2D(uPrev,src-vec2(0.0,px.y)).r)*0.25;
  float ink=mix(c0,blur,0.012);ink=ink*uDecay+add;
  gl_FragColor=vec4(clamp(ink,0.0,2.0),0.0,0.0,1.0);
}`;

const DISPLAY = `precision highp float;
uniform sampler2D uInk;uniform vec2 uRes;uniform float uTime;uniform float uPx;uniform vec3 uTint;uniform float uLight;
${NOISE}${FLOW}
float den(vec2 t){return texture2D(uInk,t).r;}
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*0.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
const vec3 LH=vec3(-0.247,0.329,0.911);
float glit(vec2 q,float seed,float dens,vec3 n){
  vec2 gp=q*uRes/max(uPx*1.7,2.2);vec2 c=floor(gp)+seed;vec2 f=fract(gp)-0.5;
  float r1=h1(c),r2=h1(c+17.31),r3=h1(c+43.7);
  if(r1>dens)return 0.0;
  vec2 o=(vec2(r2,r3)-0.5)*0.4;
  float dm=1.0-smoothstep(0.1,0.42,length(f-o));
  float tw=pow(0.5+0.5*sin(uTime*(1.1+r3*4.0)+r1*90.0),12.0);
  vec3 fN=normalize(n+vec3((r2-0.5)*2.2,(r3-0.5)*2.2,0.0));
  float hit=pow(max(dot(fN,LH),0.0),140.0);
  return dm*(0.3+0.55*r2+tw*1.5+hit*2.6);
}
void main(){
  vec2 uv=gl_FragCoord.xy/uRes;float d=den(uv);vec2 e=1.5/uRes;
  float gx=den(uv+vec2(e.x,0.0))-den(uv-vec2(e.x,0.0));
  float gy=den(uv+vec2(0.0,e.y))-den(uv-vec2(0.0,e.y));
  float asp=uRes.x/uRes.y;vec2 p=vec2(uv.x*asp,uv.y);
  vec2 vel=(curl(p*1.6)*0.0017+curl(p*4.2+7.0)*0.0005)*36.0;
  vec3 n=normalize(vec3(-gx*3.0,-gy*3.0,0.4));
  float T=0.7;float ph=uTime/T;float pa=fract(ph),pb=fract(ph+0.5);
  float wa=1.0-abs(2.0*pa-1.0),wb=1.0-wa;
  float sa=mod(floor(ph),61.0)*7.13,sb=mod(floor(ph+0.5),61.0)*7.13+311.7;
  vec2 qa=uv-vel*pa*T,qb=uv-vel*pb*T;
  float cover=1.0-exp(-d*2.0);
  // Light paper: more flakes per cloud (dark grains on a light page need density to read as sand, not dust).
  float dens=cover*(uLight>0.5?0.95:0.78);
  float g=glit(qa,sa,dens,n)*wa+glit(qb,sb,dens,n)*wb;
  // Transparent, premultiplied: a faint glow holds the cloud together, then the flakes.
  // Dark: bright flashes clip toward white like real sparkle. Light: darker grains on parchment, no white flashes.
  float v=uLight>0.5?cover*0.22+g*1.15:cover*0.075+g;
  float a=clamp(v,0.0,1.0);
  vec3 col=uLight>0.5?uTint:mix(uTint,vec3(1.0),clamp(v-1.0,0.0,1.0));
  gl_FragColor=vec4(col*a,a);
}`;

type Prog = { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null> };
type Target = { tex: WebGLTexture; fb: WebGLFramebuffer; ok: boolean };
type Fmt = { internal: number; format: number; type: number; decay: number };
type Drop = { x: number; y: number; amt: number; vx: number; vy: number; life: number };

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/**
 * `host` is the box the sand fills (a click-through overlay); clicks are heard on its parent, the section the visitor
 * actually clicks on. `seeds` are initial drops as [x, y, amount, vx, vy] in 0..1 (y up).
 * `ambient` increases initial/idle clouds without changing pointer effects or the GPU budget.
 */
export function initSand(canvas: HTMLCanvasElement, host: HTMLElement, seeds: number[][], ambient = 1) {
  const opts = { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false };
  const gl2 = canvas.getContext("webgl2", opts) as WebGL2RenderingContext | null;
  const gl = (gl2 ?? canvas.getContext("webgl", opts)) as WebGLRenderingContext | null;
  if (!gl) return () => {};
  // Software WebGL can monopolize the CPU even when the device reports many cores.
  const debug = gl.getExtension("WEBGL_debug_renderer_info");
  const renderer = debug ? String(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)) : "";
  if (/swiftshader|llvmpipe|softpipe|software rasterizer/i.test(renderer)) {
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return () => {};
  }

  const compile = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  };
  const program = (fs: string): Prog | null => {
    const v = compile(gl.VERTEX_SHADER, VS);
    const f = compile(gl.FRAGMENT_SHADER, fs);
    if (!v || !f) return null;
    const p = gl.createProgram()!;
    gl.attachShader(p, v);
    gl.attachShader(p, f);
    gl.bindAttribLocation(p, 0, "aPos");
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
    const u: Prog["u"] = {};
    for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) {
      const info = gl.getActiveUniform(p, i)!;
      u[info.name.replace(/\[0\]$/, "")] = gl.getUniformLocation(p, info.name);
    }
    return { p, u };
  };
  const advect = program(ADVECT);
  const display = program(DISPLAY);
  if (!advect || !display) return () => {};
  // The overlay is pointer-events:none behind the content, so it never receives clicks itself.
  const area = host.parentElement ?? host;

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const makeTarget = (w: number, h: number, f: Fmt): Target => {
    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, f.internal, w, h, 0, f.format, f.type, null);
    const fb = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { tex, fb, ok };
  };

  // Best renderable format: half float keeps long, smooth trails; 8-bit needs a faster decay to avoid banding.
  const formats: Fmt[] = [];
  if (gl2) {
    if (gl2.getExtension("EXT_color_buffer_float") || gl2.getExtension("EXT_color_buffer_half_float"))
      formats.push({ internal: gl2.RGBA16F, format: gl2.RGBA, type: gl2.HALF_FLOAT, decay: 0.9978 });
    formats.push({ internal: gl2.RGBA8, format: gl2.RGBA, type: gl2.UNSIGNED_BYTE, decay: 0.975 });
  } else {
    const hf = gl.getExtension("OES_texture_half_float");
    gl.getExtension("OES_texture_half_float_linear");
    if (hf) formats.push({ internal: gl.RGBA, format: gl.RGBA, type: hf.HALF_FLOAT_OES, decay: 0.9978 });
    formats.push({ internal: gl.RGBA, format: gl.RGBA, type: gl.UNSIGNED_BYTE, decay: 0.975 });
  }
  let fmt: Fmt | null = null;
  for (const f of formats) {
    const t = makeTarget(4, 4, f);
    gl.deleteTexture(t.tex);
    gl.deleteFramebuffer(t.fb);
    if (t.ok) {
      fmt = f;
      break;
    }
  }
  if (!fmt) return () => {};
  const format = fmt;

  const SIM = 0.55;
  let A: Target, B: Target;
  let W = 0;
  let H = 0;
  let simW = 0;
  let simH = 0;
  let dpr = 1;
  const build = () => {
    const r = host.getBoundingClientRect();
    W = Math.max(2, Math.round(r.width));
    H = Math.max(2, Math.round(r.height));
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    simW = Math.max(2, Math.floor(W * SIM));
    simH = Math.max(2, Math.floor(H * SIM));
    for (const t of [A, B])
      if (t) {
        gl.deleteTexture(t.tex);
        gl.deleteFramebuffer(t.fb);
      }
    A = makeTarget(simW, simH, format);
    B = makeTarget(simW, simH, format);
  };
  build();

  let tint = [0.96, 0.85, 0.64];
  let light = 0;
  const readTheme = () => {
    // `color: hsl(var(--sand))` on the canvas resolves to rgb() in whatever theme scope the canvas sits in
    const m = getComputedStyle(canvas).color.match(/[\d.]+/g);
    if (m) tint = m.slice(0, 3).map((x) => +x / 255);
    light = canvas.closest(".dark") ? 0 : 1;
  };
  readTheme();

  let drops: Drop[] = [];
  const mouse = { x: -1, y: -1, px: -1, py: -1, inside: false, down: false };
  let lastTouch = -10;
  let nextDrop = 0;
  let simTime = 0;
  const drop = (x: number, y: number, amt: number, vx?: number, vy?: number) => {
    drops.push({ x, y, amt, vx: vx ?? rand(-0.004, 0.004), vy: vy ?? rand(-0.006, -0.002), life: 1 });
    if (drops.length > 4) drops.shift();
  };
  const DV = new Float32Array(16);
  const DVEL = new Float32Array(16);

  const step = (auto: boolean) => {
    simTime += 1 / 60;
    const t = simTime;
    if (auto && t > nextDrop) {
      nextDrop = t + rand(2.2, 3.6) / ambient;
      if (t - lastTouch > 2.5) drop(rand(0.15, 0.85), rand(0.2, 0.8), rand(0.5, 0.9) * ambient);
    }
    let mvx = 0;
    let mvy = 0;
    let amount = 0;
    const radius = mouse.down ? 0.035 : 0.016;
    if (mouse.inside && mouse.px >= 0) {
      mvx = (mouse.x - mouse.px) / W;
      mvy = -(mouse.y - mouse.py) / H;
      amount = mouse.down ? 0.09 : 0.035 * Math.min(1, Math.hypot(mvx, mvy) * 40);
    }
    mouse.px = mouse.x;
    mouse.py = mouse.y;
    for (let i = 0; i < 4; i++) {
      const d = drops[i];
      if (d) {
        d.life -= 0.02;
        d.x += d.vx * 0.4;
        d.y += d.vy * 0.4;
        DV.set([d.x, d.y, Math.max(0, d.life) * d.amt * 0.16, 0.018 + (1 - d.life) * 0.022], i * 4);
        DVEL.set([d.vx, d.vy, 0, 0], i * 4);
      } else {
        DV.set([0, 0, 0, 0.01], i * 4);
        DVEL.set([0, 0, 0, 0], i * 4);
      }
    }
    drops = drops.filter((d) => d.life > 0);

    gl.bindFramebuffer(gl.FRAMEBUFFER, B.fb);
    gl.viewport(0, 0, simW, simH);
    gl.useProgram(advect.p);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, A.tex);
    const u = advect.u;
    gl.uniform1i(u.uPrev, 0);
    gl.uniform2f(u.uRes, simW, simH);
    gl.uniform1f(u.uTime, t);
    gl.uniform1f(u.uAspect, W / H);
    gl.uniform1f(u.uDecay, format.decay);
    gl.uniform4f(u.uMouse, mouse.x / W, 1 - mouse.y / H, amount, radius);
    gl.uniform2f(u.uMouseVel, clamp(mvx, -0.03, 0.03) * 0.8, clamp(mvy, -0.03, 0.03) * 0.8);
    gl.uniform4fv(u.uDrops, DV);
    gl.uniform4fv(u.uDropVel, DVEL);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    [A, B] = [B, A];
  };
  const draw = () => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(display.p);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, A.tex);
    const u = display.u;
    gl.uniform1i(u.uInk, 0);
    gl.uniform2f(u.uRes, canvas.width, canvas.height);
    gl.uniform1f(u.uTime, simTime);
    gl.uniform1f(u.uPx, dpr);
    gl.uniform3f(u.uTint, tint[0], tint[1], tint[2]);
    gl.uniform1f(u.uLight, light);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  let raf = 0;
  let last = 0;
  let lastDraw = 0;
  let acc = 0;
  let visible = false;
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    acc += Math.min(0.05, (now - last) / 1000);
    last = now;
    let n = 0;
    while (acc >= 1 / 60 && n < 3) {
      step(true);
      acc -= 1 / 60;
      n++;
    }
    if (n && now - lastDraw >= 1000 / 30 - 1) {
      lastDraw = now;
      draw();
    }
  };
  const start = () => {
    if (raf || !visible || document.hidden) return;
    last = performance.now();
    acc = 0;
    raf = requestAnimationFrame(frame);
  };
  const stop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };

  for (const s of seeds) drop(s[0], s[1], s[2] * ambient, s[3], s[4]);
  for (let i = 0; i < 20; i++) step(false);
  draw();

  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) start();
    else stop();
  });
  io.observe(host);
  const vis = () => (document.hidden ? stop() : start());
  document.addEventListener("visibilitychange", vis);
  const mo = new MutationObserver(() => {
    readTheme();
    draw();
  });
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

  let lastW = W;
  let lastH = H;
  let rt = 0;
  const resize = () => {
    clearTimeout(rt);
    rt = window.setTimeout(() => {
      const r = host.getBoundingClientRect();
      if (Math.round(r.width) === lastW && Math.abs(r.height - lastH) < 140) return;
      build();
      lastW = W;
      lastH = H;
      drop(0.5, 0.5, 0.9 * ambient, 0, 0);
      for (let i = 0; i < 10; i++) step(false);
      draw();
    }, 150);
  };
  addEventListener("resize", resize);

  const pos = (e: { clientX: number; clientY: number }) => {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top, r };
  };
  const move = (e: PointerEvent) => {
    if (e.pointerType === "touch" || !visible) return;
    const p = pos(e);
    mouse.inside = p.x > 0 && p.y > 0 && p.x < p.r.width && p.y < p.r.height;
    if (mouse.px < 0 || !mouse.inside) {
      mouse.px = p.x;
      mouse.py = p.y;
    }
    mouse.x = p.x;
    mouse.y = p.y;
    if (mouse.inside) lastTouch = simTime;
  };
  const interactive = (t: EventTarget | null) => (t as Element | null)?.closest?.("a,button,input,textarea,select,label,[role=button]");
  const down = (e: PointerEvent) => {
    if (interactive(e.target)) return;
    const p = pos(e);
    lastTouch = simTime;
    if (e.pointerType !== "touch") mouse.down = true;
    drop(p.x / W, 1 - p.y / H, 1.2, 0, 0);
  };
  const up = () => (mouse.down = false);
  // Double-click pours sand instead of selecting a word (form controls and links keep their normal behaviour).
  const noSelect = (e: MouseEvent) => {
    if (e.detail > 1 && !interactive(e.target)) e.preventDefault();
  };
  const pour = (e: MouseEvent) => {
    if (interactive(e.target)) return;
    getSelection()?.removeAllRanges();
    const p = pos(e);
    lastTouch = simTime;
    // Multiply: one heavy drop at the point plus three thrown outwards, so the cloud visibly swells.
    drop(p.x / W, 1 - p.y / H, 2.6, 0, 0);
    for (let k = 0; k < 3; k++) {
      const ang = (k / 3) * Math.PI * 2 + rand(0, 1);
      drop(p.x / W + Math.cos(ang) * 0.02, 1 - p.y / H + Math.sin(ang) * 0.03, 1.8, Math.cos(ang) * 0.006, Math.sin(ang) * 0.006);
    }
  };
  // The hero role word swaps "into the sand": drop a little where the word is.
  const burst = (e: Event) => {
    const { x, y, w } = (e as CustomEvent<{ x: number; y: number; w: number }>).detail;
    const p = pos({ clientX: x + rand(-0.3, 0.3) * w, clientY: y });
    if (p.x < 0 || p.y < 0 || p.x > p.r.width || p.y > p.r.height) return;
    drop(p.x / W, 1 - p.y / H, 0.9, rand(-0.002, 0.002), rand(-0.002, 0.002));
  };
  addEventListener("pointermove", move, { passive: true });
  area.addEventListener("pointerdown", down);
  area.addEventListener("mousedown", noSelect);
  area.addEventListener("dblclick", pour);
  addEventListener("pointerup", up);
  addEventListener("sand:burst", burst);

  return () => {
    stop();
    clearTimeout(rt);
    io.disconnect();
    mo.disconnect();
    document.removeEventListener("visibilitychange", vis);
    removeEventListener("resize", resize);
    removeEventListener("pointermove", move);
    area.removeEventListener("pointerdown", down);
    area.removeEventListener("mousedown", noSelect);
    area.removeEventListener("dblclick", pour);
    removeEventListener("pointerup", up);
    removeEventListener("sand:burst", burst);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  };
}
