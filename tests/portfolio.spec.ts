import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { beyond, faq, profile, projects, skills } from "../src/data/profile";
import { evidenceFor } from "../src/lib/skill-evidence";
import { run } from "../src/lib/shell-commands";
import { serializeJsonLd } from "../src/lib/seo";

async function openPalette(page: Page) {
  await page.getByRole("button", { name: /^Open command palette/ }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
}

async function jump(page: Page, section: string) {
  await openPalette(page);
  await page.getByRole("combobox").fill(section);
  await page.getByRole("option", { name: section, exact: true }).click();
  await expect.poll(async () => page.locator(`#${section.toLowerCase()}`).evaluate((el) => Math.round(el.getBoundingClientRect().top))).toBeLessThan(150);
}

test("command parsing and evidence stay valid when project titles change", () => {
  expect(run("theme dark").action).toEqual({ type: "theme", value: "dark" });
  expect(run("open __proto__").action).toBeUndefined();
  expect(run("open constructor").action).toBeUndefined();
  expect(evidenceFor("BullMQ")[0].id).toBe("exp-0");
  expect(evidenceFor("WebSockets")).toEqual([]);
  const original = projects[0].title;
  try {
    projects[0].title = "Renamed project";
    expect(evidenceFor("JWT/OAuth 2.0").find((entry) => entry.id === projects[0].id)?.label).toBe("Renamed project");
  } finally { projects[0].title = original; }
  const dangerous = { text: "</script><script>alert(1)</script>" };
  expect(serializeJsonLd(dangerous)).not.toContain("<");
  expect(JSON.parse(serializeJsonLd(dangerous))).toEqual(dangerous);
});

test("prerender includes the complete page and matching structured data", async ({ request }) => {
  const response = await request.get("/");
  expect(response.ok()).toBeTruthy();
  const html = await response.text();
  expect(html).not.toContain("<!--app-outlet-->");
  expect(html).toContain('id="boot" aria-hidden="true" data-nosnippet');
  expect(html.match(/<h1\b/g)).toHaveLength(1);
  expect(html.match(/<h2\b/g)).toHaveLength(8);
  const schemas = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) => JSON.parse(match[1]));
  expect(schemas.find((schema) => schema["@type"] === "FAQPage").mainEntity).toEqual(faq.map((entry) => ({ "@type": "Question", name: entry.q, acceptedAnswer: { "@type": "Answer", text: entry.a } })));
  expect(schemas.find((schema) => schema["@graph"])["@graph"][0].name).toBe(profile.name);
  expect(html.match(/multi-tenant SMS platform/g)).toHaveLength(1);
});

test("404 renders immediately without the application or loader", async ({ page, request }) => {
  const html = await (await request.get("/404.html")).text();
  expect(html).toContain('name="robots" content="noindex"');
  expect(html).not.toMatch(/type="module"|id="boot"|FAQPage|rel="canonical"/);
  await page.goto("/404.html");
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Back to home" })).toBeVisible();
  await expect(page.locator("html")).not.toHaveClass(/booting/);
});

test("opening finishes without waiting for application scripts", async ({ page }) => {
  await page.route(/\/assets\/.*\.js$/, (route) => route.abort());
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator("#boot")).toHaveCount(0, { timeout: 4000 });
  await expect(page.locator("html")).not.toHaveClass(/booting/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(profile.name);
});

test("opening dismisses on first interaction", async ({ page }) => {
  // Freeze JS timers so an automatic timeout cannot masquerade as successful dismissal.
  await page.clock.install();
  await page.clock.pauseAt(new Date());
  await page.goto("/");
  await expect(page.locator("html")).toHaveClass(/booting/);
  await expect(page.locator("#boot")).toHaveCSS("pointer-events", "none");
  await page.keyboard.press("Tab");
  await expect(page.locator("#boot")).toHaveCount(0);
  await expect(page.locator("html")).not.toHaveClass(/booting/);
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
});

test("saved motion-off skips the opening", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("motion", "off"));
  await page.goto("/");
  await expect(page.locator("#boot")).toHaveCount(0);
  await expect(page.locator("html")).not.toHaveClass(/booting/);
});

