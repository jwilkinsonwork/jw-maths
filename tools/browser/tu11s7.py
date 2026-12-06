import re
import asyncio, re
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1366, "height": 900}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u11-l7.html#teacher"); await pg.wait_for_timeout(1000)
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
        print("G1 7:", await ans("heptagon is split from a point inside. How many", ["7"]))
        print("G1 wrong 5:", await ans("heptagon is split from a point inside. How many", ["5"]))
        await tier("Yellow"); print("Y1 900:", await ans("heptagon's angle sum", ["900"]))
        print("Y3 1620:", await ans("A decagon is split from a point on one side", ["1620"]))
        await tier("Red"); print("R1 2340:", await ans("into 15 triangles", ["2340"]))
        print("R3 choice:", await ans("using the point-inside method", [re.compile(r"360")]))
        await pg.click('#student .tabs button[data-sec="p2"]'); await pg.wait_for_timeout(600)
        print("G1 7:", await ans("shape B, the crown", ["7"]))
        await tier("Yellow"); print("Y2 1800:", await ans("the plus sign", ["1800"]))
        await tier("Red"); print("R2 10:", await ans("3240", ["10"]))
        print("R3 choice:", await ans("angle sum of a star with", [re.compile(r"360\D+360")]))
        print("problem:", await ans("badge is a star", ["16", "2520", "270"], "#secs .q:has(.part)"))
        await pg.click('#student .tabs button[data-sec="explore"]'); await pg.wait_for_timeout(600)
        await pg.click('#secs [data-n="8"]'); await pg.wait_for_timeout(100); await pg.click('#secs [data-h="side"]'); await pg.wait_for_timeout(150)
        print("explore 8 side:", (await pg.inner_text('#secs [data-why]')).replace("\n", " ")[:220])
        print("errors:", errs); await b.close()
asyncio.run(main())
