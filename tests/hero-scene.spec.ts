import { existsSync } from "node:fs";
import { test, expect } from "@playwright/test";
import { createSceneState, HERO_SCENE, moveScenePointer, portraitPlacement, pressScene, stepScene } from "../src/lib/hero-scene-model";

test("hero model preserves idle, native press, spring, navigation and scroll behavior", () => {
  const s = createSceneState(1280, 800, 0);
  stepScene(s, 1280, 800, 1000, 16.667, 0);
  expect(s.intro).toBeCloseTo(1000 / 1900);
  expect(s.lens.scale).toBe(0);
  for (let now = 1200; now < 2500; now += 16.667) stepScene(s, 1280, 800, now, 16.667, 0);
  expect(s.mode).toBe("idle");
  expect(s.lens.radiusScale).toBeCloseTo(1, 2);
  expect(s.lens.scale).toBeCloseTo(1, 2);
  moveScenePointer(s, 100, 200, 2500, false, "mouse");
  for (let now = 2500; now < 3000; now += 16.667) stepScene(s, 1280, 800, now, 16.667, 0);
  expect(s.mode).toBe("pointer");
  expect(s.lens.radiusScale).toBeCloseTo(1, 2);
  expect(s.lens.x).toBeCloseTo(100, 0);
  expect(s.lens.y).toBeCloseTo(200, 0);
  // A double click is two ordinary presses. Holding, pointer-up and dblclick add no extra event.
  expect(pressScene(s, 100, 200, 3000, "mouse", false)).toBe(true);
  expect(pressScene(s, 100, 200, 3080, "mouse", false)).toBe(true);
  expect(s.shock.count).toBe(2);
  expect(pressScene(s, 100, 200, 3100, "touch", false)).toBe(false);
  expect(pressScene(s, 100, 200, 3100, "mouse", true)).toBe(false);
  expect(s.shock.count).toBe(2);
  let largest = 0;
  for (let now = 3100; now < 4000; now += 16.667) { stepScene(s, 1280, 800, now, 16.667, 0); largest = Math.max(largest, s.lens.scale); }
  expect(largest).toBeGreaterThan(1);
  expect(largest).toBeLessThanOrEqual(1.4);
  expect(HERO_SCENE.radius * largest).toBeLessThan(HERO_SCENE.outsideRadius);
  expect(HERO_SCENE.mobileRadius * largest).toBeLessThan(HERO_SCENE.mobileOutsideRadius);
  moveScenePointer(s, 400, 300, 4000, true, "mouse");
  for (let now = 4000; now < 4800; now += 16.667) stepScene(s, 1280, 800, now, 16.667, 0);
  expect(s.mode).toBe("control"); expect(s.lens.scale).toBeLessThan(0.01);
  stepScene(s, 1280, 800, 4000 + HERO_SCENE.idleDelay + 1, 16.667, 0.5);
  expect(s.mode).toBe("idle"); expect(s.scroll).toBe(0.5);
  s.navigation = true;
  const x = s.lens.x, y = s.lens.y;
  stepScene(s, 1280, 800, 7000, 16.667, 2);
  expect(s.mode).toBe("navigation"); expect(s.lens.x).toBe(x); expect(s.lens.y).toBe(y); expect(s.scroll).toBe(1);
  expect(portraitPlacement(390, 844, 640, 722).y).toBeGreaterThan(400);
  const before = s.pointer;
  moveScenePointer(s, 0, 0, 7100, false, "touch");
  expect(s.pointer).toBe(before);

  const region = createSceneState(1280, 800, 0);
  const portraitAt = (x: number) => x > 800;
  moveScenePointer(region, 1050, 280, 8000, false, "mouse");
  for (let now = 8000; now < 8600; now += 16.667) stepScene(region, 1280, 800, now, 16.667, 0, portraitAt);
  expect(region.lens.radiusScale).toBeCloseTo(1, 2);
  moveScenePointer(region, 500, 100, 8600, false, "mouse");
  for (let now = 8600; now < 9300; now += 16.667) stepScene(region, 1280, 800, now, 16.667, 0, portraitAt);
  expect(region.mode).toBe("pointer");
  expect(HERO_SCENE.radius * region.lens.radiusScale).toBeCloseTo(25, 1);
  for (let now = 12000; now < 12600; now += 16.667) stepScene(region, 1280, 800, now, 16.667, 0, () => false);
  expect(region.mode).toBe("idle");
  expect(HERO_SCENE.radius * region.lens.radiusScale).toBeCloseTo(25, 1);
  for (let now = 12600; now < 13200; now += 16.667) stepScene(region, 1280, 800, now, 16.667, 0, () => true);
  expect(region.lens.radiusScale).toBeCloseTo(1, 2);
});