test("hero keeps a composed static fallback, native links, and no removed controls", async ({ page }, info) => {
  if (info.project.name === "mobile") await page.setViewportSize({ width: 820, height: 1180 });
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  // Exercise unsupported graphics deliberately, independently of the CI graphics driver.
  await page.addInitScript(() => {
    const width = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, "width")!;
    Object.defineProperty(HTMLCanvasElement.prototype, "width", {
      ...width,
      set: function (this: HTMLCanvasElement, value: number) {
        if (this.classList.contains("hero-scene-still")) Reflect.set(window, "heroStaticBuilds", (Reflect.get(window, "heroStaticBuilds") ?? 0) + 1);
        width.set!.call(this, value);
      },
    });
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type: string, options?: object) {
      return type === "webgl2" ? null : original.call(this, type, options);
    } as typeof original;
  });
  await page.goto("/#top");
  const portrait = page.locator(".hero-scene");
  await expect(portrait).toHaveAttribute("data-renderer", "static");
  await expect(portrait).toBeVisible();
  await page.waitForTimeout(350); // includes the old redundant 180ms initial resize rebuild
  expect(await page.evaluate(() => Reflect.get(window, "heroStaticBuilds"))).toBe(1);
  const image = portrait.locator("img");
  await expect(image).toHaveAttribute("draggable", "false");
  await expect(portrait).toHaveCSS("user-select", "none");
  expect(await image.evaluate((el) => el.dispatchEvent(new DragEvent("dragstart", { bubbles: true, cancelable: true })))).toBe(false);
  await expect(portrait.getByRole("button")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /motion on|motion off|show original photo|show signal portrait/i })).toHaveCount(0);
  await expect(page.getByText("View photo", { exact: true })).toHaveCount(0);
  await expect(page.getByRole("link", { name: /Download résumé/ })).toHaveAttribute("href", profile.resume);
  await expect(page.getByRole("link", { name: /^Email/ })).toHaveAttribute("href", `mailto:${profile.email}`);
  expect(await portrait.locator(".hero-scene-still").evaluate((el: HTMLCanvasElement) => {
    const pixels = el.getContext("2d")!.getImageData(0, 0, el.width, el.height).data;
    return pixels.some((value, i) => i % 4 !== 3 && value > 100);
  })).toBe(true);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(portrait).toHaveAttribute("data-renderer", "static");
  await expect(page.locator(".hero-editorial")).toHaveAttribute("data-scene-running", "false");
  expect(errors).toEqual([]);
});

test("terminal commands survive first interaction and clear stays clear", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await page.locator("#shell").scrollIntoViewIfNeeded();
  const input = page.getByRole("textbox", { name: "Terminal command" });
  await input.fill("whoami");
  await input.press("Enter");
  await expect(page.getByRole("log")).toContainText(profile.name);
  await input.fill("clear");
  await input.press("Enter");
  await page.waitForTimeout(850); // covers the old startup timer race
  await expect(page.getByRole("log")).toBeEmpty();
  await input.fill("<script>alert(1)</script>");
  await input.press("Enter");
  await expect(page.getByRole("log")).toContainText("command not found");
  await input.fill("constructor argument");
  await input.press("Tab");
  await input.press("Enter");
  expect(errors).toEqual([]);
});

