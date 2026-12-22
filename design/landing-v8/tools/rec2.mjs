// Deterministic scroll recording: Chromium begin-frame control, one screenshot per virtual 1/30 s.
import { chromium } from 'playwright';
import fs from 'node:fs';
const [,, out, base = 'http://localhost:3000/', W = '1280', H = '800'] = process.argv;
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ['--deterministic-mode', '--enable-begin-frame-control', '--run-all-compositor-stages-before-draw', '--disable-new-content-rendering-timeout'] });
const ctx = await b.newContext({ viewport: { width: +W, height: +H } });
const p = await ctx.newPage();
const c = await ctx.newCDPSession(p);
const FR = 1000 / 30;
const pump = async (n, shot) => { let r; for (let i = 0; i < n; i++) r = await c.send('HeadlessExperimental.beginFrame', { interval: FR, ...(shot && i === n - 1 ? { screenshot: { format: 'jpeg', quality: 88 } } : {}) }); return r; };
const go = p.goto(base, { waitUntil: 'load', timeout: 60000 });
let loaded = false; go.then(() => { loaded = true; });
while (!loaded) await pump(5);
await pump(30);
const info = await p.evaluate(() => { const t = document.getElementById('tour'); const g = id => document.getElementById(id).getBoundingClientRect().top + scrollY; return { top: t.getBoundingClientRect().top + scrollY, len: t.offsetHeight - innerHeight, ai: g('ai'), pr: g('pricing') }; });
const at = k => info.top + info.len * 0.94 * (k / 5);
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
// [targetY, moveSeconds, holdSeconds]
const plan = [[0, 0, 1.4], [info.top - 40, 2.2, 0.2], [at(0.08), 1.0, 0.8]];
for (let k = 1; k <= 5; k++) plan.push([k === 5 ? info.top + info.len * 0.985 : at(k), 1.9, 1.5]);
plan.push([info.ai - 40, 2.0, 0.7], [info.pr - 10, 2.0, 1.0]);
let y = 0, f = 0;
const shoot = async () => { const r = await pump(1, true); fs.writeFileSync(`${out}/f${String(f++).padStart(4, '0')}.jpg`, Buffer.from(r.screenshotData, 'base64')); };
for (const [ty, mv, hold] of plan) {
  const n = Math.round(mv * 30); const y0 = y;
  for (let i = 1; i <= n; i++) { y = y0 + (ty - y0) * ease(i / n); await p.evaluate(v => window.scrollTo({ top: v, behavior: 'instant' }), Math.round(y)); await shoot(); }
  y = ty; await p.evaluate(v => window.scrollTo({ top: v, behavior: 'instant' }), Math.round(y));
  for (let i = 0; i < Math.round(hold * 30); i++) await shoot();
}
console.log('frames', f);
await b.close();
