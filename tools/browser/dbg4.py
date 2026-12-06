import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1366, "height": 900}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u10-l4.html#teacher"); await pg.wait_for_timeout(1000)
        await pg.click("button:has-text('Student: work')"); await pg.wait_for_timeout(1200)
        await pg.click("button:has-text(\"I'm the teacher\")"); await pg.wait_for_timeout(400)
        await pg.fill('#student input[placeholder="Teacher key"]', "owl"); await pg.press('#student input[placeholder="Teacher key"]', "Enter"); await pg.wait_for_timeout(1500)
        async def tier(t):
            b = pg.locator(f'#secs .tierpick:visible button:has-text("{t}")')
            if await b.count(): await b.first.click(); await pg.wait_for_timeout(200)
        async def ans(text, vals, sel="#secs .q"):
            card = pg.locator(sel + ":visible", has_text=text).first
            parts = card.locator(".part")
            for i, v in enumerate(vals):
                pt = parts.nth(i)
                if await pt.locator("input").count() == 0: await pt.locator("button", has_text=v).first.click()
                else: await pt.locator("input").fill(v)
            await card.locator("[data-check]").click(); await pg.wait_for_timeout(250)
            return await card.evaluate("q=>[...q.querySelectorAll('.res')].map(r=>(r.classList.contains('ok')?'✓':r.classList.contains('no')?'✗':'?')).join(' ')+'  '+((q.querySelector('.fb')||{}).textContent||'')")
        await pg.click('#student .tabs button[data-sec="p1"]'); await pg.wait_for_timeout(600)
        print("G1 5,4:", await ans("How many crosses are above line B", ["5", "4"]))
        print(await pg.evaluate("[...document.querySelectorAll('#secs .q')].filter(q=>q.offsetParent && q.innerText.includes('mean point')).map(q=>q.dataset.key+' '+q.querySelectorAll('.part').length+' '+q.querySelector('.part').outerHTML.slice(0,160))"))
        return
        print("G3 5,10:", await ans("Find the mean point of", ["5", "10"]))
        await tier("Yellow"); print("Y1 B:", await ans("Which line, A or B", ["B"]))
        await tier("Red"); print("R2 60:", await ans("passes through the mean point", ["60"]))
        await pg.click('#student .tabs button[data-sec="p2"]'); await pg.wait_for_timeout(600)
        await tier("Yellow"); print("Y2 11,B:", await ans("Line A's total distance is 15", ["11", "Line B"]))
        await tier("Red"); print("R1 20:", await ans("A line of best fit passes through", ["20"]))
        print("problem:", await ans("Ella drew line A", ["Line B", "4", "28"], "#secs .q"))
        await pg.click('#student .tabs button[data-sec="explore"]'); await pg.wait_for_timeout(600)
        before = await pg.inner_text('#secs [data-stat]')
        h = pg.locator('#secs [data-h="a"]'); bb = await h.bounding_box()
        await pg.mouse.move(bb["x"] + bb["width"]/2, bb["y"] + bb["height"]/2); await pg.mouse.down()
        for k in range(8): await pg.mouse.move(bb["x"] + 10, bb["y"] - 15 * k); await pg.wait_for_timeout(30)
        await pg.mouse.up(); print("drag:", before, "->", await pg.inner_text('#secs [data-stat]'))
        print("errors:", errs); await b.close()
asyncio.run(main())
