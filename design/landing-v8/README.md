# Landing v8: the real landing page, in 3D

Branch `design/landing-ui-3d`. Preview for the owner. **Not merged, no PR.**

The owner's direction (2026-12-22): no decorative 3D scenes and no static mock page.
Take the **existing** landing (`apps/web/src/features/landing/`), whose sections were built
from the product's own UI, and make **that** page 3D: scroll-driven depth and camera moves on its
real panels, with crisp live text. Content, copy, i18n and section order stay the same.

## How it works

Everything is live HTML/CSS (CSS 3D transforms + perspective). There is no WebGL, no video and
no screenshots, so every word stays real, sharp, selectable text in both locales.

- `apps/web/src/features/landing/LandingDepth.tsx`: a client island, mounted next to `LandingRuntime`.
  On each scroll frame it writes a few CSS variables and one camera transform.
  - `html.d3` means motion is on. `html.d3-off` means `prefers-reduced-motion`: the page stays flat
    and the chapter captions become a static list. `html.d3-phone` (under 760px) turns off the sticky
    tour and lightens the tilt.
  - **Hero.** `--hp` (0 to 1) as the hero scrolls away. The hero dashboard assembles from separated
    layers on load (`d3-assemble`), then splits apart in Z and tilts back as the user scrolls.
  - **Product tour (`#tour`, inside `DashboardPreview`).** The real `.db-shell` sits on a sticky
    full-screen stage (`560vh` of scroll). The camera moves (translate3d, rotateX/Y, scale, a small
    orbit) through six poses: overview, then 01 ثبت (journal timeline), 02 تحلیل (equity curve and
    KPIs), 03 مربی هوش مصنوعی (trading psychology and AI insight), 04 امنیت (a settings/security
    card reusing `SecurityItems`), 05 رشد (monthly consistency and the CTA). Poses come from the
    panels' layout boxes (`offsetLeft`/`offsetTop`), so they follow the real markup. The focused
    layer lifts about 130px toward the viewer and the others dim. Each panel has its own depth
    (`--z`), and the island's `--ex` controls how far apart they float. Captions sit on a dark scrim
    at the inline-start side, with a chapter rail at the bottom that can be clicked.
  - **`[data-depth]` on existing sections** (`--dp` from -1 to 1, `--da` = |dp|, with a flat zone in
    the middle of the screen): `fan` for Features, How it works, Screenshots, Security band, Pricing
    and Roadmap (cards come up from depth one after another); `tilt` for Compare and the CTA band;
    `stack` for the AI coach shell (briefing and floating alerts sit in front of the chat in Z).
- `apps/web/src/features/landing/styles/landing-3d.css`: every 3D rule, scoped under `html.d3`.
  Children use the separate `translate`/`rotate` properties, so they combine with the existing
  `.reveal`, `.tilt` and `:hover` transforms instead of overriding them.
