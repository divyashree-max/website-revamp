# Product-page refinement

Implemented locally, without deployment. Routes remain `/products/dna/`, `/products/orbit/`, `/products/matrix/` and `/products/helix/`.

## What changed

- Larger, product-specific hero framing. A projected-corner fit accounts for depth, perspective and the off-axis composition, retaining each complete product and base at the default desktop view. Narrow mobile screens receive extra heading clearance.
- Visible controls are now Drag to rotate, Reset view, and Pause motion / Resume motion. A native View controls disclosure contains named rotation/tilt/zoom buttons and keyboard guidance. Existing mouse/touch camera input, kinetic controllers and video owners are retained.
- All 24 WebP studies were regenerated from the actual animated GLBs. Editorial sections now use feature cameras rather than repeating the full product. Helix includes a paired closed/open comparison.
- Static renders use transparent backgrounds. The physical floor and its cast shadows remain; only the receiver at the image perimeter feathers into transparency. Product pixels are not darkened or masked to hide boundaries. Existing product materials and studio lighting remain unchanged.
- Editorial layouts mix a large opening detail with its caption beneath, an offset image with lower-aligned copy, an inset construction study and a base study. Body copy is larger, line lengths are restrained, and unnecessary repeated full-product imagery and filler captions were removed.
- Existing route metadata, enquiry delegation, cross-product links and contextual cursor behavior remain in place. The working curved Explore transition was retained and inspected rather than replaced.

## Actual render subjects

DNA: turning block edges/gaps, aligned display faces, rear faces/housings and spindle, base and castors.

Orbit: display bands against reflective faces, curved ring-edge finish, central display/connections within intersecting rings, black pedestal.

Matrix: individual panel edges, moving housings in front of the backing, side/edge construction, lower backing and vertical channels. No hidden or invented mechanisms were added.

Helix: actual hinge/panel connections, closed/open compositions, expanded display alignment, fixed lower housing/base.

Each render uses a deliberate 27-degree detail camera (32 degrees for complete-product studies), original studio environment and controlled framing from inspected world-space geometry. Camera targets and bounds are recorded in `evidence/product-pages/render-report.json`; mesh inspection is in `evidence/product-pages/geometry-inspection.json`.

## Files and assets

Runtime: `src/product-page-template.js`, `src/product-pages.css`, `src/product-content.js`, `src/product-inspection.js`.

Rendering: `src/product-study-render.js`, `tools/product-render.html`, and all 24 existing `public/assets/product-studies/{dna,orbit,matrix,helix}-{front,opposite,display,component,base,motion}.webp` files. Existing MP4 clips were reused.

Checks/tools: `tests/product-pages.spec.cjs` (open disclosure before using a secondary control), `tests/product-refinement.spec.cjs`, `tools/inspect-product-details.cjs`, `tools/review-product-refinement.cjs`, `tools/verify-product-refinement-transitions.cjs`.

Checkpoint: `evidence/product-pages/refinement-checkpoint/` contains the pre-edit source, render assets, index and Vite configuration. Homepage camera, lighting, shadows, kinetic and section choreography modules were not edited for this refinement.

## Verification

- Production build passed.
- Four built routes verified under `/website-revamp/`, including direct loading, browser history, existing enquiry actions and return to products; no page errors or failed responses.
- Fourteen existing product-page, homepage product and shadow checks passed.
- Two additional refinement checks cover all four products at 1440 × 900, 1024 × 900, 390 × 844 and 320 × 667; projected framing, disclosure visibility, named controls, reset, reduced motion and mobile flow; actual mouse dragging, pause/resume and touch scrolling on every route.
- Visually inspected all four desktop heroes, mobile compositions, regenerated feature render sheet and individual construction/base studies. Corrected an initial base/control overlap, wider desktop depth clipping, narrow-phone heading clearance and overly broad Matrix construction framing.
- Captured all four Explore transitions at progress 0, .1, .25, .5, .75, .9 and 1 and inspected the intermediate compositions against the supplied Cartier recording frames. A single actual model stays visible; no blank frame or duplicate canvas was observed. All four returns restore the original showcase scroll position. Native timed navigation and interrupted-return reversal are also covered by the existing tests.
- Offscreen renderer/video suspension and the bounded two-model cache remain covered by browser tests after repeated navigation. No extra live editorial scenes or animation loops were introduced.

Visual evidence: `evidence/product-pages/refinement/`. Entry/return frames and the inspection recording are in `evidence/product-pages/refinement/transitions/`; the recording deliberately includes sought progress stages, not just natural-speed playback.

## Limits

Reference analysis used the accessible Cartier recording at the explicit Screen Recordings path and its extracted consecutive frames. The alternate `20261119-1142-17.3314072.mp4` basename was not found. The live Cartier reference previously returned HTTP 403. No pixel-identical reconstruction claim is made.

Desktop checks used Edge; mobile checks used browser emulation and synthetic touch input. Physical devices, Safari and Firefox were not tested. No new hardware-performance claim is made.

The existing Book a demo / Let's talk actions still display their existing pending-implementation messages. The product enquiry buttons preserve that flow; there is no new booking backend.
