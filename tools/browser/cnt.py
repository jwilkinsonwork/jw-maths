import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        await pg.goto("file:///home/claude/web/out_u10-l2.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "16"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(500)
        print(await pg.evaluate("(()=>{const h=document.querySelector('#stage .slide.active').innerHTML;return [(h.match(/D9DFEC/g)||[]).length,(h.match(/B9C3D9/g)||[]).length, h.indexOf('minor')]})()"))
        print(await pg.evaluate("JSON.stringify(L.cycles[0].miscons[0].graph).slice(0,300)"))
        await b.close()
asyncio.run(main())
