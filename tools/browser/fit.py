import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        for vw, vh in [(1440, 900), (1280, 720), (1920, 1080)]:
            pg = await b.new_page(viewport={"width": vw, "height": vh})
            await pg.goto(f"file:///home/claude/web/out_{sys.argv[1]}.html#teacher"); await pg.wait_for_timeout(1200)
            bad = []
            n = await pg.evaluate("document.querySelectorAll('.slide').length")
            for i in range(1, n + 1):
                await pg.fill("#goto", str(i)); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(250)
                r = await pg.evaluate("""() => { const s = [...document.querySelectorAll('.slide')].find(x => x.offsetParent !== null && x.getBoundingClientRect().width > 100); const f = s.querySelector('.sfoot, footer, .foot'); const sb = s.getBoundingClientRect(); const lim = (f ? f.getBoundingClientRect().top : sb.bottom) + 2; const out = []; [...s.querySelectorAll('svg[aria-label="Shapes"], svg[aria-label="Polygon diagram"]')].filter(g => !g.parentElement.closest('svg')).forEach(g => { const r = g.getBoundingClientRect(); if (r.height > 0 && (r.bottom > lim || r.right > sb.right + 1)) out.push(Math.round(r.bottom - lim)); }); return out; }""")
                if r: bad.append((i, r))
            print(vw, vh, "overflow:", bad)
            await pg.close()
        await b.close()
asyncio.run(main())
