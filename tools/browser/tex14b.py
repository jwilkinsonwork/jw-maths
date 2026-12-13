import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u14-l2.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(700)
        SL = "#stage .slide.active "
        fb = lambda: pg.inner_text(SL + "[data-fb]"); nxt = lambda: pg.click(SL + '[data-b="next"]')
        async def fold():
            await pg.click(SL + '[data-b="up"]'); await pg.wait_for_timeout(1200)
        async def cell(sel):
            await pg.click(SL + f'[data-grid] {sel}')
        await pg.screenshot(path="/tmp/shots/u14-l2/ex0.png")
        await fold(); print("1:", (await fb())[:90]); await pg.screenshot(path="/tmp/shots/u14-l2/ex1.png"); await nxt()
        await fold(); print("2 before predicting:", (await fb())[:60])
        await pg.click(SL + '[data-p="no"]'); await fold(); print("2:", (await fb())[:90]); await pg.screenshot(path="/tmp/shots/u14-l2/ex2.png"); await nxt()
        # step 3: dice-shaped net, blue = cell 1; opposite is cell 3
        await cell('[data-i="2"]'); print("3 wrong:", (await fb())[:70])
        await cell('[data-i="3"]'); await fold(); print("3:", (await fb())[:90]); await nxt()
        # step 4: build T then the staircase
        for xy in ["1,1", "2,1", "3,1", "2,2", "2,3", "2,4"]: await cell(f'[data-c="{xy}"]')
        await fold(); print("4 cross?:", (await fb())[:80])
        for xy in ["1,1", "2,1", "3,1", "2,2", "2,3", "2,4"]: await cell(f'[data-c="{xy}"]')
        for xy in ["1,0", "2,0", "2,1", "3,1", "3,2", "4,2"]: await cell(f'[data-c="{xy}"]')
        await fold(); print("4:", (await fb())[:90]); await pg.screenshot(path="/tmp/shots/u14-l2/ex4.png"); await nxt()
        for xy in ["1,1", "2,1", "3,1", "4,1", "1,0", "4,2"]: await cell(f'[data-c="{xy}"]')
        await fold(); print("free:", (await fb())[:80], "|", await pg.inner_text(SL + "[data-read]"))
        print("errors:", errs); await b.close()
asyncio.run(main())
