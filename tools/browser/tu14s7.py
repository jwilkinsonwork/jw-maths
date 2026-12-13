import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1366, "height": 900}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u14-l7.html#teacher"); await pg.wait_for_timeout(1000)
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
        print("DN:", await ans(0, ["6"]), "|", await ans(1, ["40"]), "|", await ans(2, ["90"]), "|", await ans(3, ["2"]))
        await pg.click('#student .tabs button[data-sec="p1"]'); await pg.wait_for_timeout(600)
        print("G:", await ans(0, ["12"]), "|", await ans(1, ["80"]), "|", await ans(2, ["204"]), "| wrong:", await ans(2, ["192"]))
        await tier("Yellow"); print("Y:", await ans(3, ["150"]), "|", await ans(4, ["24"]), "|", await ans(5, ["168"]))
        await tier("Red"); print("R:", await ans(6, ["344"]), "|", await ans(7, ["211.2"]), "|", await ans(8, ["12"]))
        await pg.click('#student .tabs button[data-sec="p2"]'); await pg.wait_for_timeout(600)
        print("G:", await ans(0, ["20"]), "|", await ans(1, ["100"]), "|", await ans(2, ["140"]))
        await tier("Yellow"); print("Y:", await ans(3, ["120"]), "|", await ans(4, ["90"]), "|", await ans(5, ["323.2"]))
        await tier("Red"); print("R:", await ans(6, ["10"]), "|", await ans(7, ["7"]), "|", await ans(8, ["90"]))
        print("problem:", await ans("A wooden ramp", ["0.3", "2.6", "4.2"]))
        print("errors:", errs); await b.close()
asyncio.run(main())
