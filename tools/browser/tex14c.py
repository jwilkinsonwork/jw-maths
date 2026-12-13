import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u14-l3.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(700)
        SL = "#stage .slide.active "
        fb = lambda: pg.inner_text(SL + "[data-fb]"); nxt = lambda: pg.click(SL + '[data-b="next"]')
        async def fold(to="up"):
            await pg.click(SL + f'[data-b="{to}"]'); await pg.wait_for_timeout(1200)
        async def d(k, n):
            for _ in range(abs(n)): await pg.click(SL + f'[data-d="{k}{"+" if n > 0 else "-"}"]')
        await d("l", 1); await d("w", 1); await d("h", -1); print("1:", (await fb())[:80]); await pg.screenshot(path="/tmp/shots/u14-l3/ex1.png"); await nxt()
        await fold("flat"); await pg.screenshot(path="/tmp/shots/u14-l3/ex2a.png"); await fold("up"); print("2:", (await fb())[:80]); await nxt()
        await pg.screenshot(path="/tmp/shots/u14-l3/ex3.png")
        for i, v in enumerate(["1", "6", "3"]): await pg.fill(SL + f'[data-a="{i}"]', v)
        await pg.click(SL + '[data-b="chk"]'); print("3 wrong:", (await fb())[:60])
        for i, v in enumerate(["1", "6", "2"]): await pg.fill(SL + f'[data-a="{i}"]', v)
        await pg.click(SL + '[data-b="chk"]'); print("3:", (await fb())[:80]); await nxt()
        await fold("up"); print("4 back:", (await fb())[:60])
        for lid in ["left", "front"]:
            await pg.select_option(SL + "[data-lid]", lid); await fold("up"); print("4", lid, (await fb())[:90])
        await pg.screenshot(path="/tmp/shots/u14-l3/ex4.png"); await nxt()
        await pg.select_option(SL + "[data-lid]", "right"); await fold("flat"); await pg.screenshot(path="/tmp/shots/u14-l3/ex5.png")
        print("errors:", errs); await b.close()
asyncio.run(main())
