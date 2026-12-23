"use client";
/**
 * Behaviour of the explorable 3D section (sections/Explore.tsx).
 *
 * Geometry: the three modules stand on a ring around a pivot in front of the middle one, so each faces the
 * viewer. One transform on the world is the camera:
 *   translateZ(-d) rotateX(rx) rotateY(oy) translateZ(R) rotateY(ry) translateZ(-R)
 * and module i is translateZ(R) rotateY(θi) translateZ(-R). "Inside" module i is d = rx = oy = 0, ry = -θi,
 * which composes to the identity: the module sits at 1:1 with no transform, so its text is crisp.
 *
 *   desktop   drag orbits the arc (oy/rx, within limits); click / Enter flies in (760 ms, --pro-ease)
 *   phone     swipe turns the ring (ry) and snaps to a module; tap the front one to fly in
 *   inside    hotspots open a detail card in place; Exit / Esc / browser back flies out, the door closes
 *   reduced   no fly / orbit: an instant cross-fade between overview and inside, still clickable
 *   lite      (html.d3-lite) no orbit drag, the door fades instead of swinging
 *
 * Only transform and opacity are animated. No wheel or scroll handling (no scrolljacking).
 */
import { useEffect } from "react";

/** must match `.xp-view { perspective }` in landing-explore.css */
const P = 1600;
const BAR = 64; // space above the module inside (exit bar)
const FOOT = 24;

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** cubic-bezier easing (same curves as --pro-ease / --pro-ease-io) */
function bezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sy = (t: number) => ((ay * t + by) * t + cy) * t;
  const dx = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const e = sx(t) - x;
      const d = dx(t);
      if (Math.abs(e) < 1e-5 || Math.abs(d) < 1e-6) break;
      t -= e / d;
    }
    t = clamp(t, 0, 1);
    return sy(t);
  };
}
const easeOut = bezier(0.22, 0.8, 0.24, 1);
const easeIO = bezier(0.65, 0, 0.35, 1);
const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a), 0, 1);

interface Cam { d: number; rx: number; oy: number; ry: number }

