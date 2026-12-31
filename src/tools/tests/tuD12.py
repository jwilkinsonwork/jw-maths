import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1366, "height": 900}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u4-l12.html#teacher"); await pg.wait_for_timeout(1000)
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
        print("DN:", await ans(0, ["y = -5"]), "|", await ans(1, ["Yes"]), "|", await ans(2, ["#0", "4"]), "|", await ans(3, ["6"]), "| x = -5:", await ans(0, ["x = -5"]), "| > 4:", await ans(2, ["#2", "4"]))
        await pg.click('#student .tabs button[data-sec="p1"]'); await pg.wait_for_timeout(600)
        print("G:", " | ".join([await ans(i, v) for i, v in enumerate([["Yes"], ["Yes"], ["No"], ["No"], ["5"]])]), "| (1, 5) yes:", await ans(2, ["Yes"]))
        await tier("Yellow"); print("Y:", " | ".join([await ans(5 + i, v) for i, v in enumerate([["No"], ["Yes"], ["2", "5"], ["Yes"], ["#1"]])]), "| swapped intercepts:", await ans(7, ["5", "2"]), "| (2, 4):", await ans(9, ["#0"]))
        await tier("Red"); print("R:", " | ".join([await ans(10 + i, v) for i, v in enumerate([["Yes", "No"], ["3"], ["(2, 3)"], ["2"], ["4"]])]), "| (3, 2) for both:", await ans(12, ["(3, 2)"]), "| k = 8:", await ans(14, ["8"]))
        await pg.click('#student .tabs button[data-sec="p2"]'); await pg.wait_for_timeout(600)
        print("G:", " | ".join([await ans(i, v) for i, v in enumerate([["#2"], ["#0"], ["No"], ["#1"], ["(3, 0)"]])]), "| (0, 3) as middle:", await ans(1, ["#2"]), "| (0, -6):", await ans(4, ["(0, -6)"]))
        await tier("Yellow"); print("Y:", " | ".join([await ans(5 + i, v) for i, v in enumerate([["#2", "#1", "#0"], ["No"], ["(0, 4)", "(6, 0)"], ["(4, 0)"], ["#0"]])]), "| axes swapped:", await ans(7, ["(4, 0)", "(0, 6)"]))
        await tier("Red"); print("R:", " | ".join([await ans(10 + i, v) for i, v in enumerate([["(2, 4)"], ["y = -2x + 3"], ["#1"], ["(3, 4)"], ["(4, 0)", "(0, -3)"]])]), "| other form:", await ans(11, ["2x + y = 3"]), "| gradient 1:", await ans(11, ["y = x + 3"]))
        print("problem:", await ans("Speedy Cabs charge", ["Yes", "3", "City Cars"]), "| wrong:", await ans("Speedy Cabs charge", ["No", "6", "Speedy Cabs"]))
        print("errors:", errs); await b.close()
asyncio.run(main())
