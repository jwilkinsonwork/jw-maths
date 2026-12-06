import asyncio, re
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1366, "height": 900}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u11-l2.html#teacher"); await pg.wait_for_timeout(1000)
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
        print("G1 2:", await ans("How many of the marked angles", ["2"]))
        print("G2 70:", await ans("50° and 60°", ["70"]))
        print("G2 wrong 80:", await ans("50° and 60°", ["80"]))
        await tier("Yellow"); print("Y1 No:", await ans("Is angle e", ["No"]))
        print("Y3 280:", await ans("reflex angle r", ["280"]))
        await tier("Red"); print("R1 125:", await ans("What is angle e", ["125"]))
        print("R3 45:", await ans("also isosceles", ["45"]))
        await pg.click('#student .tabs button[data-sec="p2"]'); await pg.wait_for_timeout(600)
        print("G3 35:", await ans(2, ["35"]))
        await tier("Yellow"); print("Y3 36:", await ans("2 : 3 : 5", ["36"]))
        await tier("Red"); print("R3 120:", await ans("1 : 1 : 4", ["120"]))
        print("problem:", await ans("roof", ["5", "36", "108"], "#secs .q"))
        await pg.click('#student .tabs button[data-sec="explore"]'); await pg.wait_for_timeout(600)
        before = await pg.inner_text('#secs [data-why]')
        g = pg.locator('#secs [data-g] svg'); bb = await g.bounding_box()
        circ = pg.locator('#secs [data-g] svg circle').nth(2); cb = await circ.bounding_box()
        await pg.mouse.move(cb["x"] + cb["width"] / 2, cb["y"] + cb["height"] / 2); await pg.mouse.down()
        for k in range(6): await pg.mouse.move(cb["x"] + 8 * k, cb["y"] + 4 * k); await pg.wait_for_timeout(30)
        await pg.mouse.up(); print("drag:", before[16:60].replace("\n", " "), "->", (await pg.inner_text('#secs [data-why]'))[16:60].replace("\n", " "))
        print("errors:", errs); await b.close()
asyncio.run(main())
