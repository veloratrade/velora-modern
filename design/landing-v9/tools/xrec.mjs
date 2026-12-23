// Deterministic film of the explorable section. node xrec.mjs <outdir> <desk|phone> [base]
// Virtual clock + Chromium begin-frame control, one JPEG per 1/30 s. Pointer input is synthetic
// (PointerEvent / click dispatched in the page) and a drawn cursor (desktop) or finger dot (phone) shows it.
import { chromium } from 'playwright';
import fs from 'node:fs';
const [,, out, mode = 'desk', base = 'http://localhost:3000/'] = process.argv;
const phone = mode === 'phone';
const [W, H] = phone ? [390, 844] : [1280, 800];
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--deterministic-mode', '--enable-begin-frame-control', '--run-all-compositor-stages-before-draw', '--disable-new-content-rendering-timeout'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: phone });
await ctx.addInitScript(() => {
  let vt = 0;
  const raf = window.requestAnimationFrame.bind(window);
  performance.now = () => vt;
  window.requestAnimationFrame = (cb) => raf(() => cb(vt));
  const freeze = () => { document.getAnimations().forEach((a) => { if (a.playState === 'running') a.pause(); }); raf(freeze); };
  raf(freeze);
  window.__advance = (ms) => {
    vt += ms;
    document.getAnimations().forEach((a) => {
      if (a.playState === 'running') a.pause();
      if (a.playState === 'paused') { const t = (a.currentTime ?? 0) + ms; try { a.currentTime = t; } catch {} }
    });
  };
});
const p = await ctx.newPage();
p.on('pageerror', e => console.log('PAGEERR', e.message));
const c = await ctx.newCDPSession(p);
const FR = 1000 / 30;
const pump = async (n, shot) => { let r; for (let i = 0; i < n; i++) r = await c.send('HeadlessExperimental.beginFrame', { interval: FR, ...(shot && i === n - 1 ? { screenshot: { format: 'jpeg', quality: 90 } } : {}) }); return r; };
const go = p.goto(base + '?fx=full', { waitUntil: 'load', timeout: 60000 });
let loaded = false; go.then(() => { loaded = true; });
while (!loaded) await pump(1);
await pump(30);
// cursor + scroll the stage into view
await p.evaluate(({ phone }) => {
  const cur = document.createElement('div');
  cur.id = '__cur';
  cur.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;pointer-events:none;will-change:transform;transition:none';
  cur.innerHTML = phone
    ? '<div style="width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;background:rgba(255,255,255,.28);border:1.5px solid rgba(255,255,255,.75);box-shadow:0 2px 10px rgba(0,0,0,.4)"></div>'
    : '<svg width="22" height="26" viewBox="0 0 22 26" style="display:block;filter:drop-shadow(0 2px 3px rgba(0,0,0,.5))"><path d="M2 2 L2 21 L7 16.5 L10.5 24 L13.5 22.7 L10 15.5 L17 15.5 Z" fill="#fff" stroke="#111" stroke-width="1.3" stroke-linejoin="round"/></svg>';
  document.body.append(cur);
  window.__cur = { x: innerWidth / 2, y: innerHeight * 0.75, down: false };
  window.__setCur = (x, y, s = 1) => { window.__cur.x = x; window.__cur.y = y; cur.style.transform = `translate(${x}px,${y}px) scale(${s})`; };
  window.__setCur(window.__cur.x, window.__cur.y);
  const v = document.querySelector('[data-xp-view]');
  const r = v.getBoundingClientRect();
  window.scrollTo({ top: r.top + scrollY - Math.max(0, (innerHeight - r.height) / 2) - (phone ? 30 : 0), behavior: 'instant' });
}, { phone });
let f = 0;
const shot = async () => { await p.evaluate(ms => window.__advance(ms), FR); const r = await pump(1, true); if (r && r.screenshotData) fs.writeFileSync(`${out}/f${String(f++).padStart(4, '0')}.jpg`, Buffer.from(r.screenshotData, 'base64')); };
const hold = async (s) => { for (let i = 0; i < Math.round(s * 30); i++) await shot(); };
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const center = (sel) => p.evaluate((sel) => { const r = document.querySelector(sel).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, sel);
const curPos = () => p.evaluate(() => [window.__cur.x, window.__cur.y]);
const ptr = (type, x, y) => p.evaluate(({ type, x, y, phone }) => {
  const el = document.elementFromPoint(x, y) || document.body;
  el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, composed: true, clientX: x, clientY: y, pointerId: 1, pointerType: phone ? 'touch' : 'mouse', isPrimary: true, button: 0, buttons: type === 'pointerup' ? 0 : 1 }));
}, { type, x, y, phone });
const hover = (x, y) => p.evaluate(({ x, y }) => {
  const el = document.elementFromPoint(x, y);
  const prev = window.__hoverEl;
  if (prev !== el) {
    if (prev) prev.dispatchEvent(new PointerEvent('pointerout', { bubbles: true, pointerType: 'mouse', pointerId: 1, relatedTarget: el }));
    if (el) el.dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse', pointerId: 1, relatedTarget: prev }));
    window.__hoverEl = el;
  }
}, { x, y });
async function moveTo(x, y, sec, drag = false) {
  const [x0, y0] = await curPos();
  const n = Math.max(1, Math.round(sec * 30));
  for (let i = 1; i <= n; i++) {
    const e = ease(i / n);
    const x1 = x0 + (x - x0) * e, y1 = y0 + (y - y0) * e;
    await p.evaluate(({ x1, y1, s }) => window.__setCur(x1, y1, s), { x1, y1, s: drag && phone ? 0.85 : 1 });
    if (drag) await ptr('pointermove', x1, y1); else if (!phone) await hover(x1, y1);
    await shot();
  }
}
async function tap(sel, sec = 0.5) {
  const [x, y] = await center(sel);
  await moveTo(x, y, sec);
  // press feedback
  await p.evaluate(() => window.__setCur(window.__cur.x, window.__cur.y, 0.82));
  await hold(0.1);
  await p.evaluate((sel) => document.querySelector(sel).dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1, view: window })), sel);
  await p.evaluate(() => window.__setCur(window.__cur.x, window.__cur.y, 1));
}
async function drag(dx, dy, sec) {
  const [x, y] = await curPos();
  await ptr('pointerdown', x, y);
  await moveTo(x + dx, y + dy, sec, true);
  const [x2, y2] = await curPos();
  await ptr('pointerup', x2, y2);
}
const st = () => p.evaluate(() => JSON.stringify(window.__velExplore.state()));

