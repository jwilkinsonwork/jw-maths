import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg=await b.new_page(viewport={"width":1300,"height":900}); errs=[]
        pg.on("pageerror",lambda e:errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
        await pg.goto("file:///home/claude/web/out_l10.html"); await pg.wait_for_timeout(900)
        await pg.evaluate("localStorage.clear()"); await pg.reload(); await pg.wait_for_timeout(900)
        await pg.click('#student .tabs button[data-sec="donow"]'); await pg.wait_for_timeout(200)
        q = pg.locator('#student .q').first; inp = q.locator('input').first
        await inp.fill('5'); await inp.press('Enter'); await pg.wait_for_timeout(300)
        print('Do Now Q1 after Enter:', (await q.locator('.fb').inner_text()).strip()[:80], '|', (await q.locator('.wrongs').inner_text()) if await q.locator('.wrongs').count() else '')
        # a question with two boxes: Enter in the first should move to the second
        multi = await pg.evaluate("""(()=>{const qs=[...document.querySelectorAll('#student .q')];const i=qs.findIndex(q=>q.querySelectorAll('.part input').length>=2);return i})()""")
        print('first two-box question index:', multi)
        if multi >= 0:
            await pg.evaluate(f"document.querySelectorAll('#student .q')[{multi}].scrollIntoView()")
            q2 = pg.locator('#student .q').nth(multi); ins = q2.locator('.part input')
            await ins.nth(0).fill('2'); await ins.nth(0).press('Enter'); await pg.wait_for_timeout(200)
            print('focus moved to 2nd box:', await ins.nth(1).evaluate("e=>document.activeElement===e"), '| feedback so far:', repr((await q2.locator('.fb').first.inner_text()).strip()))
            await ins.nth(1).fill('3'); await ins.nth(1).press('Enter'); await pg.wait_for_timeout(200)
            print('after 2nd Enter feedback:', (await q2.locator('.fb').first.inner_text()).strip()[:80])
        # extension
        await pg.click('#student .tabs button[data-sec="ext"]'); await pg.wait_for_timeout(300)
        ei = pg.locator('#secs input[type=text]:visible').first
        if await ei.count():
            await ei.fill('1'); await ei.press('Enter'); await pg.wait_for_timeout(300)
            print('extension feedback:', (await pg.locator('#secs .fb:visible').first.inner_text()).strip()[:80])
        print(errs); await b.close()
asyncio.run(main())
