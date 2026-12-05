import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg = await b.new_page(viewport={"width":1100,"height":900}); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
        await pg.goto("file:///home/claude/web/out_l9.html#student"); await pg.wait_for_timeout(800); await pg.click(".tabs button[data-sec=p1]"); await pg.wait_for_timeout(300)
        qs = await pg.query_selector_all("#secs div[data-tier=red] .q")
        last = qs[-1]
        await (await last.query_selector("button[data-val=true]")).click()
        ins = await last.query_selector_all("input"); await ins[0].fill("-1/2"); await ins[1].fill("−1")
        await (await last.query_selector("[data-check]")).click()
        print("red Q10:", await (await last.query_selector(".fb")).inner_text())
        y = await pg.query_selector_all("#secs div[data-tier=yellow] .q"); print("yellow count", len(y), "red", len(qs))
        await last.screenshot(path="/home/claude/web/shots/q10.png")
        print(errs)
        await b.close()
asyncio.run(main())
