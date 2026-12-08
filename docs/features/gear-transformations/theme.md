# Gear transformation theme

Active branch: `feat/gear-five-theme`, branched from the completed portfolio refresh (`fbd45be`). Do not merge into or push the earlier PR for this theme without a request. Historical local QA captures remain untouched.

## User requirements

- Dark mode: Gear 5 inspired cloud white, ink black and violet; page background matches the existing hero's `#0b0a0d`.
- Light mode: Gear 4 inspired charcoal, deep crimson and warm stone. Reduce the amount of bright white.
- **Keep the entire hero unchanged**: its layout, colors in each mode, portrait, lens, size, behaviors and animations. Hero source files must have no diff from the parent branch.
- Bring the character's energy to life outside the hero, including on mobile, while preserving reduced motion and existing functionality.

## References

The official [Gear 5 collection](https://one-piece.com/news/62396/index.html) describes white and pale violet as its palette; [official Gear 5 figure notes](https://one-piece.com/figure/62727/index.html) emphasize its joyful expression and free movement. The official [Gear 4 Snakeman figure](https://one-piece.com/figure/o4943/index.html) documents its red/black colors. These informed the palettes and motion language; no reference artwork is bundled.

### Gear 5 anatomy refinement

Studied the official [S.H.Figuarts Gear 5 gallery](https://tamashiiweb.com/item/14625/?wovn=en), including its [running pose](https://tamashiiweb.com/storage/images/products/imported/item_0000014625_N3f3LB7z_01.jpg) and [bent-limb pose](https://tamashiiweb.com/storage/images/products/imported/item_0000014625_GG5x9h6n_04.jpg). Reference images were inspected temporarily outside the repository; no photographs are shipped.

Replaced the compact mascot with an original anime-style figure: smaller head relative to the body, longer bare limbs, defined elbows/knees/ankles, individual fingers, an open shirt over a lean torso and X-shaped chest scar, curled brows and the under-eye scar. White hair sweeps upward in separate cloud/flame locks. Loose shorts have soft cuffs; feet wear strapped sandals. A layered shoulder ribbon, folded violet sash and restrained skin/fabric shading add depth. Existing animation groups, tap/keyboard interactions, offscreen pause and reduced-motion behavior remain intact. Gear 4 and all hero files are unchanged.

Refinement validation: lint and production build passed; all four theme/interaction tests and both no-JavaScript tests passed on desktop/mobile. Browser captures at 360px, 768px and 1280px show no horizontal overflow, unresolved SVG gradient references or client exceptions. Preview remains on localhost; this refinement is not pushed or deployed.

The user's explicit character-theme request takes precedence over the older generic repository rule excluding characters. Both illustrations are original code-native SVG fan art, with no official logos, copied image assets or external runtime dependencies.

## Implementation checkpoint

- `src/themes/gears.css`: isolated theme tokens, unified dark surfaces, warm Gear 4 light surfaces, chart/card/footer/loader adaptations and mode-aware SVG motion. Preserves the parent theme tokens locally on `.hero-editorial`; the hero inherits its original foreground explicitly.
- `src/components/GearSpirit.tsx`: original Gear 5 and Gear 4 ink illustrations, shown in the appropriate mode below the terminal. Steam drifts and the character bounces on click/tap/keyboard. Animations pause offscreen, and reduced motion retains static artwork with a disabled animation control.
- `src/components/ThemeToggle.tsx`: compact 04/05 mode badges; existing accessible toggle behavior retained.
- `src/App.tsx`, `src/main.tsx`, `index.html`: mount the illustration outside the hero, import the scoped theme stylesheet and set the theme marker/browser colors. Default/system and saved theme behavior remain intact.

## Validation

- Strict lint and production build (client, SSR and prerender) passed.
- Full Playwright suite: **71 passed, 1 intentional mobile keyboard-wheel skip**. Includes the new palette/hero-preservation and character interaction tests, existing live shader/input tests, startup/reload, navigation, terminal, Skills, Beyond and footer regressions.
- WCAG A/AA automated checks passed in both modes at 360px, including a selected Skills state. Manual browser captures checked the artwork and footer at 360px and 768px, and Skills/Beyond at desktop size; no horizontal overflow or client exceptions.
- Hero computed colors, fonts, borders and geometry match the parent in both modes. The full Hero, SignalPortrait, renderer, shader, scene model and RoleCycler source files have no diff from `fbd45be`.
- Character tap/Space, theme switching, burst reset, offscreen pause and reduced-motion behavior passed on desktop and mobile. Static artwork and prerendered content remain available without JavaScript.

Local preview: `http://localhost:4175/`. Temporary comparison captures are under `/tmp/gear-*`; these are review aids, not production assets. This theme stays on its separate branch and has not been published.

## Deployment boundary

At the owner's request, merged PR #2 was published separately from a clean detached worktree of `main` (`a818a06`). GitHub Pages built `gh-pages` commit `8e26d9d1910ba4481a49e84790ae17388644ae5f` successfully. The custom-domain HTML and its JS/CSS assets match that release; the Gear theme marker and artwork are absent from the published build. `public/CNAME` remains `www.rohandhungana.com.np`.
