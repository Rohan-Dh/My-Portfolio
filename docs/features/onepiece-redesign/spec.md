# One Piece redesign — React Bits / 21st.dev interactive layer

> Historical redesign record. Current architecture, supported tooling, performance behavior, and verification commands are documented in the root README. Component names and QA statuses below describe the original redesign.
Status: approved
Approved by owner 2026-11-30 with defaults: Q1 yes (one lazy gated ogl hero background), Q2 no (no motion/framer-motion), Q3 21st.dev optional (MCP now connected), Q4 designer decides.
Slug: onepiece-redesign

## Request
Owner (verbatim): "use the components/mcp from react bits mcp, frontend design skill, google web guidance, 21st dev and redesign
the portfolio. keep the one piece theme and use the interesting components from the provided mcps. ... first let the pm generate
the plan and flow should go through design, frontend and qa."

Branch: `onepiece` (work in place; `redesign` and `main` untouched; never push or deploy unless the owner asks).

## Context (relevant existing code — real paths)
- Rules + commands: `CLAUDE.md`. Previous briefs (still binding where referenced below):
  - Theme brief "Grand Line": `docs/features/onepiece-redesign/theme-brief.md`
  - v2 spec with AC-1..AC-18, FAQ text and content rule: `docs/features/onepiece-redesign/spec-v2.md`.
- Page composition: `src/App.tsx` — StatusBar → Hero (incl. ShellPane) → StackMarquee → AboutNeofetch → Experience
  (RequestFlow + RouteTimeline) → ProjectsExplorer (ProjectTile/SpotCard, ProjectIndex) → SkillsExplorer → Education (Sections.tsx)
  → KeycapBeyond (GrandLine card) → Faq → Contact (Sections.tsx, Formspree) → SignalFooter; CommandPalette lazy.
- Content single source: `src/data/profile.ts` (`profile`, `sections`, `experience`, projects, skills, faq).
- Hero: `src/components/Hero.tsx`, `PortraitLens.tsx` (wanted poster + ASCII lens, `src/lib/ascii.ts`), `RoleCycler.tsx`, `Waves.tsx`
  (exports `Waves`, `ShipG` — custom SVG; NOTE name collides with React Bits `Waves`).
- Terminal: `ShellPane.tsx`, `ShellLive.tsx`, `src/lib/shell-commands.ts` (`wanted`, `gomu`, `set-sail` exist), `src/lib/neofetch.ts`.
- Global effects (fine pointer + motion only): `src/effects/index.ts` (magnetic `[data-magnetic]`, scramble `[data-scramble]`,
  cursor ring), `src/effects/scramble.ts`, `src/effects/footer.ts` (Log Pose needle, keycaps, waves).
- Motion infra: `src/hooks/use-motion-pref.ts` (`motion`/`fine`/`system`, `html.motion-off`), `src/hooks/use-gsap-motion.ts`
  (`useMotionEffect`), `src/lib/gsap-lazy.ts`, `src/hooks/use-reveal.ts`, `src/hooks/use-mounted.ts`.
- Other effect components: `SpotCard.tsx` (spotlight hover), `Odometer.tsx`, `StackMarquee.tsx`, `StatusBar.tsx` (rope/ship
  progress, NPT clock, motion + theme toggles), `KeycapBeyond.tsx`, `GrandLine.tsx`.
- Tokens/CSS: `src/index.css` (:root / .dark, `.gomu-*`, `.btn-rope`, `.cap`, `.cursor-ring`), `tailwind.config.ts`.
- Prerender: `src/entry-server.tsx`, `scripts/prerender.mjs` → `dist/index.html`, `dist/404.html`. JSON-LD FAQPage in `src/components/Faq.tsx`.
- shadcn registry already configured: `components.json` → `"@react-bits": "https://reactbits.dev/r/{name}.json"`.
- Deps today (`package.json`): gsap 3.15.1 is the only animation lib; no ogl/three/motion/lenis installed.

