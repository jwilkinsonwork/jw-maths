import re
import asyncio, re
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1366, "height": 900}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u13-l3.html#teacher"); await pg.wait_for_timeout(1000)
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
        print("G1 8:", await ans(0, ["8"])); print("G2 25.1:", await ans(1, ["25.1"])); print("G2 3.14 25.12:", await ans(1, ["25.12"])); print("G2 wrong:", await ans(1, ["24"]))
        await tier("Yellow"); print("Y1 47.1:", await ans(3, ["47.1"])); print("Y2 56.5:", await ans(4, ["56.5"])); print("Y2 3.14 56.52:", await ans(4, ["56.52"]))
        await tier("Red"); print("R1 12.7:", await ans(6, ["12.7"])); print("R3 18.8:", await ans(8, ["18.8"]))
        await pg.click('#student .tabs button[data-sec="p2"]'); await pg.wait_for_timeout(600)
        print("G1 15.7:", await ans(0, ["15.7"])); print("G3 25.7:", await ans(2, ["25.7"]))
        await tier("Yellow"); print("Y1 22.0:", await ans(3, ["22.0"])); print("Y1 22:", await ans(3, ["22"])); print("Y2 15.4:", await ans(4, ["15.4"]))
        await tier("Red"); print("R1 28.6:", await ans(6, ["28.6"])); print("R3 51.4:", await ans(8, ["51.4"]))
        print("problem:", await ans("bike wheel has diameter", ["70", "219.9", "45"], "#secs .q:has(.part)"))
        await pg.click('#student .tabs button[data-sec="explore"]'); await pg.wait_for_timeout(500)
        xy = await pg.evaluate("()=>{const s=document.querySelector('#secs [data-svg]'),m=s.getScreenCTM(),p=s.createSVGPoint();p.x=50;p.y=151;const q=p.matrixTransform(m);return [q.x,q.y,m.a]}")
        await pg.mouse.move(xy[0], xy[1]); await pg.mouse.down()
        for k in range(1, 13): await pg.mouse.move(xy[0] + 4 * 3.14159 * 37 * xy[2] * k / 12, xy[1])
        await pg.mouse.up(); await pg.wait_for_timeout(200)
        print("explore (student):", (await pg.inner_text('#secs [data-fb]'))[:90])
        print("errors:", errs); await b.close()
asyncio.run(main())
