import asyncio, re
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1366, "height": 900}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u10-l8.html#teacher"); await pg.wait_for_timeout(1000)
        await pg.click("button:has-text('Student: work')"); await pg.wait_for_timeout(1200)
        await pg.click("button:has-text(\"I'm the teacher\")"); await pg.wait_for_timeout(400)
        await pg.fill('#student input[placeholder="Teacher key"]', "owl"); await pg.press('#student input[placeholder="Teacher key"]', "Enter"); await pg.wait_for_timeout(1500)
        async def tier(t):
            b = pg.locator(f'#secs .tierpick:visible button:has-text("{t}")')
            if await b.count(): await b.first.click(); await pg.wait_for_timeout(200)
        async def ans(text, vals, sel="#secs .q:has(.part)"):
            card = pg.locator(sel + ":visible").nth(text) if isinstance(text, int) and not isinstance(text, bool) else pg.locator(sel + ":visible", has_text=text).first
            parts = card.locator(".part")
            for i, v in enumerate(vals):
                pt = parts.nth(i)
                if await pt.locator("input").count() == 0: await pt.locator("button", has_text=v).first.click()
                else: await pt.locator("input").fill(v)
            await card.locator("[data-check]").click(); await pg.wait_for_timeout(250)
            return await card.evaluate("q=>[...q.querySelectorAll('.res')].map(r=>(r.classList.contains('ok')?'✓':r.classList.contains('no')?'✗':'?')).join(' ')+'  '+((q.querySelector('.fb')||{}).textContent||'')")
        await pg.click('#student .tabs button[data-sec="p1"]'); await pg.wait_for_timeout(600)
        print("G1 36:", await ans("take the bus?", ["36"]))
        print("G3 80:", await ans("How many Year 7 students are there", ["80"]))
        print("G3 wrong 70:", await ans("How many Year 7 students are there", ["70"]))
        await tier("Yellow"); print("Y1 18:", await ans("13, ? and 9", ["18"]))
        print("Y3 120:", await ans("do not come by car", ["120"]))
        await tier("Red"); print("R3 45,15:", await ans("percentage points", ["45", "15"]))
        await pg.click('#student .tabs button[data-sec="p2"]'); await pg.wait_for_timeout(600)
        print("G1 2:", await ans("chose football", ["2"]))
        await tier("Yellow"); print("Y2 35:", await ans("Year 9 students have an Android", ["35"]))
        await tier("Red"); print("R1 No:", await ans("Mo says", ["No"]))
        print("R3 50,30:", await ans("grand total of 90", ["50", "30"]))
        print("problem:", await ans("zoo or the museum", ["20", "55", "40"], "#secs .q"))
        await pg.click('#student .tabs button[data-sec="explore"]'); await pg.wait_for_timeout(600)
        before = await pg.inner_text('#secs [data-stat]')
        await pg.locator('#secs [data-cards] button').first.click(); await pg.wait_for_timeout(150)
        mid = await pg.inner_text('#secs [data-stat]')
        await pg.click('#secs [data-all]'); await pg.wait_for_timeout(150)
        print("explore:", before, "->", mid, "->", await pg.inner_text('#secs [data-stat]'))
        print("errors:", errs); await b.close()
asyncio.run(main())
