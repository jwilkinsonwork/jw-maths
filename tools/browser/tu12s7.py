import re
import asyncio, re
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1366, "height": 900}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u12-l7.html#teacher"); await pg.wait_for_timeout(1000)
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
        print("G1 40:", await ans(0, ["40"])); print("G3 90:", await ans(2, ["90"])); print("G3 wrong:", await ans(2, ["100"]))
        await tier("Yellow"); print("Y2 130:", await ans(4, ["130"])); print("Y3 No:", await ans(5, ["No"]))
        await tier("Red"); print("R1 70:", await ans(6, ["70"])); print("R2 30:", await ans(7, ["30"]))
        await pg.click('#student .tabs button[data-sec="p2"]'); await pg.wait_for_timeout(600)
        print("G1 (3,3):", await ans(0, ["3", "3"])); print("G3 135:", await ans(2, ["135"]))
        await tier("Yellow"); print("Y2 (0,3):", await ans(4, ["0", "3"])); print("Y3 (0,4):", await ans(5, ["0", "4"]))
        await tier("Red"); print("R2 225:", await ans(7, ["225"])); print("R3 (10,0):", await ans(8, ["10", "0"]))
        print("problem:", await ans("hiker", ["5", "5", "135"], "#secs .q:has(.part)"))
        await pg.click('#student .tabs button[data-sec="explore"]'); await pg.wait_for_timeout(500)
        for _ in range(2): await pg.click('#secs [data-w="b"][data-d="-15"]'); await pg.wait_for_timeout(60)
        print("explore2:", (await pg.inner_text('#secs [data-why]')).replace("\n", " ")[:200])
        await pg.click('#secs [data-w="a"][data-d="-15"]'); await pg.click('#secs [data-w="b"][data-d="-15"]')
        for _ in range(16): await pg.click('#secs [data-w="b"][data-d="-15"]'); await pg.wait_for_timeout(30)
        print("explore:", (await pg.inner_text('#secs [data-why]')).replace("\n", " ")[:200])
        print("errors:", errs); await b.close()
asyncio.run(main())
