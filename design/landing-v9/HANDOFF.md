# Velora landing: 3D product tour, handoff (2026-12-23, after "pro pass" round 3)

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
| `1feec9cc` | pro pass round 1 (see below) |
| `3739215` | pro pass round 2 (see below) |
| `eebef1b` | pro pass round 3 (see below). Verified before push: typecheck, web unit tests 93/93, `next build --webpack`. |

**Push method (from round 2 on):** plain fast-forward `git push origin design/landing-ui-3d` from the repo
(authentication is supplied by the environment; never print or store a token). Never force-push, never merge, never
open a PR without the owner's approval. Local and remote shas are now identical. `push_v9.py` and the
`remote-base` tag mentioned in older notes no longer exist; ignore them.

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

## Pro pass round 1 (`1feec9cc`)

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

Previews of round 1 were replaced in round 3 by `design/landing-v9/previews/pro-r3-*.jpg` (see Previews below).

## Pro pass round 2 (`3739215`)

- ch0 overview frames KPIs and the whole equity curve (no mid-panel crop).
- ch5 growth: a labelled 50–100 y-axis in the tour close-up only, so the trend reads; the average line matches it.
- Tablet: the frame ends 28px above each chapter's own caption (ch5's CTA no longer overlaps), starts under the
  sample-data chip; a short panel sits nearer its caption; landscape chart height follows vh.
- Trail: segments over the departing/arriving panel are not drawn.
- Header CTA compact; hero CTA pair same height; en lead-sub LTR. Pricing on one plane, aligned price rows.
  Footer: 3 link columns on tablet, 2 on phone, RTL caret, legal clear of back-to-top.
- Motion: legacy transitions unified to 240/480/800 ms on `--pro-ease`.

## Pro pass round 3 (`eebef1b`)

1. **Token over its own row (doubled text): fixed and verified in the film.** The token used to cross-fade over
   its anchor row at lift-off and landing, so for a few frames the row's text and the half-transparent token's text
   overlapped. Opacity now switches in ~1% of a chapter's scroll (about one frame) while scale still eases
   (`fo`/`lo` vs `fin`/`land` in `applyTour`), so an opaque card lifts off its row and settles onto the next.
   One faint in-between frame can remain at landing when the scroll is fast (seen once in the film, ch5), and it
   no longer lies over identical text.
2. **ch5 landing point: fixed.** The growth anchor was measured while this month's bar was collapsed (replay start),
   so the token landed on the chart baseline and the "+$235 / this month" tag popped up elsewhere. The anchor is now
   the tag, measured with the bar at its final height (`measure()`, growth branch).
3. **ch5 "thin polyline": settled (recorder artifact of a stale trail-canvas texture) and guarded.**
   Proof: same build and same virtual-time scroll plan, two runs. The run that screenshotted every frame from the
   start (`rec11`) shows the stroke frozen over ch5 while `getImageData` on `.tour-trail` reads back **0** non-empty
   pixels at every sampled hold frame; a run that only began screenshotting at the ch4 hold (`probe9`) shows no
   stroke. The canvas content was empty; the compositor kept an old texture. Guard (harmless in production): the
   trail canvas is cleared and set `visibility:hidden` whenever it has nothing to draw, and cleared again when the
   rAF loop goes idle. The fresh film (`rec13`, every frame) shows no stroke.
4. **en hero "Performance C…": fixed.** In LTR the hero KPI label wraps to two balanced lines, start-aligned
   (`landing-pro.css`, r3 block). fa unchanged.
5. **Overview legibility at scale 0.7:** the tour dashboard's secondary text (`--mut`, `.p-sub`, `.k-label`,
   `.k-label-note`) is lighter and weight 500. Sizes unchanged, so no chapter's framing moved. It helps contrast,
   not size; small text in the establishing shot is still small (see debts).
