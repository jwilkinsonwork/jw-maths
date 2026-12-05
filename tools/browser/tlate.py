import asyncio
from playwright.async_api import async_playwright
URL="file:///tmp/bu/l10_live.html"
async def join(b, nm, cl, errs):
    pg = await (await b.new_context(viewport={"width":1200,"height":760})).new_page(); pg.on("pageerror", lambda x, nm=nm: errs.append(nm+": "+str(x)))
    await pg.goto(URL); await pg.wait_for_timeout(500)
    bar = pg.locator("#livebar"); await bar.locator("input").nth(0).fill(nm); await bar.locator("input").nth(1).fill(cl); await bar.locator("button").click(); await pg.wait_for_timeout(200)
    await pg.evaluate("window.__live.send('beat')"); return pg
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs=[]
        A = await join(b,"Amy Ade","8X2",errs); B = await join(b,"Ben Bo","8X2",errs)
        T = await (await b.new_context(viewport={"width":1440,"height":900})).new_page(); T.on("pageerror", lambda x: errs.append("T: "+str(x)))
        await T.goto(URL+"#teacher"); await T.wait_for_timeout(800); await T.evaluate("localStorage.setItem('jw-live-key','owl'); window.confirm=()=>false; window.alert=()=>{}")
        await T.click("button[aria-label*='Settings'], button:has-text('⚙')"); await T.wait_for_timeout(200); await T.click('[data-a="live"]'); await T.wait_for_timeout(1500)
        await T.click(".lv-h [data-gb]"); await T.wait_for_timeout(800)
        await T.select_option(".sb-pick [data-c]", "8X2"); await T.click(".sb-pick [data-all]"); await T.click(".sb-pick [data-go]"); await T.wait_for_timeout(1000)
        for pg in (A,B): await pg.evaluate("window.__live.send('beat')")
        await asyncio.sleep(3); print("A,B boards:", [await pg.locator(".sb-ov").count() for pg in (A,B)])
        # Cal joins the lesson AFTER the board started
        C = await join(b,"Cal Cox","8X2",errs); await asyncio.sleep(3)
        await T.click(".sb-head [data-addst]"); await T.wait_for_timeout(1200)
        names = await T.evaluate("[...document.querySelectorAll('.sb-pick .who label')].map(l=>l.textContent.trim())"); print("Add students picker lists:", names)
        await T.screenshot(path="/tmp/bu/late_pick.png")
        if any("Cal" in n for n in names):
            await T.locator(".sb-pick .who label", has_text="Cal").click(); await T.click(".sb-pick [data-go]"); await T.wait_for_timeout(800)
        else:
            await T.keyboard.press("Escape")
        await C.evaluate("window.__live.send('beat')"); await asyncio.sleep(3.5)
        print("Cal's board open:", await C.locator(".sb-ov").count(), "| tiles:", await T.locator(".sb-side .sb-tile").count())
        # Dee joins late; teacher adds her from the live panel card
        D = await join(b,"Dee Dot","8X2",errs); await asyncio.sleep(3)
        await T.click(".sb-head [data-min]"); await T.wait_for_timeout(1500)
        cards = await T.evaluate("[...document.querySelectorAll('.lv-card')].map(c=>c.textContent.trim().slice(0,20))"); print("live cards:", cards)
        await T.locator(".lv-card", has_text="Dee").click(); await T.wait_for_timeout(400)
        btns = await T.evaluate("[...document.querySelectorAll('.lv-det button')].map(b=>b.textContent.trim())"); print("detail buttons:", btns)
        bb = T.locator(".lv-det button", has_text="board")
        if await bb.count():
            await bb.first.click(); await T.wait_for_timeout(500)
            if await T.locator(".ui-ask").count(): print("ask:", await T.inner_text(".ui-ask p")); await T.click(".ui-ask [data-y]"); await T.wait_for_timeout(800)
        await D.evaluate("window.__live.send('beat')"); await asyncio.sleep(3.5)
        print("Dee's board open:", await D.locator(".sb-ov").count(), "| tiles:", await T.locator(".sb-side .sb-tile").count())
        print("errors:", errs); await b.close()
asyncio.run(main())
