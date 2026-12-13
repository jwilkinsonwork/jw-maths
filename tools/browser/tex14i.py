import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u14-l9.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(700)
        SL = "#stage .slide.active "
        fb = lambda: pg.inner_text(SL + "[data-fb]"); nxt = lambda: pg.click(SL + '[data-b="next"]')
        async def cell(r, c, n=1):
            for _ in range(n): await pg.click(SL + f'[data-plan] [data-c="{r},{c}"]')
        await pg.fill(SL + '[data-a="v"]', "10"); await pg.click(SL + '[data-b="chk"]'); print("1 wrong:", (await fb())[:50])
        await pg.fill(SL + '[data-a="v"]', "12"); await pg.click(SL + '[data-b="chk"]'); print("1:", (await fb())[:60]); await pg.screenshot(path="/tmp/shots/u14-l9/ex1.png"); await nxt()
        await pg.fill(SL + '[data-a="v"]', "12"); await pg.click(SL + '[data-b="chk"]'); print("2:", (await fb())[:60]); await pg.screenshot(path="/tmp/shots/u14-l9/ex2.png"); await nxt()
        await cell(0, 0, 3); await cell(0, 1, 3); await cell(1, 0, 4); print("3:", (await fb())[:60], "|", await pg.inner_text(SL + "[data-read]")); await nxt()
        for c in range(3):
            for r in range(2): await cell(r, c, 2)
        print("4 same:", (await fb())[:60])
        await pg.click(SL + '[data-b="clear"]')
        for c in range(4):
            for r in range(3): await cell(r, c, 1)
        print("4:", (await fb())[:80]); await pg.screenshot(path="/tmp/shots/u14-l9/ex4.png"); await nxt()
        print("free:", await pg.inner_text(SL + "[data-read]"))
        print("errors:", errs); await b.close()
asyncio.run(main())
