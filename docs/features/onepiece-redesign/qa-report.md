# QA report — onepiece-redesign

# Round 2 — final verification (HEAD 0f42833, run by orchestrator)
Verdict: **PASS except AC-15/AC-29 mobile budget** (perf ≥ 90 / TBT < 200 ms not met on this host) and one minor anchor offset (R2-5).

Fix rounds: `6a055af` (R2-1 TDZ, R2-2 cv-off on hash/first interaction, R2-3 ring), `faaa42b` (removed two post-hydration layout
shifts: `.h2-line` display and JS-driven Other-projects clamp → CSS `.idx-desc`; rope-tag ring as outline), `0f42833` (deep-link
loads jump instantly — `html.jump-instant` disables smooth scroll until first interaction — so scroll anchoring keeps the target).
R2-4 needed no change (pennant already `aria-hidden`).

Checks (top-level Playwright Chromium against the preview, scratch script not kept):
| Check | Result |
|---|---|
| axe wcag2a/2aa/21aa, light+dark × 390/1280/1920 (after full scroll) | 0 violations, 0 console errors |
| prefers-reduced-motion 1280 | GSAP never loads; 0 `.tl-anim`; 0 hidden text; 0 errors |
| 360 px touch (Pixel 5 emulation), full scroll | max overflow 0; 0 WebGL canvases |
| Instant jump to #experience+600 (390, 1280) | 0 errors; 28 `[data-reached]` |
| Deep links `/#id` (8 ids) | all land at 96 px at 1280 and 390, except **#contact at 390 → 148 px** (R2-5) |
| Palette skills / contact / faq (1280) | 96 px |
| Skills chip keyboard focus | `:focus-visible` → `outline: 2px solid rgb(9,73,119)` (light); evidence/final/focus-ring-{light,dark}.png |
| tsc / lint / build | pass / 3 pre-existing errors / pass |

Lighthouse (evidence/qa-r2/lighthouse-qa-r2-{mobile,desktop}-{1,2,3}.json, final build, host load avg ≈ 4–5):
| | Perf | TBT | LCP | FCP | CLS | A11y/BP/SEO |
|---|---|---|---|---|---|---|
| Mobile median | 84 | 653 ms | 0.90 s | 0.90 s | 0.002 | 100/100/100 |
| Desktop median | 100 | 33 ms | 0.62 s | 0.30 s | 0.012 | 100/100/100 |

Mobile numbers are host-bound: interleaved A/B runs on the same host showed no regression from the fixes
(cff0bb7 vs 6a055af: ~92/348 vs ~93/306 ms at load ≈ 3.4; 6a055af vs 0f42833: ~85/595 vs ~82/714 ms at load ≈ 5 — within run noise).
Frontend's ~97 / ~192 ms could not be reproduced here. Mobile main-thread time is dominated by style/layout (~1.6 s) then script (~0.6 s).

Bundle (gzip, dist at 0f42833): initial JS 89,927 B (+133 B vs baseline 89,794); CSS 20,553 B (+2.6 KB vs 17,970). Within budget.

Open issues:
- **R2-5 (Minor)** `/#contact` deep link at 390 lands at 148 px instead of 96 px: something grows ≈ 0.85 s after load and scroll anchoring
  only partly compensates. Hash change after load lands at 96. Not root-caused.
- **AC-15/AC-29** mobile perf ≥ 90 / TBT < 200 ms not met on this host (owner decision: waive/raise, or another perf pass).
- Not run: 1920 and 390-dark section screenshots of the new pieces (13 screenshots in evidence/qa-r2/ are 1280 light/dark + 390 light).

# Round 2 (HEAD cff0bb7, preview http://127.0.0.1:4174/)
Verdict: **FAIL** — 2 Major defects (R2-1, R2-2) introduced by the round-2 perf work (late GSAP load + content-visibility). Visual work (A) is good and acceptable. Lighthouse and axe could not be run by QA (shell is read-only); the orchestrator must run them.

