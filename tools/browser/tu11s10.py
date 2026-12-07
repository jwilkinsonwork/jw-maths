import re
import asyncio, re
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1366, "height": 900}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u11-l10.html#teacher"); await pg.wait_for_timeout(1000)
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
        print("G3 140:", await ans("Find each interior angle of the regular nonagon", ["140"]))
        print("G3 wrong 40:", await ans("Find each interior angle of the regular nonagon", ["40"]))
        await tier("Yellow"); print("Y3 120:", await ans("Find the mean angle", ["120"]))
        await tier("Red"); print("R2 10:", await ans("mean interior angle", ["10"]))
        print("R3 12:", await ans("5 times", ["12"]))
        await pg.click('#student .tabs button[data-sec="p2"]'); await pg.wait_for_timeout(600)
        print("G1 12:", await ans("How many sides does it have", ["12"]))
        await tier("Yellow"); print("Y2 15:", await ans("156", ["15"]))
        await tier("Red"); print("R1 choice:", await ans("145", [re.compile("No: 360")]))
        print("R2 9:", await ans("7x", ["9"]))
        print("problem:", await ans("square, a regular hexagon", ["120", "150", "360"], "#secs .q:has(.part)"))
        await pg.click('#student .tabs button[data-sec="explore"]'); await pg.wait_for_timeout(600)
        await pg.click('#secs [data-d="1"]'); await pg.wait_for_timeout(150)
        print("explore:", (await pg.inner_text('#secs [data-why]')).replace("\n", " ")[:220])
        print("errors:", errs); await b.close()
asyncio.run(main())
