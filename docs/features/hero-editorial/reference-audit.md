# Askane hero: live-renderer audit and implementation checkpoint

## Active task

The user requests a faithful reproduction of Askane's hero image area, all its effects and interactions, using the portfolio portrait. Research must finish before implementation. Remove the header/mobile motion toggle and the portrait's View photo control. Latest request supersedes the earlier small-lens/double-click-only/mobile-hidden variant. Do not deploy, push, or commit.

The user also requests continuation across context resets. Continue from this file and current workspace; do not restart the research or wait for another 'continue'. Account usage-limit restarts remain controlled by the application.

## Research completed

Inspected https://www.askane.agency/ in a real browser with its live WebGL renderer, rather than only its static software-renderer fallback. The live path was verified in headless Chromium by overriding only graphics capability detection in the research browser; public-site interactions and shaders ran normally. Reference scripts were read into /tmp for research only. No reference artwork or code should be shipped in the portfolio.

Evidence screenshots: `/tmp/askane-live-idle.png`, `askane-live-hover.png`, `askane-live-click.png`, `askane-live-double.png`, `askane-live-button.png`, `askane-live-scroll.png`, `askane-live-mobile.png`.

Reference script snapshots: `/tmp/askane-home-research.js`, `/tmp/askane-site-research.js`. Extracted class methods for inspection: `/tmp/askane-method-*.txt`. These are research inputs, not implementation files.

Observed behavior:

- The renderer fills the entire hero, including the background under the text. It is not confined to the portrait column.
- Fine square particles: background grid spacing 6.5 CSS px; portrait grid spacing 2.4 px. On narrow screens spacing scales by 1.25 and 1.35 respectively. Brightness controls point size/opacity. Particles subtly drift, twinkle, and carry occasional highlights.
- Entrance: particles assemble from scattered positions over 1.9 seconds. The lens appears after 60% of that entrance. Text entrance lasts approximately 2.7 seconds.
- Lens: desktop radius 150px, mobile radius 105px, magnification 1.12. It refracts, separates edge color channels, has directional highlights, a moving orange/pink rim and a soft shadow. Velocity stretches it by up to 12% along movement.
- Lens position follows the pointer with damping (approximately 0.24 per 60Hz frame). Scale uses a spring with overshoot, rather than a simple opacity fade.
- Outside the hero or after 2.6 seconds of inactivity, it returns to an automatic orbit around a focus point. Desktop focus is 67.5% width / 37% height, mobile focus 52% / 82%; orbit amplitudes 110px / 90px.
- Over links/buttons, the lens shrinks. Header navigation hides/freezes it. Pointer movement affects particles throughout the hero through a decaying and diffusing velocity field, strongest within a 150px neighborhood.
- CTA buttons have magnetic displacement: roughly 22% of horizontal pointer offset and 30% of vertical offset. Nearby background particles are attracted toward the hovered button.
- A non-touch pointer-down on noninteractive hero content causes a shock wave and adds a scale impulse to the lens. Wave speed approximately 720px/s, lifetime 1.8s, maximum displacement 7px on portrait particles / 24px on background particles.
- Double-click was tested live: exactly TWO normal pointer-down impacts; no dedicated double-click handler, no persistent photo/full-screen mode. Press-and-hold was tested: one impact, no repeated timer. Touch double-tap: zero impacts. Do not keep the old bespoke double-click pulse.
- The smooth image inside the lens includes warm anatomical guide lines and a golden-ratio spiral. Adapt guide placement to this portrait's features; keep the artwork itself original.
- Scroll progress across the hero sends particles upward/right with varying distance and fading opacity. The lens shrinks by the remaining scroll fraction. The scene stops drawing when offscreen.
- Mobile shows the portrait and an automatic smaller lens. Touch scrolling stays native; taps do not operate the lens or shock wave.
- The reference declines WebGL on software/unavailable graphics and shows a composed static artwork. Keep a robust equivalent fallback; do not force slow WebGL on visitors.

## Implementation plan (research phase is complete)

1. Replace the old coarse Canvas 2D SignalPortrait renderer with an independently written WebGL2 full-hero scene: fine point geometry, velocity field, lens shader, entrance and scroll breakup.
2. Use the existing portrait files unchanged. Compose a monochrome sharp texture with original guide overlays; no Askane assets.
3. Add a pure model/config module for deterministic spring, idle, click and layout tests. Make single click and double click follow the native pointer-down behavior above.
4. Mount the background scene on the entire Hero container. Remove its old SandField backdrop, view/photo button, old pulse UI/handlers, and half-column hit area. Keep factual copy and links.
5. Remove MotionToggle from StatusBar desktop and mobile. Hero animation is automatic, honoring the OS reduced-motion preference rather than being trapped by an old saved manual-off setting. Keep unrelated terminal/palette functionality unless removal is necessary.
6. Provide a composed static fallback on software/no-WebGL/reduced-motion, with no blank hero; retain no-JavaScript photo presentation. Mobile follows the new reference-based layout.
7. Test shader compilation/live browser rendering (using test-only capability mocking where needed), input area, pointer follow/idle/leave, single/double/hold/touch, button/nav interactions, entrance, scroll/offscreen/visibility, resize/DPR, fallback, both themes and mobile; run full project lint/build/regression suite.

## Completed checkpoint — 2026-12-07

Research and implementation are complete. The new modules are `src/lib/hero-scene-model.ts`, `src/effects/hero-portrait.ts` and `hero-portrait-shaders.ts`. Hero, SignalPortrait and StatusBar have been updated; the old small-lens renderer is removed. Existing portrait assets are unchanged. No deployment, push or commit occurred.

Validation completed:

