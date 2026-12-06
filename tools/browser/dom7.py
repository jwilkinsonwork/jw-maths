import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        await pg.goto(f"file:///home/claude/web/out_{sys.argv[1]}.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", sys.argv[2]); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(900)
        print(await pg.evaluate("""() => { const s = [...document.querySelectorAll('.slide')].find(x => x.offsetParent !== null && x.getBoundingClientRect().width > 100); const g = s.querySelector('svg[aria-label="Shapes"], svg[aria-label="Polygon diagram"]'); const cs = getComputedStyle(g); const rules = []; for (const sh of document.styleSheets) { try { for (const r of sh.cssRules) { if (r.selectorText && g.matches(r.selectorText)) rules.push(r.selectorText + ' {' + r.style.cssText + '}'); } } catch (e) {} } return JSON.stringify({w: cs.width, h: cs.height, mh: cs.maxHeight, mw: cs.maxWidth, rules}, null, 1); }"""))
        await b.close()
asyncio.run(main())
