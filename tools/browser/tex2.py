import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u1-l2.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(700)
        SL = "#stage .slide.active "
        fb = lambda: pg.inner_text(SL + "[data-fb]"); rd = lambda: pg.inner_text(SL + "[data-read]"); nxt = lambda: pg.click(SL + '[data-b="next"]')
        async def cell(r, k): await pg.click(SL + f'[data-g] rect[data-r="{r}"][data-k="{k}"]')
        async def ncols(n): await pg.click(SL + f'[data-g] [data-n="{n}"]')
        async def ans(**kw):
            for k, v in kw.items(): await pg.fill(SL + f'[data-a="{k}"]', str(v))
            await pg.click(SL + '[data-b="chk"]')
        vis = lambda: pg.locator(SL + "[data-ask]").is_visible()
        print("1 ask before tap:", await vis()); await cell(3, 3); print("1 wrong cell:", (await fb())[:60]); await cell(4, 3); print("1 ask:", await vis(), "|", (await rd()).replace("\n"," / ")[:90])
        await ans(n=4); print("1 wrong:", (await fb())[:60]); await ans(n=3); print("1:", (await fb())[:70]); await nxt()
        await ans(v=74); print("2 wrong:", (await fb())[:60]); await ans(v=67); print("2:", (await fb())[:60]); await nxt()
        await ans(r=7, k=3); print("3 wrong:", (await fb())[:60]); await ans(r=8, k=3); print("3:", (await fb())[:60]); await nxt()
        print("4 ask before:", await vis()); await cell(2, 3); print("4 read:", (await rd()).replace("\n"," / ")[:120]); await ans(v=60); print("4 wrong:", (await fb())[:50]); await ans(v=58); print("4:", (await fb())[:60]); await nxt()
        await cell(1, 3); print("5 mid:", (await fb())[:50]); await ncols(8); await cell(1, 6); print("5 read:", (await rd()).replace("\n"," / ")[:130]); await ans(s=6); print("5 wrong:", (await fb())[:50]); await ans(s=2); print("5:", (await fb())[:60])
        await pg.screenshot(path="/tmp/shots/u1-l2/ex5.png"); await nxt()
        await cell(5, 4); print("free cell:", (await rd()).replace("\n"," / "))
        bb = await pg.locator(SL + "[data-g]").bounding_box(); await pg.mouse.move(bb["x"] + bb["width"] * 0.5, bb["y"] + bb["height"] * 0.08); await pg.mouse.down()
        await pg.mouse.move(bb["x"] + bb["width"] * 0.97, bb["y"] + bb["height"] * 0.08, steps=10); await pg.mouse.up()
        await cell(3, 10); await pg.click(SL + "[data-cm]"); print("free col:", (await rd()).replace("\n"," / ")); await pg.screenshot(path="/tmp/shots/u1-l2/ex6.png")
        await pg.click(SL + '[data-b="guide"]'); print("guide again:", (await pg.inner_text(SL + "[data-head]")))
        print("errors:", errs); await b.close()
asyncio.run(main())
