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
 *   one trade          the sample XAUUSD +$235 trade ([data-thread] anchors) travels through all five
 *                      chapters: a glass token (.tour-trade) flies between its anchors inside the camera
 *                      space, a light trail follows it (.tour-trail, 2D canvas), and each chapter replays
 *                      its part (synced row, newest equity point, coach review, field encryption, month bar).
 *   light              .tour-gl: a small WebGL layer behind the panels (haze, beam, floor glow, particles),
 *                      tinted by chapter and shifted by the camera. No WebGL → the CSS light stays.
 *   tiers              html.d3-lite on weak devices (save-data, few cores / little memory, or a sustained low
 *                      frame rate): no blur, no WebGL, no particles. `?fx=full|lite` (or localStorage
 *                      velora.fx) overrides the detection for QA and capture.
 *   hero               the exploded → assembled snap is pure CSS (landing-3d.css); this island only adds
 *                      the thin light lines (.d3-wires) between each layer and the base plane.
 */
import { useEffect } from "react";
import { createTourScene, type TourScene } from "./tourScene";
import { applyLandingTheme } from "./landingTheme";

const STEPS = ["shell", "journal", "analytics", "coach", "security", "growth"] as const;
const TINTS = ["gold", "sync", "gold", "ai", "vault", "growth"] as const;
/** must match the stage `perspective` and the layers' --z in landing-premium.css */
const PERSPECTIVE = 1800;
const LAYER_Z: Record<string, number> = { journal: 3.2, analytics: 1.9, coach: 2.6, security: 4, growth: 1.2 };
const TINT_RGB: Record<string, [number, number, number]> = {
  gold: [233, 196, 92], sync: [72, 214, 160], ai: [158, 140, 255], vault: [104, 176, 255], growth: [247, 190, 96],
};
/** where the story's trade sits in each step (step 0: the live-sync pill it arrives through) */
const THREAD = [".db-live", '[data-thread="journal"]', '[data-thread="analytics"]', '[data-thread="coach"]', '[data-thread="security"]', '[data-thread="growth"]'];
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

/** Re-count the number inside a text node run ("78", "86%", "1.82", "+$235") up from zero. */
function countUp(el: HTMLElement, ms = 1100) {
  const src = el.dataset.d3Text ?? el.textContent ?? "";
  el.dataset.d3Text = src;
  const m = src.match(/(\d+(?:[.,]\d+)?)/);
  if (!m) return;
  const raw = m[1]!;
  const dec = raw.includes(".") ? raw.split(".")[1]!.length : 0;
  const target = parseFloat(raw.replace(",", ""));
  // walk text nodes so isolation spans (<bdi>, .v-latn-num) are kept intact
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let node: Text | null = null;
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if ((n.textContent ?? "").includes(raw)) { node = n as Text; break; }
  }
  if (!node) return;
  const tn = node;
  const full = tn.textContent ?? "";
  const at = full.indexOf(raw);
  const t0 = performance.now();
  const step = (now: number) => {
    const k = clamp((now - t0) / ms);
    const e = 1 - Math.pow(1 - k, 3);
    const v = (target * e).toFixed(dec);
    tn.textContent = full.slice(0, at) + v + full.slice(at + raw.length);
    if (k < 1) requestAnimationFrame(step);
    else tn.textContent = full;
  };
  requestAnimationFrame(step);
}

/** Restart a CSS-transitioned value: jump to `from` with no transition, then animate to its target. */
function replayBars(els: Iterable<HTMLElement>, prop: "width" | "height", key: "w" | "h", stagger = 50) {
  const list = Array.from(els);
  list.forEach((b) => { b.style.transition = "none"; b.style[prop] = "0%"; });
  void (list[0]?.offsetWidth);
  list.forEach((b, i) => {
    b.style.transition = "";
    b.style.transitionDelay = `${i * stagger}ms`;
    b.style[prop] = `${b.dataset[key] ?? 0}%`;
  });
}

