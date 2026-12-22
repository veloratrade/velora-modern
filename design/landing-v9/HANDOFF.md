# Velora landing: 3D product tour, handoff (2026-12-22, after "pro pass" round 1, work in progress)

This file is for a new agent who has no context. Read it first, then `design/landing-v8/README.md`
(the detailed premium and story pass notes). `design/landing-v7/HANDOFF.md` describes an older direction
that was **rejected**. Do not go back to it.

## Goal and owner directives (do not break these)

- Repo `veloratrade/velora-modern`, branch **`design/landing-ui-3d`**. **Never merge.** Open a PR **only when the
  owner approves**. Push fast-forward commits onto the branch.
- Direction: the **real landing page** (`apps/web/src/features/landing/`), built from the product's real UI
  components, shown **in 3D**: scroll-driven CSS 3D camera moves over live HTML panels with crisp, selectable text.
  **No decorative 3D scenes** (no sculptures, rooms or vaults), no pre-rendered footage and no screenshots of the UI.
- Keep the content, the copy keys, i18n (**fa RTL first**, en second), the section order, and the real product
  components. Do not change the copy that explains what the product is. Every new string goes into **both** catalogs
  (`apps/web/messages/{fa,en}/landing*.json`).
- Persian text is **always set in Estedad**. Never force it into a Latin font, because that breaks letter joining.
  Latin numbers use **Geist** (self-hosted).
- Bidi must be safe. These must render correctly inside RTL lines: `+$235`, `-$84`, `+$2,345`, `MT4/MT5`, `US30`,
  `AES-256-GCM`, `Q4`, and `Win Rate 68٪`. Mixed tokens are isolated by `latinNodes` (`apps/web/src/i18n/LatinText.tsx`).
  Money is always one LTR isolated run.
- Sample numbers stay labelled **«دادهٔ نمونه»** / "Sample data". No invented testimonials and no invented user counts.
- Owner's latest feedback: "Great, but make it more professional." The reference bar is Linear, Stripe and Apple
  product pages. Act as a harsh art director. Do at least 3 rounds and target 9/10.

## Branch history

| sha (remote) | what |
|---|---|
| `c02a239b` | premium pass (light, glass, camera, living data) |
| `90ff902c` | story pass (one sample trade travels through 5 chapters, WebGL light, lite tier, nav "more" menu) |
| `03edc84b` | story pass round 2 (longer token flight, closer journal and coach, additive trail, money bidi) |
| *(this commit)* | **pro pass round 1 (WIP)**: see below. The pushed sha is printed by the push script and recorded in `git config velora.remotesha`. |

Local commits have different shas from the remote ones. `push_v9.py` (outside the repo, in the agent workspace)
builds each remote commit through the GitHub git-data API from `git diff remote-base..HEAD`. The local tag
`remote-base` marks the pushed state. Credentials are never stored in the repo.

## Architecture

- `apps/web/src/features/landing/LandingDepth.tsx`: a client island that sets classes on `<html>`:
  - `d3`: motion is on.
  - `d3-off`: `prefers-reduced-motion`. The page is flat and the captions become a static card list.
  - `d3-phone`: under 760px. Vertical layout, no sticky tour, final states of the thread elements.
  - `d3-tablet`: 760 to 1099px. The caption is docked under the camera.
  - `d3-lite`: weak devices. No depth-of-field blur, no WebGL, no backdrop blur. `?fx=full|lite` or
    `localStorage velora.fx` forces a tier for QA and capture.

  The island also drives a spring-smoothed camera (one rAF loop) over the real `.db-shell` in `#tour`. There are six
  poses: 0 = overview, then journal, analytics, coach, security and growth. Poses are computed from layout boxes
  (`offsetIn`) and corrected for the focused layer's translateZ lift. The island also handles:
  - the travelling trade token (`.tour-trade`) and the light trail (`.tour-trail`, a 2D canvas);
  - the per-chapter data replays (`play()`);
  - the hero light wires;
  - the `[data-depth]` section parallax;
  - magnetic CTAs.
