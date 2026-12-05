import asyncio, json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); S = await b.new_page(viewport={"width":1280,"height":900}); errs=[]; S.on("pageerror", lambda e: errs.append(str(e)))
        await S.goto("file:///tmp/bu/l5_live.html#student-donow"); await S.wait_for_timeout(900)
        async def note(sel, txt):
            await S.locator(sel+' [data-np]').first.click(); await S.wait_for_timeout(300); await S.click('.np-tools [data-tool="type"]'); await S.keyboard.type(txt); await S.click('.np-head [data-close]'); await S.wait_for_timeout(200)
        # Do Now 1: no working first (blocked), then working, wrong, then right
        q = '#secs .q[data-key="dn0"]'
        await S.fill(q+' input', "2400"); await S.click(q+' [data-check]'); await S.wait_for_timeout(150)
        await note(q, "60 x 400 = 2400"); await S.click(q+' [data-check]'); await S.wait_for_timeout(150)
        await S.fill(q+' input', "24000"); await S.click(q+' [data-check]'); await S.wait_for_timeout(150)
        q = '#secs .q[data-key="dn1"]'; await S.fill(q+' input', "7300"); await S.click(q+' [data-check]')
        # L.O.1: activity Q2 wrong 3 times -> answer shown -> similar question right
        await S.click('#student .tabs button[data-sec="p1"]'); await S.wait_for_timeout(400)
        q = '#secs .q[data-key="a0-green-1"]'
        for v in ["0","72","2"]:
            await S.fill(q+' input', v); await S.click(q+' [data-check]'); await S.wait_for_timeout(150)
        await S.click(q+' [data-new]'); await S.wait_for_timeout(300)
        k2 = await S.evaluate("document.querySelector('#secs [data-np^=\"a0-green-1~\"]').closest('.q').dataset.key"); q2 = f'#secs .q[data-key="{k2}"]'
        ans = await S.evaluate(f"QTEXT['{k2}'] && (state['{k2}'].a)"); print("similar q answer:", ans)
        await S.fill(q2+' input', str(ans).strip()); await S.click(q2+' [data-check]'); await S.wait_for_timeout(150)
        # MC: pick wrong then right
        mc = S.locator('#secs .smc').first
        opts = mc.locator('.smc-opt'); await opts.nth(1).click(); await S.wait_for_timeout(100); await opts.nth(0).click()
        # peer review: wrong line then right line
        pr = S.locator('#secs .q:has(.wline)').first; await pr.locator('.wline').nth(0).click(); await pr.locator('.wline').nth(1).click()
        # practice: self-marked
        await S.click('#student .tabs button[data-sec="practice"]'); await S.wait_for_timeout(300); await S.click('.tierpick button[data-t="bronze"]'); await S.wait_for_timeout(300)
        q = '#secs .q[data-key="tp-bronze-0"]'; await S.fill(q+' textarea', "7 is the first digit that isn't zero"); await S.click(q+' [data-show]'); await S.click(q+' [data-self="1"]')
        # exit ticket Q1
        await S.click('#student .tabs button[data-sec="exit"]'); await S.wait_for_timeout(300)
        q = '#secs .q[data-key="exA0"]'
        conf = S.locator(q+' button', has_text="Certain"); 
        if await conf.count(): await conf.first.click()
        await S.locator(q+' input').first.fill("6"); 
        chips = S.locator(q+' .part button', has_text="thousandths")
        if await chips.count(): await chips.first.click()
        await S.click(q+' [data-check]'); await S.wait_for_timeout(200)
        await S.click('#student .tabs button[data-sec="handin"]'); await S.wait_for_timeout(600)
        await S.fill('#hiName', 'Nia Cole'); await S.fill('#hiClass', '8X2'); await S.wait_for_timeout(300)
        await S.locator('#handinSheet').screenshot(path="/tmp/bu/rep_screen.png")
        html = await S.evaluate("handinHTML('Nia Cole','8X2','Exit A 1/2 · Do Now 2/4')")
        open('/tmp/bu/rep_drive.html','w').write(html)
        print("errors:", errs); await b.close()
asyncio.run(main())
