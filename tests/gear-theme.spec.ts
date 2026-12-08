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
      await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
      await expect(image).toHaveAttribute("srcset", /gear4-boundman-clear.webp 1448w/);
      const transparency = await image.evaluate(async (el: HTMLImageElement) => {
        const source = new Image(); source.src = el.currentSrc; await source.decode();
        const canvas = document.createElement("canvas"); canvas.width = source.naturalWidth; canvas.height = source.naturalHeight;
        const context = canvas.getContext("2d")!; context.drawImage(source, 0, 0);
        const x = canvas.width - 1, y = canvas.height - 1;
        return { width: canvas.width, corners: [[0,0],[x,0],[0,y],[x,y]].map(([x,y]) => context.getImageData(x,y,1,1).data[3]) };
      });
      expect([400, 800, 1448]).toContain(transparency.width);
      expect(transparency.corners).toEqual([0,0,0,0]);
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
