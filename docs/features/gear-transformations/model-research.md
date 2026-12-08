# Free Gear 5 asset research and integration

**Historical / superseded:** the owner subsequently requested their exact supplied 2D picture with no 3D model. The model integration described below has been removed. Current implementation and comparison: [Exact-reference 2D Luffy](./luffy-2d.md).

## Selection

Selected **[Luffy Gear 5 by Cloud Runner](https://sketchfab.com/3d-models/luffy-gear-5-71ad795568244190beb124a124cd0fd1)** on Sketchfab. Its white hair, jacket and shoulder cloud, black outlines and violet sash fit the Gear 5 dark palette. The creator lists it under **[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)**. This is freely licensed artwork; the Sketchfab viewer itself is a hosted service, not an open-source renderer bundled with the portfolio.

Verified through the [public model metadata](https://api.sketchfab.com/v3/models/71ad795568244190beb124a124cd0fd1): downloadable, creator Cloud Runner (`Psycho.com`), Creative Commons Attribution 4.0, 376,614 triangles, no animation clips. The supported download endpoint requires authentication; the integration uses the supported public embed without credentials or scraping geometry.

## Alternatives checked

| Source | Asset / license shown | Assessment |
| --- | --- | --- |
| [Sketchfab — Cloud Runner](https://sketchfab.com/3d-models/luffy-gear-5-71ad795568244190beb124a124cd0fd1) | Gear 5 character, CC BY 4.0 | Selected for its clean white/violet silhouette. Optional loading keeps the detailed geometry out of normal browsing. |
| [Sketchfab — Cyrone](https://sketchfab.com/3d-models/monkey-d-luffy-gear-5-254bcf760e36447b96e93de956ab94c4) | Gear 5, CC BY 4.0; 19,456 triangles, 33 clips | Lighter, but the initial giant fist/lightning composition gives the character much less space in this section. |
| [Sketchfab — LR-Scans](https://sketchfab.com/3d-models/luffy-gear-5-figure-ce83627a46e94367b7f66d7ebaf7cfb9) | Figure scan, CC BY 4.0; 43,014 triangles | More elaborate statue/base, with dark/red elements and scan texture. Less cohesive with the cloud-white/violet panel. |
| [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Luffy_Gear.jpg) | Photograph of a statue, CC BY-SA 4.0 | Freely licensed photograph, but no editable character geometry or interactive structure. |
| [VectorStock](https://www.vectorstock.com/royalty-free-vector/monkey-d-luffy-in-gear-5-fifth-mode-one-piece-vector-47949080) | Free personal/noncommercial license; paid commercial options | Not an openly licensed model; unsuitable as the requested reusable structure. |

## Implementation

- `src/data/gear-model.ts`: source, creator, license and local asset paths.
- `public/images/gear5-cloud-runner.jpg`: 660×720, 48,273-byte local render captured with the documented Viewer API `getScreenShot` function. Only the background is changed to `#0b0a0d`; original model geometry, materials and camera remain intact. No model files are redistributed.
- `public/licenses/gear5-model.txt`: attribution and render adaptation notice. Model/creator and CC BY 4.0 links remain visible next to both the preview and viewer.
- `GearModel.tsx`: lazy local poster and an opt-in 3D button. No Sketchfab requests occur before the button is pressed. The model dialog and its shared Radix dialog chunk load on demand.
- `GearModelDialog.tsx`: responsive, labeled modal with a 44px close control, keyboard focus return, loading/failure states and retry. Only status messages from the current bridge frame and same origin are accepted.
- `public/gear5-viewer.html`: separate iframe lifecycle for the official 6.5 KB Viewer API SDK. The free public embed keeps provider branding, uses a matching black background, disables automatic rotation/camera introduction, and pauses rendering in a hidden tab. Closing the dialog destroys this frame, its listeners and the nested WebGL viewer.
- Reduced motion leaves the preview still; the interactive model has no automatic animation. Normal-motion preview drift stops offscreen. Gear 4 keeps its original tap/Space animation. The hero remains unchanged.
- If the provider, network or WebGL is unavailable, the local preview remains visible with retry and a source link. With JavaScript disabled, the image and attribution are available and the inactive 3D control is hidden.

The original-art-only repository rule is superseded for this asset by the owner's explicit request to integrate a freely licensed Gear 5 structure. This does not authorize other external artwork or public deployment.

## Verification

The real supported embed loaded through the local bridge in desktop and touch browser tests. Mouse and native touch dragging changed the rendered model; closing left only the main page frame. No client exceptions were recorded. Static previews were inspected at 360px, 768px and 1280px without horizontal overflow. The actual SDK/network failure path at 360px passed WCAG A/AA checks with no violations. Graphics tests use a test-only software-adapter override because production correctly rejects unsupported headless WebGL; the site does not change capability detection.

Automated coverage checks that the preview stays local, the viewer is opt-in, attribution is present, close/Escape restores focus, the modal fits mobile, retry works after provider failure, and unrelated postMessage events cannot fake a ready state. Theme tests retain the hero's style/geometry comparison and Gear 4 interaction/reduced-motion checks. Full regression suite: **77 passed, 1 intentional mobile keyboard-wheel skip**; lint and client/SSR/prerender builds passed. The final spacing refinement reserves room beneath the preview for its button, keeping the character's legs visible; model/theme checks were repeated and preview geometry verified at 360px, 768px and 1280px. The spacing regression freezes only the decorative image drift while measuring layout, so animation transforms do not cause subpixel assertion noise.

References: [Viewer API introduction](https://sketchfab.com/developers/viewer), [Viewer API functions](https://sketchfab.com/developers/viewer/functions), [free embedding and paid customization boundaries](https://sketchfab.com/blogs/enterprise/optimize-integration-3d-models).
