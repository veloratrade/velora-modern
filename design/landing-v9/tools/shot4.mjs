// Story-pass stills + layout checks. node shot4.mjs <outdir> <mode> [base]
// modes: desk | hero | tablet | phone | reduced | lite | en
import { chromium } from 'playwright';
import fs from 'node:fs';
const [,, outdir, mode = 'desk', base0 = 'http://localhost:3000/'] = process.argv;
fs.mkdirSync(outdir, { recursive: true });
const vp = { desk: [1440, 900], hero: [1440, 900], lite: [1440, 900], en: [1440, 900], reduced: [1440, 900], tablet: [1024, 768], tabletp: [820, 1180], phone: [390, 844] }[mode];
const fx = mode === 'lite' ? 'lite' : 'full';
const base = (mode === 'en' ? base0 + 'en/' : base0) + '?fx=' + fx;
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: vp[0], height: vp[1] }, deviceScaleFactor: 1, reducedMotion: mode === 'reduced' ? 'reduce' : 'no-preference' });
const p = await ctx.newPage();
p.on('pageerror', e => console.log('PAGEERR', e.message));
p.on('console', m => { if (m.type() === 'error') console.log('CONSOLE', m.text().slice(0, 200)); });
const shot = async (name) => { await p.screenshot({ path: `${outdir}/${name}.png` }); console.log('shot', name); };

