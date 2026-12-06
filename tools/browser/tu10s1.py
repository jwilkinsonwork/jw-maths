import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1366, "height": 900}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u10-l1.html#teacher"); await pg.wait_for_timeout(1000)
        await pg.click("button:has-text('Student: work')"); await pg.wait_for_timeout(1200)
        await pg.click("button:has-text(\"I'm the teacher\")"); await pg.wait_for_timeout(400)
        await pg.fill('#student input[placeholder="Teacher key"]', "owl"); await pg.press('#student input[placeholder="Teacher key"]', "Enter"); await pg.wait_for_timeout(1500)
        async def tier(t):
            if await pg.locator(f'#secs .tierpick button:has-text("{t}")').count(): await pg.click(f'#secs .tierpick button:has-text("{t}")'); await pg.wait_for_timeout(200)
        async def ans(text, vals, sel="#secs .q"):
            card = pg.locator(sel, has_text=text).first
            parts = card.locator(".part")
            for i, v in enumerate(vals):
                pt = parts.nth(i)
                if await pt.locator("input").count() == 0: await pt.locator("button", has_text=v).first.click()
                else: await pt.locator("input").fill(v)
            await card.locator("[data-check]").click(); await pg.wait_for_timeout(250)
            return await card.evaluate("q=>[...q.querySelectorAll('.res')].map(r=>(r.classList.contains('ok')?'✓':r.classList.contains('no')?'✗':'?')).join(' ')+'  '+((q.querySelector('.fb')||{}).textContent||'')")
        await pg.click('#student .tabs button[data-sec="p1"]'); await pg.wait_for_timeout(400)
        print("G3 2+Bivariate:", await ans("Mo records", ["2", "Bivariate"]))
        await tier("Yellow"); print("Y2 B:", await ans("Which is bivariate data? A:", ["B"]))
        await tier("Red"); print("R2 wrong Yes:", await ans("Jo says", ["Yes: there"]))
        print("R3 10.5:", await ans("each extra hour", ["10.5"]))
        await pg.click('#student .tabs button[data-sec="p2"]'); await pg.wait_for_timeout(400)
        print("G1 30:", await ans("practised for 40", ["30"]))
        await tier("Yellow"); print("Y2 11 500:", await ans("newest and the oldest", ["11 500"]))
        await tier("Red"); print("R2 alt 2:", await ans("always means", ["2"]))
        print("problem 100,150,No,130:", await ans("3-year-old console", ["100", "150", "No", "130"], "#secs .q, #secs .prob"))
        print("errors:", errs); await b.close()
asyncio.run(main())
