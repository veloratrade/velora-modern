# Velora landing redesign — handoff (2026-12-22)

## Where things are
- `design/landing-v7/` — current direction (approved by the owner as the right direction): a **scroll-world** landing page. Scroll scrubs pre-rendered cinematic footage (Apple-style), not live WebGL. Open `index.html` via `python3 -m http.server` inside that folder.
  - `assets/stills/` — 14 AI-generated photoreal stills (6 scenes wide + 6 close-ups + 2 "unveil" stills).
  - `assets/vid/` — encoded clips (desktop 1920×1080 GOP 2; phone `*-m.mp4` 1280×720 all-intra).
  - `assets/js/scrub-engine.js` — MIT scrub engine from https://github.com/oso95/scroll-world with small `VELORA` patches; `assets/js/app.js` — loader, ghost words, scroll %, counters, pricing toggle; `assets/css/v7.css`.
  - `src/render.py` (stills → camera-move frames: eased push-in, rack-focus dissolve, zoom-through + gold flash, seam rule), `src/build_page.py`, `src/rec.py` (records the scroll demo).
  - `scroll-demo-960.mp4`, `moments.jpg`, `hero.png`, `mobile.png` — previews.
- `design/notes/` — code audit report and inspiration research from the same session.

## Brand + content rules
- Brand: Velora — trading journal + AI trading coach SaaS (MT4/MT5 sync, analytics dashboard, AI coach, security). Persian-first (RTL), English secondary.
- Palette: near-black `#04050a`, gold gradient `#f9e6a8 → #e8c45a → #c9942b → #f2d67c`, text `#edeae0`. Single gold accent, haze, reflective floors, hairline gold dividers, letter-spaced Latin micro-labels.
- Fonts: the repo's own (`apps/web/public/fonts`). Persian text must never be forced into a Latin font (breaks letter joining). Watch bidi order of mixed tokens (AES-256, MT4/MT5, $ amounts).
- Copy comes from `apps/web/messages/fa/landing*.json`. No fake testimonials or user counts; mock numbers are labelled «دادهٔ نمونه».
- Owner feedback history: live WebGL versions felt like "just an animation", text over 3D was unreadable, a thin/dim version felt worse. What works: photoreal black-and-gold scenes, each chapter explaining one real feature with large readable text on a dark scrim, one camera move per section.

## Story (chapters)
0. Unveil — black silk slides off the obsidian-and-gold Velora V in a dark room (hero: «فضای کار معاملاتی هوشمند شما»).
1. 01 ثبت — journal (auto-sync from MT4/MT5, 12 months history).
2. 02 تحلیل — analytics dashboard (equity curve, R-multiple, heatmaps, risk).
3. 03 مربی هوش مصنوعی — AI coach (gold orb).
4. 04 امنیت — vault (AES-256-GCM, HMAC webhooks, JWT+RBAC).
5. 05 رشد — growth curve + CTA. Then pricing (Free / Pro $29 / Enterprise), FAQ, footer.

## Video model notes (checked on fal.ai, 2026-12-22)
The seam rule needs a model that takes **both a first and a last frame**. Only some do:

- **Veo 3.1 Fast First/Last Frame to Video** — `fal-ai/veo3.1/fast/first-last-frame-to-video`. Inputs `first_frame_url` + `last_frame_url` (both required), `duration` 4s / 6s / 8s (default 8s), `resolution` 720p / 1080p / 4k, `aspect_ratio` 16:9 or 9:16. Price **$0.10 per second** without audio, $0.15 with audio (720p/1080p); 4k $0.30 / $0.35. `generate_audio` defaults to **true**, so set it to `false` or a 5s clip costs $0.75 instead of $0.50. 8s 1080p silent = $0.80. The 9:16 option means the phone clips can be generated natively vertical instead of centre-cropped.
- **Kling 2.5 Turbo Pro image-to-video** — `fal-ai/kling-video/v2.5-turbo/pro/image-to-video`: $0.35 per 5s, +$0.07 per extra second, but its input has only `image_url`, **no last-frame field**, so it cannot guarantee a seamless seam. Use it for a chapter's interior shot if wanted, not for connectors.

So: connectors (and probably every chapter, for consistency) = Veo first/last frame, 8s 1080p silent ≈ $0.80 each; a 12-clip film ≈ $9.6. Cheaper: 4s clips at $0.40. Budget and a fal.ai account with credit must be confirmed with the owner before spending.

## Known issues to fix next
1. Camera motion is 2D push-ins on stills, not real camera moves. Next step: generate real image-to-video clips (see the video model notes above) from the stills in `assets/stills/`: one dive-in clip per scene plus connector clips whose first/last frames are the neighbouring clips' real frames (scroll-world seam rule). Re-encode with short GOP for smooth scrubbing.
2. Carry ONE hero object (the gold V) through every chapter instead of different objects per scene.
3. Unveil scale jump between half-revealed and revealed stills.
4. Close-ups are soft (stills 1376×768): upscale or regenerate at higher res.
5. Phone uses a centre crop of 16:9 footage: render native 9:16 clips.
6. Page weight ~48 MB desktop / ~21 MB phone: lazy-load clips, consider WebM/AV1, poster frames.
7. Ghost words sit above the footage (no depth masks).
8. Then port into the real app: `apps/web/src/features/landing/` (Next.js), keeping i18n (`apps/web/messages/{fa,en}`).

## Prompt to continue with another agent
> You are continuing the Velora landing-page redesign in the repo `veloratrade/velora-modern`, branch `design/landing-scroll-world`. Read `design/landing-v7/HANDOFF.md` and `design/landing-v7/README.md` first. The approved direction is a "scroll-world" page: scrolling scrubs pre-rendered cinematic black-and-gold footage while the page tells Velora's story in five chapters (ثبت، تحلیل، مربی هوش مصنوعی، امنیت، رشد), Persian RTL first, large readable text on dark scrims, one gold accent. Your tasks, in order: (1) turn the stills in `design/landing-v7/assets/stills/` into real image-to-video camera-move clips with an image-to-video model that accepts both a first and a last frame (Veo 3.1 Fast First/Last Frame on fal.ai is the verified option; see the video model notes in HANDOFF.md), one dive-in per chapter plus seamless connectors (each connector starts and ends on real frames of its neighbours), keeping the gold Velora V as the single hero object across chapters; (2) re-encode for scrubbing (H.264, GOP 1–2, faststart, desktop 1920×1080 and native 9:16 phone versions) and plug them into the existing scrub engine; (3) fix the known issues listed in HANDOFF.md; (4) port the finished page into `apps/web/src/features/landing/` as a Next.js feature using the repo's fonts and i18n files, passing `typecheck`, tests and `build`. Do not invent testimonials or user counts; label sample data «دادهٔ نمونه». Open a pull request for review instead of merging to main.
