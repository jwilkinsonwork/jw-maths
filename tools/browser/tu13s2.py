import re
import asyncio, re
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1366, "height": 900}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u13-l2.html#teacher"); await pg.wait_for_timeout(1000)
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
        print("G1 5:", await ans(0, ["5"])); print("G3 15:", await ans(2, ["15"])); print("G3 wrong:", await ans(2, ["11"]))
        await tier("Yellow"); print("Y1 7.5:", await ans(3, ["7.5"])); print("Y3 No:", await ans(5, ["No"]))
        await tier("Red"); print("R1 11:", await ans(6, ["11"])); print("R2 6:", await ans(7, ["6"]))
        await pg.click('#student .tabs button[data-sec="p2"]'); await pg.wait_for_timeout(600)
        print("G1 rhombus:", await ans(0, ["A rhombus"])); print("G2 20:", await ans(1, ["20"]))
        await tier("Yellow"); print("Y1 kite:", await ans(3, ["A kite"])); print("Y3 60:", await ans(5, ["60"]))
        await tier("Red"); print("R1 120:", await ans(6, ["120"])); print("R2 4:", await ans(7, ["4"]))
        print("problem:", await ans("Two circles of radius 5", ["20", "3", "24"], "#secs .q:has(.part)"))
        await pg.click('#student .tabs button[data-sec="explore"]'); await pg.wait_for_timeout(500)
        svg = pg.locator('#secs [data-svg]'); bb = await svg.bounding_box(); sc = bb["width"] / 520
        await pg.mouse.move(bb["x"] + 182 * sc, bb["y"] + 210 * sc); await pg.mouse.down(); await pg.mouse.move(bb["x"] + 260 * sc, bb["y"] + 210 * sc); await pg.mouse.move(bb["x"] + 338 * sc, bb["y"] + 210 * sc); await pg.mouse.up(); await pg.wait_for_timeout(200)
        print("explore (student):", (await pg.inner_text('#secs [data-fb]'))[:90])
        print("errors:", errs); await b.close()
asyncio.run(main())
