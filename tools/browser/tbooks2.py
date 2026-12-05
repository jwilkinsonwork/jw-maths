import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs=[]
        T = await (await b.new_context(viewport={"width":1440,"height":900})).new_page(); T.on("pageerror", lambda e: errs.append("T:"+str(e)))
        await T.goto("file:///tmp/bu/l5_live.html#teacher"); await T.wait_for_timeout(900); await T.evaluate("localStorage.setItem('jw-live-key','owl')")
        await T.click("#setBtn"); await T.wait_for_timeout(300); await T.click('[data-a="books"]'); await T.wait_for_timeout(1200)
        await T.click(".bk-top [data-lists]"); await T.wait_for_timeout(300)
        await T.fill(".bk-cl [data-cn]", "8x2"); await T.fill(".bk-cl [data-cs]", "Nia Cole\nAmir Khan\nZoë Brown"); await T.click(".bk-msg [data-save]"); await T.wait_for_timeout(1000)
        await T.click(".bk-top [data-back]"); await T.wait_for_timeout(900); await T.click(".bk-top [data-codes]"); await T.wait_for_timeout(300)
        code = {r[0]: r[1] for r in await T.evaluate("[...document.querySelectorAll('.bk-codes tr')].slice(1).map(r=>r.innerText.split('\\t'))")}; print("codes:", code)
        async def join(S, name, c):
            await S.select_option("#livebar [data-cls]", "8X2"); await S.select_option("#livebar [data-nm]", name); await S.fill("#livebar [data-code]", c); await S.click("#livebar [data-join]"); await S.wait_for_timeout(600)
        S = await (await b.new_context(viewport={"width":1280,"height":900})).new_page(); S.on("pageerror", lambda e: errs.append("S:"+str(e)))
        await S.goto("file:///tmp/bu/l5_live.html#student-donow"); await S.wait_for_timeout(1300)
        await join(S, "Nia Cole", code["Amir Khan"]); print("wrong code at join:", await S.inner_text("#livebar [data-err]"), "| joined?", await S.evaluate("!!state.verified"))
        await S.locator("#livebar").screenshot(path="/tmp/bu/bk_join2.png")
        await join(S, "Nia Cole", code["Nia Cole"]); print("right code:", (await S.inner_text("#livebar")).split("\n")[0][:80], "| verified:", await S.evaluate("state.verified"))
        # some work: Do Now Q2 wrong then right; activity Q2 wrong x3; MC wrong; exit Q1 right; exit Q2 wrong & certain
        q = '#secs .q[data-key="dn1"]'; await S.fill(q+' input', "7400"); await S.click(q+' [data-check]'); await S.fill(q+' input', "7300"); await S.click(q+' [data-check]')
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
        print("hand-in name box:", await S.input_value("#hiName"), "| read only:", await S.evaluate("document.querySelector('#hiName').readOnly"))
        print("handed in:", await S.evaluate("liveHandin(state.name, state.cls, 'Exit A 0/2').then(x=>x.ok)"))
        # an impostor: picks Nia's name in a fresh browser but can't join without her code; a forged hand-in without the code doesn't reach the book
        I = await (await b.new_context(viewport={"width":1280,"height":900})).new_page(); await I.goto("file:///tmp/bu/l5_live.html#student-donow"); await I.wait_for_timeout(1300)
        await I.evaluate("state.name='Nia Cole'; state.cls='8X2'; state.code='owl-99'; save()")
        print("forged hand-in accepted as PDF:", await I.evaluate("liveHandin('Nia Cole','8X2','fake').then(x=>x.ok)"))
        # student page: My work
        P = await (await b.new_context(viewport={"width":1280,"height":900})).new_page(); P.on("pageerror", lambda e: errs.append("P:"+str(e)))
        await P.goto("file:///tmp/bu/books_live.html"); await P.wait_for_timeout(600); await P.click("#me"); await P.wait_for_timeout(800)
        await P.select_option("#bkC", "8X2"); await P.select_option("#bkN", "Nia Cole"); await P.fill("#bkK", code["Nia Cole"]); await P.click(".bk-msg [data-go]"); await P.wait_for_timeout(1000)
        print("home:", (await P.inner_text(".bk-body")).replace("\n"," | ")[:160]); await P.screenshot(path="/tmp/bu/bk_home.png")
        await P.locator(".bk-body button[data-at=\"0\"]").first.click(timeout=5000); await P.wait_for_timeout(1200); await P.screenshot(path="/tmp/bu/bk_prog.png", full_page=True)
        print("progress:", (await P.inner_text(".bk-page")).replace("\n"," | ")[:600])
        print("chapters in Nia's book:", await P.evaluate("[...document.querySelectorAll('.bk-toc button')].length - 2"))
        print("errors:", errs); await b.close()
asyncio.run(main())
