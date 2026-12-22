# VELORA landing v7 — "scroll-world" (scroll-scrubbed cinematic footage)

Open `index.html` (best served: `python3 -m http.server` in this folder; file:// also works via direct-src fallback).

## How it works
- 6 photoreal stills + 6 close "interior" variants + 2 unveil stills (covered / half-revealed) generated with one shared art-direction line.
- `src/render.py` turns them into camera motion (no video model): eased push-in per scene, rack-focus match dissolve into the interior still,
  zoom-through + gold light-flash connectors. Seam rule from scroll-world: each connector's first/last frame is computed from the same
  state as the neighbouring dive's last/first frame (verified: pixel diff 0).
- Chain: dive1 (unveil) → conn1 → dive2 (01 ثبت) → … → dive6 (05 رشد). 752 frames @24fps ≈ 31 s.
- Encodes: desktop `assets/vid/*.mp4` 1920×1080 H.264 crf22, GOP 2, faststart; phone `*-m.mp4` 1280×720 crf24, all-intra (GOP 1).
  `assets/vid/velora-flight-720.mp4` = whole flight as one reference file (not used by the page).
- `assets/js/scrub-engine.js` = scroll-world's MIT scrub engine with small marked `VELORA` patches (preloaded blobs from the loader,
  file:// fallback, HTML copy, stat slot, custom chapter labels, jumpTo export, capture snap).
- `assets/js/app.js`: loader 0–100 (gates on the first 3 clips, rest stream in background), ghost words, live scroll %, counter-up stats,
  nav jumps, pricing toggle. `assets/css/v7.css`: RTL/dark theme over the engine. Fonts/pricing/FAQ/footer reused from v4.
- Mobile: engine serves the 720p all-intra clips on phones (centre-cropped by object-fit:cover), copy anchored bottom over a dark scrim;
  prefers-reduced-motion shows stills only.
