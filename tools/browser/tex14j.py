import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u14-l10.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(700)
        SL = "#stage .slide.active "
        fb = lambda: pg.inner_text(SL + "[data-fb]"); nxt = lambda: pg.click(SL + '[data-b="next"]')
        async def base(l, w): await pg.click(SL + f'[data-plan] [data-c="{w-1},{l-1}"]')
        async def hh(h): await pg.click(SL + f'[data-hbar] [data-h="{h}"]')
        await base(5, 3); print("1 wrong:", (await fb())[:60])
        await base(4, 3); print("1:", (await fb())[:70]); await pg.screenshot(path="/tmp/shots/u14-l10/ex1.png"); await nxt()
        await hh(2); print("2 mid:", (await fb())[:50], "|", (await pg.inner_text(SL + "[data-read]")).replace("\n", " / "))
        await hh(3); await pg.fill(SL + '[data-a="v"]', "10"); await pg.click(SL + '[data-b="chk"]'); print("2 wrong:", (await fb())[:60])
        await pg.fill(SL + '[data-a="v"]', "36"); await pg.click(SL + '[data-b="chk"]'); print("2:", (await fb())[:70]); await pg.screenshot(path="/tmp/shots/u14-l10/ex2.png"); await nxt()
        await base(4, 4); print("3 wrong:", (await fb())[:60]); await base(6, 2); print("3:", (await fb())[:70]); await nxt()
        await hh(3); print("4 mid:", (await fb())[:50]); await hh(4); print("4:", (await fb())[:70]); await pg.screenshot(path="/tmp/shots/u14-l10/ex4.png"); await nxt()
        # drag the base corner and the height bar with the mouse
        bb = await pg.locator(SL + "[data-plan]").bounding_box(); await pg.mouse.move(bb["x"] + 20, bb["y"] + bb["height"] - 20); await pg.mouse.down()
        await pg.mouse.move(bb["x"] + bb["width"] * 0.95, bb["y"] + bb["height"] * 0.08, steps=8); await pg.mouse.up()
        hb = await pg.locator(SL + "[data-hbar]").bounding_box(); await pg.mouse.move(hb["x"] + hb["width"] / 2, hb["y"] + hb["height"] - 20); await pg.mouse.down()
        await pg.mouse.move(hb["x"] + hb["width"] / 2, hb["y"] + 15, steps=8); await pg.mouse.up()
        print("free drag:", (await pg.inner_text(SL + "[data-read]")).replace("\n", " / ")); await pg.screenshot(path="/tmp/shots/u14-l10/ex5.png")
        print("errors:", errs); await b.close()
asyncio.run(main())
