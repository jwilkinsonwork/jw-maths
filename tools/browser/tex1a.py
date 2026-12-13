import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u1-l1.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(700)
        SL = "#stage .slide.active "
        fb = lambda: pg.inner_text(SL + "[data-fb]"); nxt = lambda: pg.click(SL + '[data-b="next"]')
        async def colc(c): await pg.click(SL + f'[data-g] rect[data-c="{c}"] >> nth=0')
        async def ncols(n): await pg.click(SL + f'[data-g] [data-n="{n}"]')
        async def ans(v): await pg.fill(SL + '[data-a="v"]', str(v)); await pg.click(SL + '[data-b="chk"]')
        await colc(1); print("1 wrong col:", (await fb())[:60]); await colc(2); await ans(1); print("1 wrong:", (await fb())[:50]); await ans(5); print("1:", (await fb())[:60]); await nxt()
        await ncols(6); print("2 mid:", (await fb())[:60]); await ncols(7); await ans(7); print("2:", (await fb())[:60]); await nxt()
        await colc(2); print("3 mid:", (await fb())[:60]); await ncols(4); await colc(2); print("3:", (await fb())[:70]); await nxt()
        await ncols(7); await colc(1); print("4:", (await fb())[:90]); await pg.screenshot(path="/tmp/shots/u1-l1/ex4.png"); await nxt()
        await pg.click(SL + '[data-s="0"]'); await colc(3)
        bb = await pg.locator(SL + "[data-g]").bounding_box(); await pg.mouse.move(bb["x"] + bb["width"] * 0.3, bb["y"] + bb["height"] * 0.08); await pg.mouse.down()
        await pg.mouse.move(bb["x"] + bb["width"] * 0.95, bb["y"] + bb["height"] * 0.08, steps=10); await pg.mouse.up()
        print("free:", (await pg.inner_text(SL + "[data-read]")).replace("\n", " / ")); await pg.screenshot(path="/tmp/shots/u1-l1/ex5.png")
        print("errors:", errs); await b.close()
asyncio.run(main())
