import re
import asyncio, re
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1366, "height": 900}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u12-l6.html#teacher"); await pg.wait_for_timeout(1000)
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
        print("G1 120:", await ans(0, ["120"])); print("G2 240:", await ans(1, ["240"])); print("G2 wrong:", await ans(1, ["60"]))
        await tier("Yellow"); print("Y2 165:", await ans(4, ["165"])); print("Y3 No:", await ans(5, ["No"]))
        await tier("Red"); print("R1 60 240:", await ans(6, ["60", "240"])); print("R3 90:", await ans(8, ["90"]))
        await pg.click('#student .tabs button[data-sec="p2"]'); await pg.wait_for_timeout(600)
        print("G1 220:", await ans(0, ["220"])); print("G3 60:", await ans(2, ["60"]))
        await tier("Yellow"); print("Y1 150:", await ans(3, ["150"])); print("Y3 95:", await ans(5, ["95"]))
        await tier("Red"); print("R2 60 240:", await ans(7, ["60", "240"])); print("R3 230:", await ans(8, ["230"]))
        print("problem:", await ans("C from B", ["100", "310", "130"], "#secs .q:has(.part)"))
        await pg.click('#student .tabs button[data-sec="explore"]'); await pg.wait_for_timeout(600)
        for _ in range(4): await pg.click('#secs [data-d="30"]'); await pg.click('#secs [data-rec]'); await pg.wait_for_timeout(60)
        print("explore:", (await pg.inner_text('#secs [data-why]')).replace("\n", " ")[:200])
        print("errors:", errs); await b.close()
asyncio.run(main())