## Tooling per role (so the split is unambiguous)
| Role | Tools |
|---|---|
| Designer | `frontend-design` skill (Anthropic), `modern-web-guidance` skill (Chrome team: Baseline, CWV, a11y, SEO), shadcn MCP for `@react-bits` registry browsing (read source/deps of each candidate), 21st.dev MCP (optional — may be unavailable until the owner adds an API key), Figma (optional mockups), Playwright (screenshots of current site for reference) |
| Frontend | Same MCPs for installing: `npx shadcn@latest add @react-bits/<Name>-TS-TW` (verify `--path` flag with `npx shadcn@latest add --help`); 21st.dev MCP if available; Playwright for self-check screenshots |
| QA | Playwright (+ axe via `@axe-core/playwright` run through npx or a scratch script, NOT added to package.json), Lighthouse CLI via npx |

The whole spec MUST be achievable with React Bits alone. 21st.dev is a bonus source, never a dependency of any AC.

## Goals
G1 Visibly new design (layout rhythm, hero composition, section transitions, richer interactions) while staying unmistakably
   "Grand Line" One Piece-themed in both light ("Sea chart") and dark ("Night voyage").
G2 Use a curated set (≤ 8) of React Bits / 21st.dev components where they serve the theme — not as a gallery.
G3 Keep every fact, SEO structure, the terminal, the prerender and all a11y/perf guarantees of spec-v2 (AC-1..AC-18).
G4 Net-neutral complexity: when a library component replaces a custom effect, the custom one is deleted (no two effects doing one job).

