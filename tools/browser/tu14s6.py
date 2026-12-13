import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1366, "height": 900}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u14-l6.html#teacher"); await pg.wait_for_timeout(1000)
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
        print("DN:", await ans(0, ["9"]), "|", await ans(1, ["96"]), "|", await ans(2, ["120"]), "|", await ans(3, ["5"]))
        await pg.click('#student .tabs button[data-sec="p1"]'); await pg.wait_for_timeout(600)
        print("G:", await ans(0, ["5"]), "|", await ans(1, ["2"]), "|", await ans(2, ["7"]), "| wrong:", await ans(2, ["5"]))
        await tier("Yellow"); print("Y:", await ans(3, ["6"]), "|", await ans(4, ["4"]), "|", await ans(5, ["50"]))
        await tier("Red"); print("R:", await ans(6, ["10"]), "|", await ans(7, ["8"]), "|", await ans(8, ["180"]))
        await pg.click('#student .tabs button[data-sec="p2"]'); await pg.wait_for_timeout(600)
        print("G:", await ans(0, ["No"]), "|", await ans(1, ["4"]), "|", await ans(2, ["4"]))
        await tier("Yellow"); print("Y:", await ans(3, ["Yes"]), "|", await ans(4, ["7"]), "|", await ans(5, ["No"]))
        await tier("Red"); print("R:", await ans(6, ["11"]), "|", await ans(7, ["9"]), "|", await ans(8, ["24"]))
        print("problem:", await ans("A tent is", ["10", "12", "3"]))
        print("errors:", errs); await b.close()
asyncio.run(main())