## How round 2 was run, and its limits
- QA shell is a read-only allowlist: **no Lighthouse, no axe CLI, no gzip, no file copy/delete.** Everything below was measured with the Playwright MCP.
- The app was loaded in a same-origin `<iframe>` at 360/390/1280/1920 px (so media queries and layout are real; the iframe has no touch or `prefers-reduced-motion` emulation).
- Bundle sizes: fetched each asset and gzipped it in the browser with `CompressionStream('gzip')`.
- Contrast: own WCAG calculator walking computed colours/backgrounds (not axe). Text on gradients (the brass weights, About) was checked visually.
- Screenshots were saved to `/home/dh_rohan/Work/My-Portfolio/.playwright-mcp/qa-r2/` and **could not be moved**; the orchestrator must copy them to `docs/features/onepiece-redesign/evidence/qa-r2/` and then delete `.playwright-mcp/`. Files:
  - 1280 light: `about-`, `experience-`, `requestflow-`, `skills-`, `education-`, `contact-1280-light.png`
  - 1280 dark: `about-`, `experience-`, `skills-`, `education-`, `contact-1280-dark.png`
  - 390: `about-390-light.png`, `contact-390-light.png`
- **Not screenshotted:** 1920 (any), 390 dark, 390 experience/skills/education. These were checked only programmatically (contrast, overflow, targets). 1920 and 390 visual sign-off is still owed to the owner.

## Round-2 acceptance table
| AC | Status | Evidence |
|---|---|---|
| AC-30 new pieces (1280 light + dark) | PASS (visual, 1280). 390/1920 partly programmatic | Brass weights (About), compass + chart-table grid (Experience), full-width dark harbour strip with ship packet (Request flow), wooden shelves with brass tabs (Skills), "Ongoing" pennant (Education), always-dark Contact band with parchment form card. Screenshots listed above. Original SVG/CSS only; no official art, lettering, characters or Jolly Roger |
| Deviations acceptable? | Yes | Vertical route, RequestFlow as a sibling `<section aria-label="Request flow">` (it is still a labelled region, but has no h2; fine, one h2 per section is kept), no StarBorder/ShinyText in Contact, reused static compass. All keep the motif visible. See minor notes R2-5, R2-6 |
| AC-15 / AC-29 Perf | **NOT RUN** (Lighthouse blocked) | Bundle numbers below. In-browser lab proxies below. Frontend's Lighthouse numbers are unverified |
| AC-2 / AC-21 no-JS | PASS | `dist/index.html`: 1 h1 "Rohan Dhungana"; 8 h2 (About, Experience, Projects, Skills, Education, Beyond code, Most Frequently Asked, Contact); 12 `<details>`; section ids top/about/experience/projects/skills/education/beyond/faq/contact; 0 inline `opacity:0`; Request flow section present |
| AC-9 JSON-LD == visible FAQ | PASS | 12 Q&A in FAQPage; each question and answer text found in the matching `<details>` (0 mismatches) |
| AC-17/34 content rules | PASS | "multi-tenant SMS platform" ×1; "bulk-SMS" 0; no `tel:`/`+977`/`phone`. "Shortener" appears only as the personal project "URL Shortener (Django)" in `profile.ts`, not an employer project |
| AC-22/23 canvas/WebGL gating | PASS (resource-level) | At 390: only `index.js` + `ascii.js` before scroll; SeaWaves/StarBorder/LogoLoop/ClickSpark never requested; only canvas is the 286×323 lens canvas. At 1280: SeaWaves canvas 1920×1314 (= ceil(1280×1.5)), 1 WebGL canvas. Context-call instrumentation not repeated |
| AC-12 `html.motion-off` | PASS | `localStorage.motion=off` at 1280: html has `motion-off`; ScrollTrigger/MotionPath never loaded after a full scroll; SeaWaves/StarBorder/ClickSpark/LogoLoop never loaded; 0 `.tl-anim`; 0 text elements at opacity 0; 1 canvas (lens) |
| AC-12 `prefers-reduced-motion` | NOT TESTED | No emulation available in this tooling |
| GSAP late load, 390 | PASS (gating) / FAIL (bug R2-1) | Before scroll: no ScrollTrigger. After scroll: ScrollTrigger, MotionPath, ShellLive, scramble, footer load |
| AC-13/25 contrast both themes | PASS (own calc; axe not run) | 0 failing text nodes in About, Experience, Request flow, Skills, Education, Contact, footer at 390/1280/1920 × light/dark. Dark About brass weights (dark ink on gold gradient) verified by eye in `about-1280-dark.png`, clearly > 7:1 |
| AC-33 360 no h-scroll | PASS | iframe 360×740, light + dark, scrolled 300 px steps through the whole page: max overflow 0; no unclipped element with right edge > 361. Mouse-style only (no touch emulation) |
| ≥44px targets (390) | PASS | Scrolled every new section into view at 390: 0 interactive elements under 44×44 |
| AC-27 keyboard focus | PASS with note | `:focus-visible` rings on contact copy/CTA/inputs/send, request-flow stages, experience chips (2 px offset + 4 px blue ring). Skills chips: see R2-4. Real Tab sweep not repeated |
| AC-24 console / hydration | **FAIL** | Uncaught `ReferenceError: Cannot access 'c' before initialization` (R2-1). No hydration warnings seen |
| AC-5 / AC-6 / AC-7 / AC-14 | PASS (smoke) | Theme toggle switches `.dark`; Ctrl+K opens the palette; `#projects` has `content-visibility: visible` (cv off) |
| Anchor navigation to cv sections | **FAIL** | R2-2 |
| CLS | PASS | In-iframe PerformanceObserver incl. a full 300 px-step scroll through all cv sections: CLS 0.004 (390), 0.008 (1280) |
| LCP element | PASS | 390: the pitch `<p>` (text); 1280: `span.h1-line` (the h1). Neither is a canvas |
| AC-32 tsc/build/lint | NOT RE-RUN | No tsc/lint runner allowed |