- `sections/TourCaptions.tsx`: the chapter captions and the clickable rail. Copy comes only from the catalogs.
- `sections/DashboardPreview.tsx`: the real dashboard plus the `data-layer`, `data-focus-target` and `data-thread`
  anchors.
- `tourScene.ts`: one half-resolution WebGL canvas behind the panels (haze, beam, floor glow, bokeh). It is tinted
  per chapter, and it switches to lite on a sustained low frame rate.
- CSS is loaded in this order (`src/app/layout.tsx`):
  1. `landing.css` (legacy)
  2. `landing-3d.css` (hero snap, depth)
  3. `landing-premium.css` (stage, glass, captions, rail)
  4. `landing-story.css` (thread, slab, lite tier, nav)
  5. **`landing-pro.css`** (new in this round; overrides only)

## Pro pass round 1: what changed (this commit)

1. **Growth close-up (debt 1): fixed, ~17% → 30% of the screen** at 1440×900 (measured by `shot4.mjs`). The monthly
   chart in the desktop tour is a 448px-tall chart (300px on tablet) with slender, quietly filled columns and a
   readable Geist axis.
2. **Trail over text (debt 2): code fixed, verification unfinished.** The trail now fades in only after the token has
   left its anchor (`trailIn`, e 0.05–0.20). It is fully gone before landing (`trailOut`, e 0.55–0.72). It is thinner
   and dimmer, and lives 380 ms instead of 450 ms. `tools/trail.mjs` is a probe that checks for trail pixels over the
   focused panel's text, frame by frame. It ran too slowly on SwiftShader to finish, so **run it on a faster machine
   or reduce its sampling**.
3. **Chapter 0 overview (debt 3): fixed.** The establishing shot is now near 1:1 scale with a 7° tilt, framed on the
   top of the dashboard (header, KPIs, equity curve, psychology). The lower panels run into the floor. On step 0 the
   side caption scrim cross-fades out and a bottom floor fade comes in (`.tour-vignette::before/::after`).
4. **Restraint:**
   - The camera hold tilt is calmer (rx 5→2.5, ry about 7→3.5), so there is less keystone on the text.
   - Focus panels use a hairline tinted edge instead of a 70px coloured halo.
   - There is one consistent glass edge on all panels.
   - Glows are removed from the icons, dots, token and thread highlights.
   - WebGL bokeh is reduced from 130 to 44 particles (70 to 24 on tablet), smaller and dimmer. The halo is lower.
   - Hero background stars: 140 → 64 and dust 28 → 10, with a calmer twinkle (`LandingRuntime.tsx`).
   - The looping shine on gold buttons is gone and their shadows are softer.
   - The scroll progress bar is 2px.
   - The rail is neutral: only the active chapter carries its tint, with 1px bars.
   - The chapter ghost numeral is now a faint watermark.
5. **Typography:** captions follow a strict eyebrow 13 / title 28–40 / body 16 scale on an 8px rhythm, with a 40ch
   measure (42ch in en). The type scale in `landing-pro.css` is 12·13·14·16·20·28·40·56, and the radii are 8/12/16/24.
6. **Below the tour:**
   - The featured pricing card is now dark glass with a gold edge. The old gold slab made its copy unreadable.
   - The footer is now the page's ink instead of slate navy. It has an RTL layout in fa, quieter headings and hairline
     borders.
   - **Bug fix:** the newsletter "subscribed" message showed permanently (`.nl-ok` had `display:flex` overriding
     `hidden`).
   - The footer tagline is set in RTL in fa.

Previews of round 1 (desktop fa, 1440×900) are in `design/landing-v9/previews/pro-r1-*.jpg`. They were taken
*before* the step-0 scrim split and the star reduction, so re-shoot them.

## Scores (harsh, fa desktop film)

| pass | score |
|---|---|
| premium pass | 7 |
| story round 1 | ~8 |
| story round 2 (`03edc84b`) | ~8.5 (en and tablet ~8.3) |
| **pro round 1 (this commit)** | **~8.7** (stills only; not re-recorded, and en/tablet/phone not re-checked) |

## Open debts / what I'd do next (rounds 2 and 3)

