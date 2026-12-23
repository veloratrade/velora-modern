"use client";
/*
 * LandingDepth — scroll-driven 3D for the landing page (branch design/landing-ui-3d).
 *
 * Everything stays live HTML/CSS: this island only writes a few CSS custom properties and
 * one camera transform per frame, so every word on screen is real, selectable, crisp text.
 *
 *   html.d3            motion on (set here; absent = the page renders exactly as before)
 *   html.d3-off        prefers-reduced-motion: flat layout, no transforms, captions static
 *   html.d3-phone      < 760px: no sticky tour, lighter depth
 *   html.d3-tablet     760–1099px: sticky tour with the caption docked under the camera
 *
 *   .hero              --hp 0..1 while the hero scrolls away; --px/--py pointer parallax
 *   [data-depth]       --dp -1..1 (below → above the viewport centre, 0 = flat), --da = |dp|
 *   #tour              the DashboardPreview's real dashboard on a sticky stage. A damped
 *                      camera (spring-smoothed scroll progress, no scroll hijacking) flies
 *                      between its panels ([data-focus-target]) as one continuous shot: pull
 *                      back, swing, push in. The focused layer lifts toward the viewer and its
 *                      real data replays (counts, curve draw, rows, bars); the rest falls out
 *                      of focus. Captions (.tour-cap) cross-fade with a staggered reveal.
 *
 * Story pass (2026-12-22):
 *   one trade          (superseded 2026-12-23 by the scrubbed week below; the travelling token is gone)
 *                      the sample XAUUSD +$235 trade used to fly between anchors inside the camera
 *                      space, a light trail follows it (.tour-trail, 2D canvas), and each chapter replays
 *                      its part (synced row, newest equity point, coach review, field encryption, month bar).
 *   light              .tour-gl: a small WebGL layer behind the panels (haze, beam, floor glow, particles),
 *                      tinted by chapter and shifted by the camera. No WebGL → the CSS light stays.
 *   tiers              html.d3-lite on weak devices (save-data, few cores / little memory, or a sustained low
 *                      frame rate): no blur, no WebGL, no particles. `?fx=full|lite` (or localStorage
 *                      velora.fx) overrides the detection for QA and capture.
 *   hero               the exploded → assembled snap is pure CSS (landing-3d.css); this island only adds
 *                      the thin light lines (.d3-wires) between each layer and the base plane.
 *
 * Scroll-scrubbed week (2026-12-23, branch design/landing-copy-pass):
 *   The tour is one sample week (Monday's trade → Friday's average exit 0.8R vs a 1.5R target → the coach names
 *   the pattern → security → next week 1.3R). Scroll position alone drives it: `scrub(u)` maps the tour's progress
 *   to every moving part (the Monday row's flight into the journal, the remaining days, the exit gauges and their
 *   counters, the coach card, the vault, the captions and the rail). No timers and no CSS keyframes, so it is
 *   exactly reversible when scrolling back. Only transform and opacity change (plus the gauges' numbers and the
 *   vault's cipher text); nothing locks or snaps the scroll. Each chapter spends its first MOVE share of the scroll
 *   on the camera move and the rest on its own story beat.
 */
import { useEffect } from "react";
import { createTourScene, type TourScene } from "./tourScene";

const STEPS = ["shell", "monday", "friday", "coach", "security", "next"] as const;
/** the layers each step brings into focus (and frames) */
const FOCUS: Record<string, string[]> = {
  shell: [], monday: ["journal"], friday: ["journal", "exit"], coach: ["coach", "journal"], security: ["security"], next: ["exit", "growth"],
};
/** a tighter frame than the whole focused layer: Monday is a close-up on the top of the journal (its first rows) */
const FRAME: Record<string, string> = {
  monday: '[data-layer="journal"] > .p-head, [data-layer="journal"] .tl-row[data-row="1"], [data-layer="journal"] .tl-row[data-row="3"]',
};
/** share of each chapter's scroll spent on the camera move; the rest scrubs the chapter's story beat */
const MOVE = 0.34;
/** share of the whole tour scroll that the five chapters use (the rest holds the last one) */
const SPAN = 0.97;
const TINTS = ["gold", "sync", "gold", "ai", "vault", "growth"] as const;
/** must match the stage `perspective` and the layers' --z in landing-premium.css */
const PERSPECTIVE = 1800;
const LAYER_Z: Record<string, number> = { journal: 3.2, exit: 2.8, analytics: 1.9, coach: 2.6, security: 4, growth: 1.2 };
const TINT_RGB: Record<string, [number, number, number]> = {
  gold: [233, 196, 92], sync: [72, 214, 160], ai: [158, 140, 255], vault: [104, 176, 255], growth: [247, 190, 96],
};
const CIPHER = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz0123456789+/=";

/** Lift of a focused layer toward the viewer (must match landing-premium.css .is-focus / .tour-sec). */
const liftOf = (name: string, ex: number) => (name === "security" ? 200 : name === "shell" ? 0 : 150) + (LAYER_Z[name] ?? 2) * ex * 60;

/** how far apart the layers float while a chapter holds: low, so the dashboard reads as one slab */
const HOLD_EX = 0.35;

