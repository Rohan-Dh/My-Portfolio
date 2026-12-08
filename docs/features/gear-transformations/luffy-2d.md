# Exact-reference 2D Luffy

## Current requirement

Use the exact laughing Luffy in the owner's attached picture, ignore its background, add hover/click animation, and compare the result with that picture. No 3D model, viewer, extra preview controls or replacement pose. Preserve the hero and Gear 4 artwork. Keep changes local.

2D searches found similar laughing/moon compositions, including [this fan-art listing](https://www.deviantart.com/acal1998/art/Monkey-D-Luffy-Gear-5-982152497), but did not establish an exact original source or an open license for the attachment. The implementation therefore uses the **owner-supplied attachment itself**, rather than substituting another artist's pose or keeping the previous Sketchfab model. No Creative Commons attribution is claimed for the supplied picture.

## Artwork fidelity

- `public/images/gear5-luffy-original.png` is a byte-for-byte copy of `/tmp/codex-clipboard-kavABR.png`, 381×319, 214,201 bytes.
- SHA-256 of both original and project copy: `fcb488dff67dd81ab9639a9ea8e920917d615171beccf357988793e551e17a36`.
- `public/images/gear5-luffy-mask.svg` is a lightweight vector encoding of the background-extraction edit's alpha contour, registered to the original 381×319 frame. No generated RGB artwork is shown on the website.
- CSS applies that mask to the unmodified original image. The face, hands, chest, clothing, colors, linework and sandal pixels are preserved. The moon, sky and background clouds become transparent. The source image's original resolution and crop are retained; no claim of newly recovered high-resolution detail is made.
- Comparison checks sample both soles, hair, mouth, forehead hand, chest, belly, shorts and both legs: all are retained; sample moon and sky pixels are transparent. A browser canvas comparison verifies zero RGB differences across fully retained pixels.

![Original, masked original and alignment overlay](./luffy-reference-comparison.png)

## Edit prompt and method

Tool mode: **built-in imagegen**, `transparent_background: true`; edit target was the supplied local image after inspecting it with `view_image`. The generated colored image is not used as the visible art. Only its alpha silhouette is encoded into the SVG mask. This avoids replacing the owner's drawing with generated linework, while keeping the runtime mask far smaller than the 2 MB editing output.

Exact prompt:

> Use case: background-extraction. EDIT TARGET: the attached 381x319 image of laughing Gear 5 Luffy. Remove ONLY the background: dark sky, large white moon behind upper-right, soft unfocused background clouds. Keep the complete illustrated Luffy character and all outlined steam ribbons attached to him. Preserve his exact original pose, placement, scale, proportions, mouth, hand over eyes, other hand at belly, shorts, sandals, linework, shading and colors. Do not redraw, reinterpret, beautify, change style, create a different pose, or add missing body parts beyond the original crop. Preserve the original 381:319 canvas aspect ratio, original framing and every subject landmark at exactly the same normalized coordinate; no recentering, no extra padding, no zoom, no crop. This output will be used ONLY as an ALPHA MASK on the original picture, so pixel-registered silhouette alignment is critical. Make the removed background truly transparent, including openings between the body and outlined steam; no moon, no sky, no backdrop, no ground shadow, no text. This is a precise transparent cutout of the existing drawing, not new character art.

The alpha contour is encoded at half-source-pixel precision with even/odd holes and simplified boundaries. The generated RGB content never replaces the original file. The comparison image is a browser-rendered review sheet, not production UI.

## Behavior

`LuffyArt.tsx` renders one native button with an unselectable, non-draggable image. Fine-pointer hover/keyboard focus gently lifts and tilts an outer wrapper. Click, Enter, Space or touch animates an independent inner wrapper for 850 ms, preserving the whole 2D pose. Repeated clicks cancel and restart the animation. Reduced motion disables the animation control and removes the hover transform; leaving the viewport cancels a running animation. Idle artwork stays still.

All image/mask assets are local. The former Sketchfab bridge, SDK loader, model dialog, data, preview, attribution and related runtime CSS are removed. The earlier [model research](./model-research.md) is retained only as a historical record of the superseded approach.

## Verification

Lint and strict client/SSR/prerender builds passed. **12 targeted tests passed** on desktop/mobile, covering the file hash, zero RGB differences across fully retained pixels, subject/background alpha landmarks, local-only loading, no 3D controls/iframes, hover, Enter/Space/click/touch, reduced motion and cancellation offscreen, both theme palettes and original hero geometry, WCAG A/AA, and content without JavaScript. Browser captures at 360px, 768px and 1280px showed no horizontal overflow or client exceptions. Hero, portrait renderer/shader/model and RoleCycler files have no diff from `fbd45be`.

Preview: `http://localhost:4175/`, dark mode below the terminal. No push or deployment is part of this change.