6. **Tablet 1024 security close-up:** the frame starts at 76px (under the header) for this chapter only, because
   the panel is narrow enough to clear the sample-data chip sideways. Panel ~16% larger (fill 0.15 → 0.21).
   Checked at 1024×768 and 820×1180 (at 820 the panel is width-bound and starts at 152px, clear of the chip).
7. **Light trail:** kept (not removed), but it is still drawn in **0 frames** in real-time capture
   (`trail.mjs`, N=36, STEP=3: 204 frames; first run 0 with trail drawn, final-build re-run 1 frame drawn (max alpha
   41/255), 0 frames on text). It costs a canvas and code for nothing
   visible on SwiftShader. **Owner question below.**

### Verified in round 3

- `npm run typecheck`: pass. `apps/web` unit tests: 93/93 pass. `next build --webpack`: pass.
- Film: `previews/preview-v11/scroll-tour.mp4` (1280×800, 30 fps, 1004 frames, 2.5 MB, from `rec5.mjs` on the final
  build; reviewed frame by frame with contact sheets; no doubled token text, no frozen stroke, ch5 token lands on
  the tag). A second recording of the same build was pixel-identical (deterministic).
- Stills (`shot4.mjs`, all overlap checks false): desktop fa 1440×900 (fill ch1 0.31, ch2 0.37, ch3 0.27, ch4 0.41,
  ch5 0.30), en 1440×900 (hero KPI wraps; ch5 0.30), tablet 1024×768 (ch1 0.35, ch3 0.38, ch4 0.21, ch5 0.29),
  tablet 820×1180 (ch2 0.45, ch4 0.47, ch5 0.30), phone 390×844, reduced motion (static card list), lite tier.
- `trail.mjs` ran to completion (numbers above).

### Owner questions

- **Light trail: keep or drop?** It is drawn in effectively no frames (0–1 of 204) after the round 2 "open air only" rule (the
  token is over a panel almost all the way). Options: drop it (simpler, nothing visible changes), or keep it and
  allow it over the dark gap between panels only with a stronger stroke. My recommendation: drop it.
- **Token motion style:** the opaque "lift-off / settle" now pops in and out in about a frame (scale eases). If the
  owner prefers a softer entrance, the alternative is hiding the anchor row's text during the overlap instead of
  fading the token.
- ch5 data reads as similar heights (labelled 50–100 axis already helps). A different sample series is a copy/data
  change, so it needs the owner's yes.

## Scores (harsh, fa desktop film)

| pass | score |
|---|---|
| premium pass | 7 |
| story round 1 | ~8 |
| story round 2 (`03edc84b`) | ~8.5 (en and tablet ~8.3) |
| pro round 1 (`1feec9cc`) | ~8.7 (stills only) |
| pro round 2 (`3739215`) | ~8.8 (film had the doubled token text and the frozen ch5 stroke) |
| **pro round 3 (`eebef1b`)** | **~8.9 fa desktop film; en ~8.9, tablet ~8.6, phone ~8.7, reduced/lite ~8.5** |

Round 3 reasons, one line each:
- Restraint and typography are at the bar: one glass edge, hairline focus, strict scale, Estedad/Geist clean.
- The story reads in the film: one trade, five chapters, each landing on a real product row, with no doubled text.
- Not 9: the token's entrance/exit is a hard pop rather than a designed transition; the establishing shot's
  secondary text is still ~7px; ch5's bars look alike; the trail is dead weight.
- Tablet: security and growth close-ups are still small next to the docked caption (fill 0.21–0.29).
- Reduced/lite are correct and calm but plain (static card list, no depth).

## Open debts / what I'd do next

- At each lift-off the opaque token sits on its row for ~0.4 s before it rises, covering part of the row's label
  (clearest at ch4: "…256-GCM" peeks out). Not doubled text, but a designed hand-off should fix it too.
- Token transition: design a proper hand-off (e.g. the anchor row's text dims while the opaque token covers it, or a
  short clip-path reveal) instead of the 1-frame opacity switch. One faint landing frame can remain on fast scroll.
