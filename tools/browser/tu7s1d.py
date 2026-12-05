import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1366, "height": 900}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u7-l1.html#teacher"); await pg.wait_for_timeout(1000)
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
        print("5,6,7,8:", await ans("What does it cost for 0, 1, 2", ["5", "6", "7", "8"]))
        await tier("Yellow")
        print("formula:", await ans("grows 3 cm per week", ["h = 3w + 6"]))
        info = await pg.evaluate("[...document.querySelectorAll('#secs .q')].filter(q=>q.offsetParent).map(q=>q.querySelectorAll('.part').length+':'+q.innerText.slice(0,50).replace(/\\n/g,' '))"); print("cards", info)
        await pg.click('#student .tabs button[data-sec="p2"]'); await pg.wait_for_timeout(400); await tier("Red")
        print("100:", await ans("Phone deal X costs £15", ["100"]))
        await tier("Yellow")
        print("12, 7:", await ans("(0, 12) and (5, 47)", ["12", "7"]))
        await pg.click('#student .tabs button[data-sec="explore"]'); await pg.wait_for_timeout(500)
        await pg.screenshot(path="/tmp/shots/u7-l1/student_explore.png", full_page=False)
        print("errors:", errs); await b.close()
asyncio.run(main())
