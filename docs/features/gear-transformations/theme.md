# Gear transformation theme

Active branch: `feat/gear-five-theme`, branched from the completed portfolio refresh (`fbd45be`). The owner authorized pushing this branch, opening a separate PR and deploying it on 2026-12-08. Historical local QA captures remain untouched.

## User requirements

- Dark mode: Gear 5 inspired cloud white, ink black and violet; page background matches the existing hero's `#0b0a0d`.
- Light mode: Gear 4 inspired charcoal, deep crimson and warm stone. Reduce the amount of bright white.
- Preserve the hero's layout, colors in each mode, portrait, behaviors and animations. After the initial theme deployment, the owner explicitly requested a smaller lens for idle/outside and pointer movement; the sizing constants and static CSS now include that adjustment. See [current lens dimensions](../hero-editorial/research.md#idle-lens-refinement).
- Bring the character's energy to life outside the hero, including on mobile, while preserving reduced motion and existing functionality.

## References

The official [Gear 5 collection](https://one-piece.com/news/62396/index.html) describes white and pale violet as its palette; [official Gear 5 figure notes](https://one-piece.com/figure/62727/index.html) emphasize its joyful expression and free movement. The official [Gear 4 Snakeman figure](https://one-piece.com/figure/o4943/index.html) documents its red/black colors. These informed the palettes and motion language; no reference artwork is bundled.

The user's explicit character-theme request takes precedence over the older generic repository rule excluding characters. Gear 4 now uses original, high-resolution transparent 2D Boundman artwork, researched from official anatomy references; see [research, comparison and exact prompts](./boundman-2d.md). Gear 5 uses a clear 2D restoration of the owner's supplied pose, following their request to remove source blur and blend it into the background; see [2D fidelity comparison and edit prompt](./luffy-2d.md). The original attachment remains unchanged as a reference. The previous 3D model integration is removed. No official logos are added.

## Implementation checkpoint

- `src/themes/gears.css`: isolated theme tokens, unified dark surfaces, warm Gear 4 light surfaces, chart/card/footer/loader adaptations and distinct hover profiles. Preserves the parent theme tokens locally on `.hero-editorial`; the hero inherits its original foreground explicitly.
- `src/components/GearSpirit.tsx`: switches between two high-resolution transparent 2D forms in `LuffyArt.tsx` below the terminal. Both support hover/focus and click/tap/keyboard animation, with a firmer bounce for Boundman. Animations stop offscreen or on theme changes, and reduced motion retains static artwork.
- `src/components/ThemeToggle.tsx`: compact 04/05 mode badges; existing accessible toggle behavior retained.
- `src/App.tsx`, `src/main.tsx`, `index.html`: mount the illustration outside the hero, import the scoped theme stylesheet and set the theme marker/browser colors. Default/system and saved theme behavior remain intact.

## Validation

- Strict lint and production build (client, SSR and prerender) passed.
- Latest targeted Playwright checks: **12 passed** across desktop/mobile. Includes original-reference identity, restored image resolution and silhouette alignment, transparency and absence of blur filters, hover/click/keyboard/touch, reduced motion/offscreen cancellation, palette/hero preservation, Gear 4 interaction, WCAG A/AA and no-JavaScript fallbacks. Superseded 3D viewer tests are removed with that feature.
- WCAG A/AA automated checks passed in both modes at 360px, including a selected Skills state. Manual browser captures checked the artwork and footer at 360px and 768px, and Skills/Beyond at desktop size; no horizontal overflow or client exceptions.
- Hero copy colors, fonts, borders and geometry match the parent in both modes. Hero layout, portrait image, shaders and RoleCycler remain unchanged from `fbd45be`; the scene model, renderer and static portrait CSS include the owner's subsequent portrait-aware lens sizing, with a smaller circle on the portrait than outside it.
- Character tap/Space, theme switching, animation reset, offscreen pause and reduced-motion behavior passed on desktop and mobile. Static artwork and prerendered content remain available without JavaScript.

Local preview: `http://localhost:4175/`. Temporary comparison captures are under `/tmp/gear-*`; these are review aids, not production assets. The theme stays on its separate branch for the requested PR.

## Deployment boundary

Before this theme's publication, merged PR #2 was deployed separately from a clean detached worktree of `main` (`a818a06`), producing `gh-pages` commit `8e26d9d1910ba4481a49e84790ae17388644ae5f`. The owner has now requested deployment of the Gear theme branch as well as its PR. Publication uses the existing `gh-pages` branch; `public/CNAME` remains `www.rohandhungana.com.np`.
