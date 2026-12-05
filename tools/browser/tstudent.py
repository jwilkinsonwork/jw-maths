import asyncio
from playwright.async_api import async_playwright
SH="/tmp/shots/"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs=[]
        T = await (await b.new_context(viewport={"width":1366,"height":800})).new_page(); T.on("pageerror", lambda e: errs.append("T:"+str(e)))
        await T.goto("file:///tmp/bu/l5_live.html#teacher"); await T.wait_for_timeout(900); await T.evaluate("localStorage.setItem('jw-live-key','owl')")
        await T.click("#setBtn"); await T.wait_for_timeout(300); await T.click('[data-a="books"]'); await T.wait_for_timeout(1200)
        await T.click(".bk-top [data-lists]"); await T.wait_for_timeout(300)
        await T.fill(".bk-cl [data-cn]", "8x2"); await T.fill(".bk-cl [data-cs]", "Nia Cole\nAmir Khan\nDe Souza, Ana\nZoë Brown\nOliver Smith"); await T.click(".bk-msg [data-save]"); await T.wait_for_timeout(1200)
        print("lists after save:", await T.input_value(".bk-cl [data-cs]"), "|", (await T.inner_text(".bk-msg [data-m]"))[:60])
        await T.screenshot(path="/tmp/bu/t_lists.png")
        await T.click(".bk-top [data-back]"); await T.wait_for_timeout(900); await T.click(".bk-top [data-codes]"); await T.wait_for_timeout(300)
        code = {r[0]: r[1] for r in await T.evaluate("[...document.querySelectorAll('.bk-codes tr')].slice(1).map(r=>r.innerText.split('\\t'))")}; print("codes:", code)
        S = await (await b.new_context(viewport={"width":1366,"height":800})).new_page(); S.on("pageerror", lambda e: errs.append("S:"+str(e)))
        await S.goto("file:///tmp/bu/l5_live.html#student-donow"); await S.wait_for_timeout(1500)
        await S.screenshot(path=SH+"1_open_the_lesson.png")
        await S.select_option("#livebar [data-cls]", "8X2"); await S.select_option("#livebar [data-nm]", "Cole, Nia"); await S.fill("#livebar [data-code]", "fox-12"); await S.click("#livebar [data-join]"); await S.wait_for_timeout(700)
        await S.screenshot(path=SH+"2_wrong_code.png")
        await S.fill("#livebar [data-code]", code["Cole, Nia"]); await S.click("#livebar [data-join]"); await S.wait_for_timeout(800)
        print("names in dropdown:", await S.evaluate("[...document.querySelectorAll('#livebar [data-nm] option')].map(o=>o.textContent)"))
        # some work
        q = '#secs .q[data-key="dn1"]'; await S.fill(q+' input', "7400"); await S.click(q+' [data-check]'); await S.fill(q+' input', "7300"); await S.click(q+' [data-check]')
        q = '#secs .q[data-key="dn2"]'
        pass
        await S.evaluate("window.scrollTo(0,0)"); await S.wait_for_timeout(400); await S.screenshot(path=SH+"3_joined_doing_the_do_now.png")
        await S.click('#student .tabs button[data-sec="p1"]'); await S.wait_for_timeout(300)
        q = '#secs .q[data-key="a0-green-1"]'
        for v in ["0","72","2"]: await S.fill(q+' input', v); await S.click(q+' [data-check]'); await S.wait_for_timeout(80)
        q = '#secs .q[data-key="a0-green-0"]'; await S.fill(q+' input', "6"); await S.click(q+' [data-check]')
        await S.click('#student .tabs button[data-sec="exit"]'); await S.wait_for_timeout(300)
        q = '#secs .q[data-key="exA1"]'
        c = S.locator(q+' button', has_text="Certain")
        if await c.count(): await c.first.click()
        for i, v in enumerate(["5", "3"]): await S.locator(q+' input').nth(i).fill(v)
        await S.click(q+' [data-check]'); await S.wait_for_timeout(150)
        await S.click('#student .tabs button[data-sec="handin"]'); await S.wait_for_timeout(500)
        await S.screenshot(path=SH+"4_hand_in_name_locked.png")
        print("handed in:", await S.evaluate("liveHandin(state.name, state.cls, 'Exit A 0/2').then(x=>x.ok)"))
        # teacher renames Nia → Niamh and moves Amir to 8Y1
        await T.click(".bk-top [data-back]"); await T.wait_for_timeout(900); await T.click(".bk-top [data-codes]"); await T.wait_for_timeout(400)
        r = T.locator('.bk-codes tr[data-row="8X2|Cole, Nia"]'); await r.locator("[data-ren]").click(); await r.locator("[data-rn]").fill("Niamh Cole"); await r.locator("[data-ok]").click(); await T.wait_for_timeout(700)
        r = T.locator('.bk-codes tr[data-row="8X2|Khan, Amir"]'); await r.locator("[data-ren]").click(); await r.locator("[data-rc]").fill("8y1"); await r.locator("[data-ok]").click(); await T.wait_for_timeout(700)
        r = T.locator('.bk-codes tr[data-row="8X2|Smith, Oliver"]'); await r.locator("[data-ren]").click(); await r.locator("[data-rn]").fill("Zoë Brown"); await r.locator("[data-ok]").click(); await T.wait_for_timeout(700)
        print("taken:", await r.locator("[data-e]").inner_text())
        print("after renames:", await T.evaluate("[...document.querySelectorAll('.bk-codes tr')].slice(1).map(r=>r.innerText.split('\\t').slice(0,2).join(' '))"))
        await T.screenshot(path="/tmp/bu/t_codes.png")
        # student page
        P = await (await b.new_context(viewport={"width":1366,"height":800})).new_page(); P.on("pageerror", lambda e: errs.append("P:"+str(e)))
        await P.goto("file:///tmp/bu/books_live.html"); await P.wait_for_timeout(700); await P.screenshot(path=SH+"5_my_maths_work_page.png")
        await P.click("#me"); await P.wait_for_timeout(800)
        await P.select_option("#bkC", "8X2"); await P.select_option("#bkN", "Cole, Niamh"); await P.fill("#bkK", code["Cole, Nia"])
        await P.screenshot(path=SH+"6_sign_in.png")
        await P.click(".bk-msg [data-go]"); await P.wait_for_timeout(1000)
        await P.screenshot(path=SH+"7_my_work_home.png")
        await P.locator(".bk-body button[data-at=\"0\"]").first.click(); await P.wait_for_timeout(1200)
        await P.screenshot(path=SH+"8_what_to_work_on.png", full_page=True)
        await P.locator(".bk-toc button").nth(2).click(); await P.wait_for_timeout(1500)
        await P.screenshot(path=SH+"9_a_lesson_in_the_book.png")
        print("errors:", errs); await b.close()
asyncio.run(main())
