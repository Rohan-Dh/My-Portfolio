import { test, expect } from "@playwright/test";
import { gearModel } from "../src/data/gear-model";

test("model preview stays local; the opt-in viewer closes cleanly and restores focus", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("theme", "dark"));
  const thirdParty: string[] = [];
  page.on("request", (request) => { if (/sketchfab\.com/.test(request.url())) thirdParty.push(request.url()); });
  // Isolate website behavior from the provider's network/GPU in the regression suite.
  await page.route("**/gear5-viewer.html", (route) => route.fulfill({ contentType: "text/html", body: '<!doctype html><html><body><script>parent.postMessage({type:"gear5-viewer",state:"ready"},location.origin)</script></body></html>' }));
  await page.goto("/#shell");
  const trigger = page.getByRole("button", { name: "Explore in 3D" });
  await trigger.scrollIntoViewIfNeeded();
  const poster = page.locator(".gear-model-poster img");
  await expect(poster).toHaveJSProperty("naturalWidth", 660);
  // Check reserved layout space independently of the decorative drifting transform.
  await poster.evaluate((el) => { el.style.animation = "none"; });
  const picture = await poster.boundingBox();
  const button = await trigger.boundingBox();
  expect(button!.y).toBeGreaterThanOrEqual(picture!.y + picture!.height - 1);
  await poster.evaluate((el) => el.style.removeProperty("animation"));
  expect(thirdParty).toEqual([]);
  await expect(page.locator("iframe")).toHaveCount(0);
  await expect(page.locator(".gear-model-credit a").first()).toHaveAttribute("href", gearModel.source);
  await expect(page.getByRole("link", { name: "CC BY 4.0", exact: true })).toHaveAttribute("href", gearModel.license);
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Gear 5 · a closer look" });
  await expect(dialog).toBeVisible();
  await expect(dialog.locator(".gear-model-viewport")).toHaveAttribute("data-phase", "ready");
  const rect = await dialog.boundingBox();
  expect(rect!.x).toBeGreaterThanOrEqual(15);
  expect(rect!.x + rect!.width).toBeLessThanOrEqual(page.viewportSize()!.width - 15);
  await dialog.getByRole("button", { name: "Close", exact: true }).click();
  await expect(page.locator("iframe")).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await trigger.press("Enter");
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Close", exact: true }).focus();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

test("provider failure preserves the preview, offers retry, and reduced motion stays still", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => localStorage.setItem("theme", "dark"));
  await page.route("**/gear5-viewer.html", (route) => route.fulfill({ contentType: "text/html", body: '<!doctype html><html><body><script>parent.postMessage({type:"gear5-viewer",state:"error"},location.origin)</script></body></html>' }));
  await page.goto("/#shell");
  await page.getByRole("button", { name: "Explore in 3D" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.locator(".gear-model-viewport")).toHaveAttribute("data-phase", "error");
  await expect(dialog.locator("iframe")).toHaveCount(0);
  await expect(dialog.locator(".gear-model-viewport > img")).toBeVisible();
  await expect(dialog.getByRole("link", { name: "Open on Sketchfab" })).toHaveAttribute("href", gearModel.source);
  let retries = 0;
  await page.route("**/gear5-viewer.html", (route) => { retries++; return route.fulfill({ contentType: "text/html", body: '<!doctype html><html><body><script>parent.postMessage({type:"gear5-viewer",state:"ready"},location.origin)</script></body></html>' }); });
  await dialog.getByRole("button", { name: "Try again" }).click();
  await expect(dialog.locator(".gear-model-viewport")).toHaveAttribute("data-phase", "ready");
  expect(retries).toBe(1);
  await dialog.getByRole("button", { name: "Close", exact: true }).click();
  const poster = page.locator(".gear-model-poster img");
  expect(await poster.evaluate((el) => getComputedStyle(el).animationName)).toBe("none");
});

test("untrusted messages cannot complete the model load", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("theme", "dark"));
  await page.route("**/gear5-viewer.html", (route) => route.fulfill({ contentType: "text/html", body: "<!doctype html><html><body>Waiting</body></html>" }));
  await page.goto("/#shell");
  await page.getByRole("button", { name: "Explore in 3D" }).click();
  await page.evaluate(() => window.postMessage({ type: "gear5-viewer", state: "ready" }, location.origin));
  await expect(page.locator(".gear-model-viewport")).toHaveAttribute("data-phase", "loading");
  await page.getByRole("button", { name: "Close", exact: true }).click();
  await expect(page.locator("iframe")).toHaveCount(0);
});