## Non-goals
- No new content, sections or facts; no copy changes except decorative eyebrows/microcopy (theme brief rules) — `profile.ts` facts untouched.
- No routes, blog, CMS, analytics, backend, contact-form provider change, deploy.
- No three.js / @react-three/*, no Lenis/smooth-scroll or scroll-jacking, no custom cursor that hides the native cursor,
  no full-screen fluid/splash cursor effects (SplashCursor, Ribbons, BlobCursor, etc. are rejected up front).
- No meta/OG/JSON-LD changes (stays professional, no anime words).
- No official One Piece art, lettering, characters or Straw Hat Jolly Roger; no raster images added.

## What stays / what may change / what goes
**Kept (behaviour must survive the redesign, styling may change):**
one h1 "Rohan Dhungana"; h2 per section with its real word; section ids `#top #about #experience #projects #skills #education
#beyond #faq #contact`; FAQ `<details>` + FAQPage JSON-LD from the same array; terminal (all commands incl. `wanted`, `gomu`,
`set-sail`, chips, history, Tab completion); wanted-poster portrait with ASCII lens (M13/AC-18); request-flow diagram (AC-5);
voyage-chart timeline; projects explorer filters (AC-6); skills explorer evidence (AC-7); Log Pose footer + keycap wordmark +
copy-email; status bar (rope/ship progress, NPT clock, motion toggle, theme toggle, ⌘K hint); command palette; Formspree form;
404 "Lost at sea" (noindex); `public/CNAME`.

**May change (designer decides, recorded in design.md):** layout/grid of every section, section order *below* the hero
(ids and h2 words unchanged), where the terminal sits (hero or its own band), card styles, transitions, decorative backgrounds.

**Candidates for removal (designer confirms; frontend deletes code + CSS if removed):**
- `StackMarquee.tsx` — if replaced by a React Bits marquee (ScrollVelocity/LogoLoop) or dropped as redundant with Skills.
- Cursor ring in `src/effects/index.ts` — if a React Bits cursor/click effect is chosen (only one pointer effect may exist).
- `SpotCard.tsx` — if SpotlightCard/TiltedCard supersedes it.
- `[data-scramble]` effect — if DecryptedText/ScrambledText supersedes it.
Anything removed must have its content (if any) still present elsewhere and prerendered.

## Candidate components (CANDIDATES — designer must confirm each against the live `@react-bits` registry)
Selection rule — a component is accepted only if ALL hold:
1. Serves the theme (sea, voyage, map, bounty, compass, night sky, treasure) or a clear UX job; not decoration for its own sake.
2. Fits the dependency rule: CSS-only, gsap (already installed), or `ogl` (the single allowed new runtime dep). Components that
   require `three`, `@react-three/*`, `lenis`, `matter-js`, or `motion`/`framer-motion` are rejected (see Open question Q2).
3. Reduced-motion / `html.motion-off` → static final state; nothing hover-only; keyboard/touch equivalent exists.
4. SSR/prerender safe: no `window`/`document`/`matchMedia` in render or `useState` initialisers; text components render the full
   final text on the server; canvas components render a static fallback on the server and mount the canvas client-side only.
5. Fits the budgets below.
**Hard cap: ≤ 8 new library components in total** (React Bits + 21st.dev combined). Prefer 5–6.

| Section / category | Candidates (React Bits unless noted) | Notes / constraints |
|---|---|---|
| Hero background | `Galaxy` (dark: night sky), `Particles`, `Threads` (sea currents), `Waves` (line waves), `Aurora` | Max ONE WebGL background on the page. Prefer a CSS/canvas-2D variant if one exists. Must not be the LCP element; sits behind a scrim so h1/pitch keep AA contrast. Install outside `src/components/` root to avoid colliding with `Waves.tsx`. |
| Hero text | `DecryptedText` (role cycler / eyebrow — matches ASCII lens), `ShinyText` ("WANTED" / bounty line), `RotatingText` (role cycler) | NEVER on the h1 (LCP, accessible name). Animated text keeps a stable accessible name (aria-label or sr-only copy). |
| Section headings | `SplitText`, `ScrollFloat`, `BlurText` | Applies to h2/eyebrow only; full text in prerendered HTML; plays once; static under reduced motion. |
| Poster / cards | `TiltedCard` (wanted poster frame), `SpotlightCard` (project "treasure" cards; may replace `SpotCard`) | Tilt disabled on coarse pointer + reduced motion; must not break PortraitLens pointer handling. |
| Projects layout | `CardSwap`, `Stack`, `Masonry`, `ChromaGrid` | Every project title/description must remain in DOM and visible without JS (no content hidden behind a swap/stack); filters keep aria-pressed (AC-6). Reject if this can't be guaranteed. |
| Scroll reveal | `AnimatedContent`, `FadeContent`, `ScrollReveal` | Must reuse existing reveal path or replace `use-reveal.ts` (not both). Content never starts at opacity 0 in prerendered HTML without a JS-applied class. |
| Pointer / click | `ClickSpark` ("cannon spark"), `Magnet` (may replace `[data-magnetic]`), `TargetCursor` | ONE pointer effect total; fine pointer + motion only; never intercepts/delays clicks; native cursor kept. |
| Circular / badge | `CircularText` (around Log Pose compass or poster stamp) | Decorative `aria-hidden`; rotation stops under reduced motion and off-screen. |
| Marquee | `ScrollVelocity`, `LogoLoop` (tech stack) | Replaces `StackMarquee` if chosen; pauses on hover/focus and under reduced motion. |
| Footer / nav | `Dock` (socials), `GooeyNav` / `PillNav` (section nav) | `Dock` uses `motion` → rejected unless Q2 changes. Nav must keep real `<a href="#id">` anchors. |
| Counters | `CountUp` | Only if replacing `Odometer.tsx`; final value in prerendered HTML. |
| 21st.dev (optional) | e.g. a hero/CTA/footer block or a "treasure" card | Same rules; record author + license per component. |

## Budgets (measured on `npm run build` + `npx vite preview --port 4174 --strictPort --host 127.0.0.1`)
- **Baseline first:** before any change, frontend records the current `onepiece` initial JS gzip (entry + modulepreloaded chunks)
  and Lighthouse mobile scores in its handoff. All "baseline" numbers below refer to that.
- Initial JS (gzip, everything loaded before first user interaction): ≤ baseline + 20 KB AND < 170 KB (spec-v2 cap).
- Lazy (dynamic `import()`), never in the initial bundle: every WebGL/canvas component, `ogl`, ScrollTrigger-based text effects,
  CardSwap/Stack/Masonry-type layouts, ClickSpark/cursor effects, anything below the first viewport that pulls a dep.
- Each lazy chunk ≤ 40 KB gzip; sum of all new lazy chunks ≤ 120 KB gzip.
- WebGL/canvas rules:
  - Max 1 WebGL context on the page (2 only if the designer justifies; never 2 running at once).
  - Mount only after `load` + idle (`requestIdleCallback` fallback `setTimeout`), never before LCP.
  - Disabled (static SVG/CSS fallback, no context created) when: reduced motion, `html.motion-off`, `(pointer: coarse)`,
    `navigator.connection.saveData`, or `navigator.hardwareConcurrency < 4` / `navigator.deviceMemory < 4` when available.
  - Pause rAF when off-screen (IntersectionObserver) and when `document.hidden`; resume on return.
  - DPR cap 1.5 (`canvas.width ≤ ceil(clientWidth × 1.5)`); dispose context, listeners and rAF on unmount.
  - Colours from CSS tokens; theme switch updates colours without reload.
- Lighthouse (prerendered preview): mobile Perf ≥ 90, A11y ≥ 95, SEO ≥ 95, Best Practices ≥ 95; desktop Perf ≥ 95.
- CWV (lab, mobile): LCP < 2.5 s (LCP element = h1 or portrait `<img>`, never a canvas, never from opacity 0), CLS < 0.1, TBT < 200 ms;
  INP < 200 ms on terminal input, filter chips, FAQ toggle, theme toggle (Playwright/DevTools trace).
- Fonts: no new font family beyond the existing display font (`design-onepiece.md` rule).

## Assumptions
A1 "Redesign" means visual/interaction redesign of the existing single page, not new content or IA.
A2 Work happens on `onepiece` in place; previous state is recoverable from git.
A3 21st.dev MCP may lack an API key; design proceeds with React Bits only unless it becomes available.
A4 React Bits is MIT + Commons Clause: free to use in a personal, non-commercial portfolio; we don't sell the components. Acceptable.
A5 `npx shadcn add` may write deps into `package.json` and edit `index.css`/`tailwind.config.ts`; those diffs are reviewed, not trusted.
A6 spec-v2's non-goal "no WebGL" is relaxed to "one lazy, gated `ogl` background" because the owner asked for the MCPs' interesting
   components (most React Bits backgrounds are ogl). Reversible via Q1.
A7 spec-v2 AC-15's "≤ ~v1 + 30 KB" is superseded by the baseline+20 KB / <170 KB budget above.

## Open questions (0 blocking — defaults apply if the owner doesn't answer)
Q1 (non-blocking) Allow one WebGL background (`ogl`, lazy, desktop fine-pointer only, static fallback elsewhere)?
   **Default: yes**, one, in the hero. If no → CSS/SVG/canvas-2D backgrounds only.
Q2 (non-blocking) Allow `motion` (framer-motion, ~30+ KB gzip) so components like `Dock` qualify? **Default: no** — gsap/CSS/ogl variants only.
Q3 (non-blocking) Is 21st.dev required, or optional? **Default: optional**; React Bits only is acceptable.
Q4 (non-blocking) Should the terminal stay inside the hero? **Default: designer decides**, but it must stay within the first two
   desktop viewports and keep AC-3/AC-4.

## Risks and mitigations
| Risk | Mitigation |
|---|---|
| Dependency bloat (ogl, gsap plugins, motion, three pulled by registry items) | Dependency rule above; reviewer diffs `package.json`; QA checks bundle numbers vs baseline. Only `ogl` may be added. |
| Registry code is not SSR-safe (window in render, `useState(window.innerWidth)`) → prerender crash or hydration mismatch | Frontend audits every installed file; wrap client-only bits in mounted guard (`use-mounted.ts`) with static server fallback; AC-24 checks console. |
| Text-splitting kills a11y/SEO (h1 split into char spans, accessible name read letter by letter, prerendered text missing) | No splitting on h1; animated text keeps aria-label / sr-only full text; AC-21 checks `dist/index.html`. |
| Contrast over animated backgrounds | Text on solid/scrim surfaces; axe in both themes; screenshots at 3 animation timepoints (AC-25). |
| Gimmick overload / theme dilution | ≤ 8 components, one pointer effect, one WebGL; design.md must state the theme job of each. |
| Battery/CPU on low-end/mobile | Gating + pause rules; WebGL never on coarse pointers. |
| Breaking existing interactions (PortraitLens pointer, terminal focus, filters) by wrapping them in Tilt/Stack components | AC-3..AC-7, AC-18 re-run; tilt never wraps the lens canvas's pointer target without proof it still works. |
| shadcn install overwrites existing files (`Waves.tsx`) or tokens | Install into a dedicated dir (e.g. `src/components/bits/`); review git diff of `index.css`, `tailwind.config.ts`. |
| One Piece IP | Original SVG/CSS only; no raster additions; designer's motif list reviewed against `design-onepiece.md` hard rules. |
| Licensing | React Bits MIT+Commons Clause (OK, non-commercial personal site); 21st.dev items: license recorded per component; reject if unclear. |
| Lint baseline (3 pre-existing errors) masks new errors | AC-32: error count stays exactly 3 with the same files. |

## Acceptance criteria
Carried forward (must all still pass, unchanged unless amended): **spec-v2 AC-1 … AC-18** (`docs/features/onepiece-redesign/spec-v2.md`), and the theme-brief
acceptance (every section themed light + dark; screenshots at 390/1280/1920). Amendments: AC-15 uses the budgets in this spec;
AC-11 additionally requires no tilt/magnet/click-spark/WebGL on touch.

New:
AC-19 Given `docs/features/onepiece-redesign/design.md`, When reviewed, Then it has a `## Component sources` table listing every
      library component (name, source registry + exact install id, installed file path, section, theme job, deps added, license,
      reduced-motion behaviour, touch behaviour, SSR strategy), with ≤ 8 rows, and every listed file exists in the repo.
AC-20 Given `git diff 3385ca1..HEAD -- package.json`, Then runtime deps added ⊆ {`ogl`}; none of `three`, `@react-three/*`,
      `lenis`, `motion`, `framer-motion`, `matter-js` present.
AC-21 Given JS disabled (or `dist/index.html` text), Then the exact h1 text "Rohan Dhungana", every h2 word, the pitch, role title,
      all 12 FAQ Q&As, all project titles and all experience bullets appear as plain readable text; no animated-text component leaves
      content split into unreadable fragments or at opacity 0; h1 accessible name (Playwright `getByRole('heading',{level:1})`) == "Rohan Dhungana".
AC-22 Given reduced motion OR `html.motion-off` OR a 390×844 touch context (`hasTouch`, coarse pointer), When the page loads and is
      scrolled top→bottom, Then `HTMLCanvasElement.prototype.getContext` is never called with `webgl`/`webgl2` (instrumented via
      `addInitScript`) and a static fallback is visible in the background's place.
AC-23 Given desktop 1280×800 fine pointer, motion on, When the WebGL section is scrolled fully out of view for 1 s, Then 0
      `drawArrays`/`drawElements` calls occur in that second (instrumented); When scrolled back, drawing resumes; canvas
      `width ≤ ceil(clientWidth × 1.5)`; at most 1 WebGL context exists at any time.
AC-24 Given `npm run build` + preview and `npm run dev`, When the page loads in both themes, Then the console has 0 errors and 0
      hydration warnings ("did not match", "Hydration failed", "Text content does not match").
AC-25 Given both themes, When axe runs at load, after 2 s and after 5 s of animation (with the hero background in view), Then 0
      serious/critical violations, incl. color-contrast over animated backgrounds.
AC-26 Given the theme toggle, When switching light↔dark with library components on screen, Then their colours follow the tokens
      without reload (screenshot diff shows change), and no flash of the wrong theme on reload (AC-16).
AC-27 Given keyboard only, When tabbing through every element enhanced by a library component (tilt, spotlight, magnet, click spark,
      nav), Then each has a visible :focus-visible state and its action works with Enter/Space; links still navigate on first click
      (ClickSpark/Magnet never swallow the click).
AC-28 Given `git diff --name-only 3385ca1..HEAD`, Then no new raster/video files (png/jpg/jpeg/webp/gif/avif/mp4) and no new
      font files; visual review confirms none of the forbidden One Piece motifs (design-onepiece.md hard rules).
AC-29 Given Lighthouse on the preview (mobile + desktop), Then scores and CWV meet the Budgets section; LCP element is the h1 or the
      portrait `<img>`; initial JS gzip and lazy chunk sizes are reported against the recorded baseline and within limits.
AC-30 Given each section in light and dark at 390/1280/1920, Then the One Piece motif declared for it in design.md is visible, and the
      layout differs from the pre-redesign screenshots (owner visual sign-off).
AC-31 Given the terminal, Then `help`, `whoami`, `projects`, `skills`, `contact`, `theme dark`, `clear`, unknown command, ↑ history,
      Tab completion, chips, and easter eggs `wanted`, `gomu` (static under reduced motion), `set-sail`, `neofetch`, `sudo hire-rohan`
      behave as before (AC-3/AC-4).
AC-32 Given `npx tsc --noEmit -p tsconfig.app.json`, `npm run build`, `npm run lint`, Then tsc and build pass; lint reports only the 3
      pre-existing errors (ui/command.tsx, ui/textarea.tsx, tailwind.config.ts).
AC-33 Given a 360×740 viewport, Then no horizontal scroll (`scrollWidth ≤ clientWidth`) at any scroll position, and every new
      interactive target is ≥ 44×44 px.
AC-34 Regression: `dist/404.html` shows "Lost at sea" + home link, `noindex`, no FAQPage JSON-LD, no app script; `dist/CNAME` exists;
      FAQPage JSON-LD Q&A text == visible FAQ (AC-9); content-rule checks (AC-17) pass: visible "multi-tenant" ≤ 1, "bulk-SMS" 0,
      `grep -rE "\+?977|phone|tel:" src index.html public` → no phone.
AC-35 Given any removed custom effect (e.g. StackMarquee, cursor ring, SpotCard, scramble), Then its file/CSS/imports are deleted
      (no dead code), and no two active effects do the same job (one pointer effect, one marquee, one reveal system).

## Work split (no backend; designer pass required)
1. **Design** (writes `docs/features/onepiece-redesign/design.md`; no source edits)
   - Use `frontend-design` + `modern-web-guidance`; browse `@react-bits` (and 21st.dev if available) for the candidates above; read
     each candidate's source + deps before selecting.
   - Hand off: section-by-section layout (390/1280/1920), token changes for `src/index.css`, the One Piece motif per section, the
     `## Component sources` table (AC-19), which existing custom effects are removed/replaced, per-component reduced-motion / touch /
     keyboard / SSR fallback, WebGL gating decision, optional Figma frames or Playwright reference shots.
2. **Frontend** (touches `src/components/**`, new `src/components/bits/**` (or the dir design.md names), `src/effects/**`,
   `src/hooks/**`, `src/index.css`, `tailwind.config.ts`, `package.json`/lockfile (ogl only); never `src/data/profile.ts` facts,
   `public/CNAME`, or meta/JSON-LD in `index.html`)
   - Record baseline (bundle + Lighthouse) before changes; install via shadcn; audit each installed file for SSR, deps, motion gating.
   - Hand off: `tsc` + `build` pass, lint count unchanged, bundle numbers vs baseline, screenshots of every section at 390/1280/1920
     in both themes, list of deleted files.
3. **QA** (Playwright against the preview at 127.0.0.1:4174; no source edits)
   - Hand off a report covering: 390/1280/1920 × light/dark screenshots; reduced motion + `motion-off`; keyboard sweep; no-JS run;
     touch 390 run; content-rule greps; JSON-LD parity; WebGL instrumentation (AC-22/23); axe at 3 timepoints; Lighthouse mobile +
     desktop; console/hydration log; pass/fail per AC-1..AC-35.

## Verification plan
```bash
cd /home/dh_rohan/Work/My-Portfolio
npx tsc --noEmit -p tsconfig.app.json
npm run lint                     # expect exactly the 3 pre-existing errors
npm run build                    # dist/index.html + dist/404.html
npx vite preview --port 4174 --strictPort --host 127.0.0.1
```
QA exercises: AC-1..AC-18 suite from spec-v2 (re-run), then AC-19..AC-35; Lighthouse via `npx lighthouse http://127.0.0.1:4174/
--preset=desktop` and default (mobile); bundle sizes from `dist/assets/*.js` gzip (e.g. `gzip -c f | wc -c`) for the entry +
modulepreloaded chunks vs baseline.
