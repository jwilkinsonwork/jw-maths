import asyncio, math
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u13-l1.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(700)
        svg = pg.locator("#stage .slide.active [data-svg]"); bb = await svg.bounding_box(); s = bb["width"] / 420
        X = lambda x, y: (bb["x"] + x * s, bb["y"] + y * s)
        on = lambda a: X(210 + 160 * math.cos(math.radians(a)), 210 - 160 * math.sin(math.radians(a)))
        async def dragp(a, z):
            await pg.mouse.move(*a); await pg.mouse.down()
            for k in range(1, 9): await pg.mouse.move(a[0] + (z[0] - a[0]) * k / 8, a[1] + (z[1] - a[1]) * k / 8)
            await pg.mouse.up(); await pg.wait_for_timeout(120)
        fb = lambda: pg.inner_text("#stage .slide.active [data-fb]")
        nxt = lambda: pg.click('#stage .slide.active [data-b="next"]')
        await dragp(on(150), on(250)); print("1 wrong:", (await fb())[:80])
        await dragp(X(210, 210), on(30)); print("1:", (await fb())[:90]); await nxt()
        await dragp(on(130), on(300)); print("2 miss:", (await fb())[:80])
        await dragp(on(130), on(311)); print("2:", (await fb())[:80]); await nxt()
        await dragp(on(200), on(260)); print("3:", (await fb())[:90]); await nxt()
        await dragp(on(200), on(80)); print("4:", (await fb())[:90]); await nxt()
        await dragp(on(80), on(170)); await dragp(X(210, 210), on(170)); print("5a:", (await fb())[:80]); await dragp(X(210, 210), on(260)); print("5:", (await fb())[:160])
        await pg.screenshot(path="/tmp/shots/u13-l1/explore.png"); await nxt()
        await dragp(on(60), on(100)); print("free:", (await fb())[:80]); print("read:", await pg.inner_text("#stage .slide.active [data-read]"))
        await pg.fill("#goto", "3"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(500); await pg.click("#stage .slide.active .kwcard >> nth=4"); await pg.wait_for_timeout(500)
        btn = pg.locator("#stage .slide.active .kwcard >> nth=4").locator("button, [data-viz], .kw-viz-btn").first
        if await btn.count(): await btn.click(); await pg.wait_for_timeout(1500); await pg.screenshot(path="/tmp/shots/u13-l1/kw.png")
        print("errors:", errs); await b.close()
asyncio.run(main())