test("evidence navigation reveals projects hidden by a filter", async ({ page }) => {
  await page.goto("/");
  await jump(page, "Projects");
  await page.getByRole("group", { name: "Filter by technology" }).getByRole("button", { name: "Redis", exact: true }).click();
  await expect(page.locator("#project-1")).toBeHidden();
  await jump(page, "Skills");
  await page.locator("#skills").getByRole("button", { name: "Express", exact: true }).click();
  await page.locator("#skills").getByRole("link", { name: "OAuth 2.0 + PKCE, built from scratch" }).click();
  await expect(page.locator("#project-1")).toBeVisible();
  await expect(page.getByRole("group", { name: "Filter by technology" }).getByRole("button", { name: "All", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => page.locator("#project-1").evaluate((el) => Math.abs(el.getBoundingClientRect().top))).toBeLessThan(150);
  await expect(page.locator("html")).not.toHaveClass(/jump-instant/);
});

test("deep links and palette navigation land on the requested section", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/#contact");
  await expect(page.locator("#boot")).toHaveCount(0);
  await expect.poll(() => page.locator("#contact").evaluate((el) => Math.abs(el.getBoundingClientRect().top))).toBeLessThan(150);
  await jump(page, "Skills");
  await jump(page, "Education");
  expect(errors).toEqual([]);
});

test("skills preserve the toolkit and expose real work through keyboard selection", async ({ page }) => {
  await page.goto("/#skills");
  const section = page.locator("#skills");
  await expect(section.locator(".skills-category")).toHaveCount(skills.length);
  await expect(section.locator(".skills-token")).toHaveCount(skills.flatMap((group) => group.items).length);
  const express = section.getByRole("button", { name: "Express", exact: true });
  await express.focus();
  await express.press("Space");
  await expect(express).toHaveAttribute("aria-pressed", "true");
  await expect(section.getByRole("status")).toContainText("Express selected");
  await expect(section.getByRole("link", { name: "OAuth 2.0 + PKCE, built from scratch" })).toBeVisible();
  await expect(express).toBeFocused();
  const accessibility = await new AxeBuilder({ page }).include("#skills").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(accessibility.violations.map((entry) => entry.id)).toEqual([]);
  await express.press("Space");
  await expect(express).toHaveAttribute("aria-pressed", "false");
  await expect(section.getByRole("status")).toContainText("Choose a skill");
  const sockets = section.getByRole("button", { name: "WebSockets", exact: true });
  await sockets.click();
  await expect(section.getByText("Part of my toolkit. No featured work is tagged with this technology yet.", { exact: true }).filter({ visible: true })).toBeVisible();
});

test("skills resolve aliases and technologies selected from experience", async ({ page }) => {
  await page.goto("/#experience");
  await page.locator("#exp-0").getByRole("button", { name: "Linux", exact: true }).click();
  const section = page.locator("#skills");
  await expect(section.getByRole("button", { name: "Linux (Arch)", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(section.getByRole("link", { name: "Nest Nepal (NestSMS)", exact: true })).toBeVisible();
  await page.locator("#exp-1").getByRole("button", { name: "SimpleJWT", exact: true }).click();
  await expect(section.getByRole("link", { name: "Education Management Information System (team project)", exact: true })).toBeVisible();
  await section.getByRole("button", { name: "Clear selected skill" }).click();
  await expect(section.getByRole("status")).toContainText("Choose a skill");
});

test("skills map pauses offscreen and honors reduced motion", async ({ page }) => {
  await page.goto("/#skills");
  const workbench = page.locator(".skills-workbench");
  const beam = page.locator(".skills-beam-pulse").first();
  await page.locator(".skills-map").scrollIntoViewIfNeeded();
  await expect(workbench).toHaveAttribute("data-running", "true");
  await expect(beam).toHaveCSS("animation-name", "skills-beam");
  await page.locator("#contact").scrollIntoViewIfNeeded();
  await expect(workbench).toHaveAttribute("data-running", "false");
  await expect(beam).toHaveCSS("animation-name", "none");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.locator(".skills-map").scrollIntoViewIfNeeded();
  await expect(workbench).toHaveAttribute("data-running", "false");
  await expect(beam).toHaveCSS("animation-name", "none");
});

test("section entrances replay after scrolling away and navigating back", async ({ page }) => {
  await page.goto("/#skills");
  const heading = page.locator("#skills-h");
  const line = heading.locator(".h2-line");
  await expect(heading).toHaveClass(/is-visible/);
  await expect(line).toHaveCSS("transform", "none");
  const intro = page.locator(".skills-intro");
  await expect(intro).toHaveCSS("transform", "none");
  await intro.evaluate((el) => {
    el.dataset.classChanges = "0";
    new MutationObserver(() => { el.dataset.classChanges = String(Number(el.dataset.classChanges) + 1); }).observe(el, { attributes: true, attributeFilter: ["class"] });
    window.scrollTo({ top: scrollY + el.getBoundingClientRect().bottom + 10, behavior: "instant" });
  });
  await page.waitForTimeout(800); // a stopped scroll near the edge must not trigger a reveal/reset loop
  await expect(intro).toHaveAttribute("data-class-changes", "0");
  await line.evaluate((el) => {
    el.dataset.entrances = "0";
    el.addEventListener("transitionrun", () => { el.dataset.entrances = String(Number(el.dataset.entrances) + 1); });
  });
  await page.locator("#contact").scrollIntoViewIfNeeded();
  await expect(heading).not.toHaveClass(/is-visible/);
  await jump(page, "Skills");
  await expect(heading).toHaveClass(/is-visible/);
  await expect.poll(() => line.getAttribute("data-entrances")).not.toBe("0");
  await expect(line).toHaveCSS("transform", "none");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(line).toHaveCSS("transition-duration", "0s");
  await expect(line).toHaveCSS("transform", "none");
});

test("nautical chapter artwork follows scroll progress and becomes static with reduced motion", async ({ page }) => {
  await page.goto("/#about");
  await expect(page.locator(".chapter-cue")).toHaveCount(8);
  const cue = page.locator("#about .chapter-cue");
  await cue.evaluate((el) => window.scrollTo({ top: scrollY + el.getBoundingClientRect().top - innerHeight * 0.65, behavior: "instant" }));
  const progress = () => cue.evaluate((el) => Number.parseFloat(el.style.getPropertyValue("--chapter-progress")));
  await expect.poll(async () => { const p = await progress(); return p > 0.1 && p < 0.9; }).toBeTruthy();
  const before = await progress();
  await page.evaluate(() => window.scrollBy({ top: innerHeight * 0.2, behavior: "instant" }));
  await expect.poll(progress).toBeGreaterThan(before + 0.1);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(() => cue.evaluate((el) => el.style.getPropertyValue("--chapter-progress"))).toBe("");
  await expect(cue.locator(".chapter-mark-trace")).toHaveCSS("stroke-dashoffset", /^(?:0(?:px|%)?|calc\(0px\))$/);
});

test("project maps unfold while their anchors and controls stay usable", async ({ page }) => {
  await page.goto("/#projects");
  const map = page.locator("#project-0[data-reveal='map']");
  await map.scrollIntoViewIfNeeded();
  await expect(map).toHaveClass(/is-visible/);
  await expect(map.locator("article")).toHaveCSS("clip-path", "inset(0px 0px 0%)");
  const button = page.locator("#project-1").getByRole("button", { name: "Open case study", exact: true });
  await button.click();
  await expect(page.locator("#project-1").getByRole("button", { name: "Close case study", exact: true })).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator("#case-1")).toBeVisible();
});

test("shore-leave cards preserve interests and support desktop and keyboard controls", async ({ page }) => {
  await page.goto("/#beyond");
  const section = page.locator("#beyond");
  await expect(section.getByRole("article")).toHaveCount(beyond.length);
  for (const interest of beyond) {
    await expect(section.getByRole("heading", { name: interest.title, exact: true })).toHaveCount(1);
    await expect(section.getByText(interest.text, { exact: true })).toHaveCount(1);
  }
  const layouts = section.getByRole("group", { name: "Desktop layout" });
  const focus = layouts.getByRole("button", { name: "Focus", exact: true });
  await focus.focus();
  await focus.press("Space");
  await expect(focus).toHaveAttribute("aria-pressed", "true");
  await expect(layouts.getByRole("button", { name: "Tiled", exact: true })).toHaveAttribute("aria-pressed", "false");
  await expect(section.locator(".shore-desktop")).toHaveAttribute("data-layout", "focus");
  await expect(section.locator(".shore-window-editor")).toHaveCSS("opacity", "0.15");
  const lighting = section.getByRole("button", { name: "Change keyboard lighting", exact: true });
  await lighting.click();
  await expect(section.getByRole("status")).toHaveText("Ocean keyboard lighting");
  await expect(section.locator(".shore-keyboard-scene")).toHaveAttribute("data-lighting", "1");
  await lighting.press("Space");
  await expect(section.getByRole("status")).toHaveText("Coral keyboard lighting");
  await expect(section.getByRole("link", { name: "Find me on GitHub" })).toHaveAttribute("href", profile.github);
  await section.getByRole("link", { name: "Explore my toolkit" }).click();
  await expect.poll(() => page.locator("#skills").evaluate((el) => Math.abs(el.getBoundingClientRect().top))).toBeLessThan(150);
});

test("shore-leave tilt resets for keyboard focus and reduced motion", async ({ page }, testInfo) => {
  await page.goto("/#beyond");
  const card = page.locator(".shore-terminal .shore-card");
  if (testInfo.project.name === "desktop") {
    await page.locator(".shore-terminal").hover({ position: { x: 24, y: 24 } });
    await expect.poll(() => card.evaluate((el) => el.style.getPropertyValue("--shore-rx"))).not.toBe("");
    await page.getByRole("button", { name: "Stacked", exact: true }).focus();
    await expect.poll(() => card.evaluate((el) => el.style.getPropertyValue("--shore-rx"))).toBe("");
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(card).toHaveCSS("transform", "none");
  await expect(page.locator(".shore-bike-wheel").first()).toHaveCSS("animation-name", "none");
});

test("reduced motion avoids rich effects and dialog animations", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const requested: string[] = [];
  page.on("request", (request) => requested.push(request.url()));
  await page.goto("/");
  await jump(page, "Contact");
  await expect(page.locator("#boot")).toHaveCount(0);
  await page.locator("footer").scrollIntoViewIfNeeded();
  await openPalette(page);
  expect(await page.getByRole("dialog").evaluate((el) => getComputedStyle(el).animationName)).toBe("none");
  expect(requested.filter((url) => /\/(sand|StarBorder|ClickSpark|StackWheel)-/.test(url))).toEqual([]);
  // The footer retains its complete water artwork, drawn once without animation.
  await expect(page.locator("[data-footer-sea]")).toHaveAttribute("data-sea-state", "static");
  await expect(page.locator("[data-footer-sea]")).toHaveAttribute("data-sea-running", "false");
});

test("terminal color radios work with arrow keys", async ({ page }) => {
  await page.goto("/#about");
  const brass = page.getByRole("radio", { name: "Brass terminal colour" });
  await brass.focus();
  await brass.press("ArrowRight");
  const coral = page.getByRole("radio", { name: "Coral terminal colour" });
  await expect(coral).toBeFocused();
  await expect(coral).toHaveAttribute("aria-checked", "true");
  await expect(brass).toHaveAttribute("tabindex", "-1");
});

test("clipboard feedback reflects failure and success", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, "clipboard", { value: { writeText: () => Promise.reject(new Error("denied")) }, configurable: true }));
  await page.goto("/#contact");
  await page.locator("footer").getByRole("button", { name: `Copy email address ${profile.email}` }).click();
  await expect(page.getByText("Couldn't copy.", { exact: false })).toBeVisible();
  await expect(page.locator("footer").getByRole("status").first()).toBeEmpty();
  await page.evaluate(() => Object.defineProperty(navigator, "clipboard", { value: { writeText: () => Promise.resolve() }, configurable: true }));
  await page.locator("footer").getByRole("button", { name: `Copy email address ${profile.email}` }).click();
  await expect(page.locator("footer").getByRole("status").first()).toHaveText("Email copied");
  await expect(page.getByText("Email copied to clipboard", { exact: true })).toBeVisible();
});

