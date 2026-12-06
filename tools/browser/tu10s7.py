import asyncio, re
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1366, "height": 900}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u10-l7.html#teacher"); await pg.wait_for_timeout(1000)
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
        print("G1 Uphill:", await ans(0, ["Uphill"]))
        print("G3 2:", await ans(2, ["2"]))
        print("G3 wrong 20:", await ans(2, ["20"]))
        await tier("Yellow"); print("Y1 5:", await ans(re.compile(r"go down\?"), ["5"]))
        print("Y3 2:", await ans("from one cross", ["2"]))
        await tier("Red"); print("R2 100:", await ans("people visited", ["100"]))
        print("R3:", await ans("must be true", ["tends to go down"]))
        await pg.click('#student .tabs button[data-sec="p2"]'); await pg.wait_for_timeout(600)
        print("G2 No:", await ans(1, ["No"]))
        print("G3 11:", await ans(2, ["11"]))
        await tier("Yellow"); print("Y1 Hot:", await ans("third variable", ["Hot weather"]))
        await tier("Red"); print("R1 3:", await ans("every 20 cm", ["3"]))
        print("problem:", await ans("café owner", ["5", "90", "No"], "#secs .q"))
        await pg.click('#student .tabs button[data-sec="explore"]'); await pg.wait_for_timeout(600)
        before = await pg.inner_text('#secs [data-why]')
        await pg.check('#secs [data-only]'); await pg.wait_for_timeout(200)
        print("toggle:", before[:30], "->", (await pg.inner_text('#secs [data-why]'))[:30])
        print("errors:", errs); await b.close()
asyncio.run(main())