if (!phone) {
  await hold(0.8);
  // orbit
  await moveTo(640, 560, 0.6);
  await drag(-300, -40, 1.3);
  await hold(0.2);
  await drag(520, 70, 1.6);
  await hold(0.2);
  await drag(-220, -30, 1.1);
  await hold(0.5);
  // enter the journal
  await tap('.xp-mod[data-mod="journal"] [data-xp-enter]', 0.9);
  await hold(1.4);
  console.log(await st());
  await tap('.xp-mod[data-mod="journal"] [data-hot="trade"]', 0.7);
  await hold(2.0);
  await tap('.xp-mod[data-mod="journal"] [data-hot="gauge"]', 0.8);
  await hold(2.0);
  await tap('[data-xp-exit]', 0.8);
  await hold(1.4);
  console.log(await st());
  await tap('.xp-mod[data-mod="coach"] [data-xp-enter]', 0.7);
  await hold(1.4);
  await tap('.xp-mod[data-mod="coach"] [data-hot="coachcard"]', 0.7);
  await hold(1.8);
  await tap('[data-xp-exit]', 0.8);
  await hold(1.5);
  console.log(await st());
} else {
  await hold(0.8);
  await moveTo(300, 520, 0.4);
  await drag(-210, 6, 0.55); // swipe toward the journal? (direction depends on RTL)
  await hold(1.0);
  console.log(await st());
  await moveTo(120, 520, 0.4);
  await drag(220, -4, 0.55);
  await hold(1.0);
  console.log(await st());
  const front = JSON.parse(await st()).front;
  const name = ['journal', 'coach', 'security'][front];
  await tap(`.xp-mod[data-mod="${name}"] [data-xp-enter]`, 0.5);
  await hold(1.3);
  const hot = { journal: 'trade', coach: 'pattern', security: 'lock' }[name];
  await tap(`.xp-mod[data-mod="${name}"] [data-hot="${hot}"]`, 0.6);
  await hold(2.2);
  await tap(`.xp-mod[data-mod="${name}"] [data-card="${hot}"] [data-xp-close]`, 0.5);
  await hold(0.6);
  await tap('[data-xp-exit]', 0.6);
  await hold(1.5);
  console.log(await st());
}
console.log('frames', f);
await b.close();
