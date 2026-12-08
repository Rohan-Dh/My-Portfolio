# Luffy reference and clarity

## Current requirement

Use the laughing Luffy pose in the owner's attached picture, ignore its background, add hover/click animation, and compare the result with that picture. The owner subsequently reported blur and asked for a clearer image that blends with the page. The current display is a **higher-resolution 2D restoration**, preserving the composition and expression; it is no longer claimed to be the identical original RGB pixels. No 3D model, viewer, extra preview controls or replacement pose. Preserve the hero and Gear 4 artwork. Keep changes local.

2D searches found similar laughing/moon compositions, including [this fan-art listing](https://www.deviantart.com/acal1998/art/Monkey-D-Luffy-Gear-5-982152497), but did not establish an exact original source or an open license for the attachment. The **owner-supplied attachment** is the authoritative reference for the restoration, rather than another artist's pose or the previous Sketchfab model. No Creative Commons attribution is claimed for the supplied picture.

## Artwork fidelity

- `public/images/gear5-luffy-original.png` is a byte-for-byte copy of `/tmp/codex-clipboard-kavABR.png`, 381×319, 214,201 bytes.
- SHA-256 of both original and project copy: `fcb488dff67dd81ab9639a9ea8e920917d615171beccf357988793e551e17a36`.
- `public/images/gear5-luffy-mask.svg` preserves the previous background-extraction contour and is used to compare silhouette alignment. It is no longer applied to the displayed image.
- `public/images/gear5-luffy-clear.webp` is the current 1371×1148 transparent restoration, exported at WebP quality 96 with full-quality alpha: 374,232 bytes. It has over 3.5× the source's linear resolution, avoiding enlargement of the blurry 381px thumbnail on high-density displays.
- Restoring sharp ink lines reconstructs detail; it does not recover or preserve every original pixel. The original file remains unchanged for honest comparison. The display uses native transparency, with no image mask, blur filter, brightness filter or hover drop shadow.
- The normalized silhouette overlaps the earlier extraction by approximately 96.3%. Both soles, hair, mouth, forehead hand, chest, belly, shorts and both legs remain within the opaque subject; sample moon and sky pixels remain transparent. Tests require over 94% silhouette overlap and retain all ten landmarks.

![Original upload, previous blurry cutout and clear restoration at the same display size](./luffy-clarity-comparison.png)

The earlier [pixel-preserving mask comparison](./luffy-reference-comparison.png) is retained as a record of the superseded blurry version, not as a claim about the current restoration's RGB pixels.

## Edit prompt and method

Tool mode: **built-in imagegen**, `transparent_background: true`. Input 1 was the supplied local image, inspected with `view_image`; input 2 was the previously generated transparent extraction. The selected restoration was inspected and exported to the workspace as WebP. Format compression changes neither its pose nor its resolution. No CLI image-generation fallback was used.

Exact prompt:

> Use case: precise-object-edit / identity-preserving restoration. Image 1 is the owner's exact original 381x319 drawing, the authoritative pose, face, colors and framing reference. Image 2 is its existing transparent extraction at higher resolution, a transparency/edge reference ONLY. Produce ONE clear high-resolution transparent 2D restoration of this exact Luffy drawing, with crisp clean black ink contours and clean flat anime colors, removing the source blur and compression fuzz. Keep EXACTLY the original pose and composition: huge left sandal sole near upper left pointing toward us, right sandal sole at lower right, airborne laughing body, one hand covering the eyes/forehead, the other hand on the belly, open white shirt, purple-red chest scar, white shorts, outlined curling smoke. The character placement and every major landmark must stay at the same normalized position as image 1. Preserve the expression, anatomy, proportions, folds, grayscale sandal soles and overall muted warm skin/white/gray palette. Do not redesign, change face, add a moon, add new elements, introduce 3D shading, add lighting bloom, glow, blur, shadows outside the silhouette, text, a frame, or a background. Restore sharpness and remove blur only. Maintain the exact 381:319 landscape aspect ratio and original crop; do not recenter, pad, mirror, rotate or change the pose. Output at least 3x the original resolution with a genuinely transparent background; keep all the outlined steam, remove all sky/moon/background clouds. The owner will compare this with the original side by side.

The current comparison image is a browser-rendered review sheet at the same display size for all three versions; it is not production UI. The original reference file and previous SVG contour remain available independently of the restored display asset.

## Behavior

`LuffyArt.tsx` renders one native button with an unselectable, non-draggable image. Fine-pointer hover/keyboard focus gently lifts and tilts an outer wrapper. Click, Enter, Space or touch animates an independent inner wrapper for 850 ms, preserving the whole 2D pose. Repeated clicks cancel and restart the animation. Reduced motion disables the animation control and removes the hover transform; leaving the viewport cancels a running animation. Idle artwork stays still.

All image/mask assets are local. The former Sketchfab bridge, SDK loader, model dialog, data, preview, attribution and related runtime CSS are removed. The earlier [model research](./model-research.md) is retained only as a historical record of the superseded approach.

A faint white/violet radial backdrop draws from the active theme tokens to blend the cutout into the page. This is a separate, static background layer; no filter softens the image or its hover wrapper. The original hover lift and click/tap animation remain intact.

## Verification

Lint and strict client/SSR/prerender builds passed. **12 targeted tests passed** across desktop/mobile, covering the original reference hash, restored resolution and silhouette alignment, subject/background alpha landmarks, absence of image/hover filters, local-only loading, no 3D controls/iframes, hover, Enter/Space/click/touch, reduced motion and cancellation offscreen, both theme palettes and original hero geometry, WCAG A/AA, and content without JavaScript. Browser captures at 360px, 768px and 1280px showed no horizontal overflow or client exceptions. Hero, portrait renderer/shader/model and RoleCycler files have no diff from `fbd45be`.

Preview: `http://localhost:4175/`, dark mode below the terminal. This implementation was first verified locally; the owner subsequently authorized branch push, PR creation and public deployment on 2026-12-08.
