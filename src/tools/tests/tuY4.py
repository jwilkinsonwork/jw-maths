import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1366, "height": 900}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_y7-u1-l4.html#teacher"); await pg.wait_for_timeout(1000)
        await pg.click("button:has-text('Student: work')"); await pg.wait_for_timeout(1200)
        await pg.click("button:has-text(\"I'm the teacher\")"); await pg.wait_for_timeout(400)
        await pg.fill('#student input[placeholder="Teacher key"]', "owl12345"); await pg.press('#student input[placeholder="Teacher key"]', "Enter"); await pg.wait_for_timeout(1500)
        async def tier(t):
            b = pg.locator(f'#secs .tierpick:visible button:has-text("{t}")')
            if await b.count(): await b.first.click(); await pg.wait_for_timeout(200)
        async def ans(text, vals, sel="#secs .q:has(.part)"):
            card = pg.locator(sel + ":visible").nth(text) if isinstance(text, int) and not isinstance(text, bool) else pg.locator(sel + ":visible", has_text=text).first
            parts = card.locator(".part")
            for i, v in enumerate(vals):
                pt = parts.nth(i)
                if await pt.locator("input").count() == 0:
                    if v.startswith("#"): await pt.locator("button").nth(int(v[1:])).click()
                    else: await pt.locator("button", has_text=v).first.click()
                else: await pt.locator("input").fill(v)
            await card.locator("[data-check]").click(); await pg.wait_for_timeout(250)
            return await card.evaluate("q=>[...q.querySelectorAll('.res')].map(r=>(r.classList.contains('ok')?'✓':r.classList.contains('no')?'✗':'?')).join(' ')+'  '+((q.querySelector('.fb')||{}).textContent||'')")
        await pg.click('#student .tabs button[data-sec="donow"]'); await pg.wait_for_timeout(500)
        print("DN:", await ans(0, ["0.04"]), "|", await ans(1, ["6,344"]), "|", await ans(2, ["56"]), "|", await ans(3, ["9"]), "| 4 for 0.04:", await ans(0, ["4"]))
        await pg.click('#student .tabs button[data-sec="p1"]'); await pg.wait_for_timeout(600)
        print("G:", " | ".join([await ans(i, v) for i, v in enumerate([["340"], ["26"], ["5.8"], ["750"], ["36"]])]), "| 2.60:", await ans(1, ["2.60"]), "| 7.500:", await ans(3, ["7.500"]))
        await tier("Yellow"); print("Y:", " | ".join([await ans(5 + i, v) for i, v in enumerate([["65"], ["40.8"], ["0.09"], ["0.03"], ["0.527"]])]), "| 0.9:", await ans(7, ["0.9"]), "| 4.80:", await ans(6, ["4.80"]))
        await tier("Red"); print("R:", " | ".join([await ans(10 + i, v) for i, v in enumerate([["0.34"], ["100"], ["No", "32"], ["0.24"], ["70"]])]), "| 3400:", await ans(10, ["3400"]), "| Yes:", await ans(12, ["Yes", "3.20"]))
        await pg.click('#student .tabs button[data-sec="p2"]'); await pg.wait_for_timeout(600)
        print("G:", " | ".join([await ans(i, v) for i, v in enumerate([["690"], ["7"], ["480"], ["80"], ["5.4"]])]), "| 0.7:", await ans(1, ["0.7"]))
        await tier("Yellow"); print("Y:", " | ".join([await ans(5 + i, v) for i, v in enumerate([["224"], ["1.08"], ["0.7"], ["1,000"], ["800"]])]), "| 22,400:", await ans(5, ["22400"]), "| 10.8:", await ans(6, ["10.8"]))
        await tier("Red"); print("R:", " | ".join([await ans(10 + i, v) for i, v in enumerate([["7"], ["No", "0.72"], ["135"], ["10.81"], ["210"]])]), "| 7.2:", await ans(11, ["No", "7.2"]), "| 2.1:", await ans(14, ["2.1"]))
        print("problem:", await ans("school fair", ["87", "No", "13"]), "| wrong:", await ans("school fair", ["8.7", "Yes", "91.3"]))
        print("errors:", errs); await b.close()
asyncio.run(main())
