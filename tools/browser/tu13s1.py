import re
import asyncio, re
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1366, "height": 900}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u13-l1.html#teacher"); await pg.wait_for_timeout(1000)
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
        print("G1 radius:", await ans(0, ["A radius"])); print("G2 diameter:", await ans(1, ["A diameter"])); print("G3 wrong:", await ans(2, ["A tangent"]))
        await tier("Yellow"); print("Y2 11.5:", await ans(4, ["11.5"])); print("Y3 No:", await ans(5, ["No"]))
        await tier("Red"); print("R1 4:", await ans(6, ["4"])); print("R3 5:", await ans(8, ["5"]))
        await pg.click('#student .tabs button[data-sec="p2"]'); await pg.wait_for_timeout(600)
        print("G1 OA OB:", await ans(0, ["OA and OB"])); print("G2 65:", await ans(1, ["65"]))
        await tier("Yellow"); print("Y2 130:", await ans(4, ["130"])); print("Y3 7:", await ans(5, ["7"]))
        await tier("Red"); print("R1 30:", await ans(6, ["30"])); print("R3 75:", await ans(8, ["75"]))
        print("problem:", await ans("Seven circles", ["4", "24", "6"], "#secs .q:has(.part)"))
        await pg.click('#student .tabs button[data-sec="explore"]'); await pg.wait_for_timeout(500)
        svg = pg.locator('#secs [data-svg]'); bb = await svg.bounding_box(); sc = bb["width"] / 420
        await pg.mouse.move(bb["x"] + 210 * sc, bb["y"] + 210 * sc); await pg.mouse.down(); await pg.mouse.move(bb["x"] + 300 * sc, bb["y"] + 150 * sc); await pg.mouse.move(bb["x"] + 370 * sc, bb["y"] + 210 * sc); await pg.mouse.up(); await pg.wait_for_timeout(200)
        print("explore (student):", (await pg.inner_text('#secs [data-fb]'))[:90])
        print("errors:", errs); await b.close()
asyncio.run(main())