if (mode === 'hero') {
  await p.addInitScript(() => {
    const tick = () => { document.getAnimations().forEach(a => { if (/vl-(hero|layer|chip)/.test(a.animationName || '')) a.pause(); }); if (!window.__rel) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  });
  await p.goto(base, { waitUntil: 'load', timeout: 90000 });
  await p.waitForTimeout(1500);
  // freeze the CSS snap at the exploded hold, then at the end
  const set = async (ms) => p.evaluate((ms) => {
    window.__rel = true;
    for (const a of document.getAnimations()) {
      const n = a.animationName || '';
      if (!/vl-(hero|layer|chip)/.test(n)) continue;
      a.pause();
      a.currentTime = n === 'vl-layer-in' ? 5000 : ms;
    }
  }, ms);
  await set(620); await p.waitForTimeout(400); await shot('desktop-hero-exploded');
  await set(1250); await p.waitForTimeout(400); await shot('desktop-hero-snapping');
  await p.evaluate(() => document.getAnimations().forEach(a => { try { a.finish(); } catch {} }));
  await p.waitForTimeout(600); await shot('desktop-hero-assembled');
  await b.close(); process.exit(0);
}

await p.goto(base, { waitUntil: 'networkidle', timeout: 90000 });
await p.waitForTimeout(2800);
const info = await p.evaluate(() => {
  const t = document.getElementById('tour'); const r = t.getBoundingClientRect();
  const g = id => { const e = document.getElementById(id); return e ? e.getBoundingClientRect().top + scrollY : 0; };
  return { top: r.top + scrollY, len: t.offsetHeight - innerHeight, cls: document.documentElement.className, gl: t.classList.contains('gl-on'), sw: document.documentElement.scrollWidth, ai: g('ai'), pricing: g('pricing'), footer: document.querySelector('footer')?.getBoundingClientRect().top + scrollY };
});
console.log(JSON.stringify(info));
const at = k => info.top + info.len * 0.94 * (k / 5);
const check = () => p.evaluate(() => {
  const W = innerWidth, H = innerHeight;
  const foc = [...document.querySelectorAll('#tour [data-layer].is-focus')].map(e => e.getBoundingClientRect()).filter(r => r.width);
  if (!foc.length) return 'no focus';
  const u = foc.reduce((a, r) => ({ l: Math.min(a.l, r.left), t: Math.min(a.t, r.top), r: Math.max(a.r, r.right), b: Math.max(a.b, r.bottom) }), { l: 1e9, t: 1e9, r: -1e9, b: -1e9 });
  const cap = document.querySelector('#tour .tour-cap.on');
  let c = null;
  if (cap) {
    const ls = [...cap.querySelectorAll('.tour-cap-line')].map(e => e.getBoundingClientRect());
    c = ls.reduce((a, r) => ({ l: Math.min(a.l, r.left), t: Math.min(a.t, r.top), r: Math.max(a.r, r.right), b: Math.max(a.b, r.bottom) }), { l: 1e9, t: 1e9, r: -1e9, b: -1e9 });
  }
  const rail = document.querySelector('#tour .tour-rail')?.getBoundingClientRect();
  const ov = c && !(u.r < c.l || u.l > c.r || u.b < c.t || u.t > c.b);
  const ovRail = rail && !(u.r < rail.left || u.l > rail.right || u.b < rail.top || u.t > rail.bottom);
  const inV = u.l >= 0 && u.r <= W && u.t >= 60 && u.b <= H;
  const f = v => Math.round(v);
  return `focus[${f(u.l)},${f(u.t)} → ${f(u.r)},${f(u.b)}] cap${c ? `[${f(c.l)},${f(c.t)} → ${f(c.r)},${f(c.b)}]` : '-'} overlapCaption=${ov} overlapRail=${ovRail} inViewport=${inV} fill=${((u.r - u.l) * (u.b - u.t) / (W * H)).toFixed(2)}`;
});

const plans = {
  desk: [['desktop-ch0-approach', info.top - 380], ['desktop-ch0-overview', at(0.05)], ['desktop-ch1-record', at(1)], ['desktop-ch1b-travel', at(1.5)], ['desktop-ch2-analyze', at(2)], ['desktop-ch3-coach', at(3)], ['desktop-ch4-security', at(4)], ['desktop-ch5-growth', info.top + info.len * 0.985], ['desktop-after-ai', info.ai - 40], ['desktop-footer', info.footer - 200]],
  lite: [['lite-ch2-analyze', at(2)], ['lite-ch4-security', at(4)]],
  en: [['en-hero', 0], ['en-ch0-overview', at(0.05)], ['en-ch1-record', at(1)], ['en-ch4-security', at(4)], ['en-ch5-growth', info.top + info.len * 0.985]],
  tablet: [['tablet-1024-hero', 0], ['tablet-1024-ch1', at(1)], ['tablet-1024-ch3', at(3)], ['tablet-1024-ch4', at(4)], ['tablet-1024-ch5', info.top + info.len * 0.985]],
  tabletp: [['tablet-820-ch0', at(0.05)], ['tablet-820-ch2', at(2)], ['tablet-820-ch4', at(4)], ['tablet-820-ch5', info.top + info.len * 0.985]],
  phone: [['phone-hero', 0], ['phone-tour', info.top - 40], ['phone-tour-2', info.top + 700], ['phone-captions', info.top + info.len + 300]],
  reduced: [['reduced-hero', 0], ['reduced-tour', info.top - 40], ['reduced-captions', info.top + info.len + 300]],
}[mode];
for (const [name, y] of plans.filter(([n]) => !process.env.ONLY || new RegExp(process.env.ONLY).test(n))) {
  await p.evaluate(y => { delete document.documentElement.dataset.d3Idle; window.scrollTo({ top: y, behavior: 'instant' }); }, Math.round(y));
  if (name.includes('travel')) await p.waitForTimeout(900);
  else {
    await p.waitForTimeout(400);
    let prev = '', same = 0;
    for (let i = 0; i < 120 && same < 3; i++) {
      const cur = await p.evaluate(() => (document.querySelector('[data-tour-cam]')?.style.transform || '') + '|' + (document.documentElement.dataset.d3Idle || ''));
      if (cur === prev && cur.endsWith('|1')) same++; else same = 0;
      prev = cur; await p.waitForTimeout(400);
    }
    await p.waitForTimeout(2600);
  }
  if (/ch\d/.test(name) && !['phone', 'reduced'].includes(mode)) console.log(name, await check());
  await shot(name);
}
if (mode === 'desk' && !process.env.ONLY) {
  // the "more" menu
  await p.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' })); await p.waitForTimeout(800);
  await p.hover('.nav-more .nav-dd-btn'); await p.waitForTimeout(600);
  await shot('desktop-nav-more');
}
await b.close();