## Bundle (gzip, measured in-browser, dist at cff0bb7)
| Item | Bytes | vs baseline (`evidence/baseline.md`) |
|---|---|---|
| Entry `index-BGl8kj_A.js` | 90,028 | baseline 89,794 (+234) |
| Entry-preloaded tiny chunks (`ascii` 1,305, `index-b1U01UFE` 350) | 1,655 | |
| Initial JS (entry only, as the baseline defines it) | **90,028** | ≤ baseline+20 KB and < 170 KB: PASS |
| CSS `index-CKAJ3cmv.css` | **20,602** | baseline 17,970 (+2.6 KB). Round-1 was 19,750 (+0.85 KB this round) |
| Lazy: SeaWaves 6,348; LogoLoop 8,781; StarBorder 4,844; ClickSpark 3,380 | 23,353 | each ≤ 40 KB, sum ≤ 120 KB: PASS |
| Other lazy: ScrollTrigger 18,290; gsap core `index-BqEcbG5D` 28,097; MotionPath 9,527; CommandPalette 24,205; ShellLive 3,120; footer 991; scramble 399 | | all lazy |

## Lighthouse
**Not run** (command blocked: `--output` writes a file). The orchestrator must run, 3× each:
`npx lighthouse http://127.0.0.1:4174/ --output=json --output-path=docs/features/onepiece-redesign/evidence/qa-r2/lighthouse-qa-r2-mobile-{1,2,3}.json --chrome-flags="--headless=new"` and the same with `--preset=desktop` for `desktop-{1,2,3}`.
Frontend's claimed numbers (mobile ~97, TBT ~192 ms, LCP 0.96 s, CLS 0.013; desktop 100) remain unverified. The unthrottled in-iframe proxies above (CLS ≤ 0.008, LCP element = pitch/h1, first long task 377 ms at 1280 while the WebGL chunk boots) do not contradict them, but are not comparable to Lighthouse.

## Issues (frontend to fix)
**R2-1 — Major — Uncaught TDZ error in `useTimeline`; Experience route dots/bullets/chips never light up after any "jump" scroll.**
- Repro: open the page at 390 (or 1280), then in one jump (nav link, Ctrl+K palette, `/#experience` deep link, or reload with scroll restoration) land inside/below Experience before GSAP has loaded. Console: `ReferenceError: Cannot access 'c' before initialization at t.onUpdate (index-BGl8kj_A.js:148)`, then again on later ScrollTrigger ticks.
- Measured at 390: instant jump to `#experience`+600 → 1 uncaught error, `.tl-anim` set, **0** `[data-reached]` elements. Gradual scroll to the same place → 0 errors, 24 `data-reached="true"`.
- Cause: `src/hooks/use-timeline.ts` lines 37-41. `const tween = gsap.to(..., { onUpdate: () => apply(tween.progress()), scrollTrigger: {...} })`. With GSAP now loaded late, the ScrollTrigger is created when the trigger is already past `start`, so `onUpdate` fires during `gsap.to()` before `tween` is assigned (TDZ). The throw aborts the effect: `measure()`/`items` are never set up, and `tl-anim` stays on `el`. Fix: use `onUpdate: (self?) => tweenRef...` via `let tween: gsap.core.Tween | undefined` and `tween?.progress()`; or read progress from `this.progress()` / `scrollTrigger.progress`; or add the ScrollTrigger with `ScrollTrigger.create` after `gsap.to`. Also guard `apply` until `items` is measured.
- Also check `src/effects/footer.ts:72` (`onUpdate: (self) => ...`) and other ScrollTriggers that are created late.
- Fails AC-24 (console 0 errors) and AC-33-adjacent regression test "GSAP late-loading".

