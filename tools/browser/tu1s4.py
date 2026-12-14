import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1366, "height": 900}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u1-l4.html#teacher"); await pg.wait_for_timeout(1000)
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
        print("DN:", await ans(0, ["51"]), "|", await ans(1, ["92"]), "|", await ans(2, ["7.50"]), "|", await ans(3, ["370"]))
        await pg.click('#student .tabs button[data-sec="p1"]'); await pg.wait_for_timeout(600)
        print("G:", await ans(0, ["17"]), "|", await ans(1, ["32"]), "|", await ans(2, ["9"]), "| wrong:", await ans(2, ["10"]))
        await tier("Yellow"); print("Y:", await ans(3, ["2", "7", "12"]), "|", await ans(4, ["325"]), "|", await ans(5, ["Yes", "21"]))
        await tier("Red"); print("R:", await ans(6, ["33", "203"]), "|", await ans(7, ["9", "47"]), "|", await ans(8, ["Yes"]))
        await pg.click('#student .tabs button[data-sec="p2"]'); await pg.wait_for_timeout(600)
        print("G:", await ans(0, ["4"]), "|", await ans(1, ["2"]), "|", await ans(2, ["102"]))
        await tier("Yellow"); print("Y:", await ans(3, ["7", "2"]), "|", await ans(4, ["5"]), "|", await ans(5, ["6", "19", "319"]), "| wrong:", await ans(5, ["6", "25", "325"]))
        await tier("Red"); print("R:", await ans(6, ["No", "1"]), "|", await ans(7, ["5", "5"]), "|", await ans(8, ["11"]))
        print("problem:", await ans("Gym A charges", ["200", "5", "6"]))
        print("errors:", errs); await b.close()
asyncio.run(main())
