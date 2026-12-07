# Design — One Piece redesign ("Grand Line" v3: The Horizon)

> Historical redesign record. Current architecture, supported tooling, performance behavior, and verification commands are documented in the root README. Component names and QA statuses below describe the original redesign.
Status: approved
Slug: onepiece-redesign · Branch: `onepiece` · Spec: `spec.md` (approved; Q1 yes, Q2 no, Q3 optional, Q4 designer decides)

Tooling note: `frontend-design` and `modern-web-guidance` skills were loaded. The Modern Web Guidance CLI (`npx modern-web-guidance`) could not be run (designer has no shell), so guidance used is the Baseline-safe subset listed in "Platform choices". Figma not used.

## Design plan (frontend-design pass, reviewed against the brief)
- **Palette (unchanged tokens, `src/index.css`)**: parchment `40 48% 89%` / ink `26 45% 11%` / ocean `205 86% 25%` / signal red `6 72% 36%` / gold `42 90% 52%`; dark navy `220 52% 7%` / lantern gold `42 92% 62%`. New tokens only: `--sea-line`, `--sea-accent`, `--scrim` (below).
- **Type**: no new family. IM Fell English SC (display, h1/h2/eyebrows), Geist (body), JetBrains Mono (terminal/labels). Scale bumps only: h2 `clamp(2.25rem,4.5vw+0.5rem,4.5rem)`.
- **Layout concept**: "The Horizon". The page reads as one voyage: open sea (hero) -> below-deck band (terminal) -> chart table (about/experience) -> treasure maps (projects) -> arsenal -> crew questions -> harbour (contact). Sections are separated by an original SVG wave-edge divider (mask, `aria-hidden`), alternating *chart* (parchment/navy page) and *deck* (always-dark navy band) surfaces. Left-aligned text throughout; poster and compass are the only centred objects.
- **Principle / the one memorable thing**: the hero sea. Live WebGL lines (gold lantern highlights in dark, ink-blue in light) roll behind the h1 and bend around the cursor; everything else stays quiet and static-by-default.
- **Review of the plan against the generic defaults**: first instinct (cream + serif + one clay accent, identical rounded cards everywhere) was rejected: palette is already the committed Grand Line identity, so it stays; cards are NOT uniform: projects use an asymmetric 12-col "map table" (featured 7 cols spanning two rows), skills are shelves, FAQ is two scroll columns. Section numerals (01/02) are dropped from eyebrows (the sections are not a sequence); eyebrow marker becomes a small island glyph. Dropped "fade-up on every section"; the existing single reveal system (`use-reveal.ts`) stays and is the only scroll reveal.

## References
- Current site screenshots (Playwright, preview 127.0.0.1:4174), saved by Playwright MCP under `/home/dh_rohan/Work/My-Portfolio/.playwright-mcp/` (orchestrator to copy to `docs/features/onepiece-redesign/evidence/design/`; Playwright cannot write outside that dir):
  - `onepiece-before-1280-light.png` (full page 1280 light; note below-hero sections are blank in a full-page capture because `data-reveal` waits for scroll, not a defect)
  - `onepiece-before-1280-dark-hero.png` (captured at 390 wide, dark hero; name is historical)
  - `onepiece-before-1920-dark-hero.png` (1920 dark hero)
  - Not captured: 390 light, 1920 light, below-fold sections (reveal gating). Frontend/QA produce the "after" set at 390/1280/1920 x light/dark.
- Code studied: `src/App.tsx`, `Hero.tsx`, `Section.tsx`, `StackMarquee.tsx`, `SpotCard.tsx`, `ProjectTile.tsx`, `src/effects/index.ts`, `src/hooks/use-motion-pref.ts`, `src/index.css` tokens, `package.json`.
- Registry research (React Bits via shadcn MCP; source fetched from `https://reactbits.dev/r/<Name>-TS-TW.json`): see "Component sources" and "Rejected". 21st.dev searched ("treasure map project card", "nautical wanted poster bounty card"), metadata only (no paid `get_component` retrieval).

