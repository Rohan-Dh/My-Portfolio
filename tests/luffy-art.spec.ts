import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test, expect } from "@playwright/test";

test("Luffy uses the supplied drawing unchanged, removes its background and stays entirely local", async ({ page }) => {
  const bytes = readFileSync(new URL("../public/images/gear5-luffy-original.png", import.meta.url));
  expect(createHash("sha256").update(bytes).digest("hex")).toBe("fcb488dff67dd81ab9639a9ea8e920917d615171beccf357988793e551e17a36");
  await page.addInitScript(() => localStorage.setItem("theme", "dark"));
  const remote: string[] = [];
  page.on("request", (request) => { if (/sketchfab\.com/.test(request.url())) remote.push(request.url()); });
  await page.goto("/#shell");
  const art = page.getByRole("button", { name: "Animate Luffy's laugh" });
  await art.scrollIntoViewIfNeeded();
  const image = art.locator("img");
  await expect(image).toHaveJSProperty("naturalWidth", 381);
  await expect(image).toHaveAttribute("draggable", "false");
  const comparison = await image.evaluate(async (element: HTMLImageElement) => {
    await element.decode();
    const mask = new Image(); mask.src = "/images/gear5-luffy-mask.svg"; await mask.decode();
    const make = () => { const canvas = document.createElement("canvas"); canvas.width = 381; canvas.height = 319; return canvas.getContext("2d", { willReadFrequently: true })!; };
    const original = make(), alpha = make(), cutout = make();
    original.drawImage(element, 0, 0); alpha.drawImage(mask, 0, 0, 381, 319);
    cutout.drawImage(element, 0, 0); cutout.globalCompositeOperation = "destination-in"; cutout.drawImage(mask, 0, 0, 381, 319);
    const a = original.getImageData(0, 0, 381, 319).data, m = alpha.getImageData(0, 0, 381, 319).data, b = cutout.getImageData(0, 0, 381, 319).data;
    let retained = 0, changed = 0;
    for (let i = 0; i < a.length; i += 4) if (m[i + 3] === 255) { retained++; if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2]) changed++; }
    const landmarks = [[42,95],[217,25],[230,68],[240,50],[204,130],[220,165],[210,210],[326,278],[280,230],[116,125]];
    return { retained, changed, subject: landmarks.map(([x,y]) => m[(y * 381 + x) * 4 + 3]), background: [[345,50],[90,10]].map(([x,y]) => m[(y * 381 + x) * 4 + 3]), mask: getComputedStyle(element).maskImage, selection: getComputedStyle(element).userSelect };
  });
  expect(comparison.changed).toBe(0);
  expect(comparison.retained).toBeGreaterThan(40_000);
  expect(comparison.subject).toEqual(Array(10).fill(255));
  expect(comparison.background).toEqual([0, 0]);
  expect(comparison.mask).toContain("gear5-luffy-mask.svg");
  expect(comparison.selection).toBe("none");
  expect(remote).toEqual([]);
  await expect(page.locator("iframe")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Explore in 3D" })).toHaveCount(0);
});

test("2D hover, click, keyboard and touch preserve the pose and honor reduced motion", async ({ page }, info) => {
  await page.addInitScript(() => localStorage.setItem("theme", "dark"));
  await page.goto("/#shell");
  const art = page.getByRole("button", { name: "Animate Luffy's laugh" }), hover = art.locator(".luffy-hover"), laugh = art.locator(".luffy-laugh");
  await art.scrollIntoViewIfNeeded();
  await expect(page.locator(".gear-spirit")).toHaveAttribute("data-running", "true");
  if (info.project.name === "desktop") {
    await art.hover();
    await expect.poll(() => hover.evaluate((el) => getComputedStyle(el).transform)).not.toBe("none");
    await art.press("Enter");
  } else await art.tap();
  await expect(art).toHaveAttribute("data-laughing", "true");
  expect(await laugh.evaluate((el) => el.getAnimations().length)).toBeGreaterThan(0);
  await expect(art).toHaveAttribute("data-laughing", "false");
  await art.press("Space");
  await expect(art).toHaveAttribute("data-laughing", "true");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(art).toBeDisabled();
  await expect(art).toHaveAttribute("data-laughing", "false");
  expect(await laugh.evaluate((el) => el.getAnimations().length)).toBe(0);
  expect(await hover.evaluate((el) => getComputedStyle(el).transform)).toBe("none");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await art.press("Space");
  await expect(art).toHaveAttribute("data-laughing", "true");
  await page.locator("#contact").scrollIntoViewIfNeeded();
  await expect(art).toHaveAttribute("data-laughing", "false");
  expect(await laugh.evaluate((el) => el.getAnimations().length)).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
