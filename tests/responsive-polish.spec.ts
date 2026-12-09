import { test, expect } from "@playwright/test";

test("mobile omits the portrait before hydration and restores it only at tablet widths", async ({ page, browser }, info) => {
  const requests: string[] = [], errors: string[] = [];
  const portraitAsset = /\/(?:images\/rohan-portrait-[^/]+\.webp|assets\/hero-portrait-[^/]+\.js)$/;
  page.on("request", (request) => { if (portraitAsset.test(request.url())) requests.push(request.url()); });
  page.on("pageerror", (error) => errors.push(error.message));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#top");
  for (const width of [360, 390, 767]) {
    await page.setViewportSize({ width, height: 844 });
    for (const dark of [false, true]) {
      if (await page.locator("html").evaluate((el) => el.classList.contains("dark")) !== dark) await page.getByRole("button", { name: "Toggle light/dark theme" }).click();
      await expect(page.locator(".hero-scene")).toHaveCount(0);
      await expect(page.locator(".hero-copy")).toBeVisible();
      await expect(page.getByRole("link", { name: /Download résumé/ })).toBeVisible();
      await expect(page.getByRole("link", { name: /^Email/ })).toBeVisible();
      await expect(page.locator(".hero-editorial")).toHaveCSS("background-color", dark ? "rgb(11, 10, 13)" : "rgb(246, 241, 230)");
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  }
  expect(requests).toEqual([]);
  await page.setViewportSize({ width: 768, height: 1024 });
  await expect(page.locator(".hero-scene")).toBeVisible();
  await expect(page.locator(".hero-scene")).toHaveAttribute("data-renderer", "static", { timeout: 10000 });
  expect(requests.some((url) => url.includes("/images/rohan-portrait-"))).toBe(true);
  expect(requests.some((url) => url.includes("/assets/hero-portrait-"))).toBe(true);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator(".hero-scene")).toHaveCount(0);
  await expect(page.locator(".hero-editorial")).toHaveAttribute("data-scene-running", "false");
  await page.getByRole("button", { name: "Toggle light/dark theme" }).click();
  await expect(page.locator(".hero-editorial")).toHaveCSS("background-color", "rgb(246, 241, 230)");
  await page.screenshot({ path: info.outputPath("mobile-without-portrait.png") });
  expect(errors).toEqual([]);

  const noJs = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  try {
    const fallback = await noJs.newPage(), fallbackRequests: string[] = [];
    fallback.on("request", (request) => { if (portraitAsset.test(request.url())) fallbackRequests.push(request.url()); });
    await fallback.goto("http://127.0.0.1:4174/");
    await expect(fallback.locator(".hero-scene")).toBeHidden();
    await expect(fallback.getByRole("heading", { level: 1 })).toBeVisible();
    expect(fallbackRequests).toEqual([]);
    await fallback.setViewportSize({ width: 768, height: 1024 });
    await expect(fallback.locator(".hero-scene-fallback")).toBeVisible();
    await expect(fallback.locator(".hero-static-photo img")).toBeVisible();
  } finally { await noJs.close(); }
});