- `sections/TourCaptions.tsx`: chapter captions and rail. Copy comes only from the catalogs.
- New catalog keys: `landing.tour.*` in `apps/web/messages/{fa,en}/landing-interactive.json`
  (chapter labels, the «دادهٔ نمونه» / "Sample data" tag, and the growth chapter's title and body).
  All other caption copy reuses existing landing keys.

## What is reused (unchanged markup, real product UI)

- `DashboardPreview.tsx`: the whole dashboard (sidebar, header, the four KPI and gauge cards, equity
  curve, trading psychology with the AI insight, journal timeline, monthly consistency). Only
  `data-layer` and `data-focus-target` attributes were added, plus the tour wrapper.
- `Hero.tsx`: the hero dashboard (`.db-hero`) and its floating chips. Only the layers' depth is added.
- `SecurityBand.tsx`: refactored into `SecurityItems`. It is the same markup in the band and in the
  tour's settings card.
- `AiCoach.tsx` (chat, briefing, alerts), `Features`, `HowItWorks`, `Screenshots`, `Pricing`,
  `Compare`, `Roadmap`, `CtaBand`, `Faq` and the footer keep their markup. Only a `data-depth`
  attribute was added to their grids.

## Fixes made on the way (existing defects that showed up in review)

- Hero `h1` word order in Persian was «شما فضای کار معاملاتی هوشمند». It is now «فضای کار معاملاتی
  هوشمند شما» (spans in fa order; en unchanged).
- Bidi of mixed tokens: `latinNodes` (`apps/web/src/i18n/LatinText.tsx`) now isolates a whole Latin
  token around a digit run, so these render correctly in RTL lines: «MT4/MT5» (was «MT4/ 5MT»),
  «US30» (was «30US»), «Q4» (was «4Q»), «AES-256-GCM», «Win Rate 68٪». `splitDigitRuns` (Legacy
  grammar) is untouched.
- KPI labels were forced into the Latin/monospace font by the latin-digits list (`.kpi`). That broke
  Persian letter joining (for example «ث ب ا ت»). Labels now use Estedad and RTL. Numbers stay Latin.
- Prices: the `.price span` rule also hit the digit span inside `<b>`, so «$29» showed as a big «$»
  and a tiny «29». Digits now take the price style. The featured (gold) plan price is now white for
  contrast.
- Header: nav labels no longer wrap («هوش مصنوعی», «نقشه راه»). The mobile-menu locale switcher no
  longer shows a second copy on desktop.
- «دادهٔ نمونه» tag on the hero dashboard and on the tour stage. All dashboard numbers are sample data.

## Premium pass (2026-12-22, second commit)

The owner asked for "much more professional, use your own creativity", with full freedom on visuals
and the product-explaining content kept intact. Same concept (the real dashboard is the hero, in 3D);
no copy, catalog key, section order or component was replaced.

**Critique of the first pass** (what read as cheap): a stray gold line across the hero (the canvas
floor grid seen edge-on) and two spinning wire rings; flat navy panels with no light; captions in a
boxed tooltip card; a camera that stopped and slid instead of moving like one shot; panels cut by the
viewport (the lifted layer's perspective magnification was not accounted for); numbers in monospace
(legacy Segoe/Arial/monospace stack); nothing on screen "alive" once a chapter landed; tablet
(760–1100 px) showed a one-column dashboard with no captions; "Win Rate" chip and EN logo wrapping.

**What changed**

- New `apps/web/src/features/landing/styles/landing-premium.css` (imported after `landing-3d.css`).
  The tour rules moved there from `landing-3d.css`.
- **Camera** (`LandingDepth.tsx`): scroll progress is spring-smoothed in one rAF loop that sleeps when
  settled (no scroll hijacking, no library). Each chapter move is one eased shot: hold, then pull back
  (dolly ~16%), swing (orbit), push in. Desktop pointer adds a small parallax to the camera and hero.
  Poses frame *every* element of a chapter's layer (analytics = KPI row + equity curve) and compensate
  for the focused layer's translateZ magnification about the perspective origin, so the panel lands
  exactly in its frame.
- **Light and material**: obsidian glass panels with a thin gold gradient edge, a specular sheen that
  sweeps across the glass as the camera turns (`--sheen`), soft rim light in the chapter tint on the
  focused panel, a tinted volumetric glow + top beam behind the focus, a dark floor, a vignette, and
  depth of field (blur + dim + desaturate) on everything out of focus.
- **Chapter tints** (owner allowed colour beyond gold): 01 ثبت emerald (sync), 02 تحلیل gold,
  03 مربی هوش مصنوعی violet (AI), 04 امنیت steel blue (vault), 05 رشد warm gold. Used only for light,
  rim, kicker, rail progress and the security icons. Gains/losses use a cleaner green/red.
- **Living data**: when a chapter lands, its real panel replays: journal rows rise in one by one;
  equity curve redraws + KPI numbers count up + gauges and bars refill; the AI coach insight "types"
  in (clip reveal, bidi-safe) and psychology bars refill; security checks tick in; monthly bars rise.
- **Captions**: no card. Large ghost chapter numeral, kicker `01 / 05 —— ثبت`, a bigger headline
  (`text-wrap: balance`), body at 46ch, staggered masked line reveal. **Rail**: slim glass bar,
  per-chapter progress fill in the chapter tint, clickable.
- **Hero**: canvas rings and floor grid removed (fixes the gold horizontal line), fewer/softer stars;
  conic rings replaced by soft light and a floor reflection; bigger balanced headline; deeper exploded
  assembly with a focus pull; float chips parallax with the pointer; "Win Rate 68%" chip fixed (the
  legacy `.float-chip span{display:block}` split the digit-isolation span) and kept in LTR order.
  The hero frame no longer has an opaque background (with preserve-3d it hid tilting layers).
- **Type**: numerals in Geist (self-hosted) on the landing instead of the legacy monospace fallback;
  Persian always falls through to Estedad. Larger section titles. Magnetic, pointer-lit primary CTAs.
- **Header**: logo no longer crowds the first nav link in EN; glass header on scroll.
- **Tablet (760–1099 px)**: `html.d3-tablet`; sticky tour with the focused panel above and the caption
  docked under it on a bottom scrim.
- **Phone / reduced motion**: unchanged structure (flat dashboard + caption list), captions restyled
  as tinted glass cards. `prefers-reduced-motion` stays flat and calm.
- Performance: per-frame work is a handful of CSS variables and one transform; layers animate with
  transform/opacity/filter only; `will-change` only on the camera. The blur on dimmed panels is the
  most expensive piece; drop it in `landing-premium.css` (`.is-dim` filter) if a low-end device drops frames.

**Previews** (`previews/`, rendered from `next build` + `next start`): `desktop-ch0-hero` … `ch5-growth`
and `desktop-ch0b-overview` at 1440×900; `en-*`; `tablet-1024-ch1`, `tablet-820-ch3`; `phone-*` at
390×844; `reduced-motion`; `scroll-tour.mp4` (1280×800, 30 fps, 28 s). The video is recorded
deterministically with Chromium begin-frame control (`tools/rec2.mjs`: one screenshot per virtual
1/30 s, so it is smooth regardless of the capture machine); stills with `tools/shot3.mjs`.

**Still open**: real-device checks (Safari 3D + backdrop blur, low-end Android), a Lighthouse/INP
pass, the emoji tofu in the AI chat chips on Linux headless (font only), and the `parity/` specs.

## Story pass (2026-12-22, third commit)

Owner: "make it more professional — if it improves it, do it." Approved plan, six points. Copy meaning,
features and section order are unchanged; new micro-labels are in the catalogs (`landing.tour.thread.*`,
`landing.nav.more`, fa + en). All dashboard numbers stay labelled «دادهٔ نمونه» / "Sample data".

**Critique of the premium pass** (what still read as a demo, not a product film): the five chapters were
five unrelated close-ups with no thread between them; the focused panel used ~25–35% of the screen and
floated far from its caption, leaving a dark void between them; the light was flat CSS gradients; the
hero's "assembly" was a fade (layers did not visibly come apart); the header had ten items; and nothing
protected weak devices from the blur and depth of field.

**What changed**

1. **One trade, one story.** The first journal row (XAUUSD — خرید, +$235, 09:42) is the thread
   (`[data-thread]` anchors in `DashboardPreview.tsx`). 01 ثبت: it drops in from the top, flashes and
   gets a «همگام شد» badge. 02 تحلیل: it is the newest point at the end of the equity curve (pulsing
   ring + «آخرین معامله +$235» tag) while the KPIs count up. 03 مربی هوش مصنوعی: a «مرور معامله» chip
   under the coach's insight names it. 04 امنیت: a vault row above the security items shows its three
   fields in plain text, scrambles them into ciphertext and closes the lock («در حال رمزنگاری» →
   «رمزنگاری‌شده», AES-256-GCM). 05 رشد: it grows on top of this month's bar («این ماه +$235»).
   Between chapters a glass token of the trade (`.tour-trade`, in camera space) flies from anchor to
   anchor on an arc toward the viewer, with a thin gold light trail (`.tour-trail`, 2D canvas) behind it.
   Static layouts (phone, reduced motion, no JS) show every thread element in its final state.
2. **Bigger, closer dashboard.** Narrower caption column (min(440px, 31vw)), focus frame between the
   header and the rail (95% of the free area), max close-up scale 1.6 (tall journal/coach panels push in 1.3× and keep their top in frame), the monthly chart taller in the
   tour, and narrow panels composed next to their caption (panel + caption read as one group). Camera:
   same continuous spring-smoothed shot, plus a slow push-in/drift while a chapter holds, so it never
   stops dead; layers float less while holding (`HOLD_EX` 0.35) so the dashboard reads as one glass slab,
   with thin back planes (`.tour-slab`) giving it thickness. Layout check in `tools/shot4.mjs`: at every
   chapter (1440×900 fa/en, 1024×768, 820×1180) the focused panel is fully on screen and overlaps
   neither the caption nor the rail.
3. **Real light and depth.** `tourScene.ts`: one small WebGL canvas behind the live HTML panels —
   slow fbm haze, a beam of light over the focus, a floor reflection under it, film grain, and 130
   drifting bokeh particles (70 on tablet), tinted by chapter and shifted by the camera's yaw/pitch.
   Half resolution, two draw calls, runs only while the tour is on screen and the tab is visible.
   No WebGL / context lost → the CSS glow, beam and floor stay (`.tour.gl-on` toggles them).
4. **Signature hero moment.** Pure CSS (starts at first paint, no wait for hydration): `@property --asm`
   animates 1 → 0 with a spring-like settle (`vl-hero-snap`). The layers hang apart in Z (frame tilted,
   frame edge invisible), linked to the base plane by thin light lines with sparks at the corners
   (`.d3-wires`, added by `LandingDepth`), then snap together with a small overshoot; the frame's glass
   edge appears with a rim flash and one sheen sweep, then the float chips pop in. Scrolling then splits
   the layers again (`--hp`) as before.
5. **Simpler nav.** Header: ویژگی‌ها, داشبورد, هوش مصنوعی, محصول, قیمت‌گذاری + «بیشتر» menu (سوالات,
   وبلاگ, the coming-soon items and «نقشه راه کامل») + ورود + primary CTA + locale switcher. Blog and
   roadmap were already in the footer; FAQ was added there too. Mobile menu shows the same items.
6. **Performance guard.** `html.d3-lite` when Save-Data is on, `deviceMemory <= 2`, `hardwareConcurrency
   <= 2`, or both `<= 4`; also switched on at runtime if the WebGL loop sustains < 25 fps (avg frame
   > 40 ms or > 15 of 60 frames over 50 ms). Lite: no depth-of-field blur, no WebGL/particles, no
   backdrop blur, no sheen, no blur in the row animations. `?fx=full|lite` (or `localStorage
   velora.fx`) overrides the detection for QA and capture. The spring's frame step is capped at 300 ms
   (and the WebGL light eases by real elapsed time) so a slow device never trails the scroll. `prefers-reduced-motion` stays flat and calm (no hero snap, no
   wires); phone keeps the light vertical version, no sideways scroll (scrollWidth = 390).

**Files**: `LandingDepth.tsx` (thread, trail, tiers, wires, framing), new `tourScene.ts`, new
`styles/landing-story.css` (imported last in `src/app/layout.tsx`), `styles/landing-3d.css` (hero snap),
`styles/landing-premium.css` (old assemble keyframes removed), `sections/DashboardPreview.tsx`,
`sections/SiteHeader.tsx`, `sections/SiteFooter.tsx`, `messages/{fa,en}/landing-interactive.json`.

**Previews** (`previews/`, from `next build` + `next start`, headless Chromium with SwiftShader WebGL,
`?fx=full`): `story-desktop-hero-exploded` / `-snapping` / `-assembled`, `story-desktop-ch0-overview`,
`story-desktop-ch1-record` … `ch5-growth`, `story-desktop-ch1b-travel` (token in flight), `story-en-*`,
`story-tablet-1024-*`, `story-phone-*`, `story-reduced-*`, `story-lite-ch2-analyze` / `-ch4-security`,
`story-desktop-nav-more`, and `story-scroll-tour.mp4` (1280×800, 30 fps; recorded with begin-frame
control from the first paint, so it includes the hero snap). Scripts: `tools/shot4.mjs` (stills + layout
checks), `tools/rec5.mjs` (deterministic recorder: virtual clock, one begin-frame screenshot per 1/30 s;
`node rec5.mjs <outdir> [base] [w] [h]`, then `ffmpeg -framerate 30 -i f%04d.jpg`); `tools/rec3.mjs` is the older one.

**Round 2 polish (same day, fourth commit)** — harsh frame-by-frame review of the recording:

- Light trail: drawn additively (`lighter`) with a faint wide glow; the old translucent gold halo read as
  a dark outline over bright glass.
- Trade token: on screen for the whole move (lifts off just after the hold, flies, shrinks into its
  anchor), ~1.8 s per move in the recording instead of ~0.5 s; the camera's hold is ~12% of each chapter
  (was 22%) so the move itself is longer and calmer.
- Journal and coach close-ups: ~31% / ~27% of the screen at 1440×900 (were ~21–24%); the journal is
  framed from its top (the trade row) and its last rows fall into the floor shadow.
- Chapter ghost numbers: one crisp tinted hairline with a faint fill (were a muddy double edge).
- Monthly chart: the average line's label comes from the catalog (`landing.tour.chart.average`,
  «میانگین» in Estedad / "Average"), replacing the hard-coded Latin CSS string "AVERAGE".
- Money is one LTR token in both locales: fa-IR `Intl` output carried LRMs and a NBSP after "$"
  ("+$ 2,345" in the hero chip, "+$ 235" in the journal); `f("currency")` on the landing now strips them
  (and maps U+2212 to "-") so "+$2,345" / "-$84" are a single isolated run.
- English journal rows: "GBPJPY — Buy" no longer wraps (tags wrap instead) and names are left-aligned.
- «دادهٔ نمونه» chip moved to the caption column on desktop (it sat on the security close-up's corner).
- Camera lag on slow frames: frame step cap 100 → 300 ms, follow rate 7.5 → 9/s; the WebGL light now
  eases by elapsed time instead of per frame.

**Critique scores** (1440×900 / 1280×800 fa, harsh): premium pass 7/10 → story pass round 1 ~8/10 →
round 2 (this commit) ~8.5/10 for the fa desktop film (en and tablet ~8.3). What still keeps it from a 9: see below.

**Still open / untested**: real-device checks — Safari (`@property` animation, 3D + backdrop blur) and a
low-end Android (does the lite tier trigger, does it hold 30 fps); no Lighthouse/INP pass; the `parity/`
specs were not run (only typecheck, `apps/web` tests and `next build --webpack`); the 820×1180 tablet
stills were not re-shot this round. Visual debts: the growth close-up is a wide strip (~17% of the screen);
the light trail can still cross panel text for a few frames right after a landing (visible in stills taken
mid-settle, e.g. the tablet coach shot); the overview shot (ch0) is still small text; every capture is
SwiftShader software WebGL, so real-GPU colour and grain may differ.

## Pro pass (2026-12-22/23, three rounds, branch `design/landing-ui-3d`)

Owner feedback after the story pass: "Great, but make it more professional." Bar: Linear, Stripe, Apple product
pages. Three harsh art-direction rounds, scored out of 10, target 9. Full notes, scores, debts and owner
questions are in `design/landing-v9/HANDOFF.md`; this is the summary. Content, copy keys, i18n (fa RTL first,
en), section order, real product components and the sample-data labels are unchanged.

- **Round 1 (`1feec9cc`)**: restraint (calmer hold tilt, hairline focus edges instead of coloured halos, one glass
  edge, fewer and dimmer bokeh/stars, no looping button shine), a strict type scale (12·13·14·16·20·28·40·56) and
  radii (8/12/16/24), the growth close-up enlarged (~17% → 30% of the screen), the ch0 establishing shot near 1:1,
  pricing featured card as dark glass, the footer in page ink with an RTL layout, newsletter "subscribed" bug fixed.
  New stylesheet `landing-pro.css` (overrides only, loaded last).
- **Round 2 (`3739215`)**: ch0 frames KPIs + the whole equity curve; ch5 gets a labelled 50–100 y-axis in the tour
  close-up (honest, labelled); tablet frames end above each chapter's own caption; the trail skips segments over
  the departing/arriving panels; compact header CTA; pricing on one plane; footer columns per breakpoint; legacy
  transitions unified to 240/480/800 ms on `--pro-ease`.
- **Round 3 (this round)**: the trade token no longer cross-fades over its own row (that read as doubled text):
  opacity switches in about a frame while scale carries the lift-off and landing; the ch5 token lands on the
  "this month" tag at the top of the bar instead of the chart baseline; an empty light-trail canvas is cleared and
  hidden at rest (fixes a frozen stroke the deterministic recorder showed over ch5); en hero KPI "Performance
  Consistency" wraps instead of truncating; the tour dashboard's secondary text has more contrast for the scaled
  overview; the tablet security close-up starts under the header (about 16% larger). Fresh 30 fps film
  `design/landing-v9/previews/preview-v11/scroll-tour.mp4` and stills `design/landing-v9/previews/pro-r3-*.jpg`.

## Previews (first pass)

`previews/`: desktop 1440×900 chapters (`desktop-ch0` to `ch5`), phone 390×844, and
`scroll-tour.mp4` (about 22s, 1280×800). They were rendered from `next build` + `next start` with
headless Chromium using the scripts in `tools/` (`node tools/shot2.mjs <outdir>`, etc., with
Playwright installed in a scratch folder).

## Known issues / next steps

- Headless Linux has no Segoe UI or Arial, so Latin runs that the legacy latin-digits rule forces
  into `"Segoe UI", Roboto, Arial, ui-monospace` fall back to monospace in these previews. On
  Windows and macOS they render in Segoe or Arial. The tour captions use Geist. The emoji in the
  AI chat chips show as tofu for the same reason.
- (Fixed in the premium pass) the hero's gold horizontal line from the `#bg3d` canvas floor grid.
- Tour length (`560vh`) and camera poses are tuned for 1280 to 1920 px desktops. Tablets between
  760 and 1100 px use the same sticky tour and should be checked on a device.
- The `parity/` legacy-parity specs were not run (they need the full stack). The landing DOM gained
  the tour wrapper and captions.
- Possible next steps: an English pass (en already gets mirrored focus and captions), a Lighthouse /
  INP check on low-end Android, and optionally `will-change` hints during the tour only.
