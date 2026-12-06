import asyncio, sys
from playwright.async_api import async_playwright
LID, N = sys.argv[1], sys.argv[2]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        await pg.goto(f"file:///home/claude/web/out_{LID}.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", N); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(500)
        print(await pg.evaluate("(()=>{const s=document.querySelector('#stage .slide.active');return s.innerHTML.slice(0,1500)})()"))
        await b.close()
asyncio.run(main())
