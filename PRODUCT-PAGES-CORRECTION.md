# Product detail correction

Completed locally; not deployed. Routes remain `/products/dna/`, `/products/orbit/`, `/products/matrix/`, `/products/helix/`.

## Brand and pages

Product titles now use the homepage's actual `--font-display`, weight 700, line height and tracking. Section headings use the same family and weight. Body copy remains readable Helvetica. Enquiry buttons reuse the existing `.header-actions .demo` and `.talk` styling and existing handlers.

Removed all collection eyebrows, section numbers, repeated image-title captions, render instructions and public implementation notes. Removed the filler applications section and the separate editorial video decoders. Each page now has its interactive hero, a large actual-product image (closed/open pair for Helix), two or three feature stories, enquiry and links to the other products.

## Explore motion

Read the accessible Cartier recording and extracted consecutive frames at 5.05–5.55 seconds, including boundary measurements at five image rows. The reference contracts the old scene through a curved barrel-like aperture with flatter top/bottom edges while retaining the object; its title follows as the destination resolves.

Replaced the circle wipe with that contour, a measured width progression and responsive height proportions. Camera movement, source-copy clearance, floor clearance and destination text resolve from the same GSAP progress. The product itself is unmasked and remains the same GLB/video/controller in the same canvas. The initial camera and target are captured from the actual selected product. Animation clocks continue rather than resetting.

Native history uses explicit scroll restoration. Entry begins at hero scroll zero; direct routes show a hero fallback immediately during preparation. Return restores the originating product and scroll. Reduced motion resolves instantly with manual inspection available.

This is a dark-brand adaptation: the reference's bright white field is black here, and the aperture follows the selected homepage product's focal position. It is not presented as a pixel-identical Cartier watch presentation.

## Blender photography

Blender MCP was available (Blender 5.3, RTX 4060 Ti / OptiX). Four separate studio scenes were created without changing or overwriting the open yo-yo project.

Inputs come from the original website GLBs with their existing approved material settings, normalized transforms, kinetic poses and exact LED UV mapping. Each pose contains a captured frame of its actual video source for the still render. No product geometry or mechanisms were invented. Website GLBs, kinetic controllers, video sources, materials and original studio lights were not replaced.

Each scene contains a large soft key, weaker fill, rear rim and reflection strip; a near-black matte receiver sits at the model's actual contact height. The first grey-floor proof was rejected and corrected before delivery. Final images retain physical contact shadows, a transparent background and restrained floor illumination.

Sixteen final Cycles images: **2400 × 1800, 16-bit RGBA PNG, 192 samples**, adaptive sampling and denoising. Web exports are **1600 × 1200 WebP**, approximately **1.38 MB combined**. Masters total approximately 192 MB and are retained locally, outside public web assets.

### Named shots

| Product | A / front | B / display | C / component | D / base |
|---|---|---|---|---|
| DNA | Full moving three-quarter, six blocks and base | Neighbouring aligned block frames and gaps | Oblique thickness and central support | Low base, castors and wheel forks |
| Orbit | Three-quarter gyroscopic composition | LED band / reflective face boundary | Central display mounting frame and overlapping rings | Actual black pedestal profile |
| Matrix | Three-quarter moving array and backing | Adjacent elements at different positions | Display housings against backing/channels | Lower structural corner and frame |
| Helix | Closed full state | Open full state | Actual hinge/panel construction | Oblique open-state depth |

Orbit's GLB does not expose a detailed motor/gear mechanism at the central display; its real mounting frame and intersecting ring profiles are shown instead. Matrix's model has a backing structure rather than separate invented feet.

### Reusable files

- `blender/product-photography/{dna,orbit,matrix,helix}-studio.blend`, each with named `PRODUCT_Camera_A` through `_D`, packed images and closed/moving collections. Saved as normal Blender files opening on their photography scene.
- `blender/product-photography/build_studio.py`, `render_studio.py`, `finalize_scene.py` and `check_sources.py`.
- Source-resolution masters: `exports/product-photography/masters/{product}-{A,B,C,D}.png`.
- Web images: `public/assets/product-photography/{product}-{front,display,component,base}.webp`.