- **Re-verify on every viewport.** Re-shoot en, tablet 1024 and 820, phone 390, reduced and lite. The taller
  growth chart and the new overview pose were only checked at 1440×900 fa. Check that tablet ch5 still fits above the
  docked caption.
- Overview (ch0): the equity chart is cropped mid-panel. Consider s≈0.9, or a slightly lower crop so the curve start
  shows.
- Growth (ch5): the data makes the columns read as similar heights. Keep the data, but consider a tighter y-baseline
  in the tour only if the owner agrees.
- **Run the trail probe to completion.** Also do a frame-by-frame review of a fresh `rec5.mjs` recording (30 fps,
  ≤8 MB, to `preview-v11/scroll-tour.mp4`). **This recording was not made in this round.**
- Header: consider a lighter CTA (smaller gold, or a ghost button until the user scrolls) and check the gap between the
  logo and the nav in en.
- Pricing: the cards' staggered heights (fan depth) and the "Contact" text in the enterprise card. Compare, FAQ and
  roadmap are consistent but could take the same hairline/radius tokens.
- Footer: the emoji in "Made for traders worldwide 🌎" (catalog copy, so leave it unless the owner agrees). Check the
  new RTL footer layout at tablet and phone widths.
- AI chat chips: emoji show as tofu on headless Linux (a font issue only).
- Motion: unify the remaining legacy durations to 240/480/800 ms with `--pro-ease` / `--pro-ease-io`.

## Untested

- Safari: 3D transforms with backdrop blur, the `@property` hero snap, and `mask-image` on the WebGL canvas.
- Low-end Android: whether the lite tier triggers and holds 30 fps.
- No Lighthouse or INP pass.
- The `parity/` legacy-parity specs (they need the full stack).
- Every capture uses **SwiftShader** software WebGL, so colour and grain on a real GPU may differ.

## How to run, build and test

```sh
cd apps/web && npx next build --webpack && npx next start -p 3000    # or tools/rebuild.sh (detached)
npm run typecheck                                                      # repo root
cd apps/web && npx tsx --test $(find . -name "*.test.ts" -not -path "*/node_modules/*" -not -name "*.pg.test.ts")   # 93 pass
```

- Before committing, restore `apps/web/next-env.d.ts` (`git checkout apps/web/next-env.d.ts`), because the build
  rewrites it.
- Never use `pkill -f` or `pgrep -f` from an agent shell: the pattern matches your own shell and kills it. Find PIDs
  with `ps aux | grep … | awk '{print $2}'`. `rebuild.sh` only matches `^next-server` and `next start -p 3000`.
- Headless Chromium needs `npx playwright install chromium` and `sudo npx playwright install-deps chromium` on a fresh
  sandbox.

### Tools (`design/landing-v9/tools/`, run from a folder that has `playwright` installed)

| tool | usage |
|---|---|
| `rebuild.sh` | Kills the running next server, then builds and starts it detached. Logs go to `/tmp/build.log` and `/tmp/start.log`. Edit its `cd` path if the repo moves. |
| `bg.sh <log> <cmd…>` | Runs a long command detached, so you can poll the log. |
| `shot4.mjs <outdir> <mode> [base]` | Stills plus layout checks. Modes: `desk`, `hero`, `en`, `tablet` (1024), `tabletp` (820), `phone`, `reduced`, `lite`. `ONLY=regex` filters the shots. It prints focus/caption/rail overlap and `fill` (share of the screen) per chapter. |
| `rec5.mjs <outdir> [base] [w] [h]` | Deterministic recording: virtual clock plus Chromium begin-frame control, one JPEG per 1/30 s, including the hero snap. Encode with `ffmpeg -framerate 30 -i <outdir>/f%04d.jpg -c:v libx264 -pix_fmt yuv420p -crf 26 -movflags +faststart scroll-tour.mp4` and keep it ≤ 8 MB. |
| `sec.mjs <outdir> [prefix] [base] [w] [h]` | Stills of the sections below the tour (features, ai, how, security, pricing, compare, faq, roadmap, cta, footer). Filter with `IDS=a,b`. |
| `trail.mjs [base]` | Probe for light-trail pixels over the focused panel's text during each chapter move. It is slow on SwiftShader. |
