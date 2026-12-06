import asyncio, re
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1366, "height": 900}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u11-l5.html#teacher"); await pg.wait_for_timeout(1000)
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
        print("G1 4:", await ans("How many internal triangles does the hexagon", ["4"]))
        print("G1 wrong 6:", await ans("How many internal triangles does the hexagon", ["6"]))
        await tier("Yellow"); print("Y2 270:", await ans("Find the sixth angle", ["270"]))
        print("Y3 710:", await ans("Could they be", ["710"]))
        await tier("Red"); print("R1 No:", await ans("Mo says", ["No"]))
        print("R3 135:", await ans("regular octagon", ["135"]))
        await pg.click('#student .tabs button[data-sec="p2"]'); await pg.wait_for_timeout(600)
        print("G2 Yes:", await ans("reflex angle s an interior", ["Yes"]))
        await tier("Yellow"); print("Y1 240:", await ans("Find s", ["240"]))
        await tier("Red"); print("R3 No:", await ans("three reflex", ["No"]))
        print("problem:", await ans("dart is a concave", ["360", "216", "144"], "#secs .q:has(.part)"))
        await pg.click('#student .tabs button[data-sec="explore"]'); await pg.wait_for_timeout(600)
        before = await pg.inner_text('#secs [data-why]')
        circ = pg.locator('#secs [data-g] svg circle').nth(3); cb = await circ.bounding_box()
        await pg.mouse.move(cb["x"] + cb["width"] / 2, cb["y"] + cb["height"] / 2); await pg.mouse.down()
        for k in range(8): await pg.mouse.move(cb["x"] - 12 * k, cb["y"] + 10 * k); await pg.wait_for_timeout(30)
        await pg.mouse.up(); after = await pg.inner_text('#secs [data-why]')
        print("drag changed:", before != after, "| still 720:", "720°" in after, "|", after.split("\n")[-1][:50])
        print("errors:", errs); await b.close()
asyncio.run(main())
