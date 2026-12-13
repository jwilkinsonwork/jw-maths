import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u14-l6.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(700)
        SL = "#stage .slide.active "
        fb = lambda: pg.inner_text(SL + "[data-fb]"); nxt = lambda: pg.click(SL + '[data-b="next"]')
        async def fold(): await pg.click(SL + '[data-b="up"]'); await pg.wait_for_timeout(1300)
        await fold(); print("1:", (await fb())[:70]); await pg.screenshot(path="/tmp/shots/u14-l6/ex1.png"); await nxt()
        await fold(); print("2:", (await fb())[:70]); await pg.screenshot(path="/tmp/shots/u14-l6/ex2.png"); await nxt()
        for i, ans in enumerate(["pyramid", "prism", "no"]):
            await pg.click(SL + f'[data-p="{ans}"]'); await fold(); print("3."+str(i), (await fb())[:90])
            if i == 2: await pg.screenshot(path="/tmp/shots/u14-l6/ex3.png")
            await nxt()
        print("step now:", await pg.inner_text(SL + "[data-head]"))
        await pg.select_option(SL + '[data-ew="1"]', "top"); await fold(); print("4 bad:", (await fb())[:90])
        await pg.select_option(SL + '[data-ew="1"]', "bottom"); await pg.select_option(SL + '[data-er="0"]', "0"); await fold(); print("4:", (await fb())[:120]); await pg.screenshot(path="/tmp/shots/u14-l6/ex4.png"); await nxt()
        for k in ["lsh", "hex", "tet", "pentpy", "pent"]:
            await pg.select_option(SL + "[data-sol]", k); await fold(); print("free", k, (await fb())[:30])
        print("errors:", errs); await b.close()
asyncio.run(main())