- Trail: decide keep/drop with the owner (see questions). If kept, it needs a visible design, not just code.
- Overview (ch0): secondary dashboard text is ~7px at scale 0.7 even with the new contrast. A larger minimum scale
  means cropping more of the slab; try s≥0.8 with the crop under the KPI row.
- Growth (ch5): bars read as similar heights (data); needs an owner decision.
- Tablet: security (0.21) and growth (0.29) close-ups are small; the docked caption takes ~40% of the height.
  Consider a shorter docked caption (body 2 lines + "more") on tablet only.
- The tablet security frame uses a fixed 76px top; it assumes the panel clears the sample-data chip sideways (true at
  1024 and 820). Make it measure the chip if more tablet widths matter.
- AI chat chips: emoji show as tofu on headless Linux (font issue only). The footer emoji "🌎" is catalog copy.

## Untested

- Safari: 3D transforms with backdrop blur, the `@property` hero snap, and `mask-image` on the WebGL canvas.
- Low-end Android: whether the lite tier triggers and holds 30 fps.
- No Lighthouse or INP pass.
- The `parity/` legacy-parity specs (they need the full stack).
- Every capture uses **SwiftShader** software WebGL, so colour and grain on a real GPU may differ. The recorder's
  stale-texture artifact (round 3, item 3) is guarded in code but was only reproduced under SwiftShader with
  begin-frame control.
- Real-GPU, real-time frame pacing of the token pop (only virtual-clock and SwiftShader real-time were seen).

## Scroll-scrubbed sample week (branch `design/landing-copy-pass`, 2026-12-23)

The tour now tells one sample week and is **scrubbed by scroll** (no timers, no CSS keyframes, exactly reversible):

| step | camera frames | what the scroll drives |
|---|---|---|
| 01 Monday | close-up on the top of the journal | the XAUUSD row drops into its slot (the row *is* the token: one copy, opaque, no cross-fade), the «همگام شد» badge, then the «خروج زود» tag |
| 02 Friday | journal + average-exit gauge (stacked) | Tue–Fri rows add in; this week's gauge fills to **0.8R** against a fixed dashed **1.5R** target; counter in tabular Geist |
| 03 Coach | coach panel + journal | Wed/Thu/Fri (the three early exits) highlight, Mon/Tue step back, the coach card opens over them |
| 04 Security | settings card | rows come in, the trade's fields scramble to ciphertext (deterministic per scroll position), the lock closes |
| 05 Next week | gauge + monthly chart | next week's gauge (ghosted until now) fills to **1.3R** beside this week's 0.8R; this month's bar cap + tag |