test("optional chunk failures preserve the page and its controls", async ({ page }, info) => {
  await page.route(/\/(StarBorder|ClickSpark|StackWheel|hero-portrait)-[^/]+\.js$/, (route) => route.abort());
  await page.goto("/");
  if (info.project.name === "mobile") await expect(page.locator(".hero-scene")).toHaveCount(0);
  else {
    await expect(page.locator(".hero-scene")).toHaveAttribute("data-renderer", "fallback");
    await expect(page.locator(".hero-static-photo img")).toBeVisible();
  }
  await page.getByRole("region", { name: "Tech stack" }).scrollIntoViewIfNeeded();
  await expect(page.getByRole("heading", { name: profile.name, exact: true })).toHaveCount(1);
  await expect(page.getByRole("link", { name: "Download résumé", exact: true })).toBeVisible();
  await openPalette(page);
});

test("wheel pauses while its keyboard target has focus", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === "mobile", "desktop keyboard focus behavior");
  await page.goto("/");
  const wheel = page.getByLabel("Tech stack wheel. Use the left and right arrow keys to turn it.");
  await page.getByRole("region", { name: "Tech stack" }).scrollIntoViewIfNeeded();
  await wheel.focus();
  await wheel.press("ArrowRight");
  const rotation = await wheel.locator(".wheel-ring").getAttribute("style");
  await page.waitForTimeout(6800); // exceeds the user hold and two autoplay ticks
  await expect(wheel.locator(".wheel-ring")).toHaveAttribute("style", rotation!);
});

