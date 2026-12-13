import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1366, "height": 900}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u13-l8.html#teacher"); await pg.wait_for_timeout(1000)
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
        await pg.click('#student .tabs button[data-sec="donow"]'); await pg.wait_for_timeout(500)
        print("DN:", await ans(0, ["14.3"]), "|", await ans(1, ["32.6"]), "|", await ans(2, ["70"]), "|", await ans(3, ["0.12"]))
        await pg.click('#student .tabs button[data-sec="p1"]'); await pg.wait_for_timeout(600)
        print("G:", await ans(0, ["180"]), "|", await ans(1, ["188.5"]), "|", await ans(2, ["368.5"]), "| wrong:", await ans(2, ["557.0"]))
        await tier("Yellow"); print("Y:", await ans(3, ["396.2"]), "|", await ans(4, ["401.1"]), "|", await ans(5, ["7.9"]))
        await tier("Red"); print("R:", await ans(6, ["90.0"]), "|", await ans(7, ["22.6"]), "|", await ans(8, ["20"]))
        await pg.click('#student .tabs button[data-sec="p2"]'); await pg.wait_for_timeout(600)
        print("G:", await ans(0, ["5400"]), "|", await ans(1, ["2827.4"]), "|", await ans(2, ["8227.4"]))
        await tier("Yellow"); print("Y:", await ans(3, ["10191.5"]), "|", await ans(4, ["429.3"]), "|", await ans(5, ["490.1"]))
        await tier("Red"); print("R:", await ans(6, ["9583"]), "|", await ans(7, ["22882"]), "|", await ans(8, ["789.6"]))
        print("problem:", await ans("real track", ["398.1", "7.67", "490"]))
        print("errors:", errs); await b.close()
asyncio.run(main())
