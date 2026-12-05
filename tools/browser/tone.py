import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    lid, n, out = sys.argv[1], int(sys.argv[2]), sys.argv[3]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        await pg.goto(f"file:///home/claude/web/out_{lid}.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", str(n)); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(2500)
        for k in range(int(sys.argv[4]) if len(sys.argv) > 4 else 0): await pg.keyboard.press("ArrowRight"); await pg.wait_for_timeout(250)
        await pg.screenshot(path=out); await b.close()
asyncio.run(main())
