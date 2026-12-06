import asyncio, re
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1366, "height": 900}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u11-l3.html#teacher"); await pg.wait_for_timeout(1000)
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
        print("G1 45:", await ans("Find angle BCA", ["45"]))
        print("G1 wrong 50:", await ans("Find angle BCA", ["50"]))
        print("G3 2:", await ans("How many triangles", ["2"]))
        await tier("Yellow"); print("Y1 85:", await ans("whole interior angle at A", ["85"]))
        print("Y3 72:", await ans("regular pentagon", ["72"]))
        await tier("Red"); print("R1 360:", await ans("four interior angles", ["360"]))
        print("R3 No:", await ans("Is angle BAC", ["No"]))
        await pg.click('#student .tabs button[data-sec="p2"]'); await pg.wait_for_timeout(600)
        print("G2 50:", await ans(1, ["50"]))
        await tier("Yellow"); print("Y3 36:", await ans("A quadrilateral has angles", ["36"]))
        await tier("Red"); print("R3 540:", await ans("pentagon is split", ["540"]))
        print("problem:", await ans("kite", ["35", "55", "90"], "#secs .q"))
        await pg.click('#student .tabs button[data-sec="explore"]'); await pg.wait_for_timeout(600)
        before = await pg.inner_text('#secs [data-why]')
        await pg.click('#secs [data-sh="Hexagon"]'); await pg.wait_for_timeout(150); await pg.click('#secs [data-v="2"]'); await pg.wait_for_timeout(150)
        print("explore:", before[:30], "->", (await pg.inner_text('#secs [data-why]'))[:40])
        print("errors:", errs); await b.close()
asyncio.run(main())
