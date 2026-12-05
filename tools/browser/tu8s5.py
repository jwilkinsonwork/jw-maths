import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1366, "height": 900}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u8-l5.html#teacher"); await pg.wait_for_timeout(1000)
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
                elif await pt.locator("input").count() == 0: await pt.locator("button", has_text=v).first.click()
                else: await pt.locator("input").fill(v)
            await card.locator("[data-check]").click(); await pg.wait_for_timeout(250)
            return await card.evaluate("q=>[...q.querySelectorAll('.res')].map(r=>(r.classList.contains('ok')?'✓':r.classList.contains('no')?'✗':'?')).join(' ')+'  '+((q.querySelector('.fb')||{}).textContent||'')")
        await pg.click('#student .tabs button[data-sec="p1"]'); await pg.wait_for_timeout(400); await tier("Green")
        print("0.80:", await ans("Help15 pens cost", ["0.80"]))
        print("1.5,10.5:", await ans("Help3Look at the table", ["1.50", "10.50"]))
        await tier("Yellow")
        print("B,0.65:", await ans("Help6Pack A", ["B", "0.65"]))
        await tier("Red")
        print("750,1050:", await ans("Help9Squash", ["750", "1050"]))
        await pg.click('#student .tabs button[data-sec="p2"]'); await pg.wait_for_timeout(400); await tier("Green")
        print("7/4:", await ans("Help1What single fraction", ["7/4"]))
        print("4/7 (want ✗):", await ans("Help1What single fraction", ["4/7"]))
        await tier("Yellow")
        print("1.33,16:", await ans("Help53 kg of rice", ["1.33", "16"]))
        await tier("Red")
        print("5/3,37.5:", await ans("Help79 tickets", ["5/3", "37.50"]))
        print("2/5,14:", await ans("Help9From a to b", ["2/5", "14"]))
        await pg.click('#student .tabs button[data-sec="explore"]'); await pg.wait_for_timeout(500)
        await pg.screenshot(path="/tmp/shots/u8-l5/student_explore.png", full_page=False)
        print("errors:", errs); await b.close()
asyncio.run(main())