## Key finding that changes the spec's assumptions
The current `@react-bits` registry ships **raw WebGL2** (no `ogl`, no `three`) for Waves/LineWaves/Threads. So **zero new runtime dependencies are needed**: `package.json` should not change (AC-20 trivially satisfied; `ogl` NOT added). Several popular items now depend on `motion` (CircularText, DecryptedText) and are rejected per Q2.

## Component sources (AC-19) — 6 rows (cap 8)
Install: `npx shadcn@latest add @react-bits/<Name>-TS-TW --path src/components/bits` (frontend: confirm `--path` with `npx shadcn@latest add --help`; registry item target is `<Name>/<Name>.tsx`). After install, move each to the flat final path below, delete the empty dir, run `git status` and confirm `src/components/Waves.tsx` is untouched. If a `-TW` file uses Tailwind-4-only utilities that fail under Tailwind 3.4 (e.g. `before:-z-1`, `outline-offset-3`), install the `-TS-CSS` variant of that component instead. Add `src/components/bits/**` to the eslint ignores so lint stays at exactly the 3 pre-existing errors (AC-32); do not edit vendor code beyond the notes below.

| # | Component | Source + exact install id | Final file | Deps added | Section | Theme job | Reduced-motion / motion-off | Touch / coarse | SSR / hydration | License |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | **Waves** (renamed `SeaWaves`) | React Bits `@react-bits/Waves-TS-TW` (raw WebGL2, 0 deps, ~650 lines, ~6-7 KB gz) | `src/components/bits/SeaWaves.tsx` (default export renamed `SeaWaves`; never touches `src/components/Waves.tsx`) | none | Hero background | The open Grand Line sea: flowing lines, lantern-gold accent lines, bends around the cursor | Not mounted at all (no context created); static SVG sea fallback shown | Not mounted (`pointer: coarse`) | Server renders only the static fallback `div`; canvas mounted client-side after `load` + idle via `useEnhance()`; `React.lazy` chunk | MIT + Commons Clause (A4) |
| 2 | **SpotlightCard** | React Bits `@react-bits/SpotlightCard-TS-TW` (0 deps, ~340 lines) | `src/components/bits/SpotlightCard.tsx` | none | Projects (every `ProjectTile`) | Lantern light sweeping a treasure map; replaces `SpotCard` | Root gets `.spot-off` -> decorative `aria-hidden` spans `display:none` (no remount, no state loss) | same as reduced (`.spot-off`) | Children always rendered; effects only in `useEffect`; static import (~3 KB) | MIT + CC |
| 3 | **ShinyText** | React Bits `@react-bits/ShinyText-TS-TW` (0 deps, ~410 lines) | `src/components/bits/ShinyText.tsx` | none | Poster "Bounty" line (hero); footer CTA phrase "Let's set sail." (never h1/h2) | Gold glint across the bounty ink / lantern sweep | `disabled` prop = `!motion`; `followPointer` never used (not gated by reduce) | `trigger="view"` one sweep only | Full text in server HTML; initial style is flat colour so no hidden text | MIT + CC |
| 4 | **StarBorder** | React Bits `@react-bits/StarBorder-TS-TW` (0 deps, canvas 2D, ~650 lines, `as="a"` supported) | `src/components/bits/StarBorder.tsx` | none | Primary CTAs: hero "Download résumé", footer "Send email" (2 instances only) | North Star circling the rope border like a Log Pose guide | Not mounted; plain `.btn-rope` anchor is rendered instead | Not mounted; plain `.btn-rope` anchor | Server renders the plain anchor; swap to StarBorder after idle only when `motion && fine`; same box size (see CTA spec) | MIT + CC |
| 5 | **LogoLoop** | React Bits `@react-bits/LogoLoop-TS-TW` (0 deps, ~3-4 KB gz est.) | `src/components/bits/LogoLoop.tsx` | none | Stack marquee band (replaces `StackMarquee`) | `layout="wave"`: stack names ride a swell like cargo | Replaced by a static, focusable, horizontally scrollable list (same height) | same static list | Server + reduced/no-JS render the static list (all names readable); client swaps to LogoLoop when `motion` | MIT + CC |
| 6 | **ClickSpark** | React Bits `@react-bits/ClickSpark-TS-TW` (0 deps, ~300 lines) | `src/components/bits/ClickSpark.tsx` | none | Page-wide, the ONLY pointer effect | Cannon-ball splash: gold sparks + `ring` water ripple at the click point | `disabled` = `!(motion && fine)` | Disabled (library bug: `click` fires sparks on touch, so `disabled` gating is mandatory) | Wrapper `div` is the only markup; sparks drawn on pointerdown/click, never `preventDefault`/`stopPropagation` | MIT + CC |

