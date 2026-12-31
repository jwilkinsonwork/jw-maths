import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1366, "height": 900}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u4-l1.html#teacher"); await pg.wait_for_timeout(1000)
        await pg.click("button:has-text('Student: work')"); await pg.wait_for_timeout(1200)
        await pg.click("button:has-text(\"I'm the teacher\")"); await pg.wait_for_timeout(400)
        await pg.fill('#student input[placeholder="Teacher key"]', "owl12345"); await pg.press('#student input[placeholder="Teacher key"]', "Enter"); await pg.wait_for_timeout(1500)
        async def tier(t):
            b = pg.locator(f'#secs .tierpick:visible button:has-text("{t}")')
            if await b.count(): await b.first.click(); await pg.wait_for_timeout(200)
        async def ans(text, vals, sel="#secs .q:has(.part)"):
            card = pg.locator(sel + ":visible").nth(text) if isinstance(text, int) and not isinstance(text, bool) else pg.locator(sel + ":visible", has_text=text).first
            parts = card.locator(".part")
            for i, v in enumerate(vals):
                pt = parts.nth(i)
                if await pt.locator("input").count() == 0:
                    if v.startswith("#"): await pt.locator("button").nth(int(v[1:])).click()
                    else: await pt.locator("button", has_text=v).first.click()
                else: await pt.locator("input").fill(v)
            await card.locator("[data-check]").click(); await pg.wait_for_timeout(250)
            return await card.evaluate("q=>[...q.querySelectorAll('.res')].map(r=>(r.classList.contains('ok')?'✓':r.classList.contains('no')?'✗':'?')).join(' ')+'  '+((q.querySelector('.fb')||{}).textContent||'')")
        await pg.click('#student .tabs button[data-sec="donow"]'); await pg.wait_for_timeout(500)
        print("DN:", await ans(0, ["<", "3"]), "|", await ans(1, ["≤", "5"]), "|", await ans(2, ["4"]), "|", await ans(3, ["(5, 5)"]))
        await pg.click('#student .tabs button[data-sec="p1"]'); await pg.wait_for_timeout(600)
        print("G:", " | ".join([await ans(i, v) for i, v in enumerate([["(3, 2)"], ["(−4, 1)"], ["(-2,-3)"], ["(5, −4)"], ["#1", "(0, −2)"]])]), "| wrong:", await ans(1, ["(1, −4)"]))
        await tier("Yellow"); print("Y:", " | ".join([await ans(5 + i, v) for i, v in enumerate([["(−3, 3)"], ["(−1, −2)"], ["#2"], ["(7, 1)"], ["7"]])]))
        await tier("Red"); print("R:", " | ".join([await ans(10 + i, v) for i, v in enumerate([["(1, 4)"], ["(−2, −1)"], ["3"], ["(−1, −1)"], ["(2, −2)", "#3"]])]))
        await pg.click('#student .tabs button[data-sec="p2"]'); await pg.wait_for_timeout(600)
        print("G:", " | ".join([await ans(i, v) for i, v in enumerate([["(3, 4)"], ["(0, −2) and (5, −2)"], ["#3"], ["(3, 4), (9, −2)"], ["6"]])]), "| wrong:", await ans(0, ["(3, 1)"]), "|", await ans(1, ["(0, −2)"]))
        await tier("Yellow"); print("Y:", " | ".join([await ans(5 + i, v) for i, v in enumerate([["(0, 3) and (−5, −2)"], ["(−3, 7)"], ["(2, 4) (−1, −2)"], ["#0"], ["7"]])]))
        await tier("Red"); print("R:", " | ".join([await ans(10 + i, v) for i, v in enumerate([["(1, 2)"], ["(−4, −4)"], ["6"], ["23"], ["(2, 0)"]])]))
        print("problem:", await ans("treasure", ["(0, 6), (1, 5), (2, 4)", "(0, 2), (1, 3), (2, 4)", "(2, 4)"]), "| wrong:", await ans("treasure", ["(0, 6), (1, 5), (2, 3)", "(0, 2), (1, 3), (2, 4)", "(4, 2)"]))
        print("errors:", errs); await b.close()
asyncio.run(main())