Source-mesh QA found zero material/asset errors in the render profile. Existing source warnings (unapplied transforms, split/duplicate vertices, zero-area or stacked UVs on non-display parts and some degenerate faces) were retained to preserve the supplied assets. Expensive inter-part z-fighting/floating scans were skipped; this is not a claim of a clean manufacturing mesh. Floor coordinates follow source bounds rather than assuming Z=0. Detailed results: `evidence/product-pages/blender-source-qa.json`.

## Runtime files changed

`src/product-page-template.js`, `src/product-pages.css`, `src/product-content.js`, `src/product-pages.js`, `src/product-aperture.js`, `src/product-inspection.js`, `src/product-shadows.js`, `src/products-experience.js`, `src/product-photo-export.js`, `vite.config.js`.

The shadow-module addition only masks the receiver during the detail transition; the homepage branch retains its existing lighting and shadow appearance. The new export helper is loaded only by the offline photography tool.

Updated product-page/refinement tests and added tools for source export, Blender rendering/optimization, reference measurement, transition capture, final recording and evidence composition. No framework or runtime dependency was added.

Recoverable pre-edit checkpoint: `evidence/product-pages/correction-checkpoint/`.

## What was verified

- Seventeen browser tests passed, including all product page/navigation checks, original homepage product/shadow regressions, desktop/mobile framing, mouse dragging, synthetic touch page scrolling, reset, kinetic pause/resume, continuous LED video playback, keyboard controls, reduced motion, offscreen suspension and bounded cache/resource cleanup. Direct routes and missing-GLB fallback were rechecked after the final loading-shell change.
- Dedicated checks compare every page's title font family/weight and enquiry button styling to the homepage; assert no eyebrows, decorative captions or render instructions; decode the new images on every route.
- All four built routes verified at the deployment-style `/website-revamp/` base, with no page errors or failed responses, correct history and existing enquiry delegation.
- Inspected all four desktop heroes and mobile captures at 390 × 844 and 320 × 667; desktop coverage includes 1440 × 900 and 1024 × 900. Inspected all sixteen render compositions, plus individual hinge, ring, panel and wheel close-ups.
- Captured every Explore sequence before click and at progress 0, .1, .2, .25, .36, .5, .75, .9 and 1, plus returns. No blank canvas, duplicate visible model or initial camera jump was observed. Exact originating scroll positions were checked for all four.
- Natural-speed entry, inspection and return recording saved separately from the deliberately sought frame captures.
- On this Windows/Edge setup, 120 warm RAF intervals per product measured median ~16.7 ms / p95 ~16.8 ms; one product canvas and one selected model in each direct-load cache. These are browser scheduling observations, not GPU timings or a physical-device FPS guarantee.
- Production build and `git diff --check` passed.

## Captured evidence

`evidence/product-pages/correction/transition-comparison.jpg` — reference/output before, early, mid and hero stages.

`evidence/product-pages/correction/product-render-evidence.jpg` — all sixteen final Blender photographs.

`evidence/product-pages/correction/product-pages-live-preview.webm` — natural-speed interactions on all four pages.

Other frame captures, performance measurements, master-image verification and route/error reports are in the same evidence directory and the product-pages evidence folder.

## Limits

The live Cartier URL returned HTTP 403. Analysis used the actual recordings at `Screen Recording 2026-11-19 171302.mp4` (Cartier) and `Screen Recording 2026-11-19 184010.mp4` (the current site). Their contents were visually confirmed; the alternate numeric basenames in the brief were not present locally. No animation was inferred from webpage text.

Mobile checks use browser emulation/synthetic touch. Physical phones, Safari and Firefox were not tested. The existing Book a demo / Let's talk actions still display pending-implementation messages; no booking backend was added or claimed.