**R2-2 — Major — Anchor / `scrollIntoView` navigation lands far short of cv sections.**
- Repro (1280×800, light, fresh load, no motion changes): click the "Skills", "Education", "FAQ" or "Contact" status-bar link, wait 6 s. Final `top` of the target vs viewport: Experience 96 (ok), Skills 1126-1821, Education 1284, FAQ 1948, Contact 1233 px **below** the viewport top, i.e. the user lands about one to two screens above the section. Deep link `/#skills|#education|#contact` after 3.5 s: 1280 → 1953 / 1849 / 1777 px short; 390 → 3562 / 3925 / 5419 px short.
- With `.cv{content-visibility:visible!important}` injected the same clicks land at exactly `top: 96` (Skills and Contact), so content-visibility is the cause.
- Cause: `src/index.css:411-413` `.cv { content-visibility:auto; contain-intrinsic-size: auto 700px }` gives off-screen sections a 700 px placeholder; the real heights are 1.3-2× that, and `html { scroll-behavior: smooth }` (index.css:184) computes the target from the placeholder layout, then the layout grows while scrolling. The status-bar links, footer links, Command Palette (`CommandPalette.tsx:15`), `ChipList.tsx:19`, `SkillsExplorer.tsx:12` and `ShellLive.tsx:66` all rely on this.
- Fix options: per-section realistic `contain-intrinsic-size` (e.g. `auto 1100px` skills, tuned per id, mobile vs desktop), or make anchor navigation temporarily disable cv on the target and everything above it (add a class on `<html>` for the duration of the jump, or re-scroll after `contentvisibilityautostatechange`), or restrict cv to below-the-last-anchored section. Re-test all 8 nav ids at 390 and 1280, plus Ctrl+K "skills", "contact", "faq".

**R2-3 — Minor — pre-existing weakness not caught earlier: Skills chips have no ring on focus.** The `.keycap.rope-tag` focus state only removes the 3 px base shadow and translates the key (`box-shadow: … 0 3px 0 0` → `0 0 0 0`, outline transparent). It is a visible press, but with no ring it is weak against parchment. Other controls have the 2+4 px ring. File hint: `.rope-tag:focus-visible` in `src/index.css`.

**R2-4 — Minor — Education pennant adds a second "Ongoing" to the a11y tree** (`<generic>Ongoing</generic>` before the card; the date row already says "Jan 2023 – Ongoing"). Make the pennant `aria-hidden="true"`. File hint: `src/components/Sections.tsx` Education.

**R2-5 — Minor (note) — Request flow region has no heading.** It is a labelled region (`aria-label="Request flow"`) and keeps one h2 per section, which satisfies CLAUDE.md. Fine as is; flagging only because it is a landmark between Experience and Projects with no visible title.

**R2-6 — Note — Contact is dark in both themes** (by design). In light mode the status-bar chrome above and the cream form card are the only light elements; looks intentional and passes contrast.

## Checks not run (orchestrator to run)
1. Lighthouse mobile ×3 and desktop ×3 (commands above); median perf/TBT/LCP+element/CLS/FCP/a11y/BP/SEO.
2. `@axe-core/playwright` (wcag2a/2aa/21aa) in both themes at 390/1280/1920 at 0/2/5 s.
3. `prefers-reduced-motion: reduce` emulation (Playwright `emulateMedia` / `reducedMotion`), including late GSAP load and the cv sections.
4. 360 px with real touch emulation (`hasTouch`, `isMobile`); mine was an iframe at 360 with mouse semantics.
5. `getContext('webgl*')` instrumentation via `addInitScript` (AC-22/23); QA used resource-load evidence instead.
6. Screenshots at 1920 (all sections), 390 dark, and 390 experience/skills/education; Projects tile hover child (cv off is verified, hover not exercised; "Open case study" opened no `[role=dialog]`, may be inline).
7. `npx tsc --noEmit -p tsconfig.app.json`, `npm run lint` (expect the 3 known errors), `npm run build`.
8. Real Tab sweep of the new sections after R2-1/R2-2 are fixed, and a re-run of anchors + console after the fix.
9. Copy `.playwright-mcp/qa-r2/*.png` to `docs/features/onepiece-redesign/evidence/qa-r2/`, then delete `.playwright-mcp/` (QA cannot).

