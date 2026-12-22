import { chromium } from 'playwright';
const out = process.argv[2];
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, recordVideo: { dir: out, size: { width: 1280, height: 800 } } });
const p = await ctx.newPage();
await p.goto('http://localhost:3000/', { waitUntil: 'networkidle', timeout: 90000 });
await p.waitForTimeout(2200);
const info = await p.evaluate(() => { const t = document.getElementById('tour'); return { top: t.getBoundingClientRect().top + scrollY, len: t.offsetHeight - innerHeight, ai: document.getElementById('ai').getBoundingClientRect().top + scrollY, pr: document.getElementById('pricing').getBoundingClientRect().top + scrollY }; });
const ease = t => t < .5 ? 2*t*t : 1 - Math.pow(-2*t + 2, 2) / 2;
async function glide(from, to, ms) { await p.evaluate(([a, b, d]) => new Promise(res => { const t0 = performance.now(); const e = t => t < .5 ? 2*t*t : 1 - Math.pow(-2*t + 2, 2) / 2; const f = now => { const k = Math.min(1, (now - t0) / d); scrollTo(0, a + (b - a) * e(k)); if (k < 1) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); }), [from, to, ms]); }
let y = 0;
await glide(0, 500, 1600); y = 500;
await glide(y, info.top, 1800); y = info.top;
const n = 5;
for (let k = 1; k <= n; k++) { const t = info.top + info.len * (k === n ? 0.97 : 0.94 * k / n); await glide(y, t, 1900); y = t; await p.waitForTimeout(900); }
await glide(y, info.ai - 40, 1800); y = info.ai - 40; await p.waitForTimeout(500);
await glide(y, info.pr - 10, 2000); await p.waitForTimeout(900);
await ctx.close(); await b.close();
