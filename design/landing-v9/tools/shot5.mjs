// Scrubbed-week stills at tour progress u (0..5). node shot5.mjs <outdir> <mode> [base]
// modes: desk (1440x900) | d1280 | en | tablet (1024x768) | tabletp (820x1180) | phone | reduced | lite
// U="0.5,1.9" overrides the list. REV=1 also shoots a reverse pass (scroll to the end, then back) and
// prints the pixel difference against the forward still at the same u.
import { chromium } from 'playwright';
import fs from 'node:fs';
const [,, outdir, mode = 'desk', base0 = 'http://localhost:3000/'] = process.argv;
fs.mkdirSync(outdir, { recursive: true });
const vp = { desk: [1440, 900], d1280: [1280, 800], lite: [1440, 900], en: [1440, 900], reduced: [1440, 900], tablet: [1024, 768], tabletp: [820, 1180], phone: [390, 844] }[mode];
const base = (mode === 'en' ? base0 + 'en/' : base0) + '?fx=' + (mode === 'lite' ? 'lite' : 'full');
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: vp[0], height: vp[1] }, deviceScaleFactor: 1, reducedMotion: mode === 'reduced' ? 'reduce' : 'no-preference' });
const p = await ctx.newPage();
p.on('pageerror', e => console.log('PAGEERR', e.message));
await p.goto(base, { waitUntil: 'networkidle', timeout: 90000 });
await p.waitForTimeout(2500);
const info = await p.evaluate(() => { const t = document.getElementById('tour'); return { top: t.getBoundingClientRect().top + scrollY, len: t.offsetHeight - innerHeight, h: t.offsetHeight, vh: innerHeight, cls: document.documentElement.className }; });
console.log(JSON.stringify(info));
const yAt = u => info.top + (u / 5) * 0.97 * info.len;
const settle = async () => {
  await p.waitForTimeout(300);
  let prev = '', same = 0;
  for (let i = 0; i < 60 && same < 2; i++) {
    const cur = await p.evaluate(() => (document.querySelector('[data-tour-cam]')?.style.transform || '') + '|' + (document.documentElement.dataset.d3Idle || ''));
    if (cur === prev && cur.endsWith('|1')) same++; else same = 0;
    prev = cur; await p.waitForTimeout(250);
  }
  await p.waitForTimeout(900); // focus/dim class transitions (480–800 ms)
};
const go = async (y) => { await p.evaluate(y => window.scrollTo({ top: y, behavior: 'instant' }), Math.round(y)); await settle(); };
const check = () => p.evaluate(() => {
  const W = innerWidth, H = innerHeight;
  const foc = [...document.querySelectorAll('#tour [data-layer].is-focus')].map(e => e.getBoundingClientRect()).filter(r => r.width);
  if (!foc.length) return 'no focus';
  const u = foc.reduce((a, r) => ({ l: Math.min(a.l, r.left), t: Math.min(a.t, r.top), r: Math.max(a.r, r.right), b: Math.max(a.b, r.bottom) }), { l: 1e9, t: 1e9, r: -1e9, b: -1e9 });
  const caps = [...document.querySelectorAll('#tour .tour-cap')].filter(c => +getComputedStyle(c).opacity > 0.01).map(c => c.dataset.step + ':' + (+getComputedStyle(c).opacity).toFixed(2));
  const rail = document.querySelector('#tour .tour-rail')?.getBoundingClientRect();
  const ovRail = rail && !(u.r < rail.left || u.l > rail.right || u.b < rail.top || u.t > rail.bottom);
  const f = v => Math.round(v);
  const nums = [...document.querySelectorAll('#tour .xg-n')].map(e => e.textContent).join('/');
  return `step=${document.getElementById('tour').dataset.step} focus[${f(u.l)},${f(u.t)}→${f(u.r)},${f(u.b)}] fill=${((Math.min(W, u.r) - Math.max(0, u.l)) * (Math.min(H, u.b) - Math.max(0, u.t)) / (W * H)).toFixed(2)} overlapRail=${ovRail} caps=${caps.join(',')} gauges=${nums}`;
});
const shot = async (name) => { await p.screenshot({ path: `${outdir}/${name}.png` }); };
if (mode === 'phone' || mode === 'reduced') {
  for (const [n, y] of [['tour-top', info.top - 40], ['tour-mid', info.top + 640], ['tour-low', info.top + 1300], ['captions', info.top + info.h - 200]]) {
    await go(y); await shot(`${mode}-${n}`); console.log('shot', n);
  }
  await b.close(); process.exit(0);
}
const list = (process.env.U || '0,0.6,0.95,1.5,1.95,2.5,2.95,3.6,3.95,4.5,5').split(',').map(Number);
for (const u of list) {
  await go(yAt(u));
  console.log(`u=${u}`, await check());
  await shot(`${mode}-u${u.toFixed(2)}`);
}
if (process.env.REV) {
  await go(yAt(5));
  for (const u of [...list].reverse()) {
    await go(yAt(u));
    await shot(`${mode}-rev-u${u.toFixed(2)}`);
  }
}
await b.close();
