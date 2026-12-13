import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u14-l7.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(700)
        SL = "#stage .slide.active "
        fb = lambda: pg.inner_text(SL + "[data-fb]"); nxt = lambda: pg.click(SL + '[data-b="next"]')
        await pg.click(SL + '[data-b="flat"]'); await pg.wait_for_timeout(1300); print("1:", (await fb())[:70]); await nxt()
        for i in range(5): await pg.click(SL + f'[data-flat] [data-f="{i}"]')
        print("2:", (await fb())[:70], "|", await pg.inner_text(SL + "[data-read]")); await pg.screenshot(path="/tmp/shots/u14-l7/ex2.png"); await nxt()
        await pg.fill(SL + '[data-a="p"]', "12"); await pg.fill(SL + '[data-a="s"]', "100"); await pg.click(SL + '[data-b="chk"]'); print("3 wrong:", (await fb())[:50])
        await pg.fill(SL + '[data-a="s"]', "120"); await pg.click(SL + '[data-b="chk"]'); print("3:", (await fb())[:70]); await pg.screenshot(path="/tmp/shots/u14-l7/ex3.png"); await nxt()
        await pg.fill(SL + '[data-a="sa"]', "122"); await pg.click(SL + '[data-b="chk"]'); print("4 wrong:", (await fb())[:50])
        await pg.fill(SL + '[data-a="sa"]', "136"); await pg.click(SL + '[data-b="chk"]'); print("4:", (await fb())[:60]); await nxt()
        await pg.select_option(SL + "[data-sol]", "trap"); await pg.click(SL + '[data-l="+"]'); print("free:", (await pg.inner_text(SL + "[data-read]")).replace("\n"," ")); await pg.screenshot(path="/tmp/shots/u14-l7/ex5.png")
        print("errors:", errs); await b.close()
asyncio.run(main())
