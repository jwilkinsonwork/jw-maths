import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u14-l4.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(700)
        SL = "#stage .slide.active "
        fb = lambda: pg.inner_text(SL + "[data-fb]"); nxt = lambda: pg.click(SL + '[data-b="next"]')
        async def d(k, n):
            for _ in range(abs(n)): await pg.click(SL + f'[data-d="{k}{"+" if n > 0 else "-"}"]')
        for i in range(6):
            await pg.click(SL + f'[data-flat] [data-f="{i}"]')
        print("1:", (await fb())[:80], "|", await pg.inner_text(SL + "[data-read]")); await pg.screenshot(path="/tmp/shots/u14-l4/ex1.png"); await nxt()
        for i, v in enumerate(["15", "10", "6", "31"]): await pg.fill(SL + f'[data-a="{i}"]', v)
        await pg.click(SL + '[data-b="chk"]'); print("2 wrong:", (await fb())[:60])
        await pg.fill(SL + '[data-a="3"]', "62"); await pg.click(SL + '[data-b="chk"]'); print("2:", (await fb())[:70]); await nxt()
        await d("l", 4); await d("w", -1); await d("h", -1); print("3:", (await fb())[:90]); await pg.screenshot(path="/tmp/shots/u14-l4/ex3.png"); await nxt()
        await d("h", 2); print("4 h3:", (await fb())[:40]); await d("h", 1); print("4:", (await fb())[:80]); await nxt()
        print("free:", (await pg.inner_text(SL + "[data-read]"))[:80])
        print("errors:", errs); await b.close()
asyncio.run(main())
