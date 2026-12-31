import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1366, "height": 900}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_y7-u1-l2.html#teacher"); await pg.wait_for_timeout(1000)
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
        print("DN:", await ans(0, ["446"]), "|", await ans(1, ["#1"]), "|", await ans(2, ["204"]), "|", await ans(3, ["15"]))
        await pg.click('#student .tabs button[data-sec="p1"]'); await pg.wait_for_timeout(600)
        print("G:", " | ".join([await ans(i, v) for i, v in enumerate([["59"], ["1", "5"], ["85"], ["393"], ["743"]])]), "| 715-style:", await ans(4, ["633"]))
        await tier("Yellow"); print("Y:", " | ".join([await ans(5 + i, v) for i, v in enumerate([["3,848"], ["8134"], ["4569"], ["1,456"], ["1728"]])]), "| 9,906-style 3705+864:", await ans(7, ["12345"]))
        await tier("Red"); print("R:", " | ".join([await ans(10 + i, v) for i, v in enumerate([["5"], ["4152"], ["993"], ["4"], ["357"]])]), "| 12,567:", await ans(11, ["12567"]), "| 893 (added):", await ans(14, ["893"]))
        await pg.click('#student .tabs button[data-sec="p2"]'); await pg.wait_for_timeout(600)
        print("G:", " | ".join([await ans(i, v) for i, v in enumerate([["343"], ["13"], ["34"], ["374"], ["337"]])]), "| 46 (swapped digits):", await ans(2, ["46"]))
        await tier("Yellow"); print("Y:", " | ".join([await ans(5 + i, v) for i, v in enumerate([["3714"], ["4,657"], ["5544"], ["3455"], ["3576"]])]), "| 4,667 (tens left as 10):", await ans(6, ["4667"]))
        await tier("Red"); print("R:", " | ".join([await ans(10 + i, v) for i, v in enumerate([["2"], ["455"], ["2232"], ["1127"], ["7.3"]])]), "| 545:", await ans(11, ["545"]), "| 73:", await ans(14, ["73"]))
        print("problem:", await ans("mileage counter", ["3279", "Yes", "935"]), "| wrong:", await ans("mileage counter", ["4721", "No", "1065"]))
        print("errors:", errs); await b.close()
asyncio.run(main())
