import asyncio, sys
from playwright.async_api import async_playwright
LID, NS = sys.argv[1], sys.argv[2].split(",")
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900}); errs=[]
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.goto(f"file:///home/claude/web/out_{LID}.html#teacher"); await pg.wait_for_timeout(1200)
        for n in NS:
            await pg.fill("#goto", n); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(2500)
            await pg.screenshot(path=f"/tmp/shots/{LID}/s{int(n):02d}.png")
        print(errs); await b.close()
asyncio.run(main())
