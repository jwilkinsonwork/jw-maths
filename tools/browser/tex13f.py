import asyncio, math
from playwright.async_api import async_playwright
CX, CY, PX = 200, 190, 25
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u13-l6.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(700)
        SL = "#stage .slide.active "; st = {"th": 45, "r": 6}
        async def X(x, y): return tuple(await pg.evaluate("([x,y])=>{const s=document.querySelector('#stage .slide.active [data-svg]'),m=s.getScreenCTM(),p=s.createSVGPoint();p.x=x;p.y=y;const q=p.matrixTransform(m);return [q.x,q.y]}", [x, y]))
        P = lambda a, rr: (CX + rr * math.cos(math.radians(a)), CY - rr * math.sin(math.radians(a)))
        async def ang(to):
            R = st["r"] * PX; a0 = st["th"]; await pg.mouse.move(*(await X(*P(a0, R)))); await pg.mouse.down()
            for k in range(1, 13): await pg.mouse.move(*(await X(*P(a0 + (to - a0) * k / 12, R))))
            await pg.mouse.up(); await pg.wait_for_timeout(80); st["th"] = to
        async def rad(to):
            await pg.mouse.move(*(await X(CX + st["r"] * PX, CY))); await pg.mouse.down()
            for k in range(1, 9): await pg.mouse.move(*(await X(CX + (st["r"] + (to - st["r"]) * k / 8) * PX, CY)))
            await pg.mouse.up(); await pg.wait_for_timeout(80); st["r"] = to
        fb = lambda: pg.inner_text(SL + "[data-fb]"); nxt = lambda: pg.click(SL + '[data-b="next"]')
        await ang(90); print("1:", (await fb())[:110]); await nxt()
        await ang(120); print("2:", (await fb())[:110]); await nxt()
        await ang(45); print("3:", (await fb())[:110]); await nxt()
        await ang(60); print("4a:", (await fb())[:80]); await ang(120); print("4:", (await fb())[:150]); await nxt()
        await rad(4); await ang(225); print("5:", (await fb())[:170])
        await pg.screenshot(path="/tmp/shots/u13-l6/ex5.png"); await nxt(); print("free:", (await fb())[:80])
        print("table:", (await pg.inner_text(SL + "[data-tab]")).replace("\n", " | ")[:200])
        print("errors:", errs); await b.close()
asyncio.run(main())
