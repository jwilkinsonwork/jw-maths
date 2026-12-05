import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width":1440,"height":900}); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto("file:///home/claude/web/out_u5-l5.html#teacher"); await pg.wait_for_timeout(1200)
        async def go(n): await pg.fill("#goto", str(n)); await pg.press("#goto","Enter"); await pg.wait_for_timeout(400)
        await go(2); await pg.click("#stage .slide.active .kw-matchbtn"); await pg.wait_for_timeout(500); await pg.screenshot(path="/tmp/bu/ov_prereq.png"); await pg.keyboard.press("Escape"); await pg.wait_for_timeout(300)
        await go(3); await pg.click("#stage .slide.active .kw-matchbtn"); await pg.wait_for_timeout(500); await pg.screenshot(path="/tmp/bu/ov_match.png"); await pg.keyboard.press("Escape"); await pg.wait_for_timeout(300)
        await go(3); await pg.click("#stage .slide.active .kwcard >> nth=0"); await pg.wait_for_timeout(700); await pg.screenshot(path="/tmp/bu/ov_flip.png")
        await go(15); await pg.click("#stage .slide.active .kw-matchbtn"); await pg.wait_for_timeout(500); await pg.screenshot(path="/tmp/bu/ov_tally.png"); await pg.keyboard.press("Escape"); await pg.wait_for_timeout(300)
        await pg.click("#setBtn"); await pg.wait_for_timeout(400); await pg.screenshot(path="/tmp/bu/ov_set.png"); await pg.keyboard.press("Escape")
        await pg.goto("file:///home/claude/web/out_u5-l5.html#student-donow"); await pg.reload(); await pg.wait_for_timeout(1200)
        await pg.locator('#secs .q[data-key="dn0"] [data-np]').click(); await pg.wait_for_timeout(600); await pg.screenshot(path="/tmp/bu/ov_np.png")
        print(errs); await b.close()
asyncio.run(main())
