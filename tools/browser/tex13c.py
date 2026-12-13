import asyncio, math
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u13-l3.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(700)
        S = "#stage .slide.active "; svg = pg.locator(S + "[data-svg]"); bb = await svg.bounding_box(); sc = bb["width"] / 720
        async def X(x, y):
            return tuple(await pg.evaluate("([x,y])=>{const s=document.querySelector('#stage .slide.active [data-svg]'),m=s.getScreenCTM(),p=s.createSVGPoint();p.x=x;p.y=y;const q=p.matrixTransform(m);return [q.x,q.y]}", [x, y]))
        st = {"s": 0.0, "r": 2.0}
        async def roll(to_s):
            r = st["r"]; cx = 50 + st["s"] * 37; cy = 225 - r * 37
            await pg.mouse.move(*(await X(cx, cy))); await pg.mouse.down()
            for k in range(1, 13): await pg.mouse.move(*(await X(cx + (to_s - st["s"]) * 37 * k / 12, cy)))
            await pg.mouse.up(); await pg.wait_for_timeout(100); st["s"] = to_s
        fb = lambda: pg.inner_text(S + "[data-fb]"); nxt = lambda: pg.click(S + '[data-b="next"]')
        await roll(6); print("part:", (await pg.evaluate("document.querySelector('#stage .slide.active [data-svg]').textContent"))[:80]); await roll(4 * math.pi); print("1:", (await fb())[:120], (await pg.evaluate("document.querySelector('#stage .slide.active [data-svg]').textContent"))[:80]); await nxt(); st["s"] = 0
        for r in (1, 1.5, 2.5):
            await pg.click(S + f'[data-r="{r}"]'); st["r"] = r; st["s"] = 0; await roll(2 * r * math.pi)
        print("2:", (await fb())[:80]); print("table:", (await pg.inner_text(S + "[data-tab]")).replace("\n", " | ")[:220]); await nxt(); print("3:", (await fb())[:100]); await nxt(); st["s"] = 0
        await roll(2.5 * math.pi); print("4:", (await fb())[:170])
        await pg.screenshot(path="/tmp/shots/u13-l3/explore.png"); await nxt(); st["s"] = 0
        await roll(2.5 * math.pi / 2); print("5:", (await fb())[:170]); await nxt()
        print("free:", (await fb())[:80]); print("errors:", errs); await b.close()
asyncio.run(main())