- Code: `LandingDepth.tsx` `scrub(u)` (u = 0..5, `MOVE` = share of each chapter spent on the camera move, `SPAN` = 0.97),
  `FOCUS` (layers per step), `FRAME` (Monday's tighter frame). CSS: `styles/landing-scrub.css` (loaded last).
  Captions and the day rail (moved to the top, under the header) are scrubbed too; a day click smooth-scrolls to that
  chapter's finished state. Pinned length: `.tour { height: 500vh }` = 4 viewport heights of scroll. No wheel/touch
  handling, no snapping.
- Data: the journal is now a week (Mon–Fri, four winners, every winner closed before target; Wed–Fri are the three
  in a row the coach names). Friday's row changed from `-$140 overtrade` to `+$96 early exit` so the copy
  ("four of five were winners", "last three trades") is true. New keys `landing.week.*` (fa + en).
- Removed: the travelling `.tour-trade` token, the coach's single-trade `thread-ref`, the equity curve's
  "latest trade +$235" tag (it contradicted the week), the per-chapter `play()` replays.
- Light trail: untouched in spirit (owner undecided). The code stays; it now follows the Monday row's flight and,
  because that flight is inside the journal panel's box, it still draws effectively nothing.
- Lite tier: same scrub, no camera arc/orbit/pointer parallax, no push-in. Reduced motion / phone: finished week, static.
- Tools: `tools/shot5.mjs` (stills at tour progress u, `REV=1` reverse pass), `tools/rec6.mjs` (film: each chapter
  scrolled at reading pace, then a reverse pass back to Friday and forward again), `tools/recphone.mjs` (phone film).
- Previews: `previews/preview-v12/`.

## Explorable 3D section, "configurator" (branch `design/landing-copy-pass`, 2026-12-24)

Owner's model: three products on a showroom floor; click one, the camera goes inside, every part is clickable;
exit, the door closes, pick the next. Mouse, keyboard and touch; real 3D on the phone too.

- Placement: new `<section id="explore">` right after the scroll story (`#dashboard`). The scroll story is unchanged
  on desktop and on the phone (the phone keeps its static stacked tour above this section).
- Files: `sections/Explore.tsx` (server markup, all copy from the catalogs), `ExploreRuntime.tsx` (client island,
  mounted after `LandingDepth`), `styles/landing-explore.css` (loaded last in `src/app/layout.tsx`). New keys
  `landing.explore.*` in `messages/{fa,en}/landing-interactive.json`.
- Modules are the real UI classes (`.db-panel`, `.tl-row`, `.tl-tag`, `.xg-panel`, `.ai-insight`, `.psy-bars`,
  `.thread-vault`, `.tv-cipher`, `.db-pill`), not screenshots or models. The hotspot **is** the UI element (a `<button>`
  wrapping the row/card), marked with a small pulsing pin while inside:
  - Journal: XAUUSD row → trade detail (entry 4,312.40 / exit 4,317.10 / stop 4,308.40 / target 1.5R 4,318.40 /
    0.50 lot / +$235 · 1.2R, «خروج زود»); sync card (MT4/MT5, investor password, read-only); average-exit gauge
    0.8R vs 1.5R. Also shows the week's net +$407 (sum of the five sample rows) and "4 of 5 winners".
  - Coach: the three same-pattern trades (Wed/Thu/Fri at 0.7R/0.6R/0.7R → average of the four winners stays 0.8R with
    Monday's 1.2R); the coach card (existing coach copy); next-week gauge 1.3R. Also the psychology bars.
  - Security: lock / AES-256-GCM; investor password (read-only pill); revoke access; a read/trade/withdraw
    permissions list (✓ ✗ ✗, from the read-only copy).
  All numbers are the same sample week as the tour and sit under the «دادهٔ نمونه» chip.
- Geometry (one transform on `.xp-world` is the camera): modules stand on a ring around a pivot in front of the middle
  one, `translateZ(R) rotateY(θi) translateZ(-R)`; the world is `translateZ(-d) rotateX(rx) rotateY(oy) translateZ(R)
  rotateY(ry) translateZ(-R)`. Inside = `d=rx=oy=0, ry=-θi`, which composes to the identity, so the module is at 1:1
  with crisp, selectable text. Overview distance is fitted by projecting the outer edges with perspective
  (`halfW()` binary search, 46% of the view width). Perspective 1600px (CSS and `P` must match).
- Motion (rAF, transform/opacity only, no scroll handling): enter 880 ms (camera 0–72% on `--pro-ease`/in-out, glass
  door swings open 48–100% on its inline-start hinge); exit 860 ms (door closes 0–46%, camera pulls back 22–100%).
  Desktop drag orbits within ±22° yaw / 2–16° pitch with a spring; phone swipe turns the ring and snaps (a flick moves
  one). `touch-action: pan-y`, so vertical swipes still scroll the page.
- Inside: Exit button (44px), Esc (closes the card first, then exits), browser back (`history.pushState` on enter,
  `popstate` exits; Exit calls `history.back()`). Detail cards open in place next to their hotspot (desktop) or as a
  bottom sheet (phone); other hotspots dim. Focus moves into the module / card / back to the hotspot only on keyboard
  activation; `inert` keeps the closed modules' hotspots out of the tab order; `aria-expanded`/`aria-controls`.
- Phone (<640px view): full-bleed ring, front module ~70% wide, neighbours dimmed and peeking; swipe or the three
  44px dots; tap the front module to enter, a side one to bring it forward; inside, the module scrolls if needed.
- Reduced motion: no fly, no orbit, no hover lift, no pulse; a 320 ms opacity cross-fade between overview and inside.
  Lite (`html.d3-lite`): no orbit drag, the door fades instead of swinging; hint says "click".
- CSP note: the page CSP blocks inline `style=""` attributes, so bar widths are `data-w` and set by the island.
- QA hook: `window.__velExplore.enter(i) / exit() / turnTo(i) / state()`.
- Tools: `tools/xshot.mjs <out> <desk|d1440|en|phone|reduced|lite|tablet> [base]` (stills; `STEPS=journal,coach,security`
  enters each, clicks every hotspot, Esc out) and `tools/xrec.mjs <out> <desk|phone> [base]` (deterministic film,
  virtual clock + begin-frame; synthetic PointerEvents and a drawn cursor/finger).
- Previews `previews/preview-v13/`: `explore-desktop.mp4` (1280×800, 30 fps: orbit, enter Journal, trade + gauge
  cards, exit, enter Coach, coach card, exit), `explore-phone.mp4` (390×844: two swipes, tap in, tap hotspot, close,
  exit), stills `explore-fa-overview.jpg`, `explore-fa-journal-detail.jpg`, `explore-en-overview.jpg`,
  `explore-phone-overview.jpg`, `explore-phone-inside.jpg`, `explore-reduced.jpg`.
- Debts: overview modules are small (each ~1/4 of the width) because three wide panels sit side by side; the arc
  leaves empty floor above/below. Real-device touch (iOS Safari momentum, back-swipe gesture vs. our popstate),
  Safari `preserve-3d` + `backface-visibility` on the door, and 60 fps on a real GPU are untested (SwiftShader only).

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
| `xshot.mjs` / `xrec.mjs` | Explore section stills / film (see the Explore section above). |
| `trail.mjs [base]` | Probe for light-trail pixels over the focused panel's text during each chapter move. `N` (frames per move, default 36) and `STEP` (pixel stride, default 2); `N=36 STEP=3` takes about 6 minutes on SwiftShader. Also reports how many frames had any trail drawn (control). |

## Previews (round 3)

`design/landing-v9/previews/`:
- `preview-v11/scroll-tour.mp4`: fa desktop film, 1280×800, 30 fps (hero snap, approach, five chapters, into AI).
- `pro-r3-desk-ch0-overview.jpg`, `pro-r3-desk-ch3-coach.jpg`, `pro-r3-desk-ch5-growth.jpg`: fa 1440×900.
- `pro-r3-en-hero.jpg`: en hero with the wrapped KPI label.
- `pro-r3-t1024-ch4-security.jpg`, `pro-r3-t820-ch5-growth.jpg`: tablet.
- `pro-r3-phone.jpg`: phone 390×844 (hero, tour, captions side by side).
- `pro-r3-reduced.jpg`: reduced motion (flat tour + static caption cards).

## Previews (scroll-scrubbed week)

`design/landing-v9/previews/preview-v12/`:
- `scroll-story.mp4`: fa desktop, 1280×800, 30 fps, 1451 frames (~48 s): five chapters scrolled at reading pace,
  then a reverse scrub back to Friday and forward again (rec6.mjs).
- `scroll-story-phone.mp4`: phone 390×844 (stacked, static tour; recphone.mjs).
- `scrub-fa-1-monday.jpg` … `scrub-fa-5-next-week.jpg`: fa 1440×900 per step; `scrub-fa-2-friday-reverse.jpg`: the
  same step reached by scrolling back (shot5 `REV=1`: mean pixel diff vs forward 0.4–1.6/255).
- `scrub-en-2-friday.jpg`, `scrub-t1024-3-coach.jpg`, `scrub-phone-2-friday.jpg`, `scrub-reduced-motion.jpg`.
