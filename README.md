# Rohan Dhungana — portfolio

A single-page React portfolio with the “Grand Line” nautical theme, published to GitHub Pages at https://www.rohandhungana.com.np.

The production build contains the complete page as static HTML. React hydrates it to enable the terminal, command palette, project filters, skill evidence, and optional visual effects. There is no application server or database. The contact form posts directly to Formspree.

## Development

Use Node 22.12+ (the `.nvmrc` selects Node 22) or Node 24+, and npm 10.

```sh
nvm use
npm ci
npm run dev
```

The dev server binds to `127.0.0.1:8080`. Expose it to the network only deliberately, with `npm run dev -- --host`.

## Verification

```sh
npm run lint        # zero errors and warnings
npm run typecheck   # strict application and build-config checks
npm run build       # typecheck, client build, SSR bundle, prerender + 404
npx playwright install chromium
npm test            # desktop and touch/mobile regression tests
npm run check       # lint, production build, browser tests
npm audit           # includes development dependencies
```

Tests use `/usr/bin/chromium` when available, otherwise Playwright’s downloaded Chromium. Set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` to use another executable. Tests start the production preview on loopback port 4174. `.github/workflows/check.yml` runs the same checks in CI.

The browser suite covers prerendering and structured data, filtered-project navigation, deep links, terminal state, keyboard controls, reduced motion, clipboard failures, missing optional chunks, accessibility in both themes, narrow layouts, and reading without JavaScript. It never submits the contact form.

Performance measurements and reproduction commands are in [the December 2026 audit](docs/performance/2026-12-08.md). Gear artwork uses responsive 400/800px variants with the original images retained for larger displays. Font files split common and extended characters using complementary Unicode ranges; original outlines, advances, ligatures and extended characters remain available. Hero artwork rebuilds only when its size or theme changes, using a preallocated particle buffer.

## Structure

- `src/App.tsx`: page composition and global command shortcuts.
- `src/data/profile.ts`: profile facts, work claims, stable content IDs, projects, skills, FAQs, and metadata descriptions.
- `src/components/`: portfolio sections; `bits/` contains the customized visual effects; `ui/` contains the dialog, command palette primitives, and notification renderer actually used by the site.
- `src/hooks/`: motion preferences, idle/device gating, viewport observation, reveals, and timelines.
- `src/lib/`: terminal parser, evidence matching, navigation, lazy GSAP loader, deferred notification queue, metadata generation, and helpers.
- `src/effects/`: imperative Canvas/WebGL effects with cleanup and visibility handling.
- `src/index.css` and `tailwind.config.ts`: semantic light/dark tokens, typography, responsive styles, and motion rules.
- `src/entry-server.tsx` and `scripts/prerender.mjs`: build-time rendering and generation of `dist/index.html` / `dist/404.html`.
- `public/`: portrait images, résumé, social image, icons, sitemap, robots file, custom-domain `CNAME`, and self-hosted font subsets with their SIL Open Font Licenses.
- `tests/`: behavior and accessibility regression tests.
- `docs/features/onepiece-redesign/`: historical design specifications and QA evidence; consult the current source and this README for implementation details.

## Content and motion

Keep factual copy in `profile.ts`. Preserve existing content IDs when editing titles so bookmarked links and evidence continue to work. Request-flow stages reference named work claims rather than array positions. Vite generates canonical, Open Graph, Twitter, and Person metadata from the profile; the FAQ component uses the same FAQ array for visible answers and JSON-LD.

The nautical opening plays for 3 seconds, with readable Chart / Build / Queue / Ship words, a sailing ship, and a half-second wave exit. It runs on both `/` and `/#top`, dismisses immediately on a key, click, or scroll, and skips other section deep links, reduced motion, motion-off, and the 404 page. Home reloads correct a saved browser scroll offset under the opening, releasing correction immediately on user input; back/forward restoration resumes after initial loading. It runs independently of React and never waits for assets or warms up unrelated chunks. Without JavaScript it stays hidden. Offscreen sections skip layout during normal reading. Explicit section navigation materializes the page for the remainder of the visit so smooth-scroll destinations stay fixed; ordinary clicks, typing, and theme changes keep offscreen deferral enabled. Section changes use masked heading reveals, a divider sweep, and staggered content entrances. These replay after an item leaves the viewport completely, including returns through navigation links. Focused content stays visible, reduced motion stays static, and whole sections retain their layout. The notification renderer loads on the first notification.

Sand, click sparks and animated borders run after load/idle on capable desktop devices. Footer water, the compass and glyph-name effects also work on phones and tablets; water loads near the footer after idle and supports touch while preserving native scrolling. Reduced motion keeps the complete ocean artwork as a still frame. Fluid physics is limited to 30 fps and reuses typed buffers. Sand display is capped at 30 fps and falls back to the static background on software WebGL renderers. Effects pause offscreen and clean up their resources. The operating-system reduced-motion preference freezes decorative effects. The hero follows that preference automatically; older manual motion preferences still apply to other section effects.

## Deployment

```sh
npm run deploy
```

This builds and publishes `dist/` with `gh-pages`. Run it only when publication is intended. Preserve `public/CNAME` so the custom domain continues to work. `build:dev` creates a client-only development bundle and is not the production deployment build.

