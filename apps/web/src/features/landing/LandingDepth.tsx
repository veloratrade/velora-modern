"use client";
/*
 * LandingDepth — scroll-driven 3D for the landing page (branch design/landing-ui-3d).
 *
 * Everything stays live HTML/CSS: this island only writes a few CSS custom properties and
 * one camera transform per frame, so every word on screen is real, selectable, crisp text.
 *
 *   html.d3            motion on (set here; absent = the page renders exactly as before)
 *   html.d3-off        prefers-reduced-motion: flat layout, no transforms, captions static
 *   html.d3-phone      < 760px: no sticky tour, lighter tilt
 *
 *   .hero              --hp 0..1 while the hero scrolls away (dashboard separates into layers)
 *   [data-depth]       --dp -1..1 (below → above the viewport centre, 0 = flat), --da = |dp|
 *   #tour              the DashboardPreview's real dashboard on a sticky stage. The camera
 *                      flies between its panels ([data-focus-target]); the focused layer lifts
 *                      toward the viewer, the rest dim; captions (.tour-cap) cross-fade.
 */
import { useEffect } from "react";

const STEPS = ["shell", "journal", "analytics", "coach", "security", "growth"] as const;

interface Pose { x: number; y: number; s: number; rx: number; ry: number; cx: number; cy: number }

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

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

    let phone = false;
    let poses: Pose[] = [];
    let lastStep = -1;

    const measure = () => {
      phone = window.innerWidth < 760;
      root.classList.toggle("d3-phone", phone);
      if (!tour || !stage || !cam || !shell || phone) { poses = []; return; }
      const SW = stage.clientWidth, SH = stage.clientHeight;
      const capW = Math.min(440, SW * 0.34);
      const free = SW - capW - SW * 0.06; // room left beside the caption
      const focusX = rtl ? free / 2 + SW * 0.01 : SW - free / 2 - SW * 0.01;
      const W = shell.offsetWidth, H = shell.offsetHeight;
      poses = STEPS.map((name, i) => {
        if (name === "shell") {
          const s = Math.min((SW * 0.86) / W, (SH * 0.74) / H, 1);
          return { x: SW / 2, y: SH * 0.53, s, rx: 10, ry: 0, cx: W / 2, cy: H / 2 };
        }
        const el = shell.querySelector<HTMLElement>(`[data-focus-target="${name}"]`);
        if (!el) return { x: SW / 2, y: SH / 2, s: 0.8, rx: 0, ry: 0, cx: W / 2, cy: H / 2 };
        const r = offsetIn(el, shell);
        const s = clamp(Math.min((free * 0.8) / r.w, (SH * 0.64) / r.h), 0.55, 1.28);
        const side = i % 2 ? 1 : -1;
        return { x: focusX, y: SH * 0.52, s, rx: 5, ry: (rtl ? -1 : 1) * side * 9, cx: r.x + r.w / 2, cy: r.y + r.h / 2 };
      });
    };

    const tourRange = () => {
      if (!tour) return { top: 0, len: 1 };
      const top = tour.getBoundingClientRect().top + window.scrollY;
      return { top, len: Math.max(1, tour.offsetHeight - window.innerHeight) };
    };

    const applyTour = () => {
      if (!tour || !cam || !shell || !poses.length) return;
      const vh = window.innerHeight;
      const r = tour.getBoundingClientRect();
      const len = Math.max(1, tour.offsetHeight - vh);
      const t = clamp(-r.top / len);
      // approach: the stage rises into view tilted back and exploded, then assembles
      const approach = clamp(1 - r.top / vh); // 0 when the tour top is one screen below, 1 when pinned
      const n = STEPS.length - 1;
      const u = clamp(t / 0.94) * n; // last 6% of the scroll holds the final chapter
      const i = Math.min(n - 1, Math.floor(u));
      const f = u - i;
      const e = smooth((f - 0.3) / 0.6); // hold the first 30% of every segment
      const A = poses[i], B = poses[i + 1];
      if (!A || !B) return;
      const p: Pose = {
        x: lerp(A.x, B.x, e), y: lerp(A.y, B.y, e), s: lerp(A.s, B.s, e),
        rx: lerp(A.rx, B.rx, e), ry: lerp(A.ry, B.ry, e), cx: lerp(A.cx, B.cx, e), cy: lerp(A.cy, B.cy, e),
      };
      // during approach add extra tilt + push-back
      const rise = 1 - smooth(approach);
      const rx = p.rx + rise * 26;
      const z = -rise * 260;
      // a gentle orbit mid-transition so the move reads as a camera, not a slide
      const orbit = Math.sin(e * Math.PI) * (i % 2 ? 1 : -1) * 4;
      cam.style.transform =
        `translate3d(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px,${z.toFixed(1)}px) ` +
        `rotateX(${rx.toFixed(2)}deg) rotateY(${(p.ry + orbit).toFixed(2)}deg) scale(${p.s.toFixed(4)}) ` +
        `translate3d(${(-p.cx).toFixed(1)}px,${(-p.cy).toFixed(1)}px,0)`;
      // explode: fully apart while rising, settled on the overview, slightly apart while touring
      const settled = i === 0 ? lerp(0.15, 0.55, e) : 0.55;
      const ex = Math.max(rise * 1.4, settled);
      shell.style.setProperty("--ex", ex.toFixed(3));

      const step = e > 0.5 ? i + 1 : i;
      if (step !== lastStep) {
        lastStep = step;
        const focus = STEPS[step];
        tour.dataset.step = String(step);
        layers.forEach((L) => {
          const on = step > 0 && L.dataset.layer === focus;
          L.classList.toggle("is-focus", on);
          L.classList.toggle("is-dim", step > 0 && !on && L.dataset.layer !== "shell");
        });
        caps.forEach((c) => c.classList.toggle("on", Number(c.dataset.step) === step));
        dots.forEach((d) => d.classList.toggle("on", Number(d.dataset.go) === step));
      }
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
      if (hero) {
        const hp = clamp(window.scrollY / Math.max(1, hero.offsetHeight * 0.9));
        hero.style.setProperty("--hp", (hp * (phone ? 0.5 : 1)).toFixed(3));
      }
    };

    let raf = 0;
    const frame = () => { raf = 0; applyDepth(); applyTour(); };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(frame); };
    const onResize = () => { measure(); lastStep = -1; onScroll(); };

    const onDot = (ev: Event) => {
      const b = (ev.currentTarget as HTMLElement);
      const go = Number(b.dataset.go || 0);
      const { top, len } = tourRange();
      const n = STEPS.length - 1;
      window.scrollTo({ top: top + (go / n) * 0.94 * len - 2, behavior: "smooth" });
    };
    dots.forEach((d) => d.addEventListener("click", onDot));

    measure();
    frame();
    // fonts/images can change panel boxes after first paint
    const late = window.setTimeout(onResize, 900);
    document.fonts?.ready.then(onResize).catch(() => undefined);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    const onReduce = () => { if (reduce.matches) window.location.reload(); };
    reduce.addEventListener?.("change", onReduce);

    return () => {
      window.clearTimeout(late);
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      reduce.removeEventListener?.("change", onReduce);
      dots.forEach((d) => d.removeEventListener("click", onDot));
      root.classList.remove("d3", "d3-phone");
    };
  }, []);
  return null;
}