export function ExploreRuntime() {
  useEffect(() => {
    const xp = document.querySelector<HTMLElement>("[data-xp]");
    const view = xp?.querySelector<HTMLElement>("[data-xp-view]");
    const world = xp?.querySelector<HTMLElement>("[data-xp-world]");
    if (!xp || !view || !world) return;
    const root = document.documentElement;
    const rtl = (root.getAttribute("dir") || "rtl") === "rtl";
    const reduceMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const reduced = () => reduceMq.matches;
    const lite = () => root.classList.contains("d3-lite");
    const mods = Array.from(world.querySelectorAll<HTMLElement>(".xp-mod"));
    const uis = mods.map((m) => m.querySelector<HTMLElement>("[data-xp-ui]")!);
    const doors = mods.map((m) => m.querySelector<HTMLElement>(".xp-door")!);
    const enters = mods.map((m) => m.querySelector<HTMLButtonElement>("[data-xp-enter]")!);
    const exitBtn = xp.querySelector<HTMLButtonElement>("[data-xp-exit]")!;
    const dots = Array.from(xp.querySelectorAll<HTMLButtonElement>("[data-xp-dot]"));
    const N = mods.length;

    let small = false;
    let W = 0, H = 0, mw = 0, mh = 0, R = 0, step = 30, D = 2000;
    let mode: "overview" | "flying" | "inside" = "overview";
    let active = -1;
    let front = 1; // phone: the module facing the viewer
    let cam: Cam = { d: 0, rx: 0, oy: 0, ry: 0 };
    let goal: Cam = { ...cam };
    let door = mods.map(() => 0); // 0 closed .. 1 open
    let fade = mods.map(() => 1);
    let raf = 0;
    let tween: { from: Cam; to: Cam; t0: number; dur: number; kind: "in" | "out" | "snap" | "xfade"; idx: number; done: () => void; swapped?: boolean } | null = null;
    let pushed = false;
    let ignorePop = 0;
    let openCard: { hot: HTMLButtonElement; card: HTMLElement } | null = null;
    /** true when the last activation came from the keyboard: only then does focus move (card, module, back) */
    let viaKey = false;

    const theta = (i: number) => (1 - i) * step * (rtl ? -1 : 1);
    const baseRx = () => (small ? 4 : 9);
    const overviewPose = (): Cam => (small ? { d: D, rx: baseRx(), oy: 0, ry: -theta(front) } : { d: D, rx: baseRx(), oy: 0, ry: 0 });
    const insidePose = (i: number): Cam => ({ d: 0, rx: 0, oy: 0, ry: -theta(i) });

    function layout() {
      const vw = view!.clientWidth;
      small = vw < 640;
      xp!.dataset.size = small ? "s" : "l";
      W = vw;
      const vh = window.innerHeight;
      H = small ? clamp(vh - 150, 560, 700) : clamp(vh - 170, 560, 680);
      mw = small ? W - 20 : Math.min(W - 56, 960);
      mh = H - BAR - FOOT;
      xp!.style.setProperty("--xp-h", `${H}px`);
      xp!.style.setProperty("--mw", `${mw}px`);
      xp!.style.setProperty("--mh", `${mh}px`);
      xp!.style.setProperty("--bar", `${BAR}px`);
      if (small) {
        step = 40;
        R = mw * 1.25;
        const s = Math.min((0.7 * W) / mw, (0.74 * H) / mh);
        D = P / s - P;
      } else {
        step = 40;
        R = mw * 1.5;
        // fit the projected arc (both outer edges, with perspective) into the view width
        const halfW = (d: number) => {
          let m = 0;
          for (let i = 0; i < N; i++) {
            const th = (theta(i) * Math.PI) / 180;
            for (const x of [-mw / 2, mw / 2]) {
              const px = x * Math.cos(th) - R * Math.sin(th);
              const pz = -x * Math.sin(th) - R * Math.cos(th) + R - d;
              m = Math.max(m, Math.abs((px * P) / (P - pz)));
            }
          }
          return m;
        };
        let lo = 0, hi = 30000;
        for (let k = 0; k < 40; k++) { const mid = (lo + hi) / 2; if (halfW(mid) > 0.46 * W) lo = mid; else hi = mid; }
        const sH = (0.62 * H) / mh;
        D = Math.max(hi, P / sH - P);
      }
      xp!.style.setProperty("--xp-s", (P / (P + D)).toFixed(3));
      mods.forEach((m, i) => {
        m.style.transform = `translateZ(${R.toFixed(1)}px) rotateY(${theta(i).toFixed(3)}deg) translateZ(${(-R).toFixed(1)}px)`;
      });
      if (mode === "inside") cam = insidePose(active);
      else if (mode === "overview") cam = { ...overviewPose(), oy: cam.oy, rx: small ? baseRx() : cam.rx || baseRx() };
      goal = { ...cam };
      if (mode === "overview" && !small) { cam.oy = clamp(cam.oy, -22, 22); goal = { ...cam }; }
      apply();
    }

    function apply() {
      world!.style.transform =
        `translateZ(${(-cam.d).toFixed(1)}px) rotateX(${cam.rx.toFixed(3)}deg) rotateY(${cam.oy.toFixed(3)}deg) ` +
        `translateZ(${R.toFixed(1)}px) rotateY(${cam.ry.toFixed(3)}deg) translateZ(${(-R).toFixed(1)}px)`;
      const swing = !lite() && !reduced();
      doors.forEach((dr, i) => {
        const o = door[i]!;
        const ang = swing ? (rtl ? 1 : -1) * 104 * easeIO(o) : 0;
        dr.style.transform = ang ? `rotateY(${ang.toFixed(2)}deg)` : "";
        dr.style.opacity = String(1 - seg(o, swing ? 0.45 : 0, swing ? 0.95 : 1));
        dr.style.visibility = o >= 1 ? "hidden" : "";
      });
      mods.forEach((m, i) => { m.style.opacity = fade[i]! >= 1 ? "" : fade[i]!.toFixed(3); });
      if (small) {
        const near = clamp(Math.round(((rtl ? -1 : 1) * cam.ry) / step + 1), 0, N - 1);
        dots.forEach((b, i) => b.setAttribute("aria-current", i === near ? "true" : "false"));
        mods.forEach((m, i) => m.classList.toggle("is-front", i === near));
      } else {
        dots.forEach((b) => b.removeAttribute("aria-current"));
        mods.forEach((m) => m.classList.remove("is-front"));
      }
    }

    function loop(now: number) {
      raf = 0;
      let again = false;
      if (tween) {
        const tw = tween;
        const t = tw.dur > 0 ? clamp((now - tw.t0) / tw.dur, 0, 1) : 1;
        if (tw.kind === "xfade") {
          // reduced motion: fade out, jump, fade in (opacity only)
          view!.style.opacity = String(t < 0.5 ? 1 - t * 2 : (t - 0.5) * 2);
          if (t >= 0.5 && !tw.swapped) { tw.swapped = true; cam = { ...tw.to }; tw.done(); }
          if (t >= 1) { view!.style.opacity = ""; tween = null; }
          else again = true;
        } else {
          // in: the camera arrives first (0–72%), then the door swings open (48–100%).
          // out: the door closes first (0–46%), then the camera pulls back (22–100%).
          const ct = tw.kind === "in" ? seg(t, 0, 0.72) : tw.kind === "out" ? seg(t, 0.22, 1) : t;
          const e = tw.kind === "out" ? easeIO(ct) : easeOut(ct);
          const ed = tw.kind === "in" ? easeIO(ct) : e;
          cam = {
            d: lerp(tw.from.d, tw.to.d, ed),
            rx: lerp(tw.from.rx, tw.to.rx, e),
            oy: lerp(tw.from.oy, tw.to.oy, e),
            ry: lerp(tw.from.ry, tw.to.ry, e),
          };
          if (tw.kind === "in") {
            door[tw.idx] = seg(t, 0.48, 1);
            mods.forEach((_, i) => { if (i !== tw.idx) fade[i] = 1 - seg(t, 0.1, 0.6); });
          } else if (tw.kind === "out") {
            door[tw.idx] = 1 - seg(t, 0, 0.46);
            mods.forEach((_, i) => { if (i !== tw.idx) fade[i] = seg(t, 0.35, 0.9); });
          }
          if (t >= 1) { tween = null; goal = { ...cam }; tw.done(); }
          else again = true;
        }
      } else if (mode === "overview") {
        // spring toward the drag goal
        const k = 0.2;
        const next: Cam = { d: lerp(cam.d, goal.d, k), rx: lerp(cam.rx, goal.rx, k), oy: lerp(cam.oy, goal.oy, k), ry: lerp(cam.ry, goal.ry, k) };
        const moving = Math.abs(next.rx - goal.rx) + Math.abs(next.oy - goal.oy) + Math.abs(next.ry - goal.ry) + Math.abs(next.d - goal.d) > 0.02;
        cam = moving ? next : { ...goal };
        again = moving || dragging;
      }
      apply();
      if (again) kick();
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };

    function setState(s: "overview" | "flying" | "inside") {
      xp!.dataset.state = s;
      if (s !== "overview") mods.forEach((x) => x.classList.remove("is-hover"));
      if (active >= 0) xp!.dataset.active = mods[active]!.dataset.mod; else delete xp!.dataset.active;
      mods.forEach((m, i) => m.classList.toggle("is-active", i === active));
      uis.forEach((u, i) => { if (s === "inside" && i === active) u.removeAttribute("inert"); else u.setAttribute("inert", ""); });
      enters.forEach((b) => { b.disabled = s !== "overview"; });
      exitBtn.tabIndex = s === "inside" ? 0 : -1;
    }

    function enter(i: number, fromKey = false) {
      if (mode !== "overview" || i < 0 || i >= N) return;
      if (small && i !== front) { turnTo(i); return; }
      active = i;
      mode = "flying";
      setState("flying");
      try { window.history.pushState({ ...(window.history.state ?? {}), velExplore: mods[i]!.dataset.mod }, ""); pushed = true; } catch { pushed = false; }
      const done = () => {
        mode = "inside";
        door[i] = 1;
        mods.forEach((_, j) => { fade[j] = j === i ? 1 : 0; });
        setState("inside");
        apply();
        if (fromKey) uis[i]!.focus({ preventScroll: true });
      };
      const r = view!.getBoundingClientRect();
      if (r.top < 0 || r.bottom > window.innerHeight) view!.scrollIntoView({ block: "center", behavior: reduced() ? "auto" : "smooth" });
      if (reduced()) {
        tween = { from: { ...cam }, to: insidePose(i), t0: performance.now(), dur: 320, kind: "xfade", idx: i, done: () => { door[i] = 1; mods.forEach((_, j) => { fade[j] = j === i ? 1 : 0; }); done(); } };
      } else {
        tween = { from: { ...cam }, to: insidePose(i), t0: performance.now(), dur: 880, kind: "in", idx: i, done };
      }
      kick();
    }

    function exit(fromPop = false) {
      if (mode !== "inside") return;
      const i = active;
      closeCard(false);
      mode = "flying";
      setState("flying");
      if (pushed && !fromPop) { pushed = false; ignorePop++; try { window.history.back(); } catch { ignorePop--; } }
      pushed = false;
      if (small) front = i;
      const to = small ? { d: D, rx: baseRx(), oy: 0, ry: -theta(i) } : { d: D, rx: baseRx(), oy: 0, ry: 0 };
      const done = () => {
        mode = "overview";
        door[i] = 0;
        fade = mods.map(() => 1);
        const was = i;
        active = -1;
        setState("overview");
        apply();
        if (viaKey) enters[was]!.focus({ preventScroll: true });
      };
      if (reduced()) {
        tween = { from: { ...cam }, to, t0: performance.now(), dur: 320, kind: "xfade", idx: i, done: () => { door[i] = 0; fade = mods.map(() => 1); done(); } };
      } else {
        tween = { from: { ...cam }, to, t0: performance.now(), dur: 860, kind: "out", idx: i, done };
      }
      kick();
    }

    function turnTo(i: number) {
      front = clamp(i, 0, N - 1);
      if (reduced()) { cam = { ...cam, ry: -theta(front) }; goal = { ...cam }; apply(); return; }
      tween = { from: { ...cam }, to: { ...cam, ry: -theta(front) }, t0: performance.now(), dur: 520, kind: "snap", idx: front, done: () => {} };
      kick();
    }

    // ---- detail cards ----
    function placeCard(hot: HTMLElement, card: HTMLElement, ui: HTMLElement) {
      if (small) { card.style.left = ""; card.style.top = ""; card.style.right = ""; return; }
      const u = ui.getBoundingClientRect();
      const h = hot.getBoundingClientRect();
      const cw = card.offsetWidth, ch = card.offsetHeight;
      const pad = 16;
      let top = h.bottom - u.top + 10;
      if (top + ch > u.height - pad) top = h.top - u.top - ch - 10;
      top = clamp(top, pad, Math.max(pad, u.height - ch - pad));
      let left = rtl ? h.right - u.left - cw : h.left - u.left;
      left = clamp(left, pad, Math.max(pad, u.width - cw - pad));
      card.style.top = `${top.toFixed(0)}px`;
      card.style.left = `${left.toFixed(0)}px`;
    }
    function closeCard(restore = true) {
      if (!openCard) return;
      const { hot, card } = openCard;
      card.removeAttribute("data-open");
      hot.setAttribute("aria-expanded", "false");
      hot.classList.remove("is-on");
      xp!.classList.remove("has-card");
      openCard = null;
      if (restore && viaKey) hot.focus({ preventScroll: true });
    }
    function toggleCard(hot: HTMLButtonElement) {
      if (mode !== "inside") return;
      const id = hot.dataset.hot;
      const ui = hot.closest<HTMLElement>("[data-xp-ui]");
      const card = ui?.querySelector<HTMLElement>(`[data-card="${id}"]`);
      if (!ui || !card) return;
      if (openCard?.hot === hot) { closeCard(); return; }
      closeCard(false);
      placeCard(hot, card, ui);
      card.setAttribute("data-open", "");
      hot.setAttribute("aria-expanded", "true");
      hot.classList.add("is-on");
      xp!.classList.add("has-card");
      openCard = { hot, card };
      if (viaKey) card.focus({ preventScroll: true });
    }

    // ---- pointer: orbit (desktop) / swipe (phone) ----
    let dragging = false;
    let down: { x: number; y: number; id: number; cam: Cam; t: number } | null = null;
    let moved = false;
    let suppressClick = false;
    const onDown = (e: PointerEvent) => {
      if (mode !== "overview" || e.button > 0) return;
      down = { x: e.clientX, y: e.clientY, id: e.pointerId, cam: { ...goal }, t: performance.now() };
      moved = false;
    };
    const onMove = (e: PointerEvent) => {
      if (!down || e.pointerId !== down.id || mode !== "overview") return;
      const dx = e.clientX - down.x, dy = e.clientY - down.y;
      if (!moved) {
        if (Math.abs(dx) < 7 && Math.abs(dy) < 7) return;
        if (Math.abs(dy) > Math.abs(dx) && e.pointerType !== "mouse") { down = null; return; } // vertical: let the page scroll
        if (!small && (lite() || reduced())) { down = null; return; }
        moved = true;
        dragging = true;
        tween = null;
        xp!.classList.add("is-drag");
        try { view!.setPointerCapture(e.pointerId); } catch { /* ignore */ }
      }
      if (small) {
        const k = step / (0.62 * W);
        const ry = down.cam.ry - dx * k * 1;
        const lo = -theta(rtl ? 0 : N - 1), hi = -theta(rtl ? N - 1 : 0);
        const min = Math.min(lo, hi) - 8, max = Math.max(lo, hi) + 8;
        goal = { ...goal, ry: clamp(ry, min, max) };
        if (reduced()) { cam = { ...goal }; apply(); }
      } else {
        goal = { ...goal, oy: clamp(down.cam.oy + dx * 0.07, -22, 22), rx: clamp(down.cam.rx - dy * 0.04, 2, 16) };
      }
      kick();
    };
    const onUp = (e: PointerEvent) => {
      if (!down || e.pointerId !== down.id) return;
      const wasMoved = moved;
      const dx = e.clientX - down.x;
      const dt = Math.max(1, performance.now() - down.t);
      down = null;
      dragging = false;
      xp!.classList.remove("is-drag");
      if (!wasMoved) return;
      suppressClick = true;
      setTimeout(() => { suppressClick = false; }, 0);
      if (small) {
        // snap to the nearest module; a quick flick moves one
        const v = dx / dt; // px per ms
        let idx = Math.round(((rtl ? -1 : 1) * goal.ry) / step + 1);
        if (Math.abs(v) > 0.45) {
          const cur = front;
          const towardNext = (dx < 0) !== rtl; // finger left in LTR = next
          idx = cur + (towardNext ? 1 : -1);
        }
        turnTo(idx);
      }
    };
    const onClickCapture = (e: MouseEvent) => {
      if (suppressClick) { e.stopPropagation(); e.preventDefault(); suppressClick = false; }
    };

    const onClick = (e: MouseEvent) => {
      viaKey = e.detail === 0;
      const el = e.target as HTMLElement;
      const ent = el.closest<HTMLButtonElement>("[data-xp-enter]");
      if (ent) { enter(Number(ent.dataset.xpEnter), e.detail === 0); return; }
      if (el.closest("[data-xp-exit]")) { exit(); return; }
      const dot = el.closest<HTMLButtonElement>("[data-xp-dot]");
      if (dot) {
        const i = Number(dot.dataset.xpDot);
        if (mode === "overview") { if (small) turnTo(i); else enter(i); }
        return;
      }
      if (el.closest("[data-xp-close]")) { closeCard(); return; }
      const hot = el.closest<HTMLButtonElement>("[data-hot]");
      if (hot) { toggleCard(hot); return; }
      if (openCard && !el.closest(".xp-card")) closeCard(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        viaKey = true;
        if (openCard) { e.preventDefault(); closeCard(); return; }
        if (mode === "inside") { e.preventDefault(); exit(); }
        return;
      }
      if (mode === "overview" && small && (e.key === "ArrowLeft" || e.key === "ArrowRight") && xp!.contains(document.activeElement)) {
        const next = (e.key === "ArrowLeft") === rtl ? 1 : -1;
        turnTo(front + next);
        e.preventDefault();
      }
    };
    const onFocusIn = (e: FocusEvent) => {
      const ent = (e.target as HTMLElement).closest?.<HTMLButtonElement>("[data-xp-enter]");
      if (ent && small && mode === "overview") { const i = Number(ent.dataset.xpEnter); if (i !== front) turnTo(i); }
    };
    // hover lift (mouse / pen only, so a tap never leaves a module lifted)
    const onOver = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const m = (e.target as HTMLElement).closest?.<HTMLElement>(".xp-mod");
      mods.forEach((x) => x.classList.toggle("is-hover", x === m && mode === "overview"));
    };
    const onLeave = () => mods.forEach((x) => x.classList.remove("is-hover"));
    const onPop = () => {
      if (ignorePop > 0) { ignorePop--; return; }
      if (mode === "inside") { pushed = false; exit(true); }
    };
    let ro: ResizeObserver | null = null;
    const onResize = () => { layout(); if (openCard) { const ui = openCard.hot.closest<HTMLElement>("[data-xp-ui]"); if (ui) placeCard(openCard.hot, openCard.card, ui); } };

    view.addEventListener("pointerdown", onDown);
    view.addEventListener("pointerover", onOver);
    view.addEventListener("pointerleave", onLeave);
    view.addEventListener("pointermove", onMove);
    view.addEventListener("pointerup", onUp);
    view.addEventListener("pointercancel", onUp);
    xp.addEventListener("click", onClickCapture, true);
    xp.addEventListener("click", onClick);
    xp.addEventListener("focusin", onFocusIn);
    document.addEventListener("keydown", onKey);
    window.addEventListener("popstate", onPop);
    if (typeof ResizeObserver !== "undefined") { ro = new ResizeObserver(onResize); ro.observe(view); }
    window.addEventListener("resize", onResize);

    // bar widths (inline style attributes are blocked by the CSP; CSSOM writes are not)
    xp.querySelectorAll<HTMLElement>("[data-w]").forEach((el) => { el.style.width = `${el.dataset.w}%`; });
    xp.classList.add("is-live");
    layout();
    cam = overviewPose();
    goal = { ...cam };
    setState("overview");
    apply();

    // QA / capture hook (no effect on users): window.__velExplore.enter(0) etc.
    (window as unknown as { __velExplore?: unknown }).__velExplore = { enter, exit, turnTo, state: () => ({ mode, active, front, cam }) };

    return () => {
      cancelAnimationFrame(raf);
      view.removeEventListener("pointerdown", onDown);
      view.removeEventListener("pointerover", onOver);
      view.removeEventListener("pointerleave", onLeave);
      view.removeEventListener("pointermove", onMove);
      view.removeEventListener("pointerup", onUp);
      view.removeEventListener("pointercancel", onUp);
      xp.removeEventListener("click", onClickCapture, true);
      xp.removeEventListener("click", onClick);
      xp.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("popstate", onPop);
      ro?.disconnect();
      window.removeEventListener("resize", onResize);
      xp.classList.remove("is-live");
    };
  }, []);
  return null;
}
