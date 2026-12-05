import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width":1440,"height":900})
        await pg.goto("file:///home/claude/web/out_u5-l5.html#teacher"); await pg.wait_for_timeout(1200)
        for n in [int(x) for x in sys.argv[1:]]:
            await pg.fill("#goto", str(n)); await pg.press("#goto","Enter"); await pg.wait_for_timeout(300)
            print(n, await pg.evaluate("""(()=>{const s=document.querySelector('#stage .slide.active');s.classList.add('revealed');const o=[...s.children].filter(e=>getComputedStyle(e).position!=='absolute').map(e=>e.tagName+'.'+String(e.className).slice(0,25)+':'+e.offsetHeight+(getComputedStyle(e).flexGrow!=='0'?'(grow)':'')+' min='+getComputedStyle(e).minHeight);s.classList.remove('revealed');return o.join(' | ')})()"""))
        await b.close()
asyncio.run(main())
