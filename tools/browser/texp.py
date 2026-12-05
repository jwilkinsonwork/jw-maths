import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width":1440,"height":900})
        await pg.goto("file:///home/claude/web/out_u5-l5.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto","Enter"); await pg.wait_for_timeout(400)
        print(await pg.evaluate("""(()=>{const s=document.querySelector('#stage .slide.active');const out=[];const w=(e,d)=>{for(const c of e.children){if(d<6&&c.offsetHeight>20)out.push('  '.repeat(d)+c.tagName.toLowerCase()+'.'+String(c.className).slice(0,28)+' h='+c.offsetHeight+' w='+c.offsetWidth);if(c.tagName!=='svg')w(c,d+1)}};w(s.querySelector('.sbody'),0);return out.join('\\n')})()"""))
        await b.close()
asyncio.run(main())
