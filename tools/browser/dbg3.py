import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1366, "height": 900}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u10-l3.html#teacher"); await pg.wait_for_timeout(1000)
        await pg.click("button:has-text('Student: work')"); await pg.wait_for_timeout(1200)
        await pg.click("button:has-text(\"I'm the teacher\")"); await pg.wait_for_timeout(400)
        await pg.fill('#student input[placeholder="Teacher key"]', "owl"); await pg.press('#student input[placeholder="Teacher key"]', "Enter"); await pg.wait_for_timeout(1500)
        async def tier(t):
            b = pg.locator(f'#secs .tierpick:visible button:has-text("{t}")')
            if await b.count(): await b.first.click(); await pg.wait_for_timeout(200)
        async def ans(text, vals, sel="#secs .q"):
            card = pg.locator(sel + ":visible", has_text=text).first
            parts = card.locator(".part")
            for i, v in enumerate(vals):
                pt = parts.nth(i)
                if await pt.locator("input").count() == 0: await pt.locator("button", has_text=v).first.click()
                else: await pt.locator("input").fill(v)
            await card.locator("[data-check]").click(); await pg.wait_for_timeout(250)
            return await card.evaluate("q=>[...q.querySelectorAll('.res')].map(r=>(r.classList.contains('ok')?'✓':r.classList.contains('no')?'✗':'?')).join(' ')+'  '+((q.querySelector('.fb')||{}).textContent||'')")
        await pg.click('#student .tabs button[data-sec="p1"]'); await pg.wait_for_timeout(600)
        print("G1 2:", await ans("How many of them show positive", ["2"]))
        print("G3 Negative:", await ans("So what type of correlation does graph C", ["Negative"]))
        await tier("Red"); print("R3 A:", await ans("closer to a straight line", ["A"]))
        await pg.click('#student .tabs button[data-sec="p2"]'); await pg.wait_for_timeout(600)
        print("G1 3:", await ans("show strong correlation", ["3"]))
        print(await pg.evaluate("[...document.querySelectorAll('#secs .tierpick')].map(t=>!!t.offsetParent+':'+t.innerText.replace(/\\s+/g,' '))"))
        await tier("Yellow"); await pg.wait_for_timeout(300)
        print(await pg.evaluate("[...document.querySelectorAll('#secs .q')].filter(q=>q.innerText.includes('Give its x')).map(q=>q.dataset.key+':'+!!q.offsetParent)"))
        print(await pg.evaluate("[...document.querySelectorAll('#secs .q')].filter(q=>q.offsetParent&&q.innerText.includes('Give its x value')).map(q=>q.dataset.key+' | '+q.querySelector('.part').outerHTML.slice(0,200))"))
        return
        await tier("Red"); print("R3 13.5 ok:", await ans("roughly what y", ["13.5"]))
        print("problem:", await ans("ice cream", ["Strong positive", "24", "No"], "#secs .q, #secs .prob"))
        await pg.click('#student .tabs button[data-sec="explore"]'); await pg.wait_for_timeout(500)
        await pg.click('#secs button[data-m="guess"]'); await pg.wait_for_timeout(200); await pg.click('#secs button[data-k="t"][data-v="1"]'); await pg.click('#secs button[data-chk]'); await pg.wait_for_timeout(200)
        print("guess fb:", await pg.inner_text('#secs [data-fb]'))
        print("errors:", errs); await b.close()
asyncio.run(main())
