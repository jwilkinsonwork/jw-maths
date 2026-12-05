import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width":1440,"height":900})
        await pg.goto("file:///home/claude/web/out_u5-l5.html#teacher"); await pg.wait_for_timeout(1200)
        for n, sel in [(15, ".opt"), (2, ".card"), (38, "li"), (42, "li"), (4, ".u5x-stats, [class*=stat]")]:
            await pg.fill("#goto", str(n)); await pg.press("#goto","Enter"); await pg.wait_for_timeout(300)
            print(n, await pg.evaluate(f"(()=>{{const e=document.querySelector('#stage .slide.active {sel}');return e?e.outerHTML.slice(0,600):'none'}})()"))
        await b.close()
asyncio.run(main())