test("both themes remain accessible at narrow widths", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  for (const theme of ["light", "dark"]) {
    await openPalette(page);
    await page.getByRole("combobox").fill(theme);
    await page.getByRole("option", { name: theme === "light" ? "Light" : "Dark", exact: true }).click();
    await page.setViewportSize({ width: 360, height: 800 });
    await page.evaluate(() => document.documentElement.classList.add("cv-off"));
    const express = page.locator("#skills").getByRole("button", { name: "Express", exact: true });
    if (await express.getAttribute("aria-pressed") !== "true") await express.click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
    const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    expect(result.violations.map((entry) => ({ id: entry.id, nodes: entry.nodes.map((node) => node.target) }))).toEqual([]);
  }
});

test("content stays readable without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:4174/");
  await expect(page.locator("#boot")).toBeHidden();
  await expect(page.locator("#skills .skills-token")).toHaveCount(skills.flatMap((group) => group.items).length);
  await expect(page.locator("#beyond article")).toHaveCount(beyond.length);
  await expect(page.getByRole("button", { name: "Change keyboard lighting", exact: true })).toBeHidden();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(profile.name);
  await expect(page.locator(".hero-scene-fallback")).toBeVisible();
  await expect(page.locator(".hero-static-photo img")).toBeVisible();
  await expect(page.locator("details")).toHaveCount(faq.length);
  await page.locator("#projects").scrollIntoViewIfNeeded();
  await expect(page.locator("#case-1")).toBeVisible();
  expect(await page.locator(".idx-desc").first().evaluate((el) => getComputedStyle(el).webkitLineClamp)).toBe("none");
  await context.close();
});
