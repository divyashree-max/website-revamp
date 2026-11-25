# Product detail pages

Implemented locally; not deployed.

Routes: `/products/dna/`, `/products/orbit/`, `/products/matrix/`, `/products/helix/`.
Local preview: http://127.0.0.1:5175/products/dna/

## Implementation

- Explore buttons reveal with each homepage product. A curved scene-clear and camera transition reuse the same product canvas, GLB, studio lighting, video mapping and kinetic controller. Return restores the showcase position; native history and direct routes work.
- Accessible product heroes provide complete horizontal orbit, constrained vertical orbit/zoom, reset and independent kinetic pause. Touch retains page scrolling. User input stops automatic camera rotation.
- Each page includes distinct model-grounded copy, motion footage, asymmetric editorial studies, three applications, enquiry actions and links to the other products.
- Only the visible viewer renders. Offscreen motion videos pause, assets load lazily, route handlers clean up and the model cache remains bounded to two products. Reduced motion keeps readable content and manual inspection.
- Static product HTML and route metadata are emitted by Vite for the existing subpath hosting convention.

## Changed files

New runtime modules: `src/product-content.js`, `src/product-page-template.js`, `src/product-pages.css`, `src/product-pages.js`, `src/product-inspection.js`, `src/product-study-render.js`.

Integration changes: `index.html`, `vite.config.js`, `src/main.js`, `src/crystal-section.js`, `src/crystal-experience.js`, `src/products-experience.js`, `src/products-stage.js`, `src/services-stage.js`, `src/stories-stage.js`, `src/media.js`, `src/cursor.js`.

Tools/checks: `tools/server.cjs`, `tools/product-render.html`, `tools/render-product-studies.cjs`, `tools/render-product-motion.cjs`, `tools/review-product-pages.cjs`, `tools/record-product-pages.cjs`, `tools/verify-product-pages-build.cjs`, `tests/product-pages.spec.cjs`, and the intentional Explore-UI allowance in `tests/product-shadows.spec.cjs`.

## Assets and checkpoint

`public/assets/product-studies/` contains 24 actual-GLB WebP studies (1440 × 1080): front, opposite, display, component, base and motion for each product. Four H.264 motion clips (960 × 720) use the existing renderer/controllers and total approximately 4.48 MB. These are renders, not installation photographs. Orbit's two close-ups were corrected after visual review found an empty named helper rather than renderable mesh bounds.

Recoverable pre-edit source: `evidence/product-pages/checkpoint/`.
Reference frames: `evidence/product-pages/reference/`.
Render subjects/cameras/bounds: `evidence/product-pages/render-report.json`.
Visual captures and QA recording: `evidence/product-pages/final/`. The recording includes deliberately sought transition states for inspection rather than representing uninterrupted real-time interaction.

## Verification performed

- Seven product-page browser tests passed: all Explore routes, entry/return and original scroll, direct loads/reloads, Back/Forward, interrupted return reversal, selected-model-only initial fetch, 360/keyboard/reset/pause controls, video continuity, offscreen suspension, repeated-navigation cache bounds, imagery decoding, mobile/reduced motion, and missing-GLB fallback.
- Existing four product and three shadow regression tests passed. Approved homepage camera/configuration/kinetic modules remain covered by regression checks.
- Production build passed. All four built routes also passed at the deployment-style `/website-revamp/` base, with no page errors or failed responses.
- Inspected entry progress 0, 10, 25, 50, 75, 90 and 100 percent; all four desktop heroes, actual GLB studies/motion cycles, mobile and reduced-motion captures. Corrected mobile framing, control clearance, Orbit close-ups and reverse-navigation continuity.
- Recorded warm RAF intervals for 120 samples per viewer on this Windows/Edge setup: median approximately 16.7 ms, p95 approximately 16.9–17.0 ms. These are browser scheduling observations, not GPU timings or a physical-device performance guarantee.
- `git diff --check` passed.

## Limits

The live Cartier reference returned HTTP 403. Choreography and editorial direction were studied from the supplied accessible recording, not claimed as a pixel-exact clone. The alternate recording basename in the brief was unavailable; the explicit Screen Recordings path contained the Cartier footage.

The existing Book a demo / Let's talk flow currently displays a pending-implementation message. New enquiries use that same flow; no booking backend was invented.

Mobile checks use browser emulation. Physical phones, Safari and Firefox were not tested. Static motion clips can have an LED-content discontinuity at the loop boundary; the interactive GLB retains continuous video playback. No product dimensions, certifications or unconfirmed specifications were added.
