import asyncio, re
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1366, "height": 900}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u11-l1.html#teacher"); await pg.wait_for_timeout(1000)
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
        await pg.screenshot(path='/tmp/bu/u11s1.png'); await pg.click('#student .tabs button[data-sec="p1"]', timeout=5000); await pg.wait_for_timeout(600)
        print("G1 4:", await ans("How many of the shapes are polygons", ["4"]))
        print("G1 wrong 5:", await ans("How many of the shapes are polygons", ["5"]))
        print("G3 Octagon:", await ans("What is it called", ["Octagon"]))
        await tier("Yellow"); print("Y1 closed:", await ans("Why is shape C", ["It isn't closed"]))
        print("Y3 18:", await ans("total number of sides", ["18"]))
        await tier("Red"); print("R1 8:", await ans("perimeter of 56", ["8"]))
        print("R3 10:", await ans("Two hexagons", ["10"]))
        await pg.click('#student .tabs button[data-sec="p2"]'); await pg.wait_for_timeout(600)
        print("G1 3:", await ans("How many of the shapes are regular", ["3"]))
        await tier("Yellow"); print("Y1 angles:", await ans("Why is it not regular", ["Its angles are not all equal"]))
        await tier("Red"); print("R3 9:", await ans("hexagon have altogether", ["9"]))
        print("problem:", await ans("L shape have", ["6", "1", "Concave"], "#secs .q"))
        await pg.click('#student .tabs button[data-sec="explore"]'); await pg.wait_for_timeout(600)
        before = await pg.inner_text('#secs [data-why]')
        await pg.click('#secs [data-clr]'); g = pg.locator('#secs [data-g] svg'); bb = await g.bounding_box()
        for fx, fy in [(0.2, 0.8), (0.7, 0.8), (0.45, 0.2)]: await pg.mouse.click(bb["x"] + bb["width"] * fx, bb["y"] + bb["height"] * fy); await pg.wait_for_timeout(80)
        await pg.click('#secs [data-close]'); await pg.wait_for_timeout(150)
        print("explore:", before[:20], "->", (await pg.inner_text('#secs [data-why]'))[:40])
        print("errors:", errs); await b.close()
asyncio.run(main())
