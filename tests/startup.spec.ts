import { test, expect } from "@playwright/test";

for (const theme of ["light", "dark"] as const) {
  test(`${theme} opening uses the final palette before application CSS loads`, async ({ page, request }) => {
    const html = await (await request.get("/")).text();
    const styles = [...html.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g)];
    expect(styles.length).toBeGreaterThan(0);
    const css = await Promise.all(styles.map(async ([, href]) => (await request.get(href)).text()));
    await page.emulateMedia({ colorScheme: theme === "light" ? "dark" : "light" });
    await page.addInitScript((saved) => localStorage.setItem("theme", saved), theme);
    await page.clock.install();
    await page.clock.pauseAt(new Date());
    // Vite development injects application CSS after the HTML has already painted.
    // Reproduce that order using the production HTML, then inject its real CSS.
    await page.route(/\/assets\/.*\.(?:js|css)$/, (route) => route.abort());
    await page.goto("/");
    await expect(page.locator("#boot")).toBeVisible();
    const snapshot = () => page.locator("#boot").evaluate((boot) => {
      const style = (selector: string, pseudo?: string) => getComputedStyle(boot.querySelector(selector)!, pseudo);
      const root = getComputedStyle(boot), logo = style(".boot-mono");
      return {
        background: root.backgroundColor, texture: root.backgroundImage, foreground: root.color,
        padding: root.padding, hint: style(".boot-hint").color, log: style(".boot-log").color,
        logo: [logo.color, logo.borderColor, logo.width, logo.height, logo.boxSizing],
        brandMargin: style(".boot-brand").margin, dot: style(".boot-word i").backgroundColor,
        meter: style(".boot-meter").backgroundColor, progress: style(".boot-meter", "::before").backgroundColor,
        tide: style(".boot-tide").fill, ship: style(".boot-ship").filter,
      };
    });
    const initial = await snapshot();
    await page.addStyleTag({ content: css.join("\n") });
    expect(await snapshot()).toEqual(initial);
    expect(initial.background).toBe(theme === "dark" ? "rgb(11, 10, 13)" : "rgb(210, 198, 183)");
    const palette = await page.evaluate(() => {
      const probe = document.createElement("span");
      probe.style.cssText = "position:fixed;visibility:hidden";
      document.body.appendChild(probe);
      const color = (value: string) => { probe.style.color = value; return getComputedStyle(probe).color; };
      const result = {
        ink: color("hsl(var(--foreground))"), muted: color("hsl(var(--muted-foreground))"),
        accent: color("hsl(var(--gear-accent))"), strong: color("hsl(var(--primary-strong))"),
        border: color("hsl(var(--input) / .5)"), meter: color("hsl(var(--input) / .4)"),
      };
      probe.remove(); return result;
    });
    expect(initial.foreground).toBe(palette.ink);
    expect(initial.hint).toBe(palette.muted);
    expect(initial.dot).toBe(palette.accent);
    expect(initial.progress).toBe(palette.accent);
    expect(initial.logo.slice(0, 2)).toEqual([palette.strong, palette.border]);
    expect(initial.meter).toBe(palette.meter);
    await page.keyboard.press("Escape");
    await expect(page.locator("#boot")).toHaveCount(0);
  });
}

for (const path of ["/", "/#top"]) {
  test(`home reload at ${path} shows the opening and never restores a partial scroll`, async ({ page }) => {
    await page.addInitScript(() => {
      const positions: { y: number; revealed: boolean }[] = [];
      Reflect.set(window, "startupPositions", positions);
      const sample = () => {
        const root = document.documentElement;
        positions.push({ y: window.scrollY, revealed: !root.classList.contains("booting") || root.classList.contains("boot-exiting") });
        if (performance.now() < 5000) requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
    });
    await page.goto(path);
    await expect(page.locator("#boot")).toBeVisible();
    await expect(page.locator("#boot")).toHaveCount(0, { timeout: 5000 });
    await page.evaluate(() => window.scrollTo({ top: 120, behavior: "instant" }));
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(120);
    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(page.locator("#boot")).toBeVisible();
    await expect(page.locator("#boot")).toHaveCount(0, { timeout: 5000 });
    await page.evaluate(() => document.fonts.ready);
    await expect.poll(() => page.evaluate(() => history.scrollRestoration)).toBe("auto");
    // The browser can restore behind the opaque loader; the reveal must stay at the top.
    expect(await page.evaluate(() => (Reflect.get(window, "startupPositions") as { y: number; revealed: boolean }[]).filter((frame) => frame.revealed).every((frame) => frame.y === 0))).toBe(true);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
  });
}

test("slow fonts cannot move the home reload or override an intentional scroll", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Escape");
  await page.evaluate(() => window.scrollTo({ top: 160, behavior: "instant" }));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(160);
  await page.route(/\/fonts\/.+\.woff2$/, async (route) => { await new Promise((resolve) => setTimeout(resolve, 800)); await route.continue(); });
  await page.reload({ waitUntil: "domcontentloaded" });
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  await page.keyboard.press("Escape"); // dismissing must not block the visitor's own navigation
  await page.evaluate(() => window.scrollTo({ top: 220, behavior: "instant" }));
  await page.evaluate(() => document.fonts.ready);
  await expect.poll(() => page.evaluate(() => history.scrollRestoration)).toBe("auto");
  expect(await page.evaluate(() => window.scrollY)).toBe(220);
});

test("the opening dismisses before application handlers can stop a pointer event", async ({ page }) => {
  await page.clock.install();
  await page.clock.pauseAt(new Date());
  await page.goto("/");
  await expect(page.locator("#boot")).toBeVisible();
  await page.locator(".hero-editorial").evaluate((el) => el.addEventListener("pointerdown", (event) => event.stopPropagation()));
  await page.locator(".hero-kicker").dispatchEvent("pointerdown", { pointerType: "mouse" });
  await expect(page.locator("#boot")).toHaveCount(0);
  await expect(page.locator("html")).not.toHaveClass(/booting|boot-exiting/);
});
