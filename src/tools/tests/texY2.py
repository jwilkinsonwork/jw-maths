# Y7-U1-L2 explorer (the column method board): exchanges are required where a column needs one, digits are marked, the blocks follow
import asyncio, os
from playwright.async_api import async_playwright
async def main():
    os.makedirs("/tmp/shots/y7-u1-l2", exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_y7-u1-l2.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(900)
        SL = "#stage .slide.active "
        fb = lambda: pg.inner_text(SL + "[data-fb]")
        async def typ(d): await pg.fill(SL + "[data-d]", str(d)); await pg.click(SL + '[data-x="chk"]'); await pg.wait_for_timeout(120)
        async def ex(): await pg.click(SL + '[data-x="ex"]'); await pg.wait_for_timeout(120)
        async def nxt(): await pg.click(SL + '[data-x="next"]'); await pg.wait_for_timeout(200)
        for d in [8, 7, 3]: await typ(d)
        print("243+135:", await fb()); await nxt()
        await typ(5); print("268+157 no exchange yet:", await fb())
        await ex(); print("exchange:", await fb()); await typ(5); await typ(1); print("tens without carry:", await fb()); await ex(); await typ(2); await typ(4); print("done:", await fb())
        await pg.screenshot(path="/tmp/shots/y7-u1-l2/ex1.png"); await nxt()
        await typ(6); print("452−128 swap 8−2:", await fb()); await ex(); await typ(4); await typ(2); await typ(3); print("done:", await fb()); await nxt()
        await ex(); print("503−278 exchange:", await fb()); await pg.screenshot(path="/tmp/shots/y7-u1-l2/ex2.png"); await typ(5); await typ(2); await typ(2); print("done:", await fb()); await nxt()
        print("free:", await pg.inner_text(SL + "[data-head]"))
        await pg.fill(SL + "[data-a]", "4006"); await pg.select_option(SL + "[data-op]", "−"); await pg.fill(SL + "[data-b]", "1738"); await pg.click(SL + '[data-x="go"]'); await pg.wait_for_timeout(200)
        await ex(); await typ(8); await typ(6); await typ(2); await typ(2); print("4006−1738:", await fb())
        print("errors:", errs); await b.close()
asyncio.run(main())
