import asyncio
from playwright.async_api import async_playwright
K, X0, Y0 = 3.4, 36 + 44 * 3.4, 178
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u13-l8.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(700)
        SL = "#stage .slide.active "; st = {"L": 70, "r": 30}
        async def X(x, y): return tuple(await pg.evaluate("([x,y])=>{const s=document.querySelector('#stage .slide.active [data-svg]'),m=s.getScreenCTM(),p=s.createSVGPoint();p.x=x;p.y=y;const q=p.matrixTransform(m);return [q.x,q.y]}", [x, y]))
        async def drag(a, c, n=10):
            await pg.mouse.move(*(await X(*a))); await pg.mouse.down()
            for k in range(1, n + 1): await pg.mouse.move(*(await X(a[0] + (c[0] - a[0]) * k / n, a[1] + (c[1] - a[1]) * k / n)))
            await pg.mouse.up(); await pg.wait_for_timeout(60)
        async def setL(v): await drag((X0 + st["L"] * K, Y0 + st["r"] * K), (X0 + v * K, Y0 + st["r"] * K)); st["L"] = v
        async def setR(v): await drag((X0 + st["L"] * K + st["r"] * K, Y0), (X0 + st["L"] * K + v * K, Y0)); st["r"] = v
        fb = lambda: pg.inner_text(SL + "[data-fb]"); nxt = lambda: pg.click(SL + '[data-b="next"]')
        await setR(36); await setL(87); print("1:", (await fb())[:140]); await nxt()
        await pg.click(SL + '[data-l="3"]'); print("2:", (await fb())[:140]); await nxt()
        await setL(95); print("3:", (await fb())[:160]); await nxt()
        await pg.fill(SL + "[data-ans]", "420.4"); await pg.click(SL + '[data-b="chk"]'); print("4a:", (await fb())[:60])
        import math; v = round(2 * 95 + math.pi * 73, 1); await pg.fill(SL + "[data-ans]", str(v)); await pg.click(SL + '[data-b="chk"]'); print("4:", v, (await fb())[:160])
        await pg.screenshot(path="/tmp/shots/u13-l8/ex4.png"); await nxt(); print("free:", (await fb())[:60])
        print("read:", (await pg.inner_text(SL + "[data-read]")).replace("\n", " | ")[:300])
        print("errors:", errs); await b.close()
asyncio.run(main())