export function LandingDepth() {
  useEffect(() => {
    const root = document.documentElement;
    // luxe probe: one accent, so the WebGL light takes it in every chapter
    const lxTint = applyLandingTheme();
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
    const token = shell?.querySelector<HTMLElement>(".tour-trade") ?? null;
    const trailCv = stage?.querySelector<HTMLCanvasElement>(".tour-trail") ?? null;
    const trailCtx = trailCv?.getContext("2d") ?? null;
    const glCv = stage?.querySelector<HTMLCanvasElement>(".tour-gl") ?? null;
    let scene: TourScene | null = null;
    const timers: number[] = [];
    const later = (fn: () => void, ms: number) => { timers.push(window.setTimeout(fn, ms)); };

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

    // ---- the story's trade: anchors in shell space ----
    let anchors: { x: number; y: number; layer: string }[] = [];
    let tokenW = 0, tokenH = 0;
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
      const top = 74, bottom = SH - 100;
      // tablet: the frame starts under the «دادهٔ نمونه» chip, and ends above each chapter's own caption (below)
      const tTop = 124, tBottom = SH > SW ? SH * 0.74 : SH * 0.58;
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
      anchors = THREAD.map((sel) => {
        const el = shell.querySelector<HTMLElement>(sel);
        if (!el) return { x: W / 2, y: H / 2, layer: "shell" };
        const layer = el.closest<HTMLElement>("[data-layer]")?.dataset.layer ?? "shell";
        // r3: the growth anchor is this month's "+$235" tag above its bar. Measured analytically: the bar may be
        // collapsed (replay start) when this runs, and the tour chart's columns are shifted with CSS `translate`
        // (twice the plot height, clipped at the floor; see landing-pro.css), which offsetTop does not include.
        // Visible bar top = bar bottom (layout) + h/2 (translate) - h·v/100, h = column height, v = data-h.
        const cb = layer === "growth" ? el.closest<HTMLElement>(".cb") : null;
        const bar = cb?.querySelector<HTMLElement>(":scope > i");
        const tag = el.querySelector<HTMLElement>(".cb-tag");
        if (cb && bar && tag) {
          const h = cb.offsetHeight, v = Number(bar.dataset.h ?? 0);
          const ib = offsetIn(bar, shell);
          const shifted = getComputedStyle(cb).translate !== "none";
          const top = ib.y + ib.h + (shifted ? h / 2 : 0) - (h * v) / 100;
          const tb = offsetIn(tag, shell);
          return { x: tb.x + tb.w / 2, y: top - 9 - tag.offsetHeight / 2, layer };
        }
        const b = offsetIn(el, shell);
        return { x: b.x + b.w / 2, y: b.y + b.h / 2, layer };
      });
      if (token) { tokenW = token.offsetWidth; tokenH = token.offsetHeight; }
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
        const els = Array.from(shell.querySelectorAll<HTMLElement>(`[data-layer="${name}"]`));
        if (!els.length) return { x: fx, y: fyAll, s: 0.8, rx: 0, ry: 0, cx: W / 2, cy: H / 2 };
        // frame every element of the chapter's layer (e.g. analytics = KPI row + equity curve)
        const boxes = els.map((el) => offsetIn(el, shell));
        const x0 = Math.min(...boxes.map((b) => b.x)), y0 = Math.min(...boxes.map((b) => b.y));
        const x1 = Math.max(...boxes.map((b) => b.x + b.w)), y1 = Math.max(...boxes.map((b) => b.y + b.h));
        const r = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
        // the focused layer is lifted toward the viewer (CSS translateZ), which magnifies it about
        // the perspective origin: compensate scale and position so it lands exactly in the frame
        const lift = liftOf(name, HOLD_EX);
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
          const top = name === "security" ? 76 : tTop;
          const b = Math.max(top + 160, Math.min(tBottom, ct - 28));
          fy = (top + b) / 2; fh = b - top;
        }
        // tall, narrow panels (journal, coach) would fill only ~a quarter of the screen if framed whole:
        // push in closer and keep their top (where the trade sits) in frame; the last rows fall into the floor shadow
        const crop = (name === "journal" || name === "coach") && fh / r.h < fw / r.w ? (tablet ? 1.12 : 1.3) : 1;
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

    // chapter 04: the trade's fields scramble into ciphertext, then the vault locks
    let encRaf = 0;
    const encrypt = () => {
      const vault = shell?.querySelector<HTMLElement>(".thread-vault");
      if (!vault) return;
      const codes = Array.from(vault.querySelectorAll<HTMLElement>(".tv-cipher"));
      codes.forEach((c) => { c.dataset.final = c.dataset.final ?? c.textContent ?? ""; c.textContent = c.dataset.final; });
      if (encRaf) cancelAnimationFrame(encRaf);
      vault.classList.remove("tv-run", "tv-scramble", "tv-done");
      void vault.offsetWidth;
      vault.classList.add("tv-run");
      later(() => {
        vault.classList.add("tv-scramble");
        const t0 = performance.now();
        const D = 1100;
        const stepFn = (now: number) => {
          const k = clamp((now - t0) / D);
          codes.forEach((c, ci) => {
            const fin = c.dataset.final ?? "";
            const kk = clamp(k * 1.25 - ci * 0.1);
            const keep = Math.floor(fin.length * kk);
            let out = fin.slice(0, keep);
            for (let j = keep; j < fin.length; j++) out += CIPHER[(Math.random() * CIPHER.length) | 0];
            c.textContent = out;
          });
          if (k < 1) encRaf = requestAnimationFrame(stepFn);
          else { encRaf = 0; codes.forEach((c) => { c.textContent = c.dataset.final ?? ""; }); vault.classList.add("tv-done"); }
        };
        encRaf = requestAnimationFrame(stepFn);
      }, 900);
    };

    const play = (step: number) => {
      if (!shell) return;
      const name = STEPS[step];
      const pop = (sel: string, cls = "d3-pop") => {
        const el = shell.querySelector<HTMLElement>(sel);
        if (el) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
      };
      if (name === "journal") {
        shell.querySelectorAll<HTMLElement>('[data-layer="journal"] .tl-row').forEach((row, i) => {
          row.style.setProperty("--ri", String(i));
          row.classList.remove("d3-in"); void row.offsetWidth; row.classList.add("d3-in");
        });
        pop('[data-thread="journal"]', "d3-sync");
      } else if (name === "analytics") {
        const p = shell.querySelector<SVGPathElement>('[data-layer="analytics"] .eq-path');
        if (p) {
          p.style.transition = "none"; p.style.strokeDashoffset = "1400"; void p.getBoundingClientRect();
          p.style.transition = "stroke-dashoffset 2s cubic-bezier(.45,.05,.2,1)"; p.style.strokeDashoffset = "0";
        }
        const panel = shell.querySelector<HTMLElement>('[data-layer="analytics"][data-chart]');
        panel?.classList.remove("d3-draw"); void panel?.offsetWidth; panel?.classList.add("d3-draw");
        shell.querySelectorAll<HTMLElement>(".db-kpis .k-gauge .v, .db-kpis .k-val b").forEach((el) => countUp(el));
        shell.querySelectorAll<SVGCircleElement>(".db-kpis .k-gauge .fill").forEach((f) => {
          const pct = parseFloat(f.dataset.pct ?? "0");
          f.style.transition = "none"; f.style.strokeDashoffset = "163.4"; void f.getBoundingClientRect();
          f.style.transition = ""; f.style.strokeDashoffset = (163.4 * (1 - pct / 100)).toFixed(1);
        });
        replayBars(shell.querySelectorAll<HTMLElement>(".db-kpis .k-bar i"), "width", "w", 120);
        pop('[data-thread="analytics"]');
      } else if (name === "coach") {
        const ins = shell.querySelector<HTMLElement>('[data-layer="coach"] .ai-insight');
        ins?.classList.remove("d3-type"); void ins?.offsetWidth; ins?.classList.add("d3-type");
        replayBars(shell.querySelectorAll<HTMLElement>('[data-layer="coach"] .psy-track i'), "width", "w", 140);
        shell.querySelectorAll<HTMLElement>('[data-layer="coach"] .psy-top span').forEach((el) => countUp(el, 1300));
        pop('[data-thread="coach"]');
      } else if (name === "security") {
        shell.querySelectorAll<HTMLElement>('[data-layer="security"] .sec-item').forEach((it, i) => {
          it.style.setProperty("--ri", String(i));
          it.classList.remove("d3-in"); void it.offsetWidth; it.classList.add("d3-in");
        });
        encrypt();
      } else if (name === "growth") {
        replayBars(shell.querySelectorAll<HTMLElement>('[data-layer="growth"] .cb i'), "height", "h", 55);
        pop('[data-thread="growth"]', "d3-grow");
      }
    };

    const setStep = (step: number) => {
      if (!tour || step === lastStep) return;
      lastStep = step;
      const focus = STEPS[step];
      tour.dataset.step = String(step);
      tour.dataset.tint = TINTS[step];
      layers.forEach((L) => {
        const on = step > 0 && L.dataset.layer === focus;
        L.classList.toggle("is-focus", on);
        L.classList.toggle("is-dim", step > 0 && !on && L.dataset.layer !== "shell");
      });
      caps.forEach((c) => c.classList.toggle("on", Number(c.dataset.step) === step));
      shell?.querySelectorAll<HTMLElement>("[data-thread]").forEach((el) => {
        el.classList.toggle("is-thread", step > 0 && el.matches(THREAD[step] ?? "-"));
      });
      scene?.set({ tint: lxTint ?? TINT_RGB[TINTS[step] ?? "gold"] ?? [233, 196, 92] });
      dots.forEach((d) => {
        const g = Number(d.dataset.go);
        d.classList.toggle("on", g === step);
        d.classList.toggle("done", g < step);
      });
      if (step > 0) play(step);
    };

    const applyTour = () => {
      if (!tour || !cam || !shell || !poses.length) return;
      const n = STEPS.length - 1;
      const u = clamp(tS / 0.94) * n; // the last 6% of the scroll holds the final chapter
      const i = Math.min(n - 1, Math.floor(u));
      const f = u - i;
      const e = ease((f - 0.12) / 0.76); // hold ~12% at each chapter, then one long continuous move
      const A = poses[i], B = poses[i + 1];
      if (!A || !B) return;
      const arc = Math.sin(e * Math.PI); // 0 at both ends, 1 mid-move
      // dolly: pull back mid-move and push in on arrival (a crane between two shots)
      const dolly = 1 - arc * 0.16;
      // never a dead stop: while a chapter holds, the camera keeps a slow push-in and drift
      const near = u - Math.round(u);
      const still = (1 - arc) * (1 - arc);
      const p: Pose = {
        x: lerp(A.x, B.x, e), y: lerp(A.y, B.y, e) + arc * 18, s: lerp(A.s, B.s, e) * dolly * (1 + near * 0.05 * still),
        rx: lerp(A.rx, B.rx, e) + arc * 5, ry: lerp(A.ry, B.ry, e) + near * 2.4 * still * (rtl ? -1 : 1),
        cx: lerp(A.cx, B.cx, e), cy: lerp(A.cy, B.cy, e),
      };
      // approach: the stage rises into view tilted back and exploded, then assembles
      const rise = 1 - ease(approachS);
      const orbit = arc * (i % 2 ? 1 : -1) * (tablet ? 3 : 7);
      const rx = p.rx + rise * 28 + (fine ? -pyS * 3 : 0);
      const ry = p.ry + orbit + (fine ? pxS * 4 : 0);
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
      shell.style.setProperty("--sheen", ((u % 1) * 160 - 30).toFixed(1) + "%");
      tour.style.setProperty("--arc", arc.toFixed(3));
      tour.style.setProperty("--rise", rise.toFixed(3));
      // chapter rail progress: each chapter's own fill
      dots.forEach((d) => {
        const g = Number(d.dataset.go);
        const k = clamp(u - (g - 1) + 0.5, 0, 1);
        d.style.setProperty("--seg", k.toFixed(3));
      });
      setStep(e > 0.5 ? i + 1 : i);
      // the trade travels between its anchors in camera space, arcing toward the viewer
      if (token && anchors.length === STEPS.length) {
        const a = anchors[i]!, b = anchors[i + 1]!;
        const za = i === 0 ? 30 : liftOf(a.layer, HOLD_EX) + 30, zb = liftOf(b.layer, HOLD_EX) + 30;
        const tx = lerp(a.x, b.x, e), ty = lerp(a.y, b.y, e) - arc * 46, tz = lerp(za, zb, e) + arc * 150;
        // on screen for the whole move: it lifts off just after the hold, flies, then settles onto its
        // anchor and shrinks into it while the next chapter's highlight takes over
        // Pro pass r3: a half-transparent token over its own row read as doubled text, so it now lifts off
        // and lands in a few frames (scale carries the move) instead of cross-fading over the anchor
        // r3 film review: any cross-fade (even over 1% of the scroll, ~2 frames) doubled the row text, so opacity
        // is a clean cut (fo/lo) while scale (fin/land) still eases: an opaque card lifts off its row and settles
        // back onto the next anchor
        const fin = clamp((f - 0.06) / 0.035), land = clamp((f - 0.84) / 0.045);
        const fo = f >= 0.06 ? 1 : 0, lo = f >= 0.875 ? 1 : 0;
        const vis = (i === 0 ? clamp(e * 5) : fo) * (1 - lo);
        const sc = (0.92 + arc * 0.2) * (0.9 + 0.1 * fin) * (1 - land * 0.35);
        token.style.transform = `translate3d(${(tx - tokenW / 2).toFixed(1)}px,${(ty - tokenH / 2).toFixed(1)}px,${tz.toFixed(1)}px) scale(${sc.toFixed(3)})`;
        token.style.opacity = vis.toFixed(3);
        tokenVis = vis;
        // Pro pass: the light trail is only drawn in open air. It fades in once the token has left
        // its anchor and is gone well before it lands, so it never lies over a panel's text.
        trailIn = clamp((e - 0.05) / 0.15);
        trailOut = 1 - clamp((e - 0.55) / 0.17);
        trailLayers = [STEPS[i]!, STEPS[i + 1]!].filter((n) => n !== "shell");
      }
      if (scene) {
        const SW = stage!.clientWidth, SH = stage!.clientHeight;
        const fx = lerp(A.fx ?? SW / 2, B.fx ?? SW / 2, e), fy = lerp(A.fy ?? SH * 0.55, B.fy ?? SH * 0.55, e);
        scene.set({ fx, fy, yaw: ry, pitch: rx - 6, arc, rise });
      }
    };

    // light trail behind the travelling trade (screen space, fades in ~0.45 s)
    let tokenVis = 0;
    let trailIn = 0, trailOut = 0;
    let trailLayers: string[] = [];
    const TRAIL_MS = 380;
    let trailShown = true;
    const drawTrail = (now: number) => {
      if (!trailCtx || !trailCv || !stage) return false;
      if (token && tokenVis > 0.06) {
        const r = token.getBoundingClientRect(), sr = stage.getBoundingClientRect();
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
    const onResize = () => { measure(); if (phone && scene) { scene.destroy(); scene = null; tour?.classList.remove("gl-on"); } makeScene(); syncScene(); lastStep = -1; readTargets(); tS = tT; hS = hT; approachS = approachT; kick(); };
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
      window.scrollTo({ top: top + ((go - 0.5 + 0.42) / n) * 0.94 * len, behavior: "smooth" });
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
      timers.forEach((t) => window.clearTimeout(t));
      if (encRaf) cancelAnimationFrame(encRaf);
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
