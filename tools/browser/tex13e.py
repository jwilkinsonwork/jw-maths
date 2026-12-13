import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u13-l5.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(700)
        SL = "#stage .slide.active "
        async def X(x, y): return tuple(await pg.evaluate("([x,y])=>{const s=document.querySelector('#stage .slide.active [data-svg]'),m=s.getScreenCTM(),p=s.createSVGPoint();p.x=x;p.y=y;const q=p.matrixTransform(m);return [q.x,q.y]}", [x, y]))
        async def drag(a, c, n=10):
            await pg.mouse.move(*(await X(*a))); await pg.mouse.down()
            for k in range(1, n + 1): await pg.mouse.move(*(await X(a[0] + (c[0] - a[0]) * k / n, a[1] + (c[1] - a[1]) * k / n)))
            await pg.mouse.up(); await pg.wait_for_timeout(80)
        fb = lambda: pg.inner_text(SL + "[data-fb]"); nxt = lambda: pg.click(SL + '[data-b="next"]'); dis = lambda: pg.evaluate("document.querySelector('#stage .slide.active [data-b=\"next\"]').disabled")
        for r in (6, 8, 10): await pg.click(SL + f'[data-r="{r}"]')
        print("1:", (await fb())[:120], await dis()); print("table:", (await pg.inner_text(SL + "[data-tab]")).replace("\n", " | ")[:200])
        await pg.screenshot(path="/tmp/shots/u13-l5/ex1.png"); await nxt(); print("2:", (await fb())[:140]); await nxt()
        await drag((150, 180), (450, 180)); print("3a:", (await fb())[:100], await dis())
        await pg.click(SL + '[data-n="24"]'); await pg.wait_for_timeout(80); print("3:", (await fb())[:160], await dis())
        await pg.screenshot(path="/tmp/shots/u13-l5/ex3.png"); await nxt()
        # ring: R=5 at angle -30°, r=2 at 200°. Drag blue to radius 6, red to radius 3
        import math
        pB = (220 + 5 * 26 * math.cos(-math.pi / 6), 180 + 5 * 26 * math.sin(-math.pi / 6)); tB = (220 + 6 * 26 * math.cos(-math.pi / 6), 180 + 6 * 26 * math.sin(-math.pi / 6))
        await drag(pB, tB); print("4a:", (await fb())[:80])
        pR = (220 + 2 * 26 * math.cos(math.radians(200)), 180 + 2 * 26 * math.sin(math.radians(200))); tR = (220 + 3 * 26 * math.cos(math.radians(200)), 180 + 3 * 26 * math.sin(math.radians(200)))
        await drag(pR, tR); print("4:", (await fb())[:140], await dis())
        await pg.screenshot(path="/tmp/shots/u13-l5/ex4.png"); await nxt(); print("free:", (await fb())[:80])
        await pg.click(SL + '[data-mode="slices"]'); await pg.wait_for_timeout(80); print("free modes ok")
        print("errors:", errs); await b.close()
asyncio.run(main())
