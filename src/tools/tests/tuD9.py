import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1366, "height": 900}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u4-l9.html#teacher"); await pg.wait_for_timeout(1000)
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
        print("DN:", await ans(0, ["Yes"]), "|", await ans(1, ["#1"]), "|", await ans(2, ["4"]), "|", await ans(3, ["-1"]))
        await pg.click('#student .tabs button[data-sec="p1"]'); await pg.wait_for_timeout(600)
        print("G:", " | ".join([await ans(i, v) for i, v in enumerate([["Yes"], ["No"], ["No"], ["7"], ["Yes"]])]), "| wrong:", await ans(1, ["Yes"]))
        await tier("Yellow"); print("Y:", " | ".join([await ans(5 + i, v) for i, v in enumerate([["#1"], ["No"], ["1/2"], ["Yes"], ["Yes"]])]), "| 0.5:", await ans(7, ["0.5"]))
        await tier("Red"); print("R:", " | ".join([await ans(10 + i, v) for i, v in enumerate([["y = -3x + 1"], ["-2"], ["#2"], ["5"], ["Yes"]])]), "| wrong:", await ans(12, ["#0"]))
        await pg.click('#student .tabs button[data-sec="p2"]'); await pg.wait_for_timeout(600)
        print("G:", " | ".join([await ans(i, v) for i, v in enumerate([["-1/2"], ["Yes"], ["1/3"], ["No"], ["-4/3"]])]), "| sign:", await ans(0, ["1/2"]), "| 0.33:", await ans(2, ["0.33"]))
        await tier("Yellow"); print("Y:", " | ".join([await ans(5 + i, v) for i, v in enumerate([["3/2"], ["Yes"], ["No"], ["-0.5"], ["#2"]])]), "| wrong:", await ans(5, ["-3/2"]), "| 1.5:", await ans(5, ["1.5"]))
        await tier("Red"); print("R:", " | ".join([await ans(10 + i, v) for i, v in enumerate([["No"], ["y = -2x + 3"], ["2/3"], ["7"], ["-1/2"]])]), "| eq form:", await ans(11, ["y = 3 - 2x"]), "| wrong eq:", await ans(11, ["y = 2x + 3"]))
        print("problem:", await ans("zebra", ["1/2", "-1", "No", "-2"]), "| wrong:", await ans("zebra", ["2", "1", "Yes", "2"]))
        print("errors:", errs); await b.close()
asyncio.run(main())
