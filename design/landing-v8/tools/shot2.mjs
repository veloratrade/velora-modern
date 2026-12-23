import { chromium } from 'playwright';
const [,, outdir, w='1440', h='900', which='all'] = process.argv;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width:+w, height:+h }, deviceScaleFactor: 1 });
p.on('pageerror', e => console.log('PAGEERR', e.message));
p.on('console', m => { if (m.type()==='error') console.log('CONSOLE', m.text().slice(0,200)); });
await p.goto('http://localhost:3000/', { waitUntil: 'networkidle', timeout: 90000 });
await p.waitForTimeout(2500);
const info = await p.evaluate(() => {
  const t = document.getElementById('tour'); const r = t.getBoundingClientRect();
  const top = r.top + scrollY, len = t.offsetHeight - innerHeight;
  const ids = {}; for (const id of ['top','features','ai','security','pricing','faq','cta']) { const e = document.getElementById(id); if (e) ids[id] = e.getBoundingClientRect().top + scrollY; }
  return { top, len, ids, cls: document.documentElement.className, H: document.documentElement.scrollHeight };
});
console.log(JSON.stringify(info));
const shots = which === 'phone' ? [['phone', 0], ['phone-tour', info.top - 80]] : [
  ['ch0-hero', 0],
  ['ch0b-assemble', info.top - 300],
  ['ch1-record', info.top + info.len * 0.94 * (1/5)],
  ['ch2-analyze', info.top + info.len * 0.94 * (2/5)],
  ['ch3-coach', info.top + info.len * 0.94 * (3/5)],
  ['ch4-security', info.top + info.len * 0.94 * (4/5)],
  ['ch5-growth', info.top + info.len * 0.97],
  ['mid-transition', info.top + info.len * 0.94 * (1.65/5)],
  ['ai', info.ids.ai - 60],
  ['pricing', info.ids.pricing - 20],
];
for (const [name, y] of shots) {
  await p.evaluate(y => window.scrollTo(0, y), Math.round(y));
  await p.waitForTimeout(1300);
  await p.screenshot({ path: `${outdir}/${name}.png` });
}
await b.close();
