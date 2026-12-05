import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg = await b.new_page(viewport={"width":1100,"height":900}); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
        await pg.goto("file:///home/claude/web/out_l9.html#student"); await pg.wait_for_timeout(800); await pg.click(".tabs button[data-sec=p2]"); await pg.wait_for_timeout(300)
        g = await pg.query_selector_all("#secs div[data-tier=green] .q")
        ins = await g[2].query_selector_all("input"); await ins[0].fill("1/5"); await ins[1].fill("-1/5")
        await (await g[2].query_selector("[data-check]")).click()
        print("Q3:", await (await g[2].query_selector(".fb")).inner_text())
        await g[1].screenshot(path="shots/p2q2.png"); await g[2].screenshot(path="shots/p2q3.png")
        print(errs); await b.close()
asyncio.run(main())
