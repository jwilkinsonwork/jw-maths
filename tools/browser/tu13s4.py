import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1366, "height": 900}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u13-l4.html#teacher"); await pg.wait_for_timeout(1000)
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
        print("DN:", await ans(0, ["37.7"]), "|", await ans(1, ["250"]), "|", await ans(2, ["115"]), "|", await ans(3, ["65%"]))
        await pg.click('#student .tabs button[data-sec="p1"]'); await pg.wait_for_timeout(600)
        print("G:", await ans(0, ["7"]), "|", await ans(1, ["6"]), "|", await ans(2, ["44"]), "| wrong:", await ans(2, ["36"]))
        await tier("Yellow"); print("Y:", await ans(3, ["26"]), "|", await ans(4, ["30"]), "|", await ans(5, ["38"]))
        await tier("Red"); print("R:", await ans(6, ["34"]), "|", await ans(7, ["38"]), "|", await ans(8, ["8"]))
        await pg.click('#student .tabs button[data-sec="p2"]'); await pg.wait_for_timeout(600)
        print("G:", await ans(0, ["38"]), "|", await ans(1, ["15.7"]), "|", await ans(2, ["53.7"]), "| 2dp:", await ans(2, ["53.71"]))
        await tier("Yellow"); print("Y:", await ans(3, ["71.4"]), "|", await ans(4, ["36.6"]), "| 3.14:", await ans(4, ["36.56"]), "|", await ans(5, ["27.9"]))
        await tier("Red"); print("R:", await ans(6, ["62.8"]), "|", await ans(7, ["37.7"]), "|", await ans(8, ["38.3"]))
        print("problem:", await ans("window is a rectangle", ["280", "405.7", "3"]), "| 3.14:", await ans("window is a rectangle", ["280", "405.6", "3"]))
        await pg.click('#student .tabs button[data-sec="explore"]'); await pg.wait_for_timeout(500)
        async def X(gx, gy): return await pg.evaluate("([x,y])=>{const s=document.querySelector('#secs [data-svg]'),m=s.getScreenCTM(),p=s.createSVGPoint();p.x=32+x*32;p.y=26+y*32;const q=p.matrixTransform(m);return [q.x,q.y]}", [gx, gy])
        a = await X(1.5, 1.5); c = await X(6.5, 4.5)
        await pg.mouse.move(*a); await pg.mouse.down()
        for k in range(1, 9): await pg.mouse.move(a[0] + (c[0] - a[0]) * k / 8, a[1] + (c[1] - a[1]) * k / 8)
        await pg.mouse.up(); await pg.wait_for_timeout(200)
        print("explore (student):", (await pg.inner_text('#secs [data-fb]'))[:90])
        # copy a diagram onto the notepad (new feature) from L.O.2 green
        print("copy buttons on p2:", await pg.evaluate("document.querySelectorAll('.np-cp').length"))
        print("errors:", errs); await b.close()
asyncio.run(main())
