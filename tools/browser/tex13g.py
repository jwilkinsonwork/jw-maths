import asyncio, math
from playwright.async_api import async_playwright
S, RX, RY, RW, RH, TX, TY, CX, CY, PX = 36, 24, 50, 10, 7, 585, 180, 200, 200, 25
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u13-l7.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(700)
        SL = "#stage .slide.active "
        async def X(x, y): return tuple(await pg.evaluate("([x,y])=>{const s=document.querySelector('#stage .slide.active [data-svg]'),m=s.getScreenCTM(),p=s.createSVGPoint();p.x=x;p.y=y;const q=p.matrixTransform(m);return [q.x,q.y]}", [x, y]))
        async def drag(a, c, n=10):
            await pg.mouse.move(*(await X(*a))); await pg.mouse.down()
            for k in range(1, n + 1): await pg.mouse.move(*(await X(a[0] + (c[0] - a[0]) * k / n, a[1] + (c[1] - a[1]) * k / n)))
            await pg.mouse.up(); await pg.wait_for_timeout(60)
        fb = lambda: pg.inner_text(SL + "[data-fb]"); nxt = lambda: pg.click(SL + '[data-b="next"]')
        CORN = [(0, 0, 1, 1), (RW, 0, -1, 1), (RW, RH, -1, -1), (0, RH, 1, -1)]
        for (cx, cy, sx, sy) in CORN:
            hx, hy = RX + cx * S, RY + cy * S; grab = (hx + sx * 15, hy + sy * 15); await drag(grab, (TX + sx * 15, TY + sy * 15))
        print("1:", (await fb())[:120]); await pg.screenshot(path="/tmp/shots/u13-l7/ex1.png"); await nxt()
        await pg.fill(SL + "[data-ans]", "57"); await pg.click(SL + '[data-b="chk"]'); print("2a:", (await fb())[:80])
        await pg.fill(SL + "[data-ans]", "57.4"); await pg.click(SL + '[data-b="chk"]'); print("2:", (await fb())[:120]); await nxt()
        R = 6 * PX; P = lambda a: (CX + R * math.cos(math.radians(a)), CY - R * math.sin(math.radians(a)))
        async def ang(a0, a1):
            await pg.mouse.move(*(await X(*P(a0)))); await pg.mouse.down()
            for k in range(1, 13): await pg.mouse.move(*(await X(*P(a0 + (a1 - a0) * k / 12))))
            await pg.mouse.up(); await pg.wait_for_timeout(60)
        await ang(90, 180); print("3:", (await fb())[:150]); await nxt()
        await ang(180, 100); print("4a:", (await fb())[:60]); await ang(100, 60); print("4:", (await fb())[:160])
        await pg.screenshot(path="/tmp/shots/u13-l7/ex4.png"); await nxt(); print("free:", (await fb())[:70])
        print("errors:", errs); await b.close()
asyncio.run(main())