type Tier = "full" | "lite";
/** Effects tier: weak devices get the lite tier (no blur, no WebGL, no particles). */
function detectTier(): { tier: Tier; forced: boolean } {
  let o: string | null = null;
  try { o = new URLSearchParams(window.location.search).get("fx") ?? window.localStorage.getItem("velora.fx"); } catch { o = null; }
  if (o === "full" || o === "lite") return { tier: o, forced: true };
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (nav.connection?.saveData) return { tier: "lite", forced: false };
  const mem = nav.deviceMemory ?? 8;
  const cores = nav.hardwareConcurrency ?? 8;
  if (mem <= 2 || cores <= 2 || (mem <= 4 && cores <= 4)) return { tier: "lite", forced: false };
  return { tier: "full", forced: false };
}

interface Pose { x: number; y: number; s: number; rx: number; ry: number; cx: number; cy: number; fx?: number; fy?: number }

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** easeInOutCubic: a camera move that starts and lands softly */
const ease = (v: number) => { const t = clamp(v); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
/** easeOutCubic: story beats that arrive and settle */
const out3 = (v: number) => 1 - Math.pow(1 - clamp(v), 3);
/** progress of a beat that runs from a to b inside a chapter's own 0..1 */
const beat = (c: number, a: number, b: number) => clamp((c - a) / (b - a));
/** deterministic "random" cipher character: the same scroll position always shows the same text */
const cipherAt = (seed: number) => CIPHER[Math.abs(Math.floor(Math.sin(seed * 12.9898) * 43758.5453)) % CIPHER.length]!;

/** Offset of el inside ancestor, from layout boxes (ignores transforms, so it is stable). */
function offsetIn(el: HTMLElement, ancestor: HTMLElement) {
  let x = 0, y = 0;
  let n: HTMLElement | null = el;
  while (n && n !== ancestor) {
    x += n.offsetLeft; y += n.offsetTop;
    n = n.offsetParent as HTMLElement | null;
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

export function LandingDepth() {
  useEffect(() => {
    const root = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches) {
      root.classList.add("d3-off");
      return () => root.classList.remove("d3-off");
    }
    root.classList.add("d3");
    const rtl = (root.getAttribute("dir") || "rtl") === "rtl";
    const fine = window.matchMedia("(pointer: fine)").matches;
    const { tier, forced } = detectTier();
    let lite = tier === "lite";
    root.classList.toggle("d3-lite", lite);

    const hero = document.querySelector<HTMLElement>(".hero");
    const depthEls = Array.from(document.querySelectorAll<HTMLElement>("[data-depth]"));
    depthEls.forEach((el) => {
      Array.from(el.children).forEach((c, i) => (c as HTMLElement).style.setProperty("--i", String(i)));
    });

    const tour = document.getElementById("tour");
    const stage = tour?.querySelector<HTMLElement>(".tour-stage") ?? null;
    const cam = tour?.querySelector<HTMLElement>("[data-tour-cam]") ?? null;
    const shell = cam?.querySelector<HTMLElement>(".db-shell") ?? null;
    const caps = tour ? Array.from(tour.querySelectorAll<HTMLElement>(".tour-cap")) : [];
    const dots = tour ? Array.from(tour.querySelectorAll<HTMLButtonElement>(".tour-dot")) : [];
    const layers = shell ? Array.from(shell.querySelectorAll<HTMLElement>("[data-layer]")) : [];
    // the week's moving parts (all real dashboard elements)
    const q = <T extends Element = HTMLElement>(sel: string) => (shell ? Array.from(shell.querySelectorAll<T>(sel)) : []) as T[];
    const rows = q(".tl-row[data-row]");
    const row1 = rows[0] ?? null;
    const badge1 = row1?.querySelector<HTMLElement>(".thread-badge") ?? null;
    const early1 = row1?.querySelector<HTMLElement>(".tl-early") ?? null;
    const gauges = q(".xg-row").map((r) => ({
      row: r, fill: r.querySelector<HTMLElement>(".xg-track i"), num: r.querySelector<HTMLElement>(".xg-n"),
      to: Number(r.querySelector<HTMLElement>(".xg-n")?.dataset.to ?? 0), w: Number(r.querySelector<HTMLElement>(".xg-track i")?.dataset.w ?? 0) / 100,
    }));
    const insight = shell?.querySelector<HTMLElement>('[data-layer="coach"] .ai-insight') ?? null;
    const secItems = q('[data-layer="security"] .sec-item');
    const vault = shell?.querySelector<HTMLElement>(".thread-vault") ?? null;
    const ciphers = q(".thread-vault .tv-cipher");
    ciphers.forEach((c) => { c.dataset.final = c.dataset.final ?? c.textContent ?? ""; });
    const shackle = shell?.querySelector<SVGElement>(".tv-shackle") ?? null;
    const monthCap = shell?.querySelector<HTMLElement>(".cb-add") ?? null;
    const monthTag = shell?.querySelector<HTMLElement>(".cb-add .cb-tag") ?? null;
    const scrubbed: (HTMLElement | SVGElement)[] = [
      ...rows, ...(badge1 ? [badge1] : []), ...(early1 ? [early1] : []), ...gauges.flatMap((g) => [g.row, ...(g.fill ? [g.fill] : [])]),
...(insight ? [insight] : []), ...secItems, ...(shackle ? [shackle] : []),
      ...(monthCap ? [monthCap] : []), ...(monthTag ? [monthTag] : []), ...caps,
    ];
    let rowFlyY = 0; // how far below its slot the Monday row starts (panel px)
    const trailCv = stage?.querySelector<HTMLCanvasElement>(".tour-trail") ?? null;
    const trailCtx = trailCv?.getContext("2d") ?? null;
    const glCv = stage?.querySelector<HTMLCanvasElement>(".tour-gl") ?? null;
    let scene: TourScene | null = null;

    // ---- hero: thin light lines from each layer's corners to the base plane (exploded view) ----
    const dbHero = document.querySelector<HTMLElement>(".hero .db-hero");
    let wires: HTMLElement | null = null;
    const buildWires = () => {
      wires?.remove(); wires = null;
      if (!dbHero || window.innerWidth < 760) return;
      const box = document.createElement("div");
      box.className = "d3-wires";
      box.setAttribute("aria-hidden", "true");
      dbHero.querySelectorAll<HTMLElement>(".kpi, .db-panel").forEach((el) => {
        const r = offsetIn(el, dbHero);
        if (!r.w || !r.h) return;
        const z = getComputedStyle(el).getPropertyValue("--z").trim() || "1";
        const pts = [[r.x + 6, r.y + 6], [r.x + r.w - 6, r.y + 6], [r.x + 6, r.y + r.h - 6], [r.x + r.w - 6, r.y + r.h - 6]];
        for (const [x, y] of pts) {
          const w = document.createElement("span");
          w.className = "d3-wire";
          w.style.left = `${x}px`; w.style.top = `${y}px`;
          w.style.setProperty("--z", z);
          w.append(document.createElement("i"), document.createElement("i"));
          box.append(w);
        }
      });
      dbHero.prepend(box);
      wires = box;
    };

    // ---- light trail (kept as it was; owner decision pending): it follows the Monday row's flight ----
    const trail: { x: number; y: number; t: number; g: number }[] = [];
    let trailDpr = 1;

    let phone = false;
    let tablet = false;
    let poses: Pose[] = [];
    let lastStep = -1;
    // damped state (spring-smoothed scroll progress + pointer)
    let tT = 0, tS = 0;          // tour progress: target / smoothed
    let hT = 0, hS = 0;          // hero progress
    let pxT = 0, pyT = 0, pxS = 0, pyS = 0; // pointer -0.5..0.5
    let approachT = 0, approachS = 0;

    const measure = () => {
      const w = window.innerWidth;
      phone = w < 760;
      tablet = !phone && w < 1100;
      root.classList.toggle("d3-phone", phone);
      root.classList.toggle("d3-tablet", tablet);
      buildWires();
      if (!tour || !stage || !cam || !shell || phone) { poses = []; return; }
      const SW = stage.clientWidth, SH = stage.clientHeight;
      const W = shell.offsetWidth, H = shell.offsetHeight;
      // where the focused panel sits: beside the caption on desktop, above it on tablet.
      // Story pass: a bigger, closer frame (less empty dark), between the header and the rail.
      let fx: number, fy: number, fw: number, fh: number;
      let capEdge = 0; // the caption's inner edge (desktop): narrow panels sit next to it, not far across the screen
      const top = 132, bottom = SH - 36; // the day rail sits on top, under the header
      // tablet: the frame starts under the «دادهٔ نمونه» chip, and ends above each chapter's own caption (below)
      const tTop = 150, tBottom = SH > SW ? SH * 0.74 : SH * 0.58;
      if (tablet) {
        fx = SW / 2; fy = (tTop + tBottom) / 2; fw = SW * 0.88; fh = tBottom - tTop;
      } else {
        const capW = Math.min(440, SW * 0.31);
        const free = SW - capW - SW * 0.04 - SW * 0.045;
        fx = rtl ? SW * 0.025 + free / 2 : SW - SW * 0.025 - free / 2;
        fy = (top + bottom) / 2; fw = free * 0.95; fh = (bottom - top) * 0.95;
        capEdge = rtl ? SW - SW * 0.04 - capW : SW * 0.04 + capW;
      }
      stage.dataset.frame = [fx - fw / 2, fy - fh / 2, fw, fh].map((v) => v.toFixed(0)).join(",");
      // the Monday row rises from three slots below its own (empty slots: Tue–Thu are not in yet), so in flight it
      // only ever passes over empty panel, never over another row's or the header's text
      const row4 = rows[3];
      if (row1) rowFlyY = row4 ? row4.offsetTop - row1.offsetTop : row1.offsetHeight * 3;
      if (trailCv) {
        trailDpr = Math.min(1.5, window.devicePixelRatio || 1);
        trailCv.width = Math.round(SW * trailDpr); trailCv.height = Math.round(SH * trailDpr);
      }
      scene?.resize();
      stage.style.setProperty("--fx", `${fx.toFixed(0)}px`);
      stage.style.setProperty("--fy", `${fy.toFixed(0)}px`);
      const fyAll = fy, fhAll = fh;
      poses = STEPS.map((name, i) => {
        if (name === "shell") {
          // Pro pass: the establishing shot reads. Near 1:1 scale (dashboard text at its real size),
          // a gentle tilt, framed on the top of the dashboard (header, KPIs, equity curve); the lower
          // panels run into the floor shadow instead of shrinking the whole slab to fit.
          // Pro pass r2: the crop ends under the equity curve (KPIs + curve whole), not mid-panel, so the
          // establishing shot shows the curve from its start; the lower panels still fall into the floor.
          const topY = tablet ? 96 : 104;
          const an = Array.from(shell.querySelectorAll<HTMLElement>('[data-layer="analytics"]')).map((el) => offsetIn(el, shell));
          const anBottom = an.length ? Math.max(...an.map((b) => b.y + b.h)) + 24 : H;
          const room = SH - topY - (tablet ? 96 : 120);
          const s = clamp(Math.min((SW * (tablet ? 0.94 : 0.86)) / W, room / anBottom, 1), 0.7, 1);
          const cy = Math.min(H / 2, (SH * 0.5) / s);
          return { x: SW / 2, y: topY + cy * s, s, rx: 7, ry: 0, cx: W / 2, cy };
        }
        const focus = FOCUS[name] ?? [];
        const els = FRAME[name]
          ? Array.from(shell.querySelectorAll<HTMLElement>(FRAME[name]!))
          : focus.flatMap((n) => Array.from(shell.querySelectorAll<HTMLElement>(`[data-layer="${n}"]`)));
        if (!els.length) return { x: fx, y: fyAll, s: 0.8, rx: 0, ry: 0, cx: W / 2, cy: H / 2 };
        // frame every element of the chapter's layers (e.g. friday = the journal + the exit gauge under it)
        const boxes = els.map((el) => offsetIn(el, shell));
        const x0 = Math.min(...boxes.map((b) => b.x)), y0 = Math.min(...boxes.map((b) => b.y));
        const x1 = Math.max(...boxes.map((b) => b.x + b.w)), y1 = Math.max(...boxes.map((b) => b.y + b.h));
        const r = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
        // the focused layer is lifted toward the viewer (CSS translateZ), which magnifies it about
        // the perspective origin: compensate scale and position so it lands exactly in the frame
        const lift = focus.reduce((a, n) => a + liftOf(n, HOLD_EX), 0) / Math.max(1, focus.length);
        const m = PERSPECTIVE / (PERSPECTIVE - lift);
        const ox = SW / 2, oy = SH * 0.44;
        // Pro pass r2: on tablet the docked caption differs in height per chapter (05 carries a CTA), so the frame
        // ends 28px above this chapter's caption instead of at a fixed 58% of the screen.
        let fy = fyAll, fh = fhAll;
        if (tablet) {
          const cap = tour.querySelector<HTMLElement>(`.tour-cap[data-step="${i}"]`);
          const ct = cap ? cap.getBoundingClientRect().top - stage.getBoundingClientRect().top : tBottom;
          // Pro pass r3: the security panel is short and narrow, so it sat small in a frame capped by the sample-data
          // chip's line; it is narrow enough to clear the chip sideways, so its frame starts just under the header
          const top = tTop;
          const b = Math.max(top + 160, Math.min(tBottom, ct - 28));
          fy = (top + b) / 2; fh = b - top;
        }
        // tall, narrow panels (journal, coach) would fill only ~a quarter of the screen if framed whole:
        // push in closer and keep their top (where the trade sits) in frame; the last rows fall into the floor shadow
        const crop = 1;
        const k = clamp(Math.min(fw / r.w, (crop * fh) / r.h), 0.45, 1.6);
        const cyc = r.h * k > fh + 1 ? r.y + (fh - 8) / k / 2 : r.y + r.h / 2;
        // tablet: a panel shorter than its frame sits nearer its caption, so the two read as one group
        if (tablet) { const h = Math.min(fh, r.h * k); fy = fy - fh / 2 + (fh - h) * 0.65 + h / 2; }
        const s = k / m;
        const side = i % 2 ? 1 : -1;
        // compose panel + caption as one group: a narrow panel moves toward the caption
        let px = fx;
        if (capEdge) {
          const half = (r.w * k) / 2, gap = SW * 0.06;
          px = rtl ? Math.max(fx, capEdge - gap - half) : Math.min(fx, capEdge + gap + half);
        }
        return {
          fx: px, fy,
          x: ox + (px - ox) / m, y: oy + (fy - oy) / m, s, rx: 2.5,
          ry: tablet ? side * 2.5 : (rtl ? -1 : 1) * (3.5 + side * 1.5),
          cx: r.x + r.w / 2, cy: cyc,
        };
      });
    };

    const tourRange = () => {
      if (!tour) return { top: 0, len: 1 };
      const top = tour.getBoundingClientRect().top + window.scrollY;
      return { top, len: Math.max(1, tour.offsetHeight - window.innerHeight) };
    };

    const setStep = (step: number) => {
      if (!tour || step === lastStep) return;
      lastStep = step;
      const focus = STEPS[step];
      tour.dataset.step = String(step);
      tour.dataset.tint = TINTS[step];
      const fset = FOCUS[focus ?? "shell"] ?? [];
      layers.forEach((L) => {
        const on = step > 0 && fset.includes(L.dataset.layer ?? "");
        L.classList.toggle("is-focus", on);
        L.classList.toggle("is-dim", step > 0 && !on && L.dataset.layer !== "shell");
      });
      caps.forEach((c) => c.classList.toggle("on", Number(c.dataset.step) === step));
      scene?.set({ tint: TINT_RGB[TINTS[step] ?? "gold"] ?? [233, 196, 92] });
      dots.forEach((d) => {
        const g = Number(d.dataset.go);
        d.classList.toggle("on", g === step);
        d.classList.toggle("done", g < step);
      });
    };

    // ---- the week, scrubbed: every value below is a pure function of the tour progress u (0..5) ----
    const tf = (el: HTMLElement | SVGElement | null, t: string, o?: number) => {
      if (!el) return;
      el.style.transform = t;
      if (o !== undefined) el.style.opacity = o.toFixed(3);
    };
    const chapter = (u: number, k: number) => beat(u - (k - 1), MOVE * 0.8, 0.92); // chapter k's story beat 0..1
    let lastCipher = "";
    const scrub = (u: number) => {
      const c1 = chapter(u, 1), c2 = chapter(u, 2), c3 = chapter(u, 3), c4 = chapter(u, 4), c5 = chapter(u, 5);
      // 01 Monday: the XAUUSD row rises into its slot, toward the viewer then down onto the panel (it is the token:
      // one opaque copy, no cross-fade),
      // then the sync badge and the «خروج زود» tag
      const fly = ease(beat(c1, 0, 0.55));
      const pat = out3(beat(c3, 0, 0.4)); // 03: the three same-pattern rows light up, the others step back
      rows.forEach((r, j) => {
        const pattern = r.hasAttribute("data-pattern");
        const dim = pattern ? 1 : 1 - 0.55 * pat;
        if (j === 0) {
          const o = beat(c1, 0, 0.14);
          tf(r, `translate3d(0,${((1 - fly) * rowFlyY).toFixed(1)}px,${((1 - fly) * 90).toFixed(1)}px) scale(${(1 + (1 - fly) * 0.05).toFixed(4)})`, o * dim);
          r.style.setProperty("--hl", ((beat(c1, 0.5, 0.7)) * (1 - beat(c2, 0, 0.25))).toFixed(3));
        } else {
          // 02 Tuesday to Friday add in, one after another
          const k = out3(beat(c2, 0.04 + (j - 1) * 0.17, 0.2 + (j - 1) * 0.17));
          tf(r, `translate3d(0,${((1 - k) * 18).toFixed(1)}px,0)`, k * dim);
          r.style.setProperty("--hl", pattern ? pat.toFixed(3) : "0");
        }
      });
      const b1 = out3(beat(c1, 0.5, 0.66));
      tf(badge1, `scale(${(0.7 + 0.3 * b1).toFixed(3)})`, b1);
      const e1 = out3(beat(c1, 0.66, 0.86));
      tf(early1, `scale(${(0.6 + 0.4 * e1).toFixed(3)})`, e1);
      // 02 + 05: the average-exit gauges against the fixed 1.5R target; counters in tabular Geist digits
      const g = [ease(beat(c2, 0.12, 0.9)), ease(beat(c5, 0.14, 0.72))];
      gauges.forEach((G, j) => {
        const v = g[j] ?? 1;
        // next week waits as a ghost beside this week until chapter 05 fills it
        if (j === 1) { const w = out3(beat(c5, 0, 0.2)); tf(G.row, "none", 0.28 + 0.72 * w); }
        tf(G.fill, `scaleX(${(v * G.w).toFixed(4)})`);
        if (G.num) { const txt = (v * G.to).toFixed(1); if (G.num.textContent !== txt) G.num.textContent = txt; }
      });
      // 03: the coach card opens over the three trades it names
      const ci = out3(beat(c3, 0.3, 0.72));
      tf(insight, `translate3d(0,${((1 - ci) * 18).toFixed(1)}px,0) scale(${(0.96 + 0.04 * ci).toFixed(4)})`, ci);
      // 04: the settings rows come in, the trade's fields scramble into ciphertext, the lock closes
      secItems.forEach((it, j) => {
        const k = out3(beat(c4, 0.02 + j * 0.12, 0.3 + j * 0.12));
        tf(it, `translate3d(0,${((1 - k) * 16).toFixed(1)}px,0)`, k);
      });
      const enc = beat(c4, 0.3, 0.72);
      if (vault) {
        vault.classList.toggle("tv-scramble", enc > 0 && enc < 1);
        vault.classList.toggle("tv-done", enc >= 1);
        const step = Math.round(u * 240);
        const key = `${enc >= 1 ? 1 : enc <= 0 ? 0 : step}`;
        if (key !== lastCipher) {
          lastCipher = key;
          ciphers.forEach((c, ci2) => {
            const fin = c.dataset.final ?? "";
            const keep = Math.floor(fin.length * clamp(enc * 1.25 - ci2 * 0.1));
            let out = fin.slice(0, keep);
            for (let j = keep; j < fin.length; j++) out += enc > 0 && enc < 1 ? cipherAt(step + j * 7 + ci2 * 31) : fin[j];
            c.textContent = out;
          });
        }
      }
      const lock = out3(beat(c4, 0.7, 0.86));
      tf(shackle, `translate(0px,${(-3 * (1 - lock)).toFixed(2)}px) rotate(${(-14 * (1 - lock)).toFixed(2)}deg)`);
      // 05: this month's bar cap and its +$235 tag
      const mc = out3(beat(c5, 0.5, 0.68)); // the cap is whole before its tag (a child) appears
      tf(monthCap, `scaleY(${mc.toFixed(3)})`);
      tf(monthTag, `translate3d(0,${((1 - out3(beat(c5, 0.7, 0.9))) * 8).toFixed(1)}px,0)`, out3(beat(c5, 0.7, 0.9)));
      // captions: in as the camera arrives, out before the next one comes (never two at once, so never doubled)
      caps.forEach((cap) => {
        const k = Number(cap.dataset.step);
        const vin = out3(beat(u - (k - 1), 0.24, 0.42)); // after the camera has (nearly) arrived: never over a moving panel
        const vout = k < STEPS.length - 1 ? beat(u - k, -0.06, 0.06) : 0;
        const v = vin * (1 - vout);
        cap.style.opacity = v.toFixed(3);
        cap.style.transform = `translate3d(0,${((1 - vin) * 14 - vout * 10).toFixed(1)}px,0)`;
        cap.style.visibility = v > 0.001 ? "visible" : "hidden";
      });
      // trail (kept as it was): it follows the Monday row while it is in the air
      flyVis = fly > 0.02 && fly < 0.98 ? 1 : 0;
      trailIn = clamp((fly - 0.05) / 0.15);
      trailOut = 1 - clamp((fly - 0.55) / 0.17);
    };
    const unscrub = () => { scrubbed.forEach((el) => { el.style.transform = ""; el.style.opacity = ""; el.style.visibility = ""; el.style.removeProperty("--hl"); }); gauges.forEach((G) => { if (G.num) G.num.textContent = G.to.toFixed(1); }); ciphers.forEach((c) => { c.textContent = c.dataset.final ?? ""; }); vault?.classList.remove("tv-scramble", "tv-done"); };

    const applyTour = () => {
      if (!tour || !cam || !shell || !poses.length) return;
      const n = STEPS.length - 1;
      const u = clamp(tS / SPAN) * n; // the last 3% of the scroll holds the final chapter
      const i = Math.min(n - 1, Math.floor(u));
      const f = u - i;
      // each chapter: the camera flies in over its first MOVE share of the scroll, then holds while its story plays
      const e = ease(f / MOVE);
      const hold = clamp((f - MOVE) / (1 - MOVE));
      const A = poses[i], B = poses[i + 1];
      if (!A || !B) return;
      const arc = lite ? 0 : Math.sin(e * Math.PI); // 0 at both ends, 1 mid-move
      // dolly: pull back mid-move and push in on arrival (a crane between two shots)
      const dolly = 1 - arc * 0.14;
      // while a chapter's story plays the camera keeps a slow push-in; the next move starts from that push
      const PUSH = lite ? 0 : 0.03;
      const sA = A.s * (i > 0 ? 1 + PUSH : 1);
      const p: Pose = {
        x: lerp(A.x, B.x, e), y: lerp(A.y, B.y, e) + arc * 18, s: lerp(sA, B.s, e) * dolly * (1 + PUSH * hold),
        rx: lerp(A.rx, B.rx, e) + arc * 5, ry: lerp(A.ry, B.ry, e),
        cx: lerp(A.cx, B.cx, e), cy: lerp(A.cy, B.cy, e),
      };
      // approach: the stage rises into view tilted back and exploded, then assembles
      const rise = 1 - ease(approachS);
      const orbit = arc * (i % 2 ? 1 : -1) * (tablet ? 3 : 7);
      const rx = p.rx + rise * 28 + (fine && !lite ? -pyS * 3 : 0);
      const ry = p.ry + orbit + (fine && !lite ? pxS * 4 : 0);
      const z = -rise * 300 - arc * 60;
      cam.style.transform =
        `translate3d(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px,${z.toFixed(1)}px) ` +
        `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(${p.s.toFixed(4)}) ` +
        `translate3d(${(-p.cx).toFixed(1)}px,${(-p.cy).toFixed(1)}px,0)`;
      // explode: fully apart while rising, settled on the overview, slightly apart while touring
      const settled = i === 0 ? lerp(0.12, HOLD_EX, e) : HOLD_EX + arc * 0.45;
      const ex = Math.max(rise * 1.5, settled);
      shell.style.setProperty("--ex", ex.toFixed(3));
      // specular sheen sweeps across the glass as the camera turns
      shell.style.setProperty("--sheen", (e * 160 - 30).toFixed(1) + "%");
      tour.style.setProperty("--arc", arc.toFixed(3));
      tour.style.setProperty("--rise", rise.toFixed(3));
      // the day rail: each chapter's own fill follows the scroll
      dots.forEach((d) => {
        const g = Number(d.dataset.go);
        d.style.setProperty("--seg", clamp(u - (g - 1)).toFixed(3));
      });
      setStep(e > 0.5 ? i + 1 : i);
      scrub(u);
      if (scene) {
        const SW = stage!.clientWidth, SH = stage!.clientHeight;
        const fx = lerp(A.fx ?? SW / 2, B.fx ?? SW / 2, e), fy = lerp(A.fy ?? SH * 0.55, B.fy ?? SH * 0.55, e);
        scene.set({ fx, fy, yaw: ry, pitch: rx - 6, arc, rise });
      }
    };

    // light trail behind the Monday row while it flies (screen space, fades in ~0.45 s)
    let flyVis = 0;
    let trailIn = 0, trailOut = 0;
    const trailLayers = ["journal"];
    const TRAIL_MS = 380;
    let trailShown = true;
    const drawTrail = (now: number) => {
      if (!trailCtx || !trailCv || !stage) return false;
      if (row1 && flyVis > 0.06) {
        const r = row1.getBoundingClientRect(), sr = stage.getBoundingClientRect();
        const x = r.left - sr.left + r.width / 2, y = r.top - sr.top + r.height / 2;
        const lastP = trail[trail.length - 1];
        if (!lastP || Math.hypot(lastP.x - x, lastP.y - y) > 0.8) trail.push({ x, y, t: now, g: trailIn });
      }
      if (trailOut <= 0.001) trail.length = 0;
      while (trail.length && now - trail[0]!.t > TRAIL_MS) trail.shift();
      trailCtx.setTransform(1, 0, 0, 1, 0, 0);
      trailCtx.globalCompositeOperation = "source-over";
      trailCtx.clearRect(0, 0, trailCv.width, trailCv.height);
      trailCtx.setTransform(trailDpr, 0, 0, trailDpr, 0, 0);
      // r3: an empty trail canvas is also hidden, so no compositor ever keeps a stale texture of the last stroke
      // (the deterministic recorder did: a frozen stroke over ch5 while the canvas read back empty)
      const show = trail.length >= 2;
      if (show !== trailShown) { trailShown = show; trailCv.style.visibility = show ? "visible" : "hidden"; }
      if (!show) return trail.length > 0;
      trailCtx.lineCap = "round";
      // Pro pass r2: the trail is light in open air only. Segments over the panel the trade leaves or the one it
      // flies to (their screen boxes, padded) are not drawn, so it can never lie on their text (trail.mjs checks this).
      const sr0 = stage.getBoundingClientRect();
      const boxes = trailLayers.flatMap((n) => Array.from(shell?.querySelectorAll<HTMLElement>(`[data-layer="${n}"]`) ?? []))
        .map((el) => el.getBoundingClientRect()).filter((q) => q.width > 0)
        .map((q) => ({ l: q.left - sr0.left - 10, t: q.top - sr0.top - 10, r: q.right - sr0.left + 10, b: q.bottom - sr0.top + 10 }));
      const inBox = (x: number, y: number) => boxes.some((q) => x > q.l && x < q.r && y > q.t && y < q.b);
      // additive light only: a translucent gold stroke over bright glass read as a dark outline
      trailCtx.globalCompositeOperation = "lighter";
      for (let pass = lite ? 1 : 0; pass < 2; pass++) {
        for (let j = 1; j < trail.length; j++) {
          const p0 = trail[j - 1]!, p1 = trail[j]!;
          if (inBox(p0.x, p0.y) || inBox(p1.x, p1.y)) continue;
          const age = clamp((now - p1.t) / TRAIL_MS);
          const head = j / (trail.length - 1);
          const a = (1 - age) * head * Math.min(p0.g, p1.g) * trailOut;
          trailCtx.strokeStyle = pass === 0 ? `rgba(255,214,120,${(a * 0.05).toFixed(3)})` : `rgba(255,240,196,${(a * 0.6).toFixed(3)})`;
          trailCtx.lineWidth = pass === 0 ? 6 * head + 2 : 0.7 + head * 1.3;
          trailCtx.beginPath(); trailCtx.moveTo(p0.x, p0.y); trailCtx.lineTo(p1.x, p1.y); trailCtx.stroke();
        }
      }
      return true;
    };

    const applyDepth = () => {
      const vh = window.innerHeight;
      const k = phone ? 0.4 : 1;
      for (const el of depthEls) {
        const r = el.getBoundingClientRect();
        if (r.bottom < -vh || r.top > vh * 2) continue;
        const c = r.top + r.height / 2;
        let p = (c - vh / 2) / (vh / 2 + Math.min(r.height, vh) / 2); // >0 below centre
        p = clamp(-p, -1, 1); // -1 entering from below, +1 leaving above
        const dead = 0.22;
        const q = Math.sign(p) * Math.max(0, Math.abs(p) - dead) / (1 - dead);
        el.style.setProperty("--dp", (q * k).toFixed(3));
        el.style.setProperty("--da", (Math.abs(q) * k).toFixed(3));
      }
    };

    const readTargets = () => {
      const vh = window.innerHeight;
      if (hero) hT = clamp(window.scrollY / Math.max(1, hero.offsetHeight * 0.9)) * (phone ? 0.5 : 1);
      if (tour) {
        const r = tour.getBoundingClientRect();
        const len = Math.max(1, tour.offsetHeight - vh);
        tT = clamp(-r.top / len);
        approachT = clamp(1 - r.top / vh);
      }
    };

    // one rAF loop that only runs while something is still settling
    let raf = 0;
    let last = 0;
    const tick = (now: number) => {
      raf = 0;
      const dt = Math.min(0.3, last ? (now - last) / 1000 : 0.016); // a slow frame advances by its real duration, so the camera never trails the scroll
      last = now;
      const k = 1 - Math.exp(-dt * 9); // critically-damped-ish follow (~110ms time constant)
      const kp = 1 - Math.exp(-dt * 4);
      tS += (tT - tS) * k;
      hS += (hT - hS) * k;
      approachS += (approachT - approachS) * k;
      pxS += (pxT - pxS) * kp;
      pyS += (pyT - pyS) * kp;
      applyDepth();
      if (hero) {
        hero.style.setProperty("--hp", hS.toFixed(4));
        hero.style.setProperty("--px", pxS.toFixed(4));
        hero.style.setProperty("--py", pyS.toFixed(4));
      }
      const tourVisible = tour ? (() => { const r = tour.getBoundingClientRect(); return r.bottom > -50 && r.top < window.innerHeight + 50; })() : false;
      if (tourVisible) applyTour();
      const trailing = drawTrail(now);
      const moving = trailing || Math.abs(tT - tS) > 0.0004 || Math.abs(hT - hS) > 0.0004 || Math.abs(approachT - approachS) > 0.0004 ||
        Math.abs(pxT - pxS) > 0.001 || Math.abs(pyT - pyS) > 0.001;
      if (moving) raf = requestAnimationFrame(tick);
      else {
        last = 0; root.dataset.d3Idle = "1"; // camera at rest (also read by the capture scripts)
        // Pro pass r3: nothing may stay on the trail canvas at rest (a capture once showed a stale stroke there)
        if (trailCtx && trailCv) { trailCtx.setTransform(1, 0, 0, 1, 0, 0); trailCtx.globalCompositeOperation = "source-over"; trailCtx.clearRect(0, 0, trailCv.width, trailCv.height); }
      }
    };
    const kick = () => { if (!raf) { delete root.dataset.d3Idle; raf = requestAnimationFrame(tick); } };
    const onScroll = () => { readTargets(); kick(); };
    const onResize = () => { measure(); if (phone) unscrub(); if (phone && scene) { scene.destroy(); scene = null; tour?.classList.remove("gl-on"); } makeScene(); syncScene(); lastStep = -1; readTargets(); tS = tT; hS = hT; approachS = approachT; kick(); };
    const onPointer = (ev: PointerEvent) => {
      if (!fine || phone) return;
      pxT = ev.clientX / window.innerWidth - 0.5;
      pyT = ev.clientY / window.innerHeight - 0.5;
      kick();
    };

    const onDot = (ev: Event) => {
      const b = (ev.currentTarget as HTMLElement);
      const go = Number(b.dataset.go || 0);
      const { top, len } = tourRange();
      const n = STEPS.length - 1;
      // land where that chapter's story has fully played (its last frame before the next move)
      window.scrollTo({ top: top + ((go - 0.06) / n) * SPAN * len, behavior: "smooth" });
    };
    dots.forEach((d) => d.addEventListener("click", onDot));

    // magnetic, glowing primary CTAs (desktop pointer only)
    const magnets = fine
      ? Array.from(document.querySelectorAll<HTMLElement>(".hero .btn-gold, .cta-band .btn-gold, [data-magnetic]"))
      : [];
    const magMove = (ev: PointerEvent) => {
      const el = ev.currentTarget as HTMLElement;
      const r = el.getBoundingClientRect();
      const x = ev.clientX - r.left, y = ev.clientY - r.top;
      el.style.setProperty("--mx", `${x}px`);
      el.style.setProperty("--my", `${y}px`);
      el.style.translate = `${((x / r.width - 0.5) * 8).toFixed(1)}px ${((y / r.height - 0.5) * 6).toFixed(1)}px`;
    };
    const magLeave = (ev: PointerEvent) => { (ev.currentTarget as HTMLElement).style.translate = ""; };
    magnets.forEach((m) => {
      m.classList.add("d3-mag");
      m.addEventListener("pointermove", magMove);
      m.addEventListener("pointerleave", magLeave);
    });

    const goLite = () => {
      lite = true;
      root.classList.add("d3-lite");
      scene?.destroy(); scene = null;
      tour?.classList.remove("gl-on");
    };
    const makeScene = () => {
      if (lite || phone || !glCv || scene) return;
      scene = createTourScene(glCv, { particles: tablet ? 24 : 44, watchFps: !forced, onSlow: goLite });
      if (scene) { tour?.classList.add("gl-on"); lastStep = -1; }
    };
    let tourOn = false;
    const syncScene = () => scene?.active(tourOn && !document.hidden);
    const io = tour && "IntersectionObserver" in window
      ? new IntersectionObserver((es) => { tourOn = es.some((x) => x.isIntersecting); syncScene(); })
      : null;
    if (tour) io?.observe(tour);
    const onVis = () => syncScene();
    document.addEventListener("visibilitychange", onVis);

    measure();
    makeScene();
    readTargets();
    tS = tT; hS = hT; approachS = approachT;
    kick();
    // fonts/images can change panel boxes after first paint
    const late = window.setTimeout(onResize, 900);
    document.fonts?.ready.then(onResize).catch(() => undefined);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", onPointer, { passive: true });
    const onReduce = () => { if (reduce.matches) window.location.reload(); };
    reduce.addEventListener?.("change", onReduce);

    return () => {
      window.clearTimeout(late);
      unscrub();
      io?.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      scene?.destroy();
      wires?.remove();
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointer);
      reduce.removeEventListener?.("change", onReduce);
      dots.forEach((d) => d.removeEventListener("click", onDot));
      magnets.forEach((m) => {
        m.removeEventListener("pointermove", magMove);
        m.removeEventListener("pointerleave", magLeave);
      });
      root.classList.remove("d3", "d3-phone", "d3-tablet", "d3-lite");
    };
  }, []);
  return null;
}
