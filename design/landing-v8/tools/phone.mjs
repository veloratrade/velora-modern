import { chromium, devices } from 'playwright';
const out = process.argv[2]; const reduced = process.argv[3] === 'reduced';
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, reducedMotion: reduced ? 'reduce' : 'no-preference' });
const p = await ctx.newPage();
p.on('pageerror', e => console.log('PAGEERR', e.message));
await p.goto('http://localhost:3000/', { waitUntil: 'networkidle', timeout: 90000 });
await p.waitForTimeout(2500);
const info = await p.evaluate(() => { const t = document.getElementById('tour'); return { cls: document.documentElement.className, top: t.getBoundingClientRect().top + scrollY, h: t.offsetHeight, W: document.documentElement.scrollWidth }; });
console.log(JSON.stringify(info)); console.log(await p.evaluate(() => [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(); return r.right > 392 && r.width > 0 && getComputedStyle(e).position !== 'fixed'; }).slice(0, 12).map(e => e.tagName + '.' + e.className.toString().slice(0, 40) + ' ' + Math.round(e.getBoundingClientRect().right)).join('\n')));
const pos = JSON.parse(process.env.POS || '[0]');
for (const [i, y] of pos.entries()) {
  await p.evaluate(y => scrollTo(0, y), y === 'tour' ? info.top - 40 : y === 'caps' ? info.top + info.h - 900 : y);
  await p.waitForTimeout(1200);
  await p.screenshot({ path: `${out}-${i}.png` });
}
await b.close();
