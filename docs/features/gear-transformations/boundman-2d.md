# Gear 4 / Boundman in light mode

## Requirement and research

Apply the same clear, transparent 2D treatment used for Gear 5 to light mode, researching Luffy's Gear 4 Boundman (Bounce-Man) first. Keep the hero and the approved Gear 5 illustration unchanged. Use hover and click/tap animation, without a 3D model, image frame or separate viewer. Work stays on `feat/gear-five-theme` and localhost.

The official [Tamashii Nations FiguartsZERO Gear 4 Boundman page](https://tamashiiweb.com/item/13989/?wovn=en) and its front/detail photos establish Boundman's inflated torso, enormous dark Haki arms, short legs and shoulder steam. The [official One Piece Boundman figure listing](https://one-piece.com/figure/o4615/index.html) corroborates the form; its search-indexed description was available, but direct page retrieval timed out. The [Dressrosa figure article](https://www.toy-people.com/en/?p=102369) provided additional outfit context. Photos were inspected locally as anatomy references; none are bundled in the website.

The selected original fan illustration uses the familiar Dressrosa-inspired red vest, blue shorts and yellow sash, rather than the Wano outfit in the primary reference. Its distinguishing features are:

- A round, inflated muscular torso and X-shaped chest scar.
- Oversized near-black/crimson Haki fists with flame markings toward the shoulders.
- Small bent Haki legs and bare feet, black swept hair and a fierce toothy grin.
- Off-white curling steam, fully contained within the transparent canvas.

This is an original flat 2D pose informed by the form's anatomy, not an exact reproduction of a reference photograph or a 3D render. The explicit character request supersedes the older generic repository rule excluding characters.

## Asset and visual comparison

Production asset: [`public/images/gear4-boundman-clear.webp`](../../../public/images/gear4-boundman-clear.webp), **1448 × 1086**, **356,844 bytes**, native alpha. Exported at WebP quality 96, alpha quality 100, without resizing. It has no painted background, CSS mask, image filter, blur or hover shadow. A separate faint crimson/stone radial layer blends the surrounding stage into the light palette.

![Previous simplified artwork beside the researched Boundman illustration](./boundman-comparison.png)

Both review panels use the same image width and warm stone background. The comparison is documentation only. The new file provides ample source resolution for the maximum 381px CSS display width, including high-density screens.

## Generation method and exact prompts

Tool mode: **built-in imagegen**, with `transparent_background: true`. No image-generation CLI fallback was used. Inputs were viewed before use. The initial illustration was inspected; a second edit corrected the edge framing. The selected PNG was inspected and exported to WebP using ImageMagick solely for format compression.

Initial inputs: the official front/detail photos for anatomy, and the existing Gear 5 WebP for linework style only. Exact initial prompt:

> Use case: illustration-story. Create one ORIGINAL crisp full-body 2D anime illustration of Monkey D. Luffy in his famous Gear Fourth BOUNDMAN / Bounce-Man form, for the light mode of a warm stone, charcoal and crimson portfolio. Reference images 1 and 2 are official figure photos: use ONLY to understand Boundman's anatomy, Haki/flame markings, short legs and steam collar; do NOT make a photograph, toy, 3D render, base or copy their pose. Reference image 3 is the existing Gear 5 artwork: match ONLY its crisp black ink outlines, clear flat cel shading, high resolution and transparent presentation. Do NOT copy the Gear 5 pose, white hair, white outfit or slender body.
> Boundman must be immediately recognizable: massively inflated rounded barrel-shaped muscular torso, enormous near-black Haki-coated forearms and clenched fists with deep crimson red reflective cel highlights and curving flame-shaped markings extending toward his shoulders/chest; much smaller short Haki-coated legs and bare feet; tan exposed rounded abdomen, chest muscles and the X-shaped chest scar; wild swept black hair; dark eye surrounds, intense pupils and a fierce toothy grin. Keep human fingers, knuckles and toes anatomically coherent. This is bulky Boundman, NOT slender Snakeman, NOT a normal muscular Luffy, NOT a tiny chibi mascot, NOT white-haired Gear 5.
> Use a familiar Dressrosa-inspired outfit: torn open red vest/shirt behind the shoulders, a small golden-yellow waist sash, short blue denim shorts with pale frayed cuffs, and dark Haki-coated bare feet. Clothing is secondary to the charcoal/crimson arms and warm skin. Original dynamic three-quarter bouncing boxing stance: one huge fist forward at chest height, the other pulled back and raised, round body suspended, both short legs bent with feet visible. A continuous off-white curling steam ribbon loops around the shoulders with a few clear outlined curls; do not bury the torso or fists in smoke.
> Genuinely transparent background. One isolated character only, landscape approximately 4:3 canvas, minimum 1200px wide. Keep the entire silhouette including hair, fists, steam and feet inside the frame with a small safe margin on all sides. Sharp clean linework at high-density screen resolution, restrained flat 2D anime highlights; no blur, bloom, rim glow, airbrushed lighting or soft-focus effects. No moon, sky, scenery, circle, picture frame, ground shadow, pedestal, rubble, words, logos, labels or watermarks.

Framing edit input: the first generated illustration. Exact edit prompt:

> Precise framing edit only. Keep this exact crisp 2D Gear 4 Boundman illustration, pose, face, proportions, black/crimson fists, red vest, blue shorts, yellow sash, steam design and colors unchanged. The current steam and feet nearly touch or slightly clip the canvas edges. Fit the complete existing illustration inside a 4:3 landscape transparent canvas with an honest 8% transparent safe margin on EVERY side. The entire head, both fists, full steam curls and both bare feet must be comfortably inside the frame. Complete only any tiny outer steam/foot contour that was clipped by the old canvas. Do not redesign or move body parts relative to one another. No background, moon, ground, shadow, glow, blur, text, frame, logos, extra limbs or new objects. Keep the same sharp flat 2D anime linework at least 1200px wide. This is only a padding/framing correction, not a different illustration.

Selected generation: `exec-20d5771b-d3f5-42b8-809b-9e07f3399c83.png`, retained in the session's generated-images directory; the optimized workspace export above is the runtime asset.

## Implementation and behavior

`GearSpirit.tsx` renders both forms with CSS theme visibility and passes active-mode/viewport visibility to `LuffyArt.tsx`. The shared native button retains keyboard semantics, visible focus, non-draggable/unselectable images, and static prerendering. Gear 4 replaces the old simplified SVG; Gear 5 keeps its original source, default markup, size and movement profile.

Gear 4 has a gentle lift/tilt on fine-pointer hover or keyboard focus. Click, tap, Enter or Space produces a **780ms squash, airborne bounce and settle**. Repeated activation cancels and restarts the animation. Theme switching, leaving the viewport or enabling reduced motion cancels active movement; reduced motion keeps static artwork and disables its animation control. There are no permanent idle animation loops, overlays, viewer controls or extra dependencies.

## Verification

- Strict lint, typecheck, client/SSR builds and prerender passed.
- **12 targeted Playwright checks passed** across desktop/mobile, covering both forms' resolution/transparency, Gear 5 reference identity and silhouette, hover, keyboard/touch, reset and cancellation, reduced motion, palette/hero preservation, narrow-width WCAG A/AA and no-JavaScript content.
- Actual light-mode captures at 360px, 768px and 1280px show clear artwork without horizontal overflow or client exceptions. The image has no computed filter at any size.
- Hero/portrait/renderer/shader/scene-model/RoleCycler source files have no diff from `fbd45be`. All three Gear 5 image/reference/mask assets have no diff from `e599c08`.

Preview: `http://localhost:4175/`, **light mode, below the terminal**. This implementation was first verified locally; the owner subsequently authorized branch push, PR creation and public deployment on 2026-12-08.
