import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        await pg.goto(f"file:///home/claude/web/out_{sys.argv[1]}.html#teacher"); await pg.wait_for_timeout(1200)
        for n in sys.argv[2].split(","):
            await pg.fill("#goto", n); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(900)
            print(n, await pg.evaluate("""() => { const s = [...document.querySelectorAll('.slide')].find(x => x.offsetParent !== null && x.getBoundingClientRect().width > 100); const g = [...s.querySelectorAll('svg[aria-label="Shapes"], svg[aria-label="Polygon diagram"]')][0]; if (!g) return 'none'; let e = g, out = []; for (let i = 0; i < 6 && e; i++, e = e.parentElement) { const r = e.getBoundingClientRect(); out.push([e.tagName, (e.className && e.className.baseVal === undefined ? e.className : ''), Math.round(r.width), Math.round(r.height)].join(':')); } return out.join(' < '); }"""))
        await b.close()
asyncio.run(main())
