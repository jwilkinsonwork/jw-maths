import asyncio, sys
from playwright.async_api import async_playwright
async def run(url, live):
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); ctx = await b.new_context(viewport={"width":1280,"height":950}); pg = await ctx.new_page(); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto(url); await pg.wait_for_timeout(900)
        if live:
            bar = pg.locator("#livebar"); await bar.locator("input").nth(0).fill("Ana Lee"); await bar.locator("input").nth(1).fill("8X2"); await bar.locator("button").click(); await pg.wait_for_timeout(300)
        await pg.click('#student .tabs button[data-sec="p1"]'); await pg.wait_for_timeout(300)
        q = pg.locator('#secs .q:has([data-new])').first; lb = q.locator('[data-ladder]')
        print(('LIVE' if live else 'NO LIVE'), '| button:', await lb.inner_text())
        await lb.click(); await pg.wait_for_timeout(200)
        print(' 1st press: hint visible', await q.locator('.hint').is_visible(), '| highlighted', await q.locator('mark.look').count(), '| button now:', await lb.inner_text())
        await lb.click(); await pg.wait_for_timeout(300)
        print(' 2nd press: steps', (await q.locator('.helpbox').inner_text()).replace('\n',' / ')[:150], '| button now:', await lb.inner_text())
        await q.screenshot(path=f'/tmp/bu/ladder_{"live" if live else "plain"}.png')
        if live:
            await lb.click(); await pg.wait_for_timeout(300)
            print(' 3rd press: pill:', (await pg.locator('#helpPill').inner_text()).replace('\n',' '), '| button:', await lb.inner_text())
        # build it up
        bh = pg.locator('#secs .bu-card').first.locator('[data-buladder]')
        await bh.click(); await pg.wait_for_timeout(200)
        print(' build it up help:', (await pg.locator('#secs .bu-card').first.locator('.bu-step.active .bu-fb').inner_text())[:80], '| button:', await bh.inner_text())
        # draw graphs (assisted)
        await pg.click('#student .tabs button[data-sec="draw"]'); await pg.wait_for_timeout(300)
        await pg.click('#secs [data-h]'); await pg.wait_for_timeout(200)
        print(' draw hint:', (await pg.locator('#secs [data-hint]').inner_text())[:70], '| teacher button visible:', await pg.locator('#secs [data-dghelp]').is_visible() if live else 'n/a')
        print(' errors:', errs); await b.close()
async def main():
    await run("file:///home/claude/web/out_l10.html", False)
    await run("file:///tmp/bu/l10_live.html", True)
asyncio.run(main())
