import { chromium } from 'playwright';
const [,, outdir, base='http://localhost:3000/', w='1440', h='900', which='desk'] = process.argv;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width:+w, height:+h }, deviceScaleFactor: 1 });
p.on('pageerror', e => console.log('PAGEERR', e.message));
p.on('console', m => { if (m.type()==='error') console.log('CONSOLE', m.text().slice(0,200)); });
await p.goto(base, { waitUntil: 'networkidle', timeout: 90000 });
await p.waitForTimeout(2600);
const info = await p.evaluate(() => {
  const t = document.getElementById('tour'); const r = t.getBoundingClientRect();
  const ids = {}; for (const id of ['ai','pricing','features','cta']) { const e = document.getElementById(id); if (e) ids[id] = e.getBoundingClientRect().top + scrollY; }
  return { top: r.top + scrollY, len: t.offsetHeight - innerHeight, ids, cls: document.documentElement.className, sw: document.documentElement.scrollWidth };
});
console.log(JSON.stringify(info));
const at = k => info.top + info.len * 0.94 * (k/5);
const shots = which === 'phone' ? [['phone-hero', 0], ['phone-tour', info.top - 60], ['phone-tour-2', info.top + 900], ['phone-captions', info.top + info.len + 500]] :
 which === 'mid' ? [['mid-1', at(1.5)], ['mid-2', at(2.5)], ['approach', info.top - 450]] : [
  ['ch0-hero', 0], ['ch0b-overview', at(0.05)],
  ['ch1-record', at(1)], ['ch2-analyze', at(2)], ['ch3-coach', at(3)], ['ch4-security', at(4)], ['ch5-growth', info.top + info.len * 0.98],
  ['after-ai', info.ids.ai - 40], ['after-pricing', info.ids.pricing - 20],
];
for (const [name, y] of shots) {
  await p.evaluate(y => window.scrollTo(0, y), Math.round(y));
  await p.waitForTimeout(2400);
  await p.screenshot({ path: `${outdir}/${name}.png` });
}
await b.close();
