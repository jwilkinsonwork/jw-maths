import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u14-l11.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(700)
        SL = "#stage .slide.active "
        fb = lambda: pg.inner_text(SL + "[data-fb]"); nxt = lambda: pg.click(SL + '[data-b="next"]')
        async def cs(bb, hh): await pg.click(SL + f'[data-cs] [data-c="{hh-1},{bb-1}"]')
        async def ln(L): await pg.click(SL + f'[data-len] [data-l="{L}"]')
        async def ans(v): await pg.fill(SL + '[data-a="v"]', str(v)); await pg.click(SL + '[data-b="chk"]')
        await ln(3); print("1 mid:", (await fb())[:50]); await ln(5); await ans(60); print("1 wrong:", (await fb())[:60]); await ans(30); print("1:", (await fb())[:70])
        await pg.screenshot(path="/tmp/shots/u14-l11/ex1.png"); await nxt()
        await ans(14); print("2 wrong:", (await fb())[:50]); await ans(42); print("2:", (await fb())[:70]); await nxt()
        await ln(5); print("3 mid:", (await fb())[:50]); await ln(6); print("3:", (await fb())[:70]); await nxt()
        await cs(5, 3); print("4 mid:", (await fb())[:60]); await cs(4, 4); print("4:", (await fb())[:70]); await pg.screenshot(path="/tmp/shots/u14-l11/ex4.png"); await nxt()
        await pg.click(SL + '[data-k="rect"]')
        bb = await pg.locator(SL + "[data-cs]").bounding_box(); await pg.mouse.move(bb["x"] + 20, bb["y"] + bb["height"] - 20); await pg.mouse.down()
        await pg.mouse.move(bb["x"] + bb["width"] * 0.96, bb["y"] + bb["height"] * 0.06, steps=8); await pg.mouse.up()
        lb = await pg.locator(SL + "[data-len]").bounding_box(); await pg.mouse.move(lb["x"] + 20, lb["y"] + lb["height"] / 2); await pg.mouse.down()
        await pg.mouse.move(lb["x"] + lb["width"] * 0.97, lb["y"] + lb["height"] / 2, steps=8); await pg.mouse.up()
        print("free drag:", (await pg.inner_text(SL + "[data-read]")).replace("\n", " / ")); await pg.screenshot(path="/tmp/shots/u14-l11/ex5.png")
        await pg.click(SL + '[data-k="L"]'); print("L:", (await pg.inner_text(SL + "[data-read]")).replace("\n", " / "))
        print("errors:", errs); await b.close()
asyncio.run(main())
