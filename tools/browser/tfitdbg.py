import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width":1440,"height":900})
        await pg.goto("file:///home/claude/web/out_u5-l5.html#teacher"); await pg.wait_for_timeout(1200)
        for n in [int(x) for x in sys.argv[1:]]:
            await pg.fill("#goto", str(n)); await pg.press("#goto","Enter"); await pg.wait_for_timeout(300)
            r = await pg.evaluate("""(()=>{const s=document.querySelector('#stage .slide.active');s.classList.add('revealed');const R={sh:s.scrollHeight,ch:s.clientHeight,sw:s.scrollWidth,cw:s.clientWidth};const sr=s.getBoundingClientRect();const k=sr.width/s.offsetWidth;const bad=[];
              for(const e of s.querySelectorAll('*')){const r=e.getBoundingClientRect();if(!r.width)continue;if((r.right-sr.left)/k>s.clientWidth+1||(r.bottom-sr.top)/k>s.clientHeight+1)bad.push(e.tagName+'.'+String(e.className).slice(0,30)+' r='+Math.round((r.right-sr.left)/k)+' b='+Math.round((r.bottom-sr.top)/k));}
              s.classList.remove('revealed');return [R,bad.slice(0,6)]})()""")
            print(n, r)
        await b.close()
asyncio.run(main())
