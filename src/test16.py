import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg = await b.new_page(viewport={"width":1100,"height":1000}); errs=[]
        pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
        await pg.goto("file:///home/claude/web/out_l9.html#student"); await pg.wait_for_timeout(800)
        await pg.click(".tabs button[data-sec=p1]"); await pg.wait_for_timeout(300)
        sel = "div[data-tier=green] > div:nth-of-type(3) .q"
        q = await pg.query_selector(sel); ins = await q.query_selector_all("input")
        await ins[0].fill("3"); await (await q.query_selector("button[data-val=true]")).click()
        for _ in range(2): await (await q.query_selector("[data-check]")).click()
        print("2 wrong:", repr(await pg.inner_text(sel + " .wrongs")), "| hint visible:", await pg.is_visible(sel + " .hint"))
        await ins[0].fill("4"); await (await q.query_selector("[data-check]")).click(); await pg.wait_for_timeout(100)
        print("now correct:", repr(await pg.inner_text(sel + " .wrongs")), "| fb:", await pg.inner_text(sel + " .fb"), "| hint visible:", await pg.is_visible(sel + " .hint"))
        await pg.locator(sel).screenshot(path="shots/correct_after_wrong.png")
        print(errs); await b.close()
asyncio.run(main())
