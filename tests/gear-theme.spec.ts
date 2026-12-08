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
      const image = page.locator(".boundman-art img");
      await expect(image).toBeVisible();
      await expect(image).toHaveJSProperty("naturalWidth", 1448);
      const transparency = await image.evaluate(async (el: HTMLImageElement) => {
        await el.decode();
        const canvas = document.createElement("canvas"); canvas.width = el.naturalWidth; canvas.height = el.naturalHeight;
        const context = canvas.getContext("2d")!; context.drawImage(el, 0, 0);
        return [[0,0],[1447,0],[0,1085],[1447,1085]].map(([x,y]) => context.getImageData(x,y,1,1).data[3]);
      });
      expect(transparency).toEqual([0,0,0,0]);
    }
  }
});

test("Gear 4 responds to keyboard and touch, switches to the 2D artwork, and pauses", async ({ page }, info) => {
  await page.goto("/#shell");
  const spirit = page.locator(".gear-spirit"), control = page.getByRole("button", { name: "Animate Boundman's bounce" });
  const toggle = page.getByRole("button", { name: "Toggle light/dark theme" });
  if (await page.locator("html").evaluate((el) => el.classList.contains("dark"))) await toggle.click();
  await spirit.scrollIntoViewIfNeeded();
  await expect(spirit).toHaveAttribute("data-running", "true");
  if (info.project.name === "mobile") await control.tap();
  else {
    await control.hover();
    await expect.poll(() => control.locator(".luffy-hover").evaluate((el) => getComputedStyle(el).transform)).not.toBe("none");
    await control.press("Space");
  }
  await expect(control).toHaveAttribute("data-bouncing", "true");
  await expect(control).toHaveAttribute("data-bouncing", "false");
  await control.press("Enter");
  await expect(control).toHaveAttribute("data-bouncing", "true");
  await toggle.click();
  await expect(spirit.locator(".spirit-five")).toBeVisible();
  await expect(control).toBeHidden();
  await expect(spirit.locator(".boundman-art")).toHaveAttribute("data-bouncing", "false");
  await toggle.click();
  await expect(control).toBeVisible();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(spirit).toHaveAttribute("data-running", "false");
  await expect(control).toBeDisabled();
  expect(await control.locator(".luffy-laugh").evaluate((el) => el.getAnimations().length)).toBe(0);
  expect(await control.locator(".luffy-hover").evaluate((el) => getComputedStyle(el).transform)).toBe("none");
  expect(await control.locator("img").evaluate((el) => getComputedStyle(el).filter)).toBe("none");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(control).toBeEnabled();
  await control.press("Space");
  await expect(control).toHaveAttribute("data-bouncing", "true");
  await page.locator("#contact").scrollIntoViewIfNeeded();
  await expect(spirit).toHaveAttribute("data-running", "false");
  await expect(control).toHaveAttribute("data-bouncing", "false");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