The npm lockfile is authoritative; use `npm ci` for reproducible installations.

## Section transitions

Each section has a distinct nautical entrance and an original chapter mark: manifest, voyage, folded map, connected stack, training log, sail, radio signal, and anchor. GSAP draws each chapter mark and its route line with scroll progress; the existing viewport observer handles repeatable local entrances. Projects and Education use masks, Skills assembles its cards, and Contact brings the copy and form in from opposite sides. Reduced motion and motion-off retain static content. Native scrolling, deep links, the three-second opening, and all factual copy are preserved.

The [research and section design notes](docs/features/section-transitions/research.md) compare the reference portfolio, GSAP, Motion, React Bits, 21st.dev, Codrops, and Anime.js with source links and implementation references.

## Hero portrait

The hero starts its entrance during the opening’s half-second exit, with the GPU canvas prepared behind the opaque cover. If graphics arrive after that handoff, the scene swaps in fully assembled without fading visible text out again.

The full-hero portrait scene follows the live [Askane](https://www.askane.agency/) reference: fine square particles assemble into the monochrome portrait, while a refractive glass lens follows the pointer or drifts automatically after 2.6 seconds of inactivity. It includes velocity stretch, chromatic edges, pointer displacement, click shocks, magnetic buttons and scroll dispersal. Single pointer-down creates one impact; double-click creates two. Touch taps do not trigger impacts. The portrait appears on desktop and tablets at 768px and wider. Mobile hides it before hydration, selects an inline placeholder instead of downloading the photograph, and never starts the renderer. Crossing the breakpoint mounts or disposes the scene automatically; mobile retains the hero copy, links, background and opening.

The renderer uses the existing local portrait and independently written WebGL2 shaders. It is lazy-loaded, pauses offscreen/when the document is hidden, caps backing pixels at four million, and cleans up GPU resources and listeners. Unsupported/software graphics, shader failure, context loss and OS reduced motion receive a composed static halftone-and-glass fallback. No JavaScript retains a CSS photo/glass composition. Image dragging and selection are disabled. The header motion switch and View photo option have been removed. See the [implementation notes](docs/features/hero-editorial/research.md) and [live-reference audit](docs/features/hero-editorial/reference-audit.md).

## Skills design

The Skills section uses a connected technology map, five category cards, and contextual links to the work. It adapts [Magic UI's Animated Beam on 21st.dev](https://dev.21st.dev/@dillionverma/components/animated-beam) to fixed SVG coordinates and CSS pulses, with the upstream MIT notice in `src/components/bits/AnimatedBeam.tsx`. The restrained magnetic hover interaction takes inspiration from [Dennis Snellenberg's portfolio](https://dennissnellenberg.com/); it uses a local pointer handler and one animation frame per move. No additional animation dependency is required.

All 31 technologies remain sourced from `profile.ts` and rendered into the HTML. Desktop keeps the work preview beside the cards; mobile places links inside the selected category. The beam pauses when its map leaves the viewport. Reduced motion and the site motion toggle disable the animation and magnetic movement. Colors adapt to both themes, and every skill remains a keyboard-operable toggle with a live selection announcement. Styles are scoped in `src/components/SkillsExplorer.css`.

## Beyond code design

The shore-leave notebook adapts 21st.dev's bento and 3D-card patterns into six illustrated interest cards. It includes a miniature tiling desktop with layout controls, keyboard lighting controls, an original motorcycle sketch, a featured sailing postcard, a tool constellation, and a GitHub branch illustration. All descriptions come from `profile.ts`; controls are keyboard accessible, touch keeps the static layout, and reduced motion disables tilt and decorative movement. See the [research and design notes](docs/features/beyond-code/research.md) for sources and implementation references.

## Ship’s log terminal

The terminal uses a responsive Arch-style window with JetBrains Mono, a colored prompt and inline command input. Mobile keeps 16px page gutters. Scrollback wraps long output inside the window, and the input follows the last command rather than sitting in a detached bottom bar. Up/Down history restores an unfinished draft; Tab completes commands/arguments; Ctrl+C cancels input, Ctrl+L clears output, Ctrl+A/E move the caret and Ctrl+U/K remove text before/after it. The local portfolio command parser remains the source of supported commands. SSR/no-JavaScript retains readable sample output.

Hovering or swiping over the inactive terminal scrolls the page. Clicking/tapping inside or focusing it with the keyboard activates its internal scrollback and contains scrolling at the panel edges. Clicking outside, moving focus outside or pressing Escape returns scrolling to the page.

## Gear transformation themes

Dark mode uses cloud white, ink black and violet with the hero's dark canvas color; light mode uses warm stone, charcoal and crimson. The hero retains its existing layout, palette and portrait effects in both modes. Below the terminal, transparent 2D Gear 5 and Gear 4 Boundman illustrations respond to hover/focus and click/tap/keyboard input. Reduced motion keeps static artwork, and animations cancel offscreen or when switching modes. Artwork is local and lazy-loaded, with no embedded 3D viewer or additional animation dependency. See the [theme notes](docs/features/gear-transformations/theme.md), [Gear 5 comparison](docs/features/gear-transformations/luffy-2d.md) and [Boundman research and comparison](docs/features/gear-transformations/boundman-2d.md).
