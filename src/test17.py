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
        async def solve(wrong_first):
            sol = await pg.evaluate("(() => { const st = state['a0-green-2']; return st.ver ? SIM.make('0-green-2', st.ver).parts : CHECKS.activity[0].green[2]; })()")
            q = await pg.query_selector(sel); ins = await q.query_selector_all("input")
            if wrong_first:
                await ins[0].fill("99"); await (await q.query_selector(f"button[data-val={'true' if sol[1]['v'] else 'false'}]")).click(); await (await q.query_selector("[data-check]")).click()
            await ins[0].fill(str(sol[0]['v'])); await (await q.query_selector(f"button[data-val={'true' if sol[1]['v'] else 'false'}]")).click()
            await (await q.query_selector("[data-check]")).click(); await pg.wait_for_timeout(80)
            return await pg.inner_text(sel + " .wrongs"), await pg.inner_text(sel + " [data-new]"), await pg.is_visible(sel + " [data-new]")
        print("v1 first try:", await solve(False))
        await pg.click(sel + " [data-new]"); await pg.wait_for_timeout(150)
        print("v2 text:", (await pg.inner_text(sel + " .qt"))[:50].replace("\n"," "))
        print("v2 after 1 wrong:", await solve(True))
        await pg.click(sel + " [data-new]"); await pg.wait_for_timeout(150)
        await pg.screenshot(path="shots/more_practice.png", full_page=False)
        await pg.click(".tabs button[data-sec=handin]"); await pg.wait_for_timeout(200)
        rows = await pg.inner_text(".htable tbody"); print([r for r in rows.split("\n") if "Activity Q3" in r and "Part 1" in r])
        print("errors:", errs); await b.close()
asyncio.run(main())