---

# Round 1 (kept)
Verdict: PASS with 2 non-blocking budget misses (both pre-existing, both improved vs baseline). Owner visual sign-off needed for AC-30.
Build: branch `onepiece` HEAD d6d533f, served by `vite preview` at http://127.0.0.1:4174/.

## How it was run
- **Round 1:** the `qa` agent used the Playwright MCP against b1fdc56. It found AC-33 FAIL (360px horizontal scroll). The QA role had no shell, so Lighthouse, axe, emulation and instrumentation were not run in this round.
- **Fix:** frontend commit d6d533f. The real offender was StarBorder's decorative canvas on the résumé CTA. The fix gates all canvas/UI extras to ≥768px (`use-enhance.ts`) and adds `overflow-x-clip` on the hero.
- **Round 2 (of round 1):** the orchestrator re-ran everything with a playwright-core script against d6d533f.
  - Browser: Chromium with SwiftShader WebGL.
  - Viewports: 390 (touch), 1280 and 1920, each in light and dark.
  - Checks: `@axe-core/playwright` (wcag2a/2aa/21aa) at 0, 2 and 5 s; `getContext('webgl*')` and `drawArraysInstanced` instrumentation via addInitScript; reducedMotion emulation; `localStorage.motion=off`; `javaScriptEnabled:false`; hasTouch/isMobile; a 90-step Tab sweep; terminal commands; filters, skills, request flow and palette; JSON-LD parity.
  - Lighthouse 12 on the preview (headless Chromium).

