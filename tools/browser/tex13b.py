import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u13-l2.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(700)
        S = "#stage .slide.active "; svg = pg.locator(S + "[data-svg]"); bb = await svg.bounding_box(); s = bb["width"] / 520
        X = lambda x, y: (bb["x"] + x * s, bb["y"] + y * s)
        async def dragp(a, z):
            await pg.mouse.move(*X(*a)); await pg.mouse.down()
            for k in range(1, 9): await pg.mouse.move(*X(a[0] + (z[0] - a[0]) * k / 8, a[1] + (z[1] - a[1]) * k / 8))
            await pg.mouse.up(); await pg.wait_for_timeout(120)
        fb = lambda: pg.inner_text(S + "[data-fb]"); nxt = lambda: pg.click(S + '[data-b="next"]')
        A, B, C, D = (182, 210), (338, 210), (260, 75), (260, 345)
        await dragp(A, (300, 150)); print("1 wrong:", (await fb())[:90])
        await dragp(A, B); print("1:", (await fb())[:90]); await nxt()
        await dragp(B, A); print("2:", (await fb())[:110]); await nxt()
        await dragp(A, C); print("3a:", (await fb())[:60]); await dragp(B, C); print("3:", (await fb())[:140]); await nxt()
        await dragp(A, D); await dragp(B, D); print("4:", (await fb())[:150]); await nxt()
        await dragp((338, 54), (338, 30)); print("5:", (await fb())[:170]); print("read:", await pg.inner_text(S + "[data-read]"))
        await pg.screenshot(path="/tmp/shots/u13-l2/explore.png"); await nxt()
        await dragp(C, A); print("free circle:", (await fb())[:90])
        print("errors:", errs); await b.close()
asyncio.run(main())
