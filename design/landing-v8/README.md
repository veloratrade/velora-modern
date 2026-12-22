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

## Previews

`previews/`: desktop 1440×900 chapters (`desktop-ch0` to `ch5`), phone 390×844, and
`scroll-tour.mp4` (about 22s, 1280×800). They were rendered from `next build` + `next start` with
headless Chromium using the scripts in `tools/` (`node tools/shot2.mjs <outdir>`, etc., with
Playwright installed in a scratch folder).

## Known issues / next steps

- Headless Linux has no Segoe UI or Arial, so Latin runs that the legacy latin-digits rule forces
  into `"Segoe UI", Roboto, Arial, ui-monospace` fall back to monospace in these previews. On
  Windows and macOS they render in Segoe or Arial. The tour captions use Geist. The emoji in the
  AI chat chips show as tofu for the same reason.
- The hero's gold horizontal line comes from the existing `#bg3d` canvas ring (seen edge-on). It is
  unchanged.
- Tour length (`560vh`) and camera poses are tuned for 1280 to 1920 px desktops. Tablets between
  760 and 1100 px use the same sticky tour and should be checked on a device.
- The `parity/` legacy-parity specs were not run (they need the full stack). The landing DOM gained
  the tour wrapper and captions.
- Possible next steps: an English pass (en already gets mirrored focus and captions), a Lighthouse /
  INP check on low-end Android, and optionally `will-change` hints during the tour only.
