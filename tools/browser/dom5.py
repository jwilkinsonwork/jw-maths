import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        await pg.goto(f"file:///home/claude/web/out_{sys.argv[1]}.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", sys.argv[2]); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(2000)
        print(await pg.evaluate("""() => { const s = [...document.querySelectorAll('.slide')].find(x => x.offsetParent !== null && x.getBoundingClientRect().width > 100); const g = s.querySelector('svg[aria-label]'); let e = g, out = []; for (let i = 0; i < 4 && e; i++, e = e.parentElement) { const cs = getComputedStyle(e), r = e.getBoundingClientRect(); out.push([e.tagName, e.className && e.className.baseVal === undefined ? e.className : '', Math.round(r.width), Math.round(r.height), cs.backgroundColor, cs.overflow]); } return JSON.stringify(out); }"""))
        await b.close()
asyncio.run(main())
