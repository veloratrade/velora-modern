// Explore section stills. node xshot.mjs <outdir> <mode> [base]
// modes: desk (1280x800) | d1440 | en | phone | reduced | lite | tablet
import { chromium } from 'playwright';
import fs from 'node:fs';
const [,, outdir, mode = 'desk', base0 = 'http://localhost:3000/'] = process.argv;
fs.mkdirSync(outdir, { recursive: true });
const vp = { desk: [1280, 800], d1440: [1440, 900], lite: [1280, 800], en: [1280, 800], reduced: [1280, 800], tablet: [1024, 768], phone: [390, 844], phoneen: [390, 844] }[mode];
const base = (mode === 'en' || mode === 'phoneen' ? base0 + 'en/' : base0) + '?fx=' + (mode === 'lite' ? 'lite' : 'full');
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: vp[0], height: vp[1] }, deviceScaleFactor: 1, hasTouch: mode.startsWith('phone'), reducedMotion: mode === 'reduced' ? 'reduce' : 'no-preference' });
const p = await ctx.newPage();
p.on('pageerror', e => console.log('PAGEERR', e.message));
p.on('console', m => { if (m.type() === 'error') console.log('CONSOLE', m.text()); });
await p.goto(base, { waitUntil: 'networkidle', timeout: 90000 });
await p.waitForTimeout(1500);
const y = await p.evaluate(() => { const v = document.querySelector('[data-xp-view]'); const r = v.getBoundingClientRect(); return r.top + scrollY - Math.max(0, (innerHeight - r.height) / 2); });
await p.evaluate(y => window.scrollTo({ top: y, behavior: 'instant' }), Math.round(y));
await p.waitForTimeout(1200);
const shot = async (n) => { await p.screenshot({ path: `${outdir}/${mode}-${n}.jpg`, quality: 88 }); console.log('shot', n); };
const st = () => p.evaluate(() => JSON.stringify(window.__velExplore.state()));
await shot('0-overview');
const steps = (process.env.STEPS || 'journal').split(',');
for (const m of steps) {
  const i = { journal: 0, coach: 1, security: 2 }[m];
  await p.evaluate(i => window.__velExplore.enter(i), i);
  if (mode.startsWith('phone')) { await p.waitForTimeout(900); await p.evaluate(i => window.__velExplore.enter(i), i); }
  await p.waitForTimeout(1300);
  console.log(await st());
  await shot(`1-${m}-inside`);
  const hots = await p.$$eval(`.xp-mod[data-mod="${m}"] [data-hot]`, els => els.map(e => e.dataset.hot));
  for (const h of hots) {
    await p.click(`.xp-mod[data-mod="${m}"] [data-hot="${h}"]`);
    await p.waitForTimeout(500);
    await shot(`2-${m}-${h}`);
    await p.keyboard.press('Escape'); await p.waitForTimeout(350);
  }
  await p.keyboard.press('Escape'); await p.waitForTimeout(400);
  await p.keyboard.press('Escape'); await p.waitForTimeout(1200);
  console.log(await st());
}
await shot('3-back');
await b.close();
