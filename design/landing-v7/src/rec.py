"""scroll-demo recorder: python3 rec.py start end  -> /tmp/v7rec/f%05d.jpg (24 fps, 30 s)"""
import asyncio, sys, os, json
from playwright.async_api import async_playwright
OUT='/tmp/v7rec'; os.makedirs(OUT, exist_ok=True)
FPS=24; DUR=30.0; NF=int(FPS*DUR)
S=int(sys.argv[1]); E=int(sys.argv[2])
def ss(a,b,x):
    t=min(1,max(0,(x-a)/(b-a))); return t*t*(3-2*t)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        pg=await b.new_page(viewport={'width':1280,'height':800})
        await pg.goto('http://localhost:8787/index.html?capture')
        await pg.wait_for_function('document.getElementById("loader").classList.contains("done")', timeout=60000)
        await pg.wait_for_timeout(1500)
        info=await pg.evaluate('''(()=>{const s=__pos(); const t=e=>document.querySelector(e).getBoundingClientRect().top+scrollY;
            return {pos:s, pricing:t('#pricing'), faq:t('#faq'), cta:t('#cta'), H:document.documentElement.scrollHeight-innerHeight}})()''')
        pos=info['pos']
        keys=[(0,0),(1.2,0),(5.6,pos[1]),(6.6,pos[1])]
        t=6.6
        for i in range(2,6):
            t+=3.3; keys.append((t,pos[i])); t+=0.9; keys.append((t,pos[i]))
        # t ~ 23.4
        keys+= [(25.4,info['pricing']-30),(26.6,info['pricing']-30),(28.0,info['faq']-60),(29.2,info['cta']),(30.0,info['cta'])]
        def at(x):
            for (ta,ya),(tb,yb) in zip(keys,keys[1:]):
                if x<=tb: return ya+(yb-ya)*ss(ta,tb,x)
            return keys[-1][1]
        # warm: jump near start and settle
        for f in range(S,E):
            y=at(f/FPS)
            await pg.evaluate(f'scrollTo(0,{y:.1f})')
            await pg.evaluate('__settled()')
            await pg.screenshot(path=f'{OUT}/f{f:05d}.jpg', type='jpeg', quality=90)
        print('ok',S,E,keys[-1])
        await b.close()
asyncio.run(main())
