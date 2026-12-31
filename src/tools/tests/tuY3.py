import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1366, "height": 900}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_y7-u1-l3.html#teacher"); await pg.wait_for_timeout(1000)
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
        print("DN:", await ans(0, ["2,536"]), "|", await ans(1, ["532"]), "|", await ans(2, ["0.7"]), "|", await ans(3, ["3600"]), "| 7 for 0.7:", await ans(2, ["7"]))
        await pg.click('#student .tabs button[data-sec="p1"]'); await pg.wait_for_timeout(600)
        print("G:", " | ".join([await ans(i, v) for i, v in enumerate([["0.6"], ["2.47"], ["10"], ["0.05"], ["7.03"]])]), "| 6:", await ans(0, ["6"]), "| 7.3 for 7.03:", await ans(4, ["7.3"]))
        await tier("Yellow"); print("Y:", " | ".join([await ans(5 + i, v) for i, v in enumerate([["0.009"], ["23.057"], ["6", "0", "0.09", "0.004"], ["7"], ["100"]])]), "| 23.57:", await ans(6, ["23.57"]), "| 9 thousandths as 0.09:", await ans(5, ["0.09"]))
        await tier("Red"); print("R:", " | ".join([await ans(10 + i, v) for i, v in enumerate([["85.20"], ["No", "70"], ["4.62"], ["0.6"], ["430"]])]), "| 85.2:", await ans(10, ["85.2"]), "| Yes:", await ans(11, ["Yes", "70"]), "| 3.1512:", await ans(12, ["3.1512"]))
        await pg.click('#student .tabs button[data-sec="p2"]'); await pg.wait_for_timeout(600)
        print("G:", " | ".join([await ans(i, v) for i, v in enumerate([["5.9"], ["1", "3"], ["7.5"], ["7.83"], ["5.2"]])]), "| 6.15 (no carry):", await ans(2, ["6.15"]))
        await tier("Yellow"); print("Y:", " | ".join([await ans(5 + i, v) for i, v in enumerate([["10.55"], ["19.98"], ["3.77"], ["4.63"], ["3.52"]])]), "| 7.11 (right-hand digits):", await ans(6, ["7.11"]), "| 4.48 (kept the .48):", await ans(9, ["4.48"]))
        await tier("Red"); print("R:", " | ".join([await ans(10 + i, v) for i, v in enumerate([["6"], ["17.98"], ["1.55"], ["5.63"], ["7.05"]])]), "| 3.94:", await ans(11, ["3.94"]), "| 2.55:", await ans(12, ["2.55"]))
        print("problem:", await ans("relay team", ["52.3", "Yes", "0.3"]), "| 52.30:", await ans("relay team", ["52.30", "Yes", "0.30"]), "| wrong:", await ans("relay team", ["52.2", "No", "0.4"]))
        print("errors:", errs); await b.close()
asyncio.run(main())
