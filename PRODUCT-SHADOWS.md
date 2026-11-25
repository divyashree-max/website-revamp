Product grounding shadows
=========================

Implemented locally in src/product-shadows.js and integrated through src/products-experience.js. Uses the existing Three.js r187 WebGLRenderer, actual GLB meshes, and the unchanged key light at [-3,5,6]. No additional light, canvas, animation loop, model reconstruction or shadow sprite was added.

All active GLB meshes cast/receive where their original material supports receiving. A very dark matte receiver sits .0015 normalized scene units below each model's lowest bound. Its opacity fades from product progress .58 to .70, with edges fading fully into the black background. A tight hardware-PCF filter near the base broadens away from the physical footprint. This is an actual geometry depth map: no ellipse/contact decal, blur overlay or glow.

Each product gets a fixed fitted light-space camera, with a motion envelope that covers the full ring/hinge/panel travel. The view is not refitted per frame. Bias -.00004, normal bias .002; maps are 2048 desktop / 1024 small-screen or lower-core devices. Shadow updates are capped at 30Hz / 20Hz and reused across product switches. Reduced motion refreshes only when needed. Owned floor geometry, material and shadow resources are disposed. Shared renderer shadow settings are restored after the product pass.

Preserved original product cameras, shots, light intensities/directions, material/reflection setup, video mapping and kinetic controllers. Regression fixtures compare hero camera/target values and the unchanged controller/configuration hashes. No website text, layout, Stories/About or cursor files were edited.

Actually verified

- Local Edge at 1440x900: all four products through full live cycles (DNA 7.2s, Orbit 16s, Matrix 20s, Helix 4.8s); recorded 20 quarter-cycle states plus staged pose samples. Inspected DNA base/wheels and rotating blocks, Orbit black base/ring poses, Matrix structure/panel movement and Helix open/closed poses. The Matrix wall naturally occludes some panel-cast floor shadows; visible structure shadows remain geometry-driven.
- Stable floor height and fixed shadow frustum through all cycle samples, no caster clipping. Inspected base contact, softer distant edges and seamless receiver fading. No observed acne or detached bases in inspected captures.
- Forward/reverse reveal, fast product jumps, offscreen suspension, 390x844 responsive shadow quality, and reduced-motion/failure fallback. No extra canvases; no shadow-map refreshes after leaving the product scene. No page or shader errors during the full live-cycle recording.
- npm run build and seven product/shadow regression tests passed. Test baseline fixtures are self-contained in tests/fixtures/product-shadow-baseline.json.

Performance on this Windows desktop / headless Edge, 120 warmed frame intervals per product per variant: median 16.7ms and p95 17ms both before/after. Median CPU render-submission time increased by 0-.1ms; shadowed medians .3-.4ms, p95 .6-1.6ms. These are CPU submission and browser-frame measurements, not GPU timer-query results or a physical-device FPS guarantee. Raw measurements: evidence/product-shadows/profile.json.

Review recording: evidence/product-shadows.mp4. Full-cycle data: evidence/product-shadows/live-cycles.json. Previous runtime checkpoint: evidence/product-shadows/checkpoint. Baseline captures and current phase/mobile captures are in the same evidence folder.

Limitations: tested desktop Edge and browser mobile/reduced-motion emulation, not physical mobile hardware, Safari or Firefox. Not deployed in this task.