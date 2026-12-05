import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs=[]
        T = await (await b.new_context(viewport={"width":1440,"height":900})).new_page(); T.on("pageerror", lambda e: errs.append("T:"+str(e)))
        await T.goto("file:///tmp/bu/l5_live.html#teacher"); await T.wait_for_timeout(900); await T.evaluate("localStorage.setItem('jw-live-key','owl')")
        await T.click("#setBtn"); await T.wait_for_timeout(300); await T.click('[data-a="books"]'); await T.wait_for_timeout(1200)
        await T.click(".bk-top [data-lists]"); await T.wait_for_timeout(300)
        await T.fill(".bk-cl [data-cn]", "8x2"); await T.fill(".bk-cl [data-cs]", "Cole, Nia\nKhan, Amir\nBrown, Zoë"); await T.click(".bk-msg [data-save]"); await T.wait_for_timeout(1000)
        await T.click(".bk-top [data-back]"); await T.wait_for_timeout(900); await T.click(".bk-top [data-codes]"); await T.wait_for_timeout(300)
        rows = lambda: T.evaluate("[...document.querySelectorAll('.bk-codes tr')].slice(1).map(r=>r.innerText.split('\\t').slice(0,2))")
        code = {r[0]: r[1] for r in await rows()}; print("codes:", code)
        S = await (await b.new_context(viewport={"width":1280,"height":900})).new_page(); S.on("pageerror", lambda e: errs.append("S:"+str(e)))
        await S.goto("file:///tmp/bu/l5_live.html#student-donow"); await S.wait_for_timeout(1300)
        await S.select_option("#livebar [data-cls]", "8X2"); await S.select_option("#livebar [data-nm]", "Cole, Nia"); await S.fill("#livebar [data-code]", code["Cole, Nia"]); await S.click("#livebar [data-join]"); await S.wait_for_timeout(600)
        print("Nia joined:", await S.evaluate("state.verified"))
        # teacher: give Nia a new code; then try Amir's code for Nia (taken)
        nia = T.locator('.bk-codes tr[data-row="8X2|Cole, Nia"]')
        await nia.locator("[data-chg]").click(); await nia.locator("[data-nc]").fill(code["Khan, Amir"]); await nia.locator("[data-ok]").click(); await T.wait_for_timeout(500)
        print("taken:", await nia.locator("[data-e]").inner_text())
        await nia.locator("[data-nc]").fill("tiger-77"); await nia.locator("[data-ok]").click(); await T.wait_for_timeout(700)
        print("after change:", await rows())
        await T.locator('.bk-codes tr[data-row="8X2|Khan, Amir"] [data-chg]').click(); await T.locator('.bk-codes tr[data-row="8X2|Khan, Amir"] [data-ok]').click(); await T.wait_for_timeout(700)
        print("Amir made-up code:", await rows())
        await T.screenshot(path="/tmp/bu/codes_page.png")
        # Nia hands in with her old code still in the lesson
        await S.click('#student .tabs button[data-sec="handin"]'); await S.wait_for_timeout(400)
        await S.click("#handin [data-pdf], [data-pdf]"); await S.wait_for_timeout(900)
        print("asked:", (await S.inner_text("[data-msg]"))[:80], "| button enabled:", await S.evaluate("!document.querySelector('[data-pdf]').disabled"))
        await S.fill("[data-nc]", code["Cole, Nia"]); await S.click("[data-ncgo]"); await S.wait_for_timeout(700); print("old code:", await S.inner_text("[data-ncerr]"))
        await S.fill("[data-nc]", "tiger-77"); await S.click("[data-ncgo]"); await S.wait_for_timeout(1500); print("new code:", (await S.inner_text("[data-msg]"))[:60], "| saved code:", await S.evaluate("state.code"))
        # the old code no longer opens her work
        P = await (await b.new_context(viewport={"width":1280,"height":900})).new_page(); await P.goto("file:///tmp/bu/books_live.html"); await P.wait_for_timeout(600); await P.click("#me"); await P.wait_for_timeout(800)
        await P.select_option("#bkC", "8X2"); await P.select_option("#bkN", "Cole, Nia"); await P.fill("#bkK", code["Cole, Nia"]); await P.click(".bk-msg [data-go]"); await P.wait_for_timeout(700)
        print("My work with old code:", await P.inner_text("[data-m]"))
        await P.fill("#bkK", "tiger-77"); await P.click(".bk-msg [data-go]"); await P.wait_for_timeout(900); print("with new code, lessons:", await P.locator(".bk-unit").count())
        print("errors:", errs); await b.close()
asyncio.run(main())