test("terminal only captures scrolling after activation and releases it outside or on Escape", async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#shell");
  const terminal = page.locator("#shell"), viewport = terminal.locator(".terminal-viewport");
  const input = page.getByRole("textbox", { name: "Terminal command" });
  await expect(input).toBeVisible();
  const center = async () => {
    await terminal.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    await viewport.hover({ position: { x: 80, y: 100 } });
  };
  const pageY = () => page.evaluate(() => scrollY);
  const terminalY = () => viewport.evaluate((el) => el.scrollTop);
  await center();
  await expect(terminal).toHaveAttribute("data-interacting", "false");
  let before = await pageY();
  await page.mouse.wheel(0, 180);
  await expect.poll(pageY).toBeGreaterThan(before + 80);

  await center();
  if (info.project.name === "mobile") await viewport.tap({ position: { x: 80, y: 100 } });
  else await viewport.click({ position: { x: 80, y: 100 } });
  await expect(terminal).toHaveAttribute("data-interacting", "true");
  before = await pageY();
  await page.mouse.wheel(0, 180);
  await page.waitForTimeout(200); // wheel scrolling is dispatched asynchronously
  expect(await pageY()).toBeCloseTo(before, 0);

  await input.fill("help"); await input.press("Enter");
  expect(await viewport.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);
  await viewport.evaluate((el) => { el.scrollTop = 0; });
  await viewport.hover({ position: { x: 80, y: 100 } });
  before = await pageY();
  await page.mouse.wheel(0, 140);
  await expect.poll(terminalY).toBeGreaterThan(60);
  expect(await pageY()).toBeCloseTo(before, 0);
  await viewport.evaluate((el) => { el.scrollTop = el.scrollHeight; });
  await page.mouse.wheel(0, 180);
  await page.waitForTimeout(200);
  expect(await pageY()).toBeCloseTo(before, 0);

  await page.keyboard.press("Escape");
  await expect(terminal).toHaveAttribute("data-interacting", "false");
  await page.mouse.wheel(0, 180);
  await expect.poll(pageY).toBeGreaterThan(before + 80);
  await center();
  await terminal.locator(".terminal-titlebar").click();
  await expect(terminal).toHaveAttribute("data-interacting", "true");
  await page.mouse.click(2, 150); // outside, including a non-focusable page margin
  await expect(terminal).toHaveAttribute("data-interacting", "false");
  await input.focus();
  await expect(terminal).toHaveAttribute("data-interacting", "true");
  await input.press("Tab");
  await expect(terminal).toHaveAttribute("data-interacting", "false");

  if (info.project.name === "mobile") {
    await center();
    const box = (await viewport.boundingBox())!;
    const beforeTouch = await pageY();
    const touch = await page.context().newCDPSession(page);
    const x = box.x + box.width / 2, y = box.y + 220;
    await touch.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
    for (let step = 1; step <= 10; step++) {
      await touch.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: y - step * 16 }] });
      await page.waitForTimeout(20); // give the browser a frame for each real touch move
    }
    await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await expect.poll(pageY).toBeGreaterThan(beforeTouch + 60);
    await expect(terminal).toHaveAttribute("data-interacting", "false");
    await touch.detach();
  }
});

