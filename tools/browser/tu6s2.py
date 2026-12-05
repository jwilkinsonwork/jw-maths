import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1366, "height": 900}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u6-l2.html#teacher"); await pg.wait_for_timeout(1000)
        await pg.click("button:has-text('Student: work')"); await pg.wait_for_timeout(1200)
        await pg.click("button:has-text(\"I'm the teacher\")"); await pg.wait_for_timeout(400)
        await pg.fill('#student input[placeholder="Teacher key"]', "owl"); await pg.press('#student input[placeholder="Teacher key"]', "Enter"); await pg.wait_for_timeout(1500)
        await pg.screenshot(path="/tmp/shots/u6-l2/dbg.png")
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
        print("'6 : 10' (not simplest) for 6 : 10:", await ans("Write 6 : 10", ["6 : 10"]))
        print("'3:5':", await ans("Write 6 : 10", ["3:5"]))
        print("'3 : 2 : 5' for 12 : 8 : 20:", await ans("12 : 8 : 20", ["3 : 2 : 5"]))
        await tier("Red")
        card = pg.locator("#secs .q", has_text="Jo says").first; await card.locator('button:has-text("Jo")').first.click(); await card.locator("[data-check]").click(); await pg.wait_for_timeout(250)
        print("Jo:", await card.evaluate("q=>[...q.querySelectorAll('.res')].map(r=>(r.classList.contains('ok')?'✓':r.classList.contains('no')?'✗':'?')).join(' ')"))
        print("'3 : 8' for 1.5 : 4:", await ans("1.5 : 4", ["3 : 8"]))
        await pg.click('#student .tabs button[data-sec="p2"]'); await pg.wait_for_timeout(400); await tier("Yellow")
        print("yes, '5:8':", await ans("Is 15 : 24", [True, "5:8"]))
        print("'81':", await ans("36 : ?", ["81"]))
        await tier("Green")
        print("'120' flour:", await ans("double number line", ["120"]))
        await pg.screenshot(path="/tmp/shots/u6-l2/student_p2.png", full_page=False)
        print("errors:", errs); await b.close()
asyncio.run(main())
