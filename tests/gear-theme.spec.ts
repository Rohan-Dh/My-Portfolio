import { test, expect } from "@playwright/test";

test("gear palettes preserve the hero while dark backgrounds stay continuous", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#top");
  await page.evaluate(() => document.fonts.ready);
  for (const dark of [false, true]) {
    if (await page.locator("html").evaluate((el) => el.classList.contains("dark")) !== dark) await page.getByRole("button", { name: "Toggle light/dark theme" }).click();
    const compare = await page.locator(".hero-editorial").evaluate((hero) => {
      const capture = () => [...hero.querySelectorAll<HTMLElement>(".hero-kicker,.hero-first-name,.hero-last-name,.hero-role,.hero-pitch,.hero-details,.hero-button,.hero-work-link")].map((el) => {
        const s = getComputedStyle(el), r = el.getBoundingClientRect();
        return { color: s.color, background: s.backgroundColor, border: s.borderColor, font: s.font, spacing: s.letterSpacing, x: r.x, y: r.y, width: r.width, height: r.height };
      });
      const themed = capture();
      document.documentElement.removeAttribute("data-portfolio-theme");
      const parent = capture();
      document.documentElement.setAttribute("data-portfolio-theme", "gears");
      return { themed, parent };
    });
    expect(compare.themed).toEqual(compare.parent);
    if (dark) {
      const surfaces = await page.evaluate(() => [document.body, document.querySelector(".hero-editorial")!, document.querySelector(".log-band")!, document.querySelector(".stack-sea")!, document.querySelector("footer")!].map((el) => getComputedStyle(el).backgroundColor));
      expect(surfaces).toEqual(Array(5).fill("rgb(11, 10, 13)"));
    } else {
      expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe("rgb(210, 198, 183)");
      await expect(page.locator(".spirit-four")).toBeVisible();
    }
  }
});

test("Gear spirit responds to keyboard and touch, switches forms, and pauses", async ({ page }, info) => {
  await page.goto("/#shell");
  const spirit = page.locator(".gear-spirit"), control = page.getByRole("button", { name: "Animate the Gear spirit" });
  await spirit.scrollIntoViewIfNeeded();
  await expect(spirit).toHaveAttribute("data-running", "true");
  for (let i = 0; i < 2; i++) {
    const dark = await page.locator("html").evaluate((el) => el.classList.contains("dark"));
    await expect(spirit.locator(dark ? ".spirit-five" : ".spirit-four")).toBeVisible();
    await expect(spirit.locator(dark ? ".spirit-four" : ".spirit-five")).toBeHidden();
    if (info.project.name === "mobile") await control.tap();
    else { await control.focus(); await control.press("Space"); }
    await expect(spirit).toHaveAttribute("data-burst", "true");
    await expect(spirit).toHaveAttribute("data-burst", "false");
    await page.getByRole("button", { name: "Toggle light/dark theme" }).click();
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(spirit).toHaveAttribute("data-running", "false");
  await expect(control).toBeDisabled();
  expect(await spirit.locator(".spirit-art").first().evaluate((el) => getComputedStyle(el).animationName)).toBe("none");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(control).toBeEnabled();
  await page.locator("#contact").scrollIntoViewIfNeeded();
  await expect(spirit).toHaveAttribute("data-running", "false");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