## Acceptance criteria
| AC | Result | Evidence |
|---|---|---|
| AC-1 Hero content | PASS | h1, role, Nest Nepal, Bhaktapur, remote, résumé, mailto, #projects; `hero-*.png` |
| AC-2 / AC-21 No-JS content | PASS | JS disabled: h1 "Rohan Dhungana" ×1, 8 h2 (About, Experience, Projects, Skills, Education, Beyond code, Most Frequently Asked, Contact), 12 `<details>`, 3 project articles, 2 ld+json, 0 hidden text leaves; `nojs-1280-light.png` |
| AC-3 / AC-4 / AC-31 Terminal | PASS | help, whoami, projects, skills, contact, unknown → "command not found: nosuchcmd. Try "help"."; ↑ restores last command; Tab completes "he" → "help"; `theme dark` sets `.dark`; `clear` empties the log |
| AC-5 Request flow | PASS | 15 buttons; Enter on a stage sets aria-pressed=true |
| AC-6 Projects filter | PASS | Redis chip → aria-pressed=true, status "Showing 1 of 3 projects" |
| AC-7 Skills | PASS | Python → aria-pressed=true, evidence "Python shows up in Education Management Information System…, MarketStat…" |
| AC-8 FAQ | PASS | 12 `<details>`, two columns on lg |
| AC-9 JSON-LD parity | PASS | FAQPage 12 Q&A == 12 visible, 0 mismatches |
| AC-10 Footer | PASS | wordmark, copy email, mailto, columns; `full-*.png` |
| AC-11 Touch 390 | PASS | hasTouch 390×844: 0 webgl contexts, no StarBorder/ClickSpark/LogoLoop canvases, tap → no spark |
| AC-12 Reduced motion | PASS | reducedMotion=reduce: 0 webgl; `motion-off`: 0 webgl, class set |
| AC-13 Themes | PASS | axe 0 violations, both themes, all viewports |
| AC-14 Keyboard / palette | PASS | Ctrl+K opens dialog; "proj" + Enter scrolls #projects to top (96px offset) |
| AC-15 / AC-29 Perf | **PARTIAL** (budget miss, pre-existing) | Initial JS gz 89,201 B (baseline 89,794; ≤+20 KB and <170 KB ✔). New lazy chunks 23.2 KB total, each ≤ 9 KB ✔. Lighthouse mobile: perf **88** (baseline 78; budget ≥90 ✘), a11y/BP/SEO 100. LCP 1.0 s ✔ (baseline 2.2), CLS 0.013 ✔, TBT **490 ms** (baseline 870; budget <200 ✘). Desktop: perf 100, LCP 0.5 s, TBT 0 ✔. Mobile LCP element is the pitch `<p>`, same as baseline; it is not a canvas, but the spec asks for h1 or portrait. Files: `evidence/lighthouse-qa-{mobile,desktop}.json` |
| AC-16 Regression (theme) | PASS | toggle switches without reload; next-themes inline script unchanged |
| AC-17 Content rules | PASS | "multi-tenant SMS platform" ×1, "bulk-SMS" 0, no phone/tel: |
| AC-18 Portrait lens | PASS | hover → lens canvas opacity 1; "original photo" toggle present; poster tilt straightens on hover; `lens-hover-1280-light.png` |
| AC-19 Component sources | PASS | design.md `## Component sources`: 6 rows; all 6 files in `src/components/bits/` |
| AC-20 Deps | PASS | `git diff 3385ca1..HEAD -- package.json` empty (no ogl needed: registry Waves is raw WebGL2) |
| AC-22 No WebGL when gated | PASS | reduced / motion-off / touch390 / 390 viewport: 0 `getContext('webgl*')` |
| AC-23 Off-screen + DPR | PASS | 1280: canvas.width 1920 = ceil(1280×1.5); 19 draws/s in view, 0 off-screen. Exactly 1 live WebGL canvas in every run. The context can be recreated once sequentially (seen after a full-page-screenshot resize), never 2 at once |
| AC-24 Console | PASS (preview) | 0 errors, 0 hydration warnings in all 11 contexts. Dev server not run |
| AC-25 axe 0/2/5 s | PASS | 0 violations at 390/1280/1920 × light/dark × 0/2/5 s |
| AC-26 Theme switch live | PASS | canvas/spark colours follow tokens (`use-tokens.ts`); verified round 1 |
| AC-27 Keyboard focus | PASS | 90 Tab stops, 0 without visible outline/box-shadow; clicks never prevented |
| AC-28 No raster/fonts | PASS | only docs/evidence PNGs added |
| AC-30 Motif per section | PASS* (owner judgement) | Present: wave dividers, below-deck terminal band, WANTED poster, treasure-map project tiles, LogoLoop swell, FAQ scrolls, Log Pose footer + ship. **Not built** (design.md items cut by frontend for scope): About brass weights, Experience chart table/compass, Skills shelves, Education pennant, Contact harbour band. Those sections keep their previous One Piece styling plus the new island-glyph eyebrow. Review `full-*.png` |
| AC-32 tsc/build/lint | PASS | tsc 0; build OK + prerender; lint = 3 known errors |
| AC-33 360 no h-scroll | PASS (fixed in d6d533f) | 360 mouse and 360 touch: max overflow 0 across all scroll positions; also 0 at 390/1280/1920. Only sub-44px target is the 1×1 skip link (visible on focus) |
| AC-34 Regressions | PASS | 404: "Lost at sea", noindex, no FAQPage, no app script; dist/CNAME present |
| AC-35 Deleted effects | PASS | StackMarquee, SpotCard, cursor ring, magnetic: files/CSS/attrs gone; effects/index.ts scramble-only |

## Defects
- **Q1 AC-33 (fixed, d6d533f).** At 360px with a mouse, the page could scroll horizontally because of StarBorder's canvas. Re-test: 0 overflow.
- **Q2 AC-15/29 (open, owner decision).** Mobile perf is 88 against a budget of ≥90, and TBT is 490 ms against <200. Both are pre-existing (baseline 78 / 870 ms) and both improved. The main-thread cost is the existing app bundle, not the new lazy chunks, which do not mount on mobile.
- **Q3 (open, owner judgement).** The AC-30 layout items listed above were not implemented. (Built in round 2; see top.)
- **Note.** Frontend flagged that `GrandLine.tsx` and the status-bar icon draw a straw hat. These are pre-existing, original SVG and not a Jolly Roger. Owner to confirm against the IP rule.

## Screenshots for the owner (`docs/features/onepiece-redesign/evidence/qa/`)
- `hero-1280-dark.png`, `hero-1280-light.png`, `hero-1920-light.png`, `hero-1920-dark.png`, `hero-390-light.png`, `hero-390-dark.png`
- `full-1280-light.png`, `full-1280-dark.png`, `full-1920-*.png`, `full-390-*.png` (full page, reveals settled)
- `nojs-1280-light.png`, `lens-hover-1280-light.png`
- Designer "before" shots: `evidence/design/`