test("Linux terminal keeps mobile gutters, inline input, scrollback and shell shortcuts", async ({ page }, info) => {
  await page.setViewportSize({ width: info.project.name === "mobile" ? 360 : 1280, height: 800 });
  await page.goto("/#shell");
  const terminal = page.locator("#shell"), input = page.getByRole("textbox", { name: "Terminal command" });
  await expect(input).toBeVisible();
  const box = (await terminal.boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(16);
  expect(box.x + box.width).toBeLessThanOrEqual(page.viewportSize()!.width - 16);
  expect(await terminal.evaluate((el) => getComputedStyle(el).fontFamily)).toContain("JetBrains Mono");
  await expect(terminal.locator(".terminal-titlebar")).toContainText("rohan@arch: ~");
  await expect(terminal.getByRole("group", { name: "Command shortcuts" })).toHaveCount(0);
  const promptBox = (await terminal.locator(".terminal-command-row .terminal-prompt").boundingBox())!;
  expect((await input.boundingBox())!.x).toBeGreaterThan(promptBox.x + promptBox.width);
  await input.fill("echo first"); await input.press("Enter");
  await input.fill("echo unfinished");
  await input.press("ArrowUp"); await expect(input).toHaveValue("echo first");
  await input.press("ArrowDown"); await expect(input).toHaveValue("echo unfinished");
  await input.press("Control+c");
  await expect(input).toHaveValue("");
  await expect(page.getByRole("log")).toContainText("echo unfinished^C");
  await input.fill("pending command");
  await input.press("Control+a");
  expect(await input.evaluate((el: HTMLInputElement) => el.selectionStart)).toBe(0);
  await input.press("Control+e");
  expect(await input.evaluate((el: HTMLInputElement) => el.selectionStart)).toBe(15);
  await input.press("Control+u"); await expect(input).toHaveValue("");
  await input.fill("keep suffix");
  await input.evaluate((el: HTMLInputElement) => el.setSelectionRange(5, 5));
  await input.press("Control+u"); await expect(input).toHaveValue("suffix");
  expect(await input.evaluate((el: HTMLInputElement) => el.selectionStart)).toBe(0);
  await input.fill("echo done"); await input.press("Enter");
  await input.press("Control+l");
  await expect(page.getByRole("log")).toBeEmpty();
  await input.press("ArrowUp"); await expect(input).toHaveValue("echo done");
  await input.fill(`echo ${"long-output-".repeat(90)}`); await input.press("Enter");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(await terminal.locator(".terminal-viewport").evaluate((el) => el.scrollHeight - el.clientHeight - el.scrollTop)).toBeLessThan(4);
  await expect(input).toBeInViewport();
  await page.screenshot({ path: info.outputPath("linux-terminal.png") });
});

test("footer keeps water, ship, sky, compass and glyph effects on touch and tablet", async ({ browser }, info) => {
  test.setTimeout(60_000);
  const width = info.project.name === "mobile" ? 390 : 820;
  const context = await browser.newContext({ viewport: { width, height: 1000 }, hasTouch: true, isMobile: true, colorScheme: "dark" });
  const page = await context.newPage();
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  try {
    await page.goto("http://127.0.0.1:4174/#contact");
    const sea = page.locator("[data-footer-sea]");
    await sea.scrollIntoViewIfNeeded();
    await expect(sea).toHaveAttribute("data-sea-state", "animated");
    await expect(sea).toHaveAttribute("data-sea-running", "true");
    const canvas = sea.locator("canvas").first();
    const pixels = () => canvas.evaluate(async (el: HTMLCanvasElement) => {
      const data = el.getContext("2d")!.getImageData(0, 0, el.width, el.height).data;
      const hash = await crypto.subtle.digest("SHA-256", new Uint8Array(data).buffer);
      return Array.from(new Uint8Array(hash)).join(",");
    });
    const first = await pixels();
    await expect.poll(pixels).not.toBe(first);
    await expect(page.locator(".footer-compass")).toBeVisible();
    await expect(page.locator(".moon-sky .moon")).toBeVisible();
    await expect(page.locator(".moon-sky .cloud").first()).toBeVisible();
    const glyph = page.locator(".glyph-name");
    await expect(glyph).toHaveAttribute("data-ready", "true");
    expect(await glyph.locator("canvas").evaluate((el: HTMLCanvasElement) => el.getContext("2d")!.getImageData(0, 0, el.width, el.height).data.some((v, i) => i % 4 === 3 && v > 0))).toBe(true);
    const ship = sea.locator("div").first();
    const pose = await ship.getAttribute("style");
    await expect.poll(() => ship.getAttribute("style")).not.toBe(pose);
    await page.screenshot({ path: info.outputPath("footer-water.png") });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(sea).toHaveAttribute("data-sea-state", "static");
    await expect(sea).toHaveAttribute("data-sea-running", "false");
    const still = await pixels();
    await page.waitForTimeout(150);
    expect(await pixels()).toBe(still);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await expect(sea).toHaveAttribute("data-sea-state", "animated");
    await expect(sea).toHaveAttribute("data-sea-running", "true");
    await page.locator("#shell").scrollIntoViewIfNeeded();
    await expect(sea).toHaveAttribute("data-sea-running", "false");
    expect(errors).toEqual([]);
  } finally { await context.close(); }
});

test("refresh preserves the hero's top position and anchor navigation", async ({ page }) => {
  await page.goto("/#top");
  await page.evaluate(() => document.fonts.ready);
  const baseline = await page.locator(".hero-copy").evaluate((el) => el.getBoundingClientRect().top);
  await page.reload();
  await page.evaluate(() => document.fonts.ready);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  expect(await page.locator("#top").evaluate((el) => el.getBoundingClientRect().top)).toBe(0);
  expect(await page.locator(".hero-copy").evaluate((el) => el.getBoundingClientRect().top)).toBeCloseTo(baseline, 0);
  await page.goto("/#contact");
  await expect.poll(() => page.locator("#contact").evaluate((el) => Math.abs(el.getBoundingClientRect().top))).toBeLessThan(150);
});
