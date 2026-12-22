# Velora landing: 3D / WebGL inspiration audit
_Research date: 2026-12-22. Sources: web_search plus GitHub API and codeload (no browser). The award details come from Awwwards pages and case studies. Where a technique was reverse-engineered by a third party, I name that party._

Target: a premium, dark, gold Persian (RTL) trading-journal SaaS. The palette in landing v2 is "Obsidian & Champagne". Stack already in use: three.js, GSAP ScrollTrigger and Lenis on Next.js (velora-modern).

---

## 1. Reference sites (15)

| # | Site | Award / maker | The 3D effect | Technique Velora can borrow |
|---|------|---------------|---------------|-----------------------------|
| 1 | **Igloo Inc**: https://igloo.inc | Awwwards **Site of the Year 2024**, SOTD 2024-07-23. Built by Abeto with Bureaux. https://www.awwwards.com/igloo-inc-case-study.html | Scroll journey through an ice world. Portfolio items sit in procedurally grown ice blocks. The footer is made of particles that reshape. The UI text is also drawn in WebGL. | (a) Each section renders to its own offscreen texture. One full-screen **transition shader** wipes between sections along a diagonal cut driven by scroll, with chromatic aberration and blue-noise dither near the cut ([rickcreates breakdown](https://rickcreates.com/design/r/2024-07-23-igloo-inc)). (b) A GPGPU particle footer that morphs into shapes. (c) Text scramble by swapping SDF glyph offsets, with no DOM relayout ([webgpu.com](https://webgpu.com/showcase/igloo-inc-procedural-crystals)). For Velora: swap the ice-crack mask for a **gold-leaf / candlestick-shaped wipe** between chapters. |
| 2 | **Lusion v3**: https://lusion.co | Awwwards SOTD, plus Site of the Month (v2). Built by Lusion. | One full-screen WebGL2 canvas sits behind the DOM. Each section's 3D scene and the project images are drawn as planes that track DOM rects. | **DOM-synced WebGL**: read each element's rect every frame and draw a plane there with depth of field, parallax or distortion. The DOM keeps layout, which helps a lot with RTL ([breakdown](https://rickcreates.com/r/2023-10-02-lusion-v3)). Use `r3f-scroll-rig` (repo below) for the same pattern. Their "connectors" physics blobs are rebuilt in `pmndrs-examples/lusion-connectors`. |
| 3 | **Moto Finance**: https://moto-card.com | Awwwards **SOTD 2026-09-24**. Built by Properly Studio. Uses Webflow, Three.js, GSAP and Lenis. | A black metal card stands on a lit stone plinth like a museum object. Scrolling turns the card while a night-side Earth and floating photos pass behind it. The palette is almost colourless: black, silver, one pale button. ([mesh3d](http://mesh3d.gallery/website/moto-card-homepage), [teasertrack](https://teasertrack.cc/websites/moto-finance)) | **The closest tonal match to Velora.** One hero product object stays persistent and scroll-rotated, and the page changes behind it. Velora's version: a **gold Velora emblem or metal "member card" on an obsidian plinth**, with ContactShadows and one rim light. Restraint is the luxury signal. |
| 4 | **Clear Street**: https://clearstreet.io | Awwwards SOTD + Developer Award, FWA SOTD, CSSDA WOTD. Built by Büro (Burocratik). Brokerage fintech. ([case](https://www.burocratik.com/work/clear-street)) | Brand 3D objects driven by scroll, plus a 3D globe. | An institutional-trading tone with a **3D globe of markets**. Cheap version: `cobe` (5 KB) with gold markers on the Tehran, IR market, Forex and crypto hubs. |
| 5 | **Jeton**: https://jeton.com | Awwwards SOTD 2025-01-27. Built by Bürocratik. ([case study](https://www.awwwards.com/case-study-jeton-by-burocratik.html)) | A 3D world of coin-shaped discs that never stop moving. A **desktop-to-mobile morphing** device animation. | (a) A brand-shape motif, the disc, repeated in 3D everywhere: Velora could use its "V" mark or a candle-body prism. (b) A device morph: the dashboard on a laptop shrinks into the phone app as you scroll. |
| 6 | **BlueYard Capital**: https://blueyard.com | Awwwards SOTD 2025-05-22. Built by Unseen Studio. | A **WebGL fluid** that follows the mouse, and network "orbs" for crypto and computing. | A fluid-sim cursor trail tinted champagne gold over obsidian, which reads as "liquid gold" at low cost. Network-orb particles to show a trader's connected data. |
| 7 | **Totem.earth** | Awwwards SOTD 2021-12-12. Built by OFF+BRAND. Crypto. | A three.js **3D scroll experience that can also be dragged to rotate**, with floating crypto elements. | Floating 3D currency or asset tokens with mouse parallax around the hero emblem (`Float` from drei). |
| 8 | **Morningstar Ventures** | Built by OFF+BRAND. Crypto VC. ([work](https://offbrand.webflow.io/our-work/morningstar-ventures)) | A scrollable "supernova bursting into existence" journey through the ecosystem. | A narrative camera path: one particle "star" explodes into the product's sections. |
| 9 | **Cuban's Edge**: https://cubansedge.com | Awwwards SOTD 2023-03-18. Built by HOLOGRAPHIK. Trading tools. | A monochrome black scroll experience with a WebGL loader. | Proof that a **black-only trading brand** can win SOTD. Pair it with a premium loader that counts 0–100 while the HDRI and GLB load. |
| 10 | **Enpower Trading**: https://enpowertrading.co.za | Awwwards SOTD 2023-11-07. Built by DashDigital. | A 3D homepage with **wireframes** and a scroll progress bar. Also has an "energy saving mode" toggle. | (a) A wireframe-to-solid reveal of the dashboard model (EdgesGeometry, then fade to the PBR material). (b) A **"low-power mode" toggle** that drops WebGL, which gives a graceful fallback for older Iranian Android devices. |
| 11 | **Stripe**: https://stripe.com | Industry reference | An animated **mesh-gradient** ribbon: a WebGL plane whose vertices are displaced by simplex noise. Colours come from 4 CSS variables, and the effect pauses off-screen. ([Kevin Hufnagl](https://kevinhufnagl.com/how-to-stripe-website-gradient-effect), [gradients.sh](https://gradients.sh/blog/stripe-gradient-animation-react)) | A **shader-gradient background** in obsidian, deep bronze, champagne and a muted teal accent for profit. Use the `shadergradient` package or the whatamesh `Gradient.js` (no licence; rewrite it, don't copy). |
| 12 | **Linear**: https://linear.app | Industry reference | According to a third-party source audit, Linear's "glow" is a **CSS dot grid with keyframed opacity** plus radial gradients, not a shader ([note](https://github.com/Stranglehold/Exocortex/blob/main/docs/ui_references/beyond_css/shaders.md)). Not verified first-hand. | Use cheap CSS ambience for sections that are not the hero. Save the GPU budget for the 1–2 hero moments. |
| 13 | **MetaMask**: https://metamask.io | Awwwards SOTD 2025-08-13. Built by Antinomy Studio. | A **3D mascot that reacts to the mouse**, 3D parallax, and bento cards with hover states. | A gold emblem whose facets tilt toward the cursor, inside a bento grid of features with 3D hover tilt. |
| 14 | **Letter** (bank card) | Built by Unseen Studio. ([project](https://unseen.co/projects/letter/)) | Luxury aluminium-card visuals. The team mixed **pre-rendered image sequences** with a live WebGL model because the quality bar beat real-time limits. | A hybrid approach: pre-render the hardest liquid-gold shot in Blender as a scroll-scrubbed image sequence (WebP/AVIF frames). Keep live WebGL for the interactive parts. This is a strong mobile fallback. |
| 15 | **Mastercard Business Outcomes** | Awwwards SOTD 2025-09-16 | **Interactive 3D scroll**, a "number highlight wheel", and WebGL worlds. | A scroll-driven **number wheel** for Velora's stats (win rate, R-multiple, P&L) set in Persian numerals. |

Also worth a look: Sharplink (Awwwards SOTD, ETH treasury: 3D page headers, three.js + GSAP + Vue), 8finance (Zajno, HM: meditative 3D logo), Tot (HM 2025: 3D credit card hero and grid), Active Theory (https://activetheory.net: in-house Hydra WebGL engine, sends unsupported browsers to a "Not Supported" page).

---

## 2. Open-source repos

**Downloaded into `/workspace/work/velora-audit/refs/` (permissive licences, ~33 MB total)**

| Folder | Source | License | What to reuse |
|---|---|---|---|
| `refs/pmndrs-examples/` (10 demos only) | https://github.com/pmndrs/examples | MIT (repo). The GLB, HDR and font assets inside may carry their own terms, so replace them. | `lusion-connectors`: **MeshTransmissionMaterial + Lightformer env + N8AO**, the Lusion glass-blob look. `diamond-refraction`: **MeshRefractionMaterial + CubeCamera + Bloom**, for gem/emblem refraction. `frosted-glass`: transmission glass panel with ContactShadows, which becomes glass KPI cards. `scrollcontrols-and-lens-refraction`: a **scroll-driven glass lens refracting content**. `floating-laptop`: a **3D laptop mockup that opens with Environment + ContactShadows**, ready for the dashboard screenshot. `cards-with-border-radius`: a 3D card carousel driven by useScroll. `gpgpu-curl-noise-dof`: **FBO curl-noise particles + depth of field**. `landing-page`: a 3D product hero with a typographic underlay. `building-live-envmaps`: a custom env map from Lightformers (for gold reflections). `transparent-aesop-bottles`: luxury product-render lighting. |
| `refs/shadergradient/` (package + README) | https://github.com/ruucm/shadergradient | MIT, declared in `packages/shadergradient/package.json`. The repo root has no LICENSE file. | `<ShaderGradientCanvas>` for R3F: animated plane, sphere or water gradients with grain and presets. Feed it the Velora gold/obsidian palette for the background. |
| `refs/recstudio-particles/` | https://github.com/odedbahiri-arch/recstudio-particles | MIT | No-build **GPGPU 65k particles**: curl-noise drift, pointer forces, and a **morph to any word or PNG silhouette**. Feed it a PNG of the Velora logo, a candlestick chart, or Persian text rendered to canvas. A single CONFIG object controls it. |
| `refs/particle-morphing/` | https://github.com/GeeAI/Interactive-3D-Particle-Morphing | MIT | A simple React + three.js + GLSL **scroll-based morph** (15k points: sphere, torus, cube, helix). The easiest file to read to learn the position-A/position-B lerp in the vertex shader. |
| `refs/r3f-scroll-rig/` | https://github.com/14islands/r3f-scroll-rig | MIT | The **Lusion pattern as a library**: it tracks DOM elements and renders R3F objects in their place, built on Lenis. The DOM stays the source of truth, so the RTL layout and SEO keep working. |
| `refs/satus/` | https://github.com/darkroomengineering/satus | MIT | The Lenis authors' Next.js 16 + R3F starter. Reference for the Lenis↔RAF↔R3F wiring and the opt-in WebGL feature flag. |
| `refs/cobe/` (src only) | https://github.com/shuding/cobe | MIT | A **5 KB WebGL dotted globe** with markers and arcs. Set baseColor, markerColor and glowColor to gold for a "global markets" section. |
| `refs/fake-glow-material-r3f/` | https://github.com/ektogamat/fake-glow-material-r3f | MIT | A cheap **glow halo shader** with no bloom pass. Use it around the emblem and the CTA on mobile, where postprocessing is too heavy. |

**Referenced only, not downloaded (large, or no licence)**

| Repo | License | Why |
|---|---|---|
| https://github.com/pmndrs/drei | MIT | Install it from npm: `MeshTransmissionMaterial`, `MeshRefractionMaterial`, `Environment`/`Lightformer`, `Float`, `ScrollControls`, `PresentationControls`, `ContactShadows`, `Text3D`, `Center`. |
| https://github.com/protectwise/troika (`troika-three-text`) | MIT | **Important for Persian.** Its README states support for "right-to-left/bidirectional layout, joined scripts like Arabic", plus `direction: 'rtl'`. Use it for any Persian text placed inside the 3D scene. drei's `<Text>` wraps it. |
| https://github.com/darkroomengineering/lenis | MIT | Already in use. |
| https://github.com/FarazzShaikh/THREE-CustomShaderMaterial | MIT | Extend MeshPhysicalMaterial with custom noise, for example animated liquid-gold normals, without losing PBR lighting. |
| https://github.com/vasturiano/three-globe | MIT | A heavier alternative to cobe (hex bins, arcs, labels). |
| https://github.com/MisterPrada/morph-particles | **no licence** (302★) | The best reference for **GLTF to FBO particles morphing with smooth scroll** ([demo](https://christmas.misterprada.com)). Study only, do not copy. |
| https://github.com/Jada-Q/igloo-mirror | no licence | A single-file study of Igloo's 65k GPGPU particle assemble/boil/burst. Study only. |
| https://github.com/Whashington777/riftgram-web | no licence | Two ideas to reimplement: a **"zero-rerender scroll → WebGL bridge"** (ScrollTrigger writes into a mutable rig object that `useFrame` reads), and a **procedural 3D emblem extruded from SVG paths** (`lib/mark.ts`). |
| https://github.com/nbhson/template-storytelling | no licence | One GSAP master timeline drives the camera, model, lights, particles and DOM, with a glass + metal core, HDR, bloom and DOF. Use it to learn the architecture. |
| https://github.com/jordienr/whatamesh | no licence (derived from Stripe) | The Stripe gradient. Use shadergradient instead. |
| https://github.com/brunosimon/folio-2019 | MIT (64 MB) | The Bruno Simon-style playful drivable world. Too playful and too large for a trading SaaS, so it is not recommended here. |

---

## 3. Top 5 ideas for Velora (ranked)

### 1. A liquid-gold Velora emblem on an obsidian plinth (hero)
- **What:** the Velora "V" mark extruded from its SVG (three `SVGLoader` + `ExtrudeGeometry` with bevel). It uses `MeshPhysicalMaterial` with metalness 1, roughness 0.15–0.25, colour #D4AF37 to #C9A66B champagne, and clearcoat. It reflects a **custom Lightformer environment**: 3–4 long softbox strips, so you get crisp studio streaks, not a busy HDRI. The emblem floats slowly (`Float`), tilts toward the cursor (MetaMask-style), and sits on a dark stone plinth with `ContactShadows` (Moto Finance). Optional liquid surface: CustomShaderMaterial adds a slow noise to the normals so the gold appears to flow.
- **Borrow from:** Moto Finance (plinth staging), `pmndrs-examples/building-live-envmaps` + `landing-page`, riftgram's SVG-to-emblem idea, `fake-glow-material-r3f` for the halo.
- **Why it reads as agency work:** one perfectly lit hero object beats ten effects.

### 2. A scroll-scrubbed camera through a 3D trading dashboard
- **What:** after the hero, the camera dollies into a **floating laptop + phone** (`floating-laptop` demo) showing Velora's real journal UI as a video or texture. The pinned section then scrubs the camera *through* the screen: the UI panels (equity curve, calendar heatmap, trade log, AI insights) pull apart into layered 3D glass planes, and each lands as its Persian feature copy appears. The laptop shrinks into the phone for the mobile app (Jeton's desktop-to-mobile morph).
- **Borrow from:** riftgram/G-Class "mutable rig" pattern (ScrollTrigger writes progress, `useFrame` reads it, no React rerenders). `r3f-scroll-rig` to keep RTL DOM copy in charge. One GSAP master timeline (template-storytelling).

### 3. Particle morph: candlesticks → Velora logo → globe
- **What:** about 40–65k gold GPGPU particles. Chapter 1 is a field of **candlestick bars** (target positions sampled from instanced boxes). Chapter 2 is the **Velora wordmark** (sampled from a PNG or Persian text drawn to canvas). Chapter 3 is a **globe** of markets. Curl noise between targets, cursor repulsion, and additive blending with a soft bloom.
- **Borrow from:** `recstudio-particles` (MIT, morph-to-PNG built in), `pmndrs-examples/gpgpu-curl-noise-dof` (FBO + DOF), the `particle-morphing` lerp shader. The Igloo footer is the quality bar.
- **Fallback:** lower to 16k points on mobile, or show a static frame when `prefers-reduced-motion` is set.

### 4. Glass KPI / feature cards with real refraction
- **What:** the features or pricing bento as **3D glass slabs** (`MeshTransmissionMaterial`: thickness ~0.5, chromaticAberration ~0.05, anisotropy, low roughness) floating over the gold gradient. The backdrop bends through them as they tilt on hover or scroll. Inside each sits a live mini-stat (win rate, avg R, drawdown) in Persian numerals via troika `<Text direction="rtl">`.
- **Borrow from:** `lusion-connectors`, `frosted-glass`, `scrollcontrols-and-lens-refraction` (a lens that refracts content as you scroll), `cards-with-border-radius`.
- **Performance:** transmission costs an extra render pass per material, so share one `MeshTransmissionMaterial` with `samples={4}` and `resolution={512}`, and swap to a frosted CSS `backdrop-filter` card on low tier.

### 5. A shader-gradient "molten gold" backdrop + Igloo-style chapter transitions
- **What:** a full-bleed, slow, grainy **shader gradient** (obsidian #0B0B0D, bronze #3A2A12, champagne #C9A66B, a faint emerald for profit) behind everything. It pauses off-screen like Stripe's does. Chapters change through one **post-process wipe shader**: a diagonal, gold-edged cut with slight chromatic aberration, driven by scroll progress (Igloo).
- **Borrow from:** `shadergradient` (MIT), the Igloo breakdown, CSS dot-grid ambience for the quiet sections (Linear).

### Cross-cutting rules for a "paid agency" finish
- **One canvas, many views:** a single fixed `<Canvas>` behind the DOM (Lusion / r3f-scroll-rig). The DOM keeps the Persian RTL text, which is better for SEO and selection than WebGL text, apart from accent words.
- **Scroll bridge:** Lenis → ScrollTrigger → a mutable `rig` object → `useFrame`. Never `setState` per frame.
- **Loader:** a 0–100 preloader while the env map, GLB and fonts load (Cuban's Edge, Fizzi pattern). Use Draco/Meshopt and KTX2 for assets.
- **Tiers:** use `PerformanceMonitor` / `AdaptiveDpr` from drei. Add a **low-power toggle** (Enpower) and a pre-rendered image-sequence fallback for the hero on weak phones (Letter). Respect `prefers-reduced-motion`.
- **Restraint:** 2 hero WebGL moments (emblem, dashboard dive) plus 1 ambient layer (gradient/particles). Everything else is CSS + GSAP.
- **Persian specifics:** troika-three-text supports RTL and joined scripts, so in-scene Persian text works. Use Vazirmatn or a licensed premium Persian display face, and mirror the horizontal-scroll direction for RTL.
