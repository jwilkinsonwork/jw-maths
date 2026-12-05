import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1366, "height": 900}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u6-l1.html#teacher"); await pg.wait_for_timeout(1000)
        await pg.click("button:has-text('Student: work')"); await pg.wait_for_timeout(1200)
        await pg.click("button:has-text(\"I'm the teacher\")"); await pg.wait_for_timeout(400)
        await pg.fill('#student input[placeholder="Teacher key"]', "owl"); await pg.press('#student input[placeholder="Teacher key"]', "Enter"); await pg.wait_for_timeout(1500)
        tabs = await pg.evaluate("[...document.querySelectorAll('#student .tabs button[data-sec]')].map(b=>b.dataset.sec)"); print("tabs:", tabs)
        async def tier(t):
            if await pg.locator(f'#secs .tierpick button:has-text("{t}")').count(): await pg.click(f'#secs .tierpick button:has-text("{t}")'); await pg.wait_for_timeout(200)
        async def ans(text, vals):
            card = pg.locator("#secs .q", has_text=text).first
            parts = card.locator(".part")
            for i, v in enumerate(vals):
                pt = parts.nth(i)
                if v in (True, False): await pt.locator(f'button[data-val="{str(v).lower()}"]').click()
                else: await pt.locator("input").fill(v)
            await card.locator("[data-check]").click(); await pg.wait_for_timeout(250)
            return await card.evaluate("q=>[...q.querySelectorAll('.res')].map(r=>(r.classList.contains('ok')?'✓':r.classList.contains('no')?'✗':'?')).join(' ')+'  '+((q.querySelector('.fb')||{}).textContent||'')")
        await pg.click('#student .tabs button[data-sec="p1"]'); await pg.wait_for_timeout(400); await tier("Green")
        print("'3 : 5' for red : blue:", await ans("3 red counters and 5 blue", ["3 : 5"]))
        print("'12 : 15' for boys : girls (wrong order):", await ans("12 girls and 15 boys", ["12 : 15"]))
        await tier("Red")
        print("14 yes, 20 no, 35 yes:", await ans("Could there be 14", [True, False, True]))
        print("'2/5' for cats:", await ans("Tom says", ["2/5"]))
        await tier("Yellow")
        print("'2:5' for sugar : flour (simplified):", await ans("250 g of flour", ["2:5"]))
        await pg.click('#student .tabs button[data-sec="p2"]'); await pg.wait_for_timeout(400); await tier("Yellow")
        print("'5/12', '7/12':", await ans("5 : 7. What fraction", ["5/12", "7/12"]))
        print("'3:7' red : yellow:", await ans("of a bag of sweets", ["3:7"]))
        # a similar question after a right answer
        card = pg.locator("#secs .q", has_text="of a bag of sweets").first; nb = card.locator("[data-new]")
        print("try a similar question shown:", await nb.is_visible())
        if await nb.is_visible(): await nb.click(); await pg.wait_for_timeout(300); print("  →", (await pg.locator("#secs .q").nth(5).inner_text())[:140].replace("\n", " / "))
        await pg.click('#student .tabs button[data-sec="explore"]'); await pg.wait_for_timeout(400)
        ex = pg.locator("#secs .u6x").first; await ex.locator('[data-d="0:1"]').click(); await pg.wait_for_timeout(150)
        print("explorer after +1 red:", (await ex.locator(".u6x-read").inner_text()).replace("\n", " "))
        await pg.screenshot(path="/tmp/shots/u6l1/student_explore.png")
        print("errors:", errs); await b.close()
asyncio.run(main())
