import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg = await b.new_page(viewport={"width":1100,"height":900}); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
        await pg.goto("file:///home/claude/web/out_l9.html#student"); await pg.wait_for_timeout(800)
        q = (await pg.query_selector_all("#secs .q"))[1]
        await (await q.query_selector("input")).fill("3"); await (await q.query_selector("[data-check]")).click()
        print("DoNow Q2:", await (await q.query_selector(".fb")).inner_text())
        await pg.click(".tabs button[data-sec=exit]"); await pg.wait_for_timeout(300)
        qs = await pg.query_selector_all("#secs .q"); print("exit A qs", len(qs))
        ins = await qs[0].query_selector_all("input"); await ins[0].fill("2"); await (await qs[0].query_selector("button[data-val=true]")).click(); await (await qs[0].query_selector("[data-check]")).click()
        await (await qs[1].query_selector("button[data-val='0']")).click(); await (await qs[1].query_selector("[data-check]")).click()
        await pg.wait_for_timeout(200)
        print(await pg.inner_text("#secs .summary"))
        print("B qs shown:", len(await pg.query_selector_all("#secs .q")) - 2)
        await pg.click(".tabs button[data-sec=handin]"); await pg.wait_for_timeout(200)
        print(await pg.inner_text("[data-score]"))
        print(errs); await b.close()
asyncio.run(main())