21st.dev: **none selected** (Q3 optional). Evaluated by metadata: "Project Card" and "Notched Project Card" (generic image-cover SaaS cards, would fight the treasure-map identity; licence not stated), "Fashion Poster Footer" (photo-based, off-theme). Nothing needs an API key.

`package.json` diff expected: **empty**. No `ogl`, no `motion`, no `@gsap/react`.

### Per-component integration notes (frontend must follow)
1. **SeaWaves**
   - Props: `lineColor`, `accentColor`, `backgroundColor="transparent"`, `lightMode={theme==='light'}`, `dpr={1.5}` (library default cap is 2; spec cap is 1.5), `clickRipple={false}` (ClickSpark owns clicks), `mouseInteraction` true, `spacing` ~12, `amplitude` ~28, `speed` ~0.7, `opacity` 0.55 dark / 0.4 light, `fade` so the bottom blends into the page.
   - Colours: strings from CSS tokens. Read once after mount and on every theme change from a hidden probe element (`getComputedStyle(probe).color` returns `rgb()`, which the library's 2D colour probe parses); pass new values as props (library reads props via a settings ref). No reload on theme switch (AC-26).
   - Library listens on `window` pointermove; gating prevents it from existing on touch/reduced-motion. Also verify off-screen pause (library has IntersectionObserver + `document.hidden` check) against AC-23 and that canvas `width <= ceil(clientWidth*1.5)` (AC-23); if not, cap via `dpr`.
   - Single WebGL context: Waves is the only WebGL piece (Threads/LineWaves not installed).
   - Fade-in: canvas wrapper `opacity:0 -> 1` over 600 ms once the first frame draws (CSS only); the static SVG fallback stays underneath. Never LCP: h1 + portrait are LCP; the canvas mounts after `load` + `requestIdleCallback` (fallback `setTimeout 200`).
2. **`useEnhance()` hook** (new, `src/hooks/use-enhance.ts`): returns `{ webgl: boolean, ui: boolean }`. `ui = mounted && motion && fine` (from `useMotionPref`). `webgl = ui && after load+idle && !navigator.connection?.saveData && (navigator.hardwareConcurrency ?? 8) >= 4 && (navigator.deviceMemory ?? 8) >= 4`. Reactive to the motion toggle (unmounts SeaWaves immediately when switched off). Uses `use-mounted.ts`; no browser API in render.
3. **SpotlightCard** has no `as` prop. `ProjectTile` keeps `<article>` semantics: outer `SpotlightCard` div carries `id`, `hidden`, `data-hit`, `style`, `className`; the `<article>` is its single child (or move `role`/landmarks accordingly). Spotlight colour: gold (`42 90% 52%`) dark / ocean (`205 72% 40%`) light via the `theme` prop from `next-themes` `resolvedTheme` (default `light` on server, corrected after mount; decorative layer only, so no visible mismatch). `ambient={false}`, `flare` true, `grain={0}`, `intensity` ~0.18, `borderGlow` 0.6. It adds window pointer listeners per instance: keep it to project tiles only (<= ~6 instances).
4. **ShinyText**: `color` = token ink (`hsl(var(--foreground))` resolved), `shineColor` = gold, `speed` 3, `shineWidth` 40, `trigger="view"`, `disabled={!motion}`. Check it renders an inline-level element when used inside the footer sentence.
5. **StarBorder**: `as="a"`, forwards `href`/`download`/`mailto`; `radius` matches the existing `rounded-md` (6px), `thickness` 1.5, `duration` 5, `stars` 1, `hover="brighten"` (not `lap`), `clickPulse={false}` (ClickSpark owns clicks), `backgroundColor`/`textColor`/`borderColor` from tokens; keep `min-h-[48px]` mobile / `[44px]` desktop. Component is not `forwardRef`; do not pass refs. Keyboard activation must still navigate/download (Enter) and show a `:focus-visible` ring: the library's outline uses `--star-border-track`; override to `hsl(var(--ring))` with 2px offset 2px.
6. **LogoLoop**: items `{ node: <span className="font-mono text-sm">{name}</span> }` from `stackMarquee` in `profile.ts` (no `href`, so no tab stops; no new facts), `layout="wave"`, `bend` 0.35, `speed` 60, `gap` 40, `fadeOut` true, `intro={false}` (the library otherwise starts items at opacity 0), `draggable={false}`, `labels="none"`, `ariaLabel="Core stack"`. Pauses on hover/focus by default; reduced motion is handled inside the lib, but we additionally never mount it unless `motion`.
7. **ClickSpark**: wraps the page content inside `SkillProvider` (everything except the Toaster/palette portals), `className="h-auto"` (library root is `h-full w-full relative isolate`; verify the fixed `StatusBar`, skip-link `z-[80]` and sticky elements are unaffected by the new stacking context). `sparkColor` gold, `sparkCount` 6, `sparkRadius` 26, `duration` 450, `ring` true, `shape="line"`. `disabled={!ui}`. Must not delay links (AC-27): library draws on pointerdown, never prevents default.

## Existing custom effects: removed / replaced / kept (AC-35)
| Item | Decision | Action for frontend |
|---|---|---|
| `src/components/StackMarquee.tsx` + CSS `.marquee*`, `@keyframes marquee`, `marquee` rules in the motion block of `index.css` | **Replaced** by `LogoLoop` | Delete file, CSS and `App.tsx` import. Add thin `StackLoop.tsx` (motion ? `LogoLoop` : static scroll rail) |
| `src/components/SpotCard.tsx` + CSS `.spot` | **Replaced** by `SpotlightCard` | Delete file + CSS; update `ProjectTile.tsx` import |
| Cursor ring (`cursor()` in `src/effects/index.ts`, `.cursor-ring*` CSS, all `data-cursor` attributes in `PortraitLens`, `ProjectTile`, `Sections`, `ShellPane`, `SignalFooter`) | **Removed**; ClickSpark is the single pointer effect | Delete function, CSS, attributes. Keep the "hover to decode" text hint under the poster |
| Magnetic pull (`magnetic()` in `effects/index.ts`, `[data-magnetic]` CSS, attributes in `Hero`, `Sections`, `SignalFooter`, `ThemeToggle`) | **Removed** (one pointer effect only; React Bits `Magnet` not installed) | Delete function, CSS, attributes |
| `[data-scramble]` (`scramble.ts`, `scrambleLinks()`) | **Kept**: React Bits `DecryptedText` needs `motion` (rejected) | Keep; `initEffects` now only wires scramble; drop the unused gsap param if nothing needs it |
| `use-reveal.ts` (+ `data-reveal`) | **Kept** as the only scroll-reveal; no `AnimatedContent`/`ScrollReveal` installed | none |
| `Odometer.tsx` | **Kept** (CountUp not worth a second counter) | none |
| `src/components/Waves.tsx` (`Waves`, `ShipG`) | **Kept**, never overwritten. Hero instance becomes a static horizon line (animation paused via a `.hero-static` class if no static prop exists); footer sea keeps animating | Do not rename or edit exports |
| `.btn-rope` | **Kept** as static style for secondary CTAs and the fallback of the 2 StarBorder CTAs | none |
| `PortraitLens.tsx` (+ `ascii.ts`) | **Kept**; no TiltedCard (it would wrap the lens pointer target) | Poster gets a static CSS tilt `rotate(-1.5deg)` on >=1024px only, un-rotated on focus-within and in `.motion-off` |

Net effect: 6 library files added, 2 components + 2 interaction effects deleted; one marquee, one reveal system, one pointer effect, one WebGL context.

## Rejected after reading source (record for reviewers)
- `CircularText`: depends on `motion` (Q2 no). Log Pose ring text stays custom SVG `textPath`.
- `DecryptedText`: depends on `motion`.
- `SplitText` (and by extension BlurText/ScrollFloat family, same engine): needs `@gsap/react` (not installed, would add a dep) + ScrollTrigger, and sets `visibility:hidden` on the server render until client split, which fails AC-21 (no-JS content). Headings keep the existing reveal.
- `Threads`: no DPR prop (hard cap 2 > our 1.5), no context-loss handling. `LineWaves`: good runner-up (has `maxDevicePixelRatio`, context-loss handling) but reads as abstract lines, less "sea"; use it if Waves fails the AC-23 checks.
- `CardSwap`/`Stack`/`Masonry`/`ChromaGrid`: rejected by the spec rule (content hidden behind swap/stack, photo grids). Not source-read.
- `TiltedCard`, `Magnet`, `TargetCursor`: rejected by design (one pointer effect; lens pointer target). `Dock`: needs `motion` per spec. Not source-read.
- `Galaxy`/`Particles`/`Aurora`: a second WebGL background is disallowed; dark "stars" stay the existing CSS star field. Not source-read.
- `ShinyText` `followPointer` and `StarBorder` `clickPulse`/`hover="lap"` are not gated by reduced motion inside the lib: we never enable them.

## Layout (all sections; `wrap` container from `src/lib/layout.ts`; 1920 = 1280 layout with a wider hero and 1440px max container)
Section order is unchanged (ids and h2 words unchanged, spec "kept"). The terminal moves out of the hero text column into a below-deck band that still sits inside `<section id="top">` (inside the first two desktop viewports at 1280x800: hero ~720px, band starts ~y=800).

### Hero + below deck (`#top`)
```
>=1024px                                             <=767px
+---------------------------------------------+      +------------------+
| status bar (existing)                        |      | status bar       |
| ~~ SeaWaves canvas (behind, masked) ~~~~~~~~ |      | static sea SVG   |
|  Captain's log . Bhaktapur, Nepal            |      | Captain's log... |
|  ROHAN DHUNGANA  (h1, one line)   +--------+ |      | ROHAN            |
|  Backend Developer (RoleCycler)   | WANTED | |      | DHUNGANA         |
|  pitch  (scrim behind text)       | portrait| |      | role, pitch      |
|  chips   [Resume*] [Email] Explore| bounty* | |      | chips            |
| ~~~ static horizon wave edge ~~~~~~~~~~~~~~~ |      | [Resume] [Email] |
+============ wave divider =====================+      | Explore work     |
| BELOW DECK (always-dark band)                |      | WANTED poster    |
|  ship's log terminal (full wrap width)       |      | wave divider     |
|  chips row                                   |      | below deck:      |
+============ wave divider =====================+      | terminal+chips   |
| stack loop (wave layout)                     |      | stack rail       |
+---------------------------------------------+      +------------------+
```
`*` = StarBorder / ShinyText. Poster: static `rotate(-1.5deg)`, pinned with two brass nails (CSS dots) on desktop.

### About (`#about`) - ship's manifest
Desktop: 12 cols, manifest card col 1-7 (neofetch block, unchanged content), stats as three brass "weights" stacked col 9-12 (Odometer unchanged). Mobile: single column, stats in a 2-up grid.

### Experience (`#experience`) - voyage chart
Desktop: chart table surface (parchment/navy, grid + rhumb lines) full wrap width; RouteTimeline as a horizontal-leaning dashed route with a compass rose in the top-right corner (static SVG); RequestFlow below as a full-bleed "harbour" strip (dark deck surface) with the ship packet. Mobile: vertical route on the left rail, flow stages stacked, compass hidden.

### Projects (`#projects`) - treasure-map table
```
Desktop 12-col                         Mobile
[map pin filters (existing chips)]     [pin filters, wrap]
+---------------+ +---------+          +-------------+
| FEATURED      | | tile 2  |          | featured    |
| (7 cols,      | +---------+          | tile 2      |
|  2 rows)      | | tile 3  |          | tile 3      |
+---------------+ +---------+          | other list  |
| Other projects (ProjectIndex)  |
```
Tiles are `SpotlightCard` > `<article class="window tile">`; "Treasure" badge stays. Case-study toggle behaviour unchanged (open without JS).

### Skills (`#skills`) - arsenal shelves
Desktop: groups as 2x2 wooden shelves (brass edge) with rope-tied chips (existing chip style), evidence panel under them (unchanged behaviour). Mobile: stacked shelves.

### Education (`#education`) - training log
Narrow single card (col 1-8) with a stamped "ongoing" pennant. Content unchanged.

### Beyond code (`#beyond`)
`GrandLine` card stays the hero of the section, full wrap width, with the keycap row (`KeycapBeyond`) beneath.

### FAQ (`#faq`) - scrolls
Desktop >=1024px: two columns (6 + 6) of native `<details>` styled as rolled scrolls (6 left, 6 right). Mobile: single column. Answers always in DOM.

### Contact (`#contact`) + `SignalFooter`
Desktop: dark harbour band; headline left ("Looking for a crew member? Let's set sail.", ShinyText on the second sentence), Log Pose compass right (needle logic unchanged, `svgOrigin`), StarBorder "Send email" CTA, Formspree form beneath on a parchment card; footer columns, brass keycap wordmark, animated sea + ship sailing off. Mobile: stacked, compass above the headline at 120px.

### 1920
Container max 1440; hero SeaWaves spans the full viewport width (canvas width capped by DPR 1.5 and pixel budget); sections keep the same layout; poster scales to 440px max.

## Tokens to add (`src/index.css`)
| Token | Light | Dark | Use |
|---|---|---|---|
| `--sea-line` | `205 72% 40%` | `208 70% 46%` | SeaWaves `lineColor` |
| `--sea-accent` | `42 90% 46%` | `42 92% 62%` | SeaWaves `accentColor`, spark colour |
| `--scrim` | `40 48% 89% / 0.78` | `220 52% 7% / 0.72` | radial scrim under hero text column |
| `--deck` | `216 42% 9%` (same as `--tty-bg`) | same | below-deck / harbour bands |
Wave-edge divider: one reusable CSS class `.wave-edge` using `mask-image` with an inline SVG data URI (original path, no raster).

## One Piece motif per section, light + dark (AC-30)
| Section | Light (Sea chart) | Dark (Night voyage) | Visible check |
|---|---|---|---|
| Status bar | Rope line + tiny ship (existing), island/compass section dots | same, lantern gold | ship moves with scroll |
| Hero | Ink-blue sea lines on parchment, nailed WANTED poster, gold-shining bounty line | Navy sea with lantern-gold lines under stars, poster as pinned notice | canvas lines behind h1; "Bounty" line glint |
| Below deck | Dark ship's-log terminal with wooden rail edge | same | terminal band + wave divider |
| Stack loop | Names riding a wave swell (cargo) | same, gold names | wave layout |
| About | Ship's manifest with brass weight stats | same on navy | manifest + brass numbers |
| Experience | Voyage chart: dashed route, island markers light gold, compass rose | Route glows lantern gold | markers light in order |
| Request flow | Harbour strip, packet = tiny ship | same | ship packet |
| Projects | Treasure-map tiles, map pins, "Treasure" badge, spotlight like candle light | Lantern-lit maps (gold spotlight) | spotlight follows cursor (desktop) |
| Skills | Arsenal shelves, rope-tied tags | same | shelves + ropes |
| Education | Training-log card, pennant | same | pennant |
| Beyond code | GrandLine card (original SVG) | same | card |
| FAQ | Rolled scrolls | same, aged-gold edges | scroll styling |
| Contact/footer | Log Pose compass, StarBorder CTA (north star around rope border), brass key wordmark, sea + ship | same, gold | needle points at CTA |
| 404 | "Lost at sea" (unchanged) | same | unchanged |
All art is original SVG/CSS; no Straw Hat Jolly Roger, no characters, no lettering lookalikes, no raster additions.

## States
| Element | State | Appearance / behaviour |
|---|---|---|
| SeaWaves | server / pre-idle / reduced / motion-off / coarse / saveData / low-memory | Static SVG sea + gradient only, no canvas, no context created |
| SeaWaves | loading (idle reached) | Canvas mounts, fades in 600 ms over static layer |
| SeaWaves | error (no webgl2, context lost) | Effect exits silently; static layer stays; no console error |
| SeaWaves | off-screen / tab hidden | Loop stops (lib), resumes on return |
| SeaWaves | theme switch | Colours update from tokens, no reload |
| Hero CTAs (StarBorder) | default / hover / focus-visible / active / disabled | Star travels border; hover brightens; focus shows 2px ring; active scale .98; no disabled state (links) |
| Hero CTAs | reduced / touch / pre-idle | Plain `.btn-rope` anchor, same size |
| Stack loop | default | Wave-layout marquee, hover/focus pauses |
| Stack loop | reduced / no JS / touch | Static horizontal rail (`tabindex=0`, labelled "Core stack", scroll-snap) same height |
| Project tile | default / hover / focus-within | Candle spotlight follows pointer; focus-within lights the border (lib) |
| Project tile | reduced / touch | `.spot-off`: flat card, decorative layers hidden |
| Project tile | filtered out | `hidden` attribute (unchanged AC-6) |
| Project tile | case study closed/open | `aria-expanded`, panel open without JS (unchanged) |
| Project filters | empty result | existing behaviour (unchanged) |
| ClickSpark | desktop motion | gold sparks + ring on pointerdown |
| ClickSpark | reduced / touch / motion-off | none |
| Terminal | all existing states | unchanged (AC-31) |
| Skeleton/loading | none needed | All content is static HTML |
| Permission-denied | n/a | no auth in the app |
| Long content | Project titles, stack names | wrap in tiles; stack rail scrolls; FAQ answers wrap |

## Interactions & validation
- Keyboard: every link/button keeps native semantics; SeaWaves/ClickSpark/SpotlightCard add no tab stops; StarBorder keeps anchor Enter behaviour; stack rail is one tab stop with arrow-key scroll (native).
- The only form is the Formspree contact form: required fields and validation unchanged.
- Palette `Ctrl K` / `/` unchanged.
- Pointer: only ClickSpark + SeaWaves cursor bend + SpotlightCard hover light + scramble links (scramble is text, not a pointer effect).

## Responsive behaviour
- Breakpoints: existing Tailwind (`md` 768, `lg` 1024). <768: single column, no canvas, no spotlight, no StarBorder, no tilt, static stack rail, sea fallback SVG. 768-1023: single column hero, poster under CTAs, canvas allowed only when `fine`. >=1024: layouts above.
- 360px: no horizontal scroll (rail scrolls inside its own `overflow-x:auto` box; poster and terminal `min-w-0`); all targets >=44px (chips, filters, rail items not interactive).
- No fixed pixel widths on SeaWaves: container `absolute inset-0` of the hero.

## Accessibility notes
- Contrast: text never sits directly on animated lines. Hero text column has a `--scrim` radial layer; SeaWaves opacity <= 0.55 and masked out behind the text column; verify AA in both themes with axe at 0 s / 2 s / 5 s (AC-25). Gold lines are decorative.
- h1 is plain text, never split. ShinyText/StarBorder are applied to a `<p>`/`<a>`, not headings; text stays real DOM text (accessible name unchanged).
- Decorative: canvas, wave dividers, compass rose, nails, island glyphs `aria-hidden`, `pointer-events:none`.
- Focus: `:focus-visible` ring `hsl(var(--ring))` 2px + 2px offset on every enhanced element (StarBorder override, SpotlightCard lights its border on focus).
- Reduced motion / `html.motion-off`: no canvas, no sparks, no shine (`disabled`), no star travel, LogoLoop replaced by static rail, RoleCycler/other existing rules unchanged. `motion` state comes from `useMotionPref` (reactive); library-level `matchMedia` reads (once on mount) are a second line of defence only.
- No-JS: all text in prerendered HTML; stack names in the static rail; `<details>` FAQ native; project case studies open.
- ClickSpark `ring`/sparks have no `aria-live`; purely visual.
- Dark mode: all new surfaces use tokens; deck bands are the same dark in both themes (contrast verified against `--tty-fg` on `--deck`).

## Platform choices (Baseline-safe, per Modern Web Guidance principles)
Prefer CSS over JS: wave-edge via `mask-image`; `prefers-reduced-motion` + `html.motion-off`; `scroll-margin`/`scroll-padding` already present; `<details>` for FAQ; `scroll-snap` for the static rail; `color-scheme` kept via next-themes. No View Transitions/anchor positioning needed. CWV: canvas absolutely positioned (no layout), fixed heights on the stack band (96px desktop / 80px mobile) so swapping rail <-> LogoLoop causes no CLS; `content-visibility` deliberately not used (breaks anchor jumps and reveal measurements).

## Budgets (frontend verifies; designer estimates)
- Static (initial): SpotlightCard ~3 KB + ShinyText ~3 KB + LogoLoop ~4 KB + `useEnhance`/wrappers ~1 KB = ~11 KB, minus deleted StackMarquee/SpotCard/cursor/magnet ~3 KB => about +8 KB gz vs baseline (limit +20 KB, <170 KB total).
- Lazy chunks (dynamic import): SeaWaves ~7 KB, StarBorder ~5 KB, ClickSpark ~3 KB gz (each <= 40 KB, sum ~15 KB <= 120 KB). Estimates are from source size; measure.
- Mount order: nothing lazy loads before `load`; SeaWaves after idle; StarBorder + ClickSpark after idle (or first pointer move).

## Copy (decorative only; no new facts)
| Where | Text |
|---|---|
| Hero eyebrow | "Captain's log · Bhaktapur, Nepal" (existing) |
| Poster bounty (existing text, now ShinyText) | "BOUNTY: ONE MERGED PR AT A TIME" |
| Below-deck terminal title | "ship's log · rohan@arch: ~" (existing) |
| Stack rail `aria-label` | "Core stack" |
| Section eyebrows | existing ones (Sailor's route, Voyage chart, Treasure maps, Arsenal, Training arc, Questions from the crew, Set sail) with island glyph replacing numerals |
| Footer headline | "Looking for a crew member? Let's set sail." (existing) |
| h1/h2/FAQ/JSON-LD/meta | unchanged |

## AC mapping
| AC | Element / how satisfied |
|---|---|
| AC-19 | "Component sources" table above (6 rows) |
| AC-20 | No dep changes; ogl not needed |
| AC-21 | Static server markup for every enhanced element; h1 unsplit; ShinyText/LogoLoop/StarBorder have plain-text fallbacks |
| AC-22 | `useEnhance().webgl` false on reduced/motion-off/coarse -> SeaWaves never mounted |
| AC-23 | SeaWaves off-screen pause (lib IO) + `dpr={1.5}`; single context |
| AC-24 | SSR-safe patterns (mounted guard, lazy after idle); no hydration swaps except via post-mount state |
| AC-25 | Scrim + opacity limits + masked text column |
| AC-26 | Token-driven colours, props updated on theme change |
| AC-27 | Focus rings on StarBorder/SpotlightCard; ClickSpark never prevents default |
| AC-28 | No raster/video/font files; original SVG only |
| AC-29 | Budgets above; hero LCP = h1/portrait |
| AC-30 | Motif table above; new layouts differ from before (hero horizon, below-deck band, asymmetric map table, shelves, two-column scrolls) |
| AC-31 | Terminal untouched (only moves into the below-deck band) |
| AC-32 | eslint ignore for `bits/**`; tsc/build unaffected |
| AC-33 | Responsive section: 360px rules, 44px targets |
| AC-34 | 404/CNAME/JSON-LD/content rule untouched |
| AC-35 | Removal table above |
| AC-1..18 (carried) | Content, ids, h2 words, terminal, request flow, filters, skills, FAQ, footer, portrait lens all kept; only presentation changes |

## Open risks for frontend
1. `-TW` registry files may use Tailwind 4 syntax; fall back to `-TS-CSS` per component.
2. Registry components read reduced-motion once on mount; our gating (`useEnhance`) must remain the source of truth.
3. `ClickSpark` root wrapper creates a stacking context (`isolate`); re-verify fixed/sticky layering and the skip link.
4. SpotlightCard theme colour wiring and SeaWaves colour probe must be checked against SSR default theme (use post-mount update only).
5. If SeaWaves fails any AC-22/23/25 check after a fix attempt, swap to `LineWaves` (same slot, same gating); do not install both.
