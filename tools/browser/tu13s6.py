import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1366, "height": 900}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u13-l6.html#teacher"); await pg.wait_for_timeout(1000)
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
        print("DN:", await ans(0, ["50.3"]), "|", await ans(1, ["5"]), "|", await ans(2, ["45"]), "|", await ans(3, ["15"]))
        await pg.click('#student .tabs button[data-sec="p1"]'); await pg.wait_for_timeout(600)
        print("btns:", await pg.evaluate("[...document.querySelectorAll('#secs .q:has(.part)')].filter(q=>q.offsetParent)[0].querySelector('.part').innerText"))
        print("G:", await ans(0, ["4"]), "|", await ans(1, ["100"]), "|", await ans(2, ["78.5"]), "| wrong:", await ans(2, ["314.2"]))
        await tier("Yellow"); print("Y:", await ans(3, ["100.5"]), "|", await ans(4, ["9.4"]), "|", await ans(5, ["2"]))
        await tier("Red"); print("R:", await ans(6, ["150.8"]), "|", await ans(7, ["8"]), "|", await ans(8, ["90"]))
        await pg.click('#student .tabs button[data-sec="p2"]'); await pg.wait_for_timeout(600)
        print("G:", await ans(0, ["113.1"]), "|", await ans(1, ["31.4"]), "|", await ans(2, ["81.7"]))
        await tier("Yellow"); print("Y:", await ans(3, ["62.8"]), "|", await ans(4, ["18.8"]), "| 3.14:", await ans(4, ["18.84"]), "|", await ans(5, ["141.4"]))
        await tier("Red"); print("R:", await ans(6, ["90"]), "|", await ans(7, ["143"]), "|", await ans(8, ["60"]))
        print("problem:", await ans("pizza has diameter", ["45", "88.4", "441.8"]))
        print("errors:", errs); await b.close()
asyncio.run(main())
