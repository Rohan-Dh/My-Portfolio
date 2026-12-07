import { test, expect } from "@playwright/test";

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
