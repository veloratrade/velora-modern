// Trail-over-text probe: scrolls through the tour in small steps and reports any frame where the
// light-trail canvas (N=frames per move, default 36; STEP=pixel stride, default 2; lower both on SwiftShader)
// light-trail canvas has visible pixels on top of a text element of the focused (or arriving) panel.
import { chromium } from 'playwright';
const [,, base = 'http://localhost:3000/', W = '1440', H = '900'] = process.argv;
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await (await b.newContext({ viewport: { width: +W, height: +H } })).newPage();
await p.goto(base + '?fx=full', { waitUntil: 'networkidle', timeout: 90000 });
await p.waitForTimeout(2000);
const info = await p.evaluate(() => { const t = document.getElementById('tour'); return { top: t.getBoundingClientRect().top + scrollY, len: t.offsetHeight - innerHeight }; });
const at = k => info.top + info.len * 0.94 * (k / 5);
let bad = 0, frames = 0, maxA = 0, drawn = 0, maxAny = 0;
for (let k = 1; k <= 4; k++) {
  const y0 = at(k), y1 = at(k + 1);
  const N = +(process.env.N || 36), TAIL = Math.round(N * 14 / 36);
  for (let i = 0; i <= N + TAIL; i++) {
    const y = y0 + (y1 - y0) * Math.min(1, i / N);
    await p.evaluate(v => window.scrollTo({ top: v, behavior: 'instant' }), Math.round(y));
    await p.waitForTimeout(70);
    const r = await p.evaluate((STEP) => {
      const cv = document.querySelector('.tour-trail'); const ctx = cv.getContext('2d');
      const sr = cv.getBoundingClientRect(); const sx = cv.width / sr.width;
      const texts = [...document.querySelectorAll('#tour [data-layer].is-focus *')].filter(e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && !e.closest('.tour-trade')).map(e => e.getBoundingClientRect()).filter(q => q.width);
      // control: is the trail drawn at all in this frame (anywhere on the canvas, sampled)?
      let any = 0; { const all = ctx.getImageData(0, 0, cv.width, cv.height).data; for (let j = 3; j < all.length; j += 4 * 7) if (all[j] > any) any = all[j]; }
      if (!texts.length) return { hits: 0, ma: 0, any };
      const u = texts.reduce((a, q) => ({ l: Math.min(a.l, q.left), t: Math.min(a.t, q.top), r: Math.max(a.r, q.right), b: Math.max(a.b, q.bottom) }), { l: 1e9, t: 1e9, r: -1e9, b: -1e9 });
      const X = Math.max(0, Math.floor((u.l - sr.left) * sx)), Y = Math.max(0, Math.floor((u.t - sr.top) * sx));
      const w = Math.min(cv.width - X, Math.ceil((u.r - u.l) * sx)), h = Math.min(cv.height - Y, Math.ceil((u.b - u.t) * sx));
      if (w <= 0 || h <= 0) return { hits: 0, ma: 0, any };
      const img = ctx.getImageData(X, Y, w, h).data;
      let hits = 0, ma = 0;
      for (const q of texts) {
        for (let yy = Math.floor((q.top - sr.top) * sx) - Y; yy < (q.bottom - sr.top) * sx - Y; yy += STEP)
          for (let xx = Math.floor((q.left - sr.left) * sx) - X; xx < (q.right - sr.left) * sx - X; xx += STEP) {
            if (yy < 0 || xx < 0 || yy >= h || xx >= w) continue;
            const a = img[(yy * w + xx) * 4 + 3];
            if (a > ma) ma = a; if (a > 24) hits++;
          }
      }
      return { hits, ma, any, step: document.getElementById('tour').dataset.step };
    }, +(process.env.STEP || 2));
    frames++; if (r.ma > maxA) maxA = r.ma; if (r.any > 24) drawn++; if (r.any > maxAny) maxAny = r.any;
    if (r.hits) { bad++; console.log('overlap', k, i, JSON.stringify(r)); }
  }
}
console.log('frames', frames, 'framesWithTrailDrawn', drawn, 'maxTrailAlphaAnywhere', maxAny, 'framesWithTrailOnText', bad, 'maxTrailValueOnText', maxA);
await b.close();
