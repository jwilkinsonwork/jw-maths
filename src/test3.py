import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg = await b.new_page(viewport={"width":1100,"height":900})
        errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
        await pg.goto("file://"+sys.argv[1]+"#student-donow"); await pg.wait_for_timeout(800)
        # answer Do Now Q1 wrong, Q2 via inputs
        inp = await pg.query_selector_all("#secs .q input")
        await inp[0].fill("999"); 
        btns = await pg.query_selector_all("#secs .q [data-check]"); await btns[0].click()
        await pg.click(".tabs button[data-sec=p1]"); await pg.wait_for_timeout(300)
        await pg.click("#secs .wline[data-i='0']")
        await pg.click(".tabs button[data-sec=handin]"); await pg.wait_for_timeout(300)
        await pg.fill("#hiName","Test Pupil"); await pg.fill("#hiClass","8X2")
        print(await pg.inner_text("[data-score]"))
        print((await pg.inner_text(".htable tbody"))[:400])
        href = await pg.get_attribute("[data-send]","href"); print("href len", len(href or ""), (href or "")[:200])
        print(await pg.evaluate("document.querySelector('.handin')._text"))
        await pg.screenshot(path="/home/claude/web/shots/handin.png", full_page=False)
        await pg.emulate_media(media="print"); await pg.screenshot(path="/home/claude/web/shots/handin_print.png")
        print("errors", errs)
        await b.close()
asyncio.run(main())