- `npm run lint`: passed, zero warnings.
- `npm run build`: passed strict application/config type checks, client/SSR builds and prerendering.
- Complete Playwright run: 53 passed, 1 intentional desktop-only keyboard-wheel test skipped on mobile; 2.5 minutes. Both themes passed WCAG A/AA browser checks at 360px without horizontal overflow.
- Final live-graphics lifecycle checks: desktop and mobile passed, including actual shader compilation, entrance, idle lens, native single/double/hold/touch inputs, magnetic/control/navigation hover, inactivity, scroll dispersal, offscreen/document-visibility pausing, resize, both themes, OS reduced-motion round-trip, graphics loss and injected shader compilation failure.
- Additional targeted desktop/mobile checks passed for aborted hero effect chunks and no-JavaScript rendering. These preserve the CSS portrait/glass composition and native links.
- Visual review of live desktop/mobile screenshots in dark/light themes confirmed the fine square portrait and refractive glass. Light-theme halftone shading was corrected to preserve a positive portrait rather than a photographic negative.
- Image dragging/selection, removed controls, native résumé/email links and the wider portfolio behavior remain covered. `git diff --check` passed.

The graphics tests override capability detection only within their test browser to exercise WebGL on the software CI adapter. Production rejects software graphics and uses static artwork; real hardware frame-rate performance was not benchmarked in this headless environment. Do not claim pixel identity with different source artwork or identical behavior on unsupported graphics.

Latest production preview: http://localhost:4175/ (verified HTTP 200). Test logs are `/tmp/portfolio-final-tests.log` and `/tmp/portfolio-graphics-final.log`; screenshots are in ignored Playwright `test-results/`. The current architecture and fallback details are in `research.md` and README. Preserve prior unrelated workspace changes and QA artifacts.

## Follow-up completed — refresh, footer and terminal

The user requested stable hero placement on refresh, preservation of footer effects on phone/tablet, and a responsive Linux-style ship’s-log terminal.

- Refresh measurements showed the hero section stays at document top. Its WebGL text entrance was translating copy down by 24px; that transform is removed while opacity/blur entrances remain. Tests check fixed entrance keyframes, refresh geometry and deep links.
- Footer water no longer uses desktop/fine-pointer enhancement gates. It loads after idle near the footer on all viewport sizes. Reduced motion draws the complete ASCII sea once. Water still pauses offscreen and when the document is hidden, with touch release clearing the paddle influence. The compass is visible/animated on touch screens, mobile glyph sampling retains the matrix effect, and cloud filters are preserved.
- The ship’s-log terminal no longer uses negative mobile margins. `ShellPane.css` provides 16px phone gutters, bounded width, a monospaced Arch-style title/prompt, inline input and wrapping scrollback. ShellLive retains portfolio commands and adds draft-preserving history plus Ctrl+C/L/A/E/U/K behavior. Prompt/input stay on one line; no decorative command-chip toolbar or macOS-style dots remain.
- Production build and zero-warning lint passed. Final complete Playwright run: **59 passed, 1 intentional mobile skip** (desktop keyboard-wheel test), 2.9 minutes. This includes phone/tablet water/ship/sky/compass/glyph checks, reduced-motion preservation, refresh/deep links, terminal gutters/long output/shortcuts, actual hero shaders and both-theme accessibility at 360px. Final log: `/tmp/portfolio-responsive-final.log`.
- Production preview remains http://localhost:4175/. No push, commit or deployment.

## Reload sequence inspection completed

Reproduced the reported sequence with real page reloads from a 120px scroll offset. Before correction, `/` retained scrollY=120 after the opening; `/#top` skipped the opening and briefly restored that offset before its late anchor correction. The GPU renderer also deferred its entrance until the loader was already gone, exposing the static composition before resetting copy opacity.

Corrections: `index.html` treats `/#top` as home, coordinates the 2.5-second opening-exit phase, and corrects saved reload offsets under the opaque cover. The scroll correction is released on the first deliberate interaction, and normal native history restoration resumes after load/fonts settle. Capture listeners let opening dismissal run before application pointer handlers. `navigation.ts` excludes the home hash from delayed deep-link correction. `hero-portrait.ts` prepares the GPU canvas behind the cover and starts its entrance during the exit; late graphics arrive assembled without hiding visible copy for another entrance.

A before/after browser trace confirmed that a restored 120px offset is corrected while the cover is opaque and stays at zero throughout the reveal. Genuine section deep links, saved motion-off, OS reduced motion, no-JavaScript and failed application chunks retain their existing behavior.

Validation: zero-warning lint, strict production build/prerender, and the full Playwright suite passed: **67 passed, 1 intentional mobile skip**, 3.3 minutes. The suite includes saved-offset reloads on `/` and `/#top`, slow fonts with intentional scrolling, delayed graphics, opening input propagation, shaders, responsive terminal/footer, deep links and accessibility. Log: `/tmp/portfolio-reload-final.log`. Production preview remains http://localhost:4175/; nothing was published, pushed or committed.

## Final lens cleanup

The owner requested removal of the visible facial construction overlay. The shared sharp texture now contains only the monochrome portrait: all guide lines, labels, axes, circles, spiral and ratio annotations are removed from both live and static rendering. The glass, refraction, rim, highlights, magnification, interactions and smaller idle lens remain. Current visual evidence is in `evidence/lens-dark.png` and `evidence/lens-light.png`. This revision is prepared on `feat/portfolio-experience-refresh` for a pull request containing the current session’s portfolio work.

Final pre-PR validation after lens cleanup: zero-warning lint and strict production build passed; Playwright **67 passed, 1 intentional mobile skip** (3.3 minutes); npm audit reported **0 vulnerabilities**. Both clean-lens screenshots were visually inspected, with no browser errors. Historical generated QA captures remain local and are not part of the review branch.