test("desktop and tablet hero render graphics and handle the complete native input lifecycle", async ({ browser }, info) => {
  test.setTimeout(120_000);
  const touch = info.project.name === "mobile";
  const viewport = touch ? { width: 820, height: 1180 } : { width: 1280, height: 800 };
  const graphicsBrowser = await browser.browserType().launch({
    executablePath: existsSync("/usr/bin/chromium") ? "/usr/bin/chromium" : undefined,
    args: ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
  });
  const context = await graphicsBrowser.newContext({ viewport, hasTouch: touch, deviceScaleFactor: 1 });
  // Test-only capability override exercises live shaders on the software CI adapter.
  // Production continues to reject software renderers and uses the composed fallback.
  await context.addInitScript(() => {
    localStorage.setItem("theme", "dark");
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type: string, options?: object) {
      return original.call(this, type, type === "webgl2" ? { ...options, failIfMajorPerformanceCaveat: false } : options);
    } as typeof original;
    const parameter = WebGL2RenderingContext.prototype.getParameter;
    WebGL2RenderingContext.prototype.getParameter = function (key: number) { return key === 0x9246 ? "Test hardware adapter" : parameter.call(this, key); };
    const entrances: { booting: boolean; exiting: boolean }[] = [];
    Reflect.set(window, "heroEntrances", entrances);
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (frames, options) {
      if (this.matches(".hero-kicker,.hero-first-name,.hero-last-name,.hero-role,.hero-pitch,.hero-details,.hero-actions,.hero-work-link")) {
        entrances.push({ booting: document.documentElement.classList.contains("booting"), exiting: document.documentElement.classList.contains("boot-exiting") });
      }
      return animate.call(this, frames, options);
    };
  });
  const page = await context.newPage();
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (/GL_INVALID|shader failed|hero link failed/i.test(message.text())) errors.push(message.text()); });
  try {
    await page.goto("/#top");
    const host = page.locator(".hero-editorial"), scene = page.locator(".hero-scene");
    await expect(scene).toHaveAttribute("data-renderer", "webgl", { timeout: 20_000 });
    const entranceFrames = await page.locator(".hero-copy").evaluate((el) => el.getAnimations({ subtree: true }).flatMap((animation) => {
      const effect = animation.effect as KeyframeEffect;
      const target = effect?.target;
      return target instanceof Element && target.matches(".hero-kicker,.hero-first-name,.hero-last-name,.hero-role,.hero-pitch,.hero-details,.hero-actions") ? effect.getKeyframes() : [];
    }));
    expect(entranceFrames.every((frame) => !frame.transform || frame.transform === "none")).toBe(true);
    await expect(host).toHaveAttribute("data-hero-phase", "ready", { timeout: 20_000 });
    expect(await page.evaluate(() => (Reflect.get(window, "heroEntrances") as { booting: boolean; exiting: boolean }[]).every((entry) => entry.booting && entry.exiting))).toBe(true);
    await expect(host).toHaveAttribute("data-scene-mode", "idle");
    await expect.poll(async () => Number(await host.getAttribute("data-scene-lens"))).toBeGreaterThan(0.9);
    const renderedRadius = () => scene.locator(".hero-scene-gpu").evaluate((el: HTMLCanvasElement) => {
      const gl = el.getContext("webgl2")!, program = gl.getParameter(gl.CURRENT_PROGRAM) as WebGLProgram | null;
      const uniform = program && gl.getUniformLocation(program, "glass");
      const glass = uniform && gl.getUniform(program!, uniform) as Float32Array | null;
      return glass ? glass[2] * glass[3] / (el.width / el.clientWidth) : 0;
    });
    const idleRadiusInRange = async () => {
      const radius = await renderedRadius();
      return radius >= 15 && radius <= 26;
    };
    await expect.poll(idleRadiusInRange).toBe(true);
    await expect(scene.locator(".hero-static-rim")).toHaveCSS("width", "32px");
    const dimensions = await scene.locator(".hero-scene-gpu").evaluate((el: HTMLCanvasElement) => ({ width: el.width, height: el.height, cssWidth: el.clientWidth, cssHeight: el.clientHeight }));
    expect(dimensions.width).toBe(viewport.width);
    expect(dimensions.height).toBeGreaterThanOrEqual(viewport.height);
    expect(dimensions.cssWidth).toBe(dimensions.width);
    await page.screenshot({ path: info.outputPath("hero-live.png") });
    const x = touch ? 600 : 1050, y = touch ? 400 : 280;
    if (touch) {
      await page.touchscreen.tap(x, y); await page.touchscreen.tap(x, y);
      await expect(host).toHaveAttribute("data-scene-impacts", "0");
      await expect(host).toHaveAttribute("data-scene-mode", "idle");
    } else {
      await page.mouse.move(x, y, { steps: 8 });
      await expect(host).toHaveAttribute("data-scene-mode", "pointer");
      await expect.poll(renderedRadius).toBeCloseTo(16, 0);
      const transparentPoint = await scene.locator("img").evaluate((img: HTMLImageElement) => {
        const host = img.closest<HTMLElement>(".hero-editorial")!, style = getComputedStyle(host);
        const x = parseFloat(style.getPropertyValue("--scene-photo-x")), y = parseFloat(style.getPropertyValue("--scene-photo-y"));
        const width = parseFloat(style.getPropertyValue("--scene-photo-width")), height = parseFloat(style.getPropertyValue("--scene-photo-height"));
        const canvas = document.createElement("canvas"); canvas.width = host.clientWidth; canvas.height = host.clientHeight;
        const context = canvas.getContext("2d")!; context.drawImage(img, x, y, width, height);
        return { withinImageBounds: 500 > x && 500 < x + width && 100 > y && 100 < y + height, alpha: context.getImageData(500, 100, 1, 1).data[3] };
      });
      expect(transparentPoint).toEqual({ withinImageBounds: true, alpha: 0 });
      await page.mouse.move(500, 100);
      await expect(host).toHaveAttribute("data-scene-mode", "pointer");
      await expect.poll(renderedRadius).toBeCloseTo(25, 0);
      await page.mouse.move(x, y);
      await expect.poll(renderedRadius).toBeCloseTo(16, 0);
      await page.mouse.move(-10, 400);
      await expect(host).toHaveAttribute("data-scene-mode", "idle");
      await expect.poll(idleRadiusInRange).toBe(true);
      await page.mouse.move(x, y);
      await expect(host).toHaveAttribute("data-scene-mode", "pointer");
      await page.mouse.click(x, y);
      await expect(host).toHaveAttribute("data-scene-impacts", "1");
      await page.mouse.dblclick(x, y);
      await expect(host).toHaveAttribute("data-scene-impacts", "3");
      await page.mouse.down(); await page.waitForTimeout(350);
      await expect(host).toHaveAttribute("data-scene-impacts", "4");
      await page.mouse.up();
      await expect(host).toHaveAttribute("data-scene-impacts", "4");
      expect(await page.evaluate(() => window.getSelection()?.toString())).toBe("");
      const button = page.getByRole("link", { name: /Download résumé/ });
      await button.hover({ position: { x: 15, y: 15 } });
      await expect(host).toHaveAttribute("data-scene-mode", "control");
      await expect.poll(() => button.evaluate((el) => getComputedStyle(el).transform)).not.toBe("none");
      await button.dispatchEvent("pointerdown", { pointerType: "mouse", clientX: 100, clientY: 100 });
      await expect(host).toHaveAttribute("data-scene-impacts", "4");
      await page.waitForTimeout(2800);
      await expect(host).toHaveAttribute("data-scene-mode", "idle");
      await expect.poll(idleRadiusInRange).toBe(true);
      await page.locator("header").hover();
      await expect(host).toHaveAttribute("data-scene-mode", "navigation");
      await expect.poll(async () => Number(await host.getAttribute("data-scene-lens"))).toBeLessThan(0.05);
      await page.mouse.move(x, y);
      await expect(host).toHaveAttribute("data-scene-mode", "pointer");
      await page.waitForTimeout(2800);
      await expect(host).toHaveAttribute("data-scene-mode", "idle");
    }
    await page.evaluate(() => {
      Object.defineProperty(document, "hidden", { configurable: true, value: true });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await expect(host).toHaveAttribute("data-scene-running", "false");
    await page.evaluate(() => {
      Reflect.deleteProperty(document, "hidden");
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await expect(host).toHaveAttribute("data-scene-running", "true");
    await page.getByRole("button", { name: "Toggle light/dark theme" }).click();
    await expect(page.locator("html")).not.toHaveClass(/dark/);
    await expect.poll(() => host.evaluate((el) => el.style.getPropertyValue("--scene-background"))).toBe("rgb(246 241 230)");
    await page.screenshot({ path: info.outputPath("hero-live-light.png") });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(scene).toHaveAttribute("data-renderer", "static");
    await expect(host).toHaveAttribute("data-scene-running", "false");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await expect(scene).toHaveAttribute("data-renderer", "webgl", { timeout: 20_000 });
    await expect(host).toHaveAttribute("data-hero-phase", "ready", { timeout: 20_000 });
    await page.evaluate(() => window.scrollTo({ top: innerHeight * 0.35, behavior: "instant" }));
    await expect.poll(async () => Number(await host.getAttribute("data-scene-scroll"))).toBeGreaterThan(0.2);
    await page.locator("#contact").scrollIntoViewIfNeeded();
    await expect(host).toHaveAttribute("data-scene-running", "false");
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await expect(host).toHaveAttribute("data-scene-running", "true");
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(scene).toHaveCount(0);
    await expect(host).toHaveAttribute("data-scene-running", "false");
    await page.setViewportSize(viewport);
    await expect(scene).toHaveAttribute("data-renderer", "webgl", { timeout: 20_000 });
    await expect(host).toHaveAttribute("data-scene-running", "true");
    await page.setViewportSize(touch ? { width: 900, height: 1200 } : { width: 1440, height: 900 });
    // Software graphics rebuilds can exceed the default five seconds on shared CI runners.
    await expect.poll(() => scene.locator(".hero-scene-gpu").evaluate((el: HTMLCanvasElement) => el.width), { timeout: 15_000 }).toBe(touch ? 900 : 1440);
    // Loss of graphics must replace the live artwork and stay paused after resize/scroll.
    await scene.locator(".hero-scene-gpu").evaluate((el: HTMLCanvasElement) => el.getContext("webgl2")!.getExtension("WEBGL_lose_context")!.loseContext());
    await expect(scene).toHaveAttribute("data-renderer", "static");
    await expect(host).toHaveAttribute("data-scene-running", "false");
    await page.setViewportSize(viewport);
    await expect.poll(() => scene.locator(".hero-scene-still").evaluate((el: HTMLCanvasElement) => el.width), { timeout: 15_000 }).toBe(viewport.width);
    await expect(scene).toHaveAttribute("data-renderer", "static");
    // First test a genuinely late effect download: already visible content must not fade out again.
    await page.route(/\/assets\/hero-portrait-[^/]+\.js$/, async (route) => { await new Promise((resolve) => setTimeout(resolve, 3500)); await route.continue(); });
    await page.reload({ waitUntil: "domcontentloaded" });
    // Forced software WebGL can delay timer delivery while recreating a context.
    // The normal startup tests separately enforce the opening's independent timing.
    await expect(page.locator("#boot")).toHaveCount(0, { timeout: 15_000 });
    await expect(scene).toHaveAttribute("data-renderer", "webgl", { timeout: 20_000 });
    await expect(host).toHaveAttribute("data-hero-phase", "ready");
    expect(await page.evaluate(() => Reflect.get(window, "heroEntrances"))).toEqual([]);
    await page.unroute(/\/assets\/hero-portrait-[^/]+\.js$/);
    // Exercise a fresh shader failure separately from the already-lost canvas.
    await page.addInitScript(() => {
      const original = WebGL2RenderingContext.prototype.getShaderParameter;
      WebGL2RenderingContext.prototype.getShaderParameter = function (shader: WebGLShader, key: number) {
        if (key === this.COMPILE_STATUS) { document.documentElement.dataset.heroShaderRejected = "true"; return false; }
        return original.call(this, shader, key);
      };
    });
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-hero-shader-rejected", "true");
    await expect(scene).toHaveAttribute("data-renderer", "static");
    expect(errors).toEqual([]);
  } finally { await graphicsBrowser.close(); }
});
