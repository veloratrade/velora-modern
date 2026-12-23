// Deterministic scroll recording: Chromium begin-frame control, one screenshot per virtual 1/30 s.
import { chromium } from 'playwright';
import fs from 'node:fs';
const [,, out, base = 'http://localhost:3000/', W = '1280', H = '800'] = process.argv;
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--deterministic-mode', '--enable-begin-frame-control', '--run-all-compositor-stages-before-draw', '--disable-new-content-rendering-timeout'] });
const ctx = await b.newContext({ viewport: { width: +W, height: +H } });
await ctx.addInitScript(() => {
  let vt = 0;
  const raf = window.requestAnimationFrame.bind(window);
  performance.now = () => vt;
  window.requestAnimationFrame = (cb) => raf(() => cb(vt));
  window.__hold = true;
  const freeze = () => { if (window.__hold) document.getAnimations().forEach((a) => { if (a.playState === 'running') a.pause(); }); raf(freeze); };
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
const c = await ctx.newCDPSession(p);
const FR = 1000 / 30;
const pump = async (n, shot) => { let r; for (let i = 0; i < n; i++) r = await c.send('HeadlessExperimental.beginFrame', { interval: FR, ...(shot && i === n - 1 ? { screenshot: { format: 'jpeg', quality: 88 } } : {}) }); return r; };
const go = p.goto(base + '?fx=full', { waitUntil: 'load', timeout: 60000 });
let loaded = false; go.then(() => { loaded = true; });
let f = 0;
const adv = () => p.evaluate((ms) => window.__advance(ms), FR);
const shoot0 = async () => { await adv(); const r = await pump(1, true); if (r && r.screenshotData) fs.writeFileSync(`${out}/f${String(f++).padStart(4, '0')}.jpg`, Buffer.from(r.screenshotData, 'base64')); };
while (!loaded) await pump(1);
await pump(20);
// replay the CSS hero snap from its first frame (it already ran during load, on real time)
await p.evaluate(() => {
  const st = document.createElement('style');
  st.textContent = '.hero .db-hero, .hero .db-hero *, .hero .v-frame, .hero .v-frame::before, .hero .float-chip { animation: none !important; }';
  document.head.append(st); void document.body.offsetHeight; st.remove();
});
for (let i = 0; i < 95; i++) await shoot0(); // ~3.2 s: exploded view snaps together // ~2.7 s: the exploded hero snaps together
const info = await p.evaluate(() => { const t = document.getElementById('tour'); const g = id => document.getElementById(id).getBoundingClientRect().top + scrollY; return { top: t.getBoundingClientRect().top + scrollY, len: t.offsetHeight - innerHeight, ai: g('ai'), pr: g('pricing') }; });
// scrubbed week: u (0..5) → scroll; each chapter is scrolled through at reading pace, then a reverse pass
const yu = u => info.top + (u / 5) * 0.97 * info.len;
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
// [targetY, moveSeconds, holdSeconds]
const plan = [[0, 0, 0.3], [info.top - 60, 2.2, 0.3], [yu(0), 0.8, 0.5]];
for (let k = 1; k <= 5; k++) { plan.push([yu(k - 1 + 0.3), 1.6, 0.3]); plan.push([yu(k - 0.04), 3.2, 0.9]); }
if (!process.env.NOREV) { plan.push([yu(1.45), 4.5, 0.9]); plan.push([yu(5), 2.6, 0.5]); }
plan.push([info.ai - 40, 2.0, 0.6]);
let y = 0;
let lastBuf = null;
const shoot = async () => { await adv(); const r = await pump(1, true); if (r && r.screenshotData) lastBuf = Buffer.from(r.screenshotData, 'base64'); if (lastBuf) fs.writeFileSync(`${out}/f${String(f++).padStart(4, '0')}.jpg`, lastBuf); };
for (const [ty, mv, hold] of plan) {
  const n = Math.round(mv * 30); const y0 = y;
  for (let i = 1; i <= n; i++) { y = y0 + (ty - y0) * ease(i / n); await p.evaluate(v => window.scrollTo({ top: v, behavior: 'instant' }), Math.round(y)); await shoot(); }
  y = ty; await p.evaluate(v => window.scrollTo({ top: v, behavior: 'instant' }), Math.round(y));
  for (let i = 0; i < Math.round(hold * 30); i++) await shoot();
}
console.log('frames', f);
await b.close();
