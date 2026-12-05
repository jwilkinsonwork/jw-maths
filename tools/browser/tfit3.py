import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width":1440,"height":900})
        await pg.goto("file:///home/claude/web/out_u5-l5.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "15"); await pg.press("#goto","Enter"); await pg.wait_for_timeout(300)
        print(await pg.evaluate("""(()=>{const s=document.querySelector('#stage .slide.active');const sr=s.getBoundingClientRect();const k=sr.height/s.offsetHeight;const a=[];for(const e of s.querySelectorAll('*')){const r=e.getBoundingClientRect();if(!r.height)continue;const cs=getComputedStyle(e);a.push([Math.round(((r.bottom-sr.top)/k+parseFloat(cs.marginBottom||0))*10)/10,e.tagName+'.'+String(e.className).slice(0,30)+' pos='+cs.position])}a.sort((x,y)=>y[0]-x[0]);return [s.scrollHeight, getComputedStyle(s).paddingBottom, a.slice(0,8)]})()"""))
        await b.close()
asyncio.run(main())
