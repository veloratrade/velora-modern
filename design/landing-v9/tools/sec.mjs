// Section stills below the tour: node sec.mjs <outdir> [prefix] [base] [w] [h]
import { chromium } from 'playwright';
import fs from 'node:fs';
const [,, out, pre = 'sec', base = 'http://localhost:3000/', W = '1440', H = '900'] = process.argv;
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await (await b.newContext({ viewport: { width: +W, height: +H } })).newPage();
await p.goto(base + '?fx=full', { waitUntil: 'networkidle', timeout: 90000 });
await p.waitForTimeout(1500);
for (const id of (process.env.IDS || 'features,ai,how,security,pricing,compare,faq,roadmap,cta').split(',')) {
  const y = await p.evaluate(id => { const e = document.getElementById(id); return e ? e.getBoundingClientRect().top + scrollY - 70 : -1; }, id);
  if (y < 0) continue;
  // step through so reveal observers fire
  for (let k = 3; k >= 0; k--) { await p.evaluate(v => window.scrollTo({ top: v, behavior: 'instant' }), y - k * 250); await p.waitForTimeout(250); }
  await p.waitForTimeout(1600);
  await p.screenshot({ path: `${out}/${pre}-${id}.png` }); console.log('shot', id);
}
if (!process.env.IDS || process.env.FOOT) { await p.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' })); await p.waitForTimeout(1500); await p.screenshot({ path: `${out}/${pre}-footer.png` }); }
await b.close();
