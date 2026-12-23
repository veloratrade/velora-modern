// Luxe probe stills (before / luxe-a / luxe-b). node luxe.mjs <outdir> [theme] [base]
// theme: '' (current) | luxe-a (champagne) | luxe-b (platinum). Shots: fa hero, fa ch0 overview, fa pricing (1280×800), en hero (1280×800), phone hero (390×844).
import { chromium } from 'playwright';
import fs from 'node:fs';
const [,, outdir, theme = '', base = 'http://localhost:3000/'] = process.argv;
fs.mkdirSync(outdir, { recursive: true });
const q = '?fx=full' + (theme ? '&theme=' + theme : '');
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const only = process.env.ONLY ? new RegExp(process.env.ONLY) : null;
const settle = async (p) => {
  await p.waitForTimeout(400);
  let prev = '', same = 0;
  for (let i = 0; i < 80 && same < 3; i++) {
    const cur = await p.evaluate(() => (document.querySelector('[data-tour-cam]')?.style.transform || '') + '|' + (document.documentElement.dataset.d3Idle || ''));
    if (cur === prev && cur.endsWith('|1')) same++; else same = 0;
    prev = cur; await p.waitForTimeout(300);
  }
  await p.waitForTimeout(2000);
};
const open = async (w, h, path) => {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  p.on('pageerror', e => console.log('PAGEERR', e.message));
  await p.goto(base + path + q, { waitUntil: 'networkidle', timeout: 90000 });
  await p.waitForTimeout(2500);
  return p;
};
const hero = async (p, name) => {
  await p.evaluate(() => document.getAnimations().forEach(a => { try { if (a.effect?.getComputedTiming().iterations !== Infinity) a.finish(); } catch {} }));
  await p.waitForTimeout(2200);
  await p.screenshot({ path: `${outdir}/${name}.png` }); console.log('shot', name);
};
const want = n => !only || only.test(n);

if (want('fa-')) {
  const p = await open(1280, 800, '');
  if (want('fa-hero')) await hero(p, 'fa-hero');
  if (want('fa-overview')) {
    const y = await p.evaluate(() => { const t = document.getElementById('tour'); const top = t.getBoundingClientRect().top + scrollY; const len = t.offsetHeight - innerHeight; return top + len * 0.94 * 0.01; });
    await p.evaluate(y => { delete document.documentElement.dataset.d3Idle; window.scrollTo({ top: y, behavior: 'instant' }); }, Math.round(y));
    await settle(p);
    await p.screenshot({ path: `${outdir}/fa-overview.png` }); console.log('shot fa-overview');
  }
  if (want('fa-pricing')) {
    const y = await p.evaluate(() => document.getElementById('pricing').getBoundingClientRect().top + scrollY - 70);
    for (let k = 3; k >= 0; k--) { await p.evaluate(v => window.scrollTo({ top: v, behavior: 'instant' }), y - k * 250); await p.waitForTimeout(300); }
    await p.waitForTimeout(2200);
    await p.screenshot({ path: `${outdir}/fa-pricing.png` }); console.log('shot fa-pricing');
  }
  await p.context().close();
}
if (want('en-hero')) { const p = await open(1280, 800, 'en/'); await hero(p, 'en-hero'); await p.context().close(); }
if (want('phone-hero')) { const p = await open(390, 844, ''); await hero(p, 'phone-hero'); await p.context().close(); }
await b.close();
