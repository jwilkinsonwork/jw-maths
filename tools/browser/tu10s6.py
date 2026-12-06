import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1366, "height": 900}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u10-l6.html#teacher"); await pg.wait_for_timeout(1000)
        await pg.click("button:has-text('Student: work')"); await pg.wait_for_timeout(1200)
        await pg.click("button:has-text(\"I'm the teacher\")"); await pg.wait_for_timeout(400)
        await pg.fill('#student input[placeholder="Teacher key"]', "owl"); await pg.press('#student input[placeholder="Teacher key"]', "Enter"); await pg.wait_for_timeout(1500)
        async def tier(t):
            b = pg.locator(f'#secs .tierpick:visible button:has-text("{t}")')
            if await b.count(): await b.first.click(); await pg.wait_for_timeout(200)
        async def ans(text, vals, sel="#secs .q:has(.part)"):
            card = pg.locator(sel + ":visible").nth(text) if isinstance(text, int) else pg.locator(sel + ":visible", has_text=text).first
            parts = card.locator(".part")
            for i, v in enumerate(vals):
                pt = parts.nth(i)
                if await pt.locator("input").count() == 0: await pt.locator("button", has_text=v).first.click()
                else: await pt.locator("input").fill(v)
            await card.locator("[data-check]").click(); await pg.wait_for_timeout(250)
            return await card.evaluate("q=>[...q.querySelectorAll('.res')].map(r=>(r.classList.contains('ok')?'✓':r.classList.contains('no')?'✗':'?')).join(' ')+'  '+((q.querySelector('.fb')||{}).textContent||'')")
        await pg.click('#student .tabs button[data-sec="p1"]'); await pg.wait_for_timeout(600)
        print("G1 5:", await ans("Which position in order", ["5"]))
        print("G3 25:", await ans(2, ["25"]))
        print("G3 wrong 30:", await ans(2, ["30"]))
        await tier("Yellow"); print("Y1 4.5,6.5:", await ans("Find the median of the", ["4.5", "6.5"]))
        print("Y2 No:", await ans("there must be a cross", ["No"]))
        await tier("Red"); print("R2 35:", await ans("is added", ["35"]))
        await pg.click('#student .tabs button[data-sec="p2"]'); await pg.wait_for_timeout(600)
        print("G1 10,2:", await ans("and the smallest", ["10", "2"]))
        await tier("Yellow"); print("Y3 8:", await ans("in order. The median", ["8"]))
        await tier("Red"); print("R3 No:", await ans("Does one cause the other", ["No"]))
        print("problem:", await ans("100 metres", ["15.5", "1.8", "15.75"], "#secs .q"))
        await pg.click('#student .tabs button[data-sec="explore"]'); await pg.wait_for_timeout(600)
        before = await pg.inner_text('#secs [data-stat]')
        g = pg.locator('#secs [data-g] svg'); bb = await g.bounding_box()
        await pg.mouse.click(bb["x"] + bb["width"] * 0.5, bb["y"] + bb["height"] * 0.3); await pg.wait_for_timeout(200)
        print("tap:", before, "->", await pg.inner_text('#secs [data-stat]'), "| slide still explore:", await pg.locator('#student .tabs button[data-sec="explore"].on, #student .tabs button[data-sec="explore"][aria-selected="true"]').count())
        print("errors:", errs); await b.close()
asyncio.run(main())
