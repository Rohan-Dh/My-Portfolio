# Hero renderer

The [live Askane hero](https://www.askane.agency/) was inspected in Chromium at rest, on movement, single/double click, hold, button/navigation hover, inactivity, scrolling, and mobile touch. Initial inspection had only reached its composed static graphics fallback. The subsequent live-renderer audit corrected that interpretation before this implementation began. See [the detailed observations and continuation checkpoint](reference-audit.md).

The portfolio uses its own portrait, factual content, fonts, and theme. No reference images, scripts, fonts, or styles ship with it. No additional runtime dependency was added.

## Implementation

- `src/components/Hero.tsx` / `.css`: full-height scene behind the entire hero; editorial name and native résumé/email/project links. Mobile includes the portrait beneath the copy, following the latest reference request.
- `src/components/SignalPortrait.tsx` / `.css`: lazy mounting, OS motion preference, nonselectable/nondraggable image, accessible portrait alternative text, and composed CSS fallback if scripts fail or JavaScript is disabled. No View photo, pulse, or motion-toggle UI remains in the hero/header.
- `src/lib/hero-scene-model.ts`: deterministic pointer, spring, idle orbit, click, entrance and crop calculations. Over the portrait, radius is 16px on desktop and 12px on mobile in both tracking and idle modes. Off the portrait, radius stays 25px / 18px, configured independently. Magnification remains 1.12, idle timeout 2.6 seconds and entrance 1.9 seconds.
- `src/effects/hero-portrait.ts`: fine square point geometry, portrait sampling, clean monochrome sharp lens texture, a diffusing pointer velocity field, magnetic CTA handlers, viewport/theme rebuilding, offscreen/document-visibility suspension and cleanup. GPU backing store is capped at 4 million pixels and DPR 2. Expensive glass shading is scissored to the lens/shadow bounds.
- `src/effects/hero-portrait-shaders.ts`: independently written point and refractive-glass shaders, including idle drift, twinkle, diagonal sweep, focus pulse, entrance assembly, shock wave, scroll dispersal, chromatic refraction, moving rim, gloss and movement stretch.

Native non-touch pointer-down causes one shock and one lens scale impulse. A double click causes two ordinary impacts. Holding causes only the initial impact; touch taps and controls cause none. There is no separate double-click/photo mode. Controls shrink the lens, header navigation hides it, and inactivity or leaving the hero restores its orbit. Touch scrolling remains native.

## Fallbacks and limits

Hardware WebGL2 renders the live scene. Software/unavailable graphics, shader failure, context loss and OS reduced motion receive a composed static halftone portrait with a magnified glass lens. Graphics are never forced on visitors. Context loss remains static through resize and scrolling. Changing the OS preference disposes the old scene and uses a fresh canvas when motion returns. The no-script fallback uses a monochrome photo and CSS glass composition rather than a particle animation.

The interaction timings follow the observed live reference; the lens size is tuned to the owner's preference. The portrait is local artwork, so pixel identity with Askane's statue is neither expected nor claimed. Reduced motion deliberately freezes all decoration; the reference's live lens continued moving in that mode.

## Validation

`tests/hero-scene.spec.ts` covers deterministic state transitions and exercises actual shaders through a test-only software-adapter capability override. The browser lifecycle covers entrance, automatic lens, clicks/double-click/hold, touch, control/nav hover, idle timeout, scroll/offscreen suspension, viewport rebuilding and graphics loss. `tests/portfolio.spec.ts` covers unsupported graphics, removed controls, image dragging/selection, native links, both themes, reduced motion, no JavaScript and the wider portfolio regressions. See the audit checkpoint for current run results.

## Idle lens refinement

The owner clarified that the circle must be **smaller on the face than outside the image**, with consistent on-image sizing. Portrait diameter is now **32px on desktop and 24px on mobile**, in both tracking and idle modes. Transparent/background diameter remains **50px / 36px**. The former idle-versus-tracking radius multiplier is removed. Click/ripple animation remains; even the maximum on-image click-scale impulse has a smaller radius than the outside circle. The static Canvas and CSS fallbacks use the same small portrait size.

`prepareArtwork` caches the portrait's alpha silhouette at roughly four CSS pixels per cell whenever artwork is rebuilt. Each frame checks the lens's smoothed center with one array lookup; there are no per-frame image reads, GPU readbacks, debug guides or extra rendering passes. Radius transitions remain separate from visibility, preserving opacity, magnification, drift and click impulses. The static Canvas fallback also checks its fixed center against the silhouette; the no-JavaScript CSS composition retains its fixed idle lens.

Live graphics tests measure the actual radius over the portrait and over a transparent point **inside the image's rectangular bounds**, then verify re-entry, idle, pointer leave and fallback rim dimensions. State tests cover off-portrait sizing in both tracking and idle modes.

## Reload and opening coordination

The opening runs on both `/` and `/#top`. Other section hashes still skip it. A homepage reload suppresses and corrects native saved scroll offsets during startup, while a user’s first interaction immediately releases the correction. Normal history restoration resumes after loading/fonts settle. The intro’s timeouts remain independent of assets and React.

The GPU frame is prepared behind the opaque opening. Its entrance starts during the half-second wave exit, rather than hiding content after the loader has already disappeared. If graphics preparation finishes after that transition, the portrait switches fully assembled and does not restart a text entrance. Opening input listeners use capture so hero pointer handlers cannot block dismissal. Regression tests cover real reloads from nonzero scroll offsets, slow fonts with intentional scrolling, `/#top`, delayed graphics and native input propagation.

## Lens cleanup

Removed all facial construction lines, labels, dashed axes, guide circles, golden-ratio spiral and numeric annotations from the shared sharp texture. Both the live glass lens and composed static fallback now show the clean portrait. Refraction, highlights, colored rim, magnification and the smaller idle radius are retained.

Verified clean-lens screenshots: [dark theme](evidence/lens-dark.png) and [light theme](evidence/lens-light.png). Captured from the production build with the live renderer enabled in the test browser.
