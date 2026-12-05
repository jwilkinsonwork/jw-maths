import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs=[]
        T = await (await b.new_context(viewport={"width":1440,"height":900})).new_page(); T.on("pageerror", lambda e: errs.append("T:"+str(e)))
        await T.goto("file:///tmp/bu/l5_live.html#teacher"); await T.wait_for_timeout(900); await T.evaluate("localStorage.setItem('jw-live-key','owl')")
        await T.click("#setBtn"); await T.wait_for_timeout(300); await T.click('[data-a="books"]'); await T.wait_for_timeout(1200)
        print("empty shelf:", (await T.inner_text(".bk-body"))[:60].replace("\n"," "))
        await T.click(".bk-top [data-lists]"); await T.wait_for_timeout(300)
        await T.fill(".bk-cl [data-cn]", "8x2"); await T.fill(".bk-cl [data-cs]", "Nia Cole\nAmir Khan\nZoë Brown")
        await T.click(".bk-msg [data-save]"); await T.wait_for_timeout(1000); print("save:", await T.inner_text(".bk-msg [data-m]"))
        await T.click(".bk-top [data-back]"); await T.wait_for_timeout(1000); await T.click(".bk-top [data-codes]"); await T.wait_for_timeout(300)
        codes = await T.evaluate("[...document.querySelectorAll('.bk-codes tr')].slice(1).map(r=>r.innerText.split('\\t'))"); print("codes:", codes)
        await T.screenshot(path="/tmp/bu/bk_codes.png")
        code = {r[0]: r[1] for r in codes}
        async def student(name, files):
            S = await (await b.new_context(viewport={"width":1280,"height":900})).new_page(); S.on("pageerror", lambda e: errs.append(name+":"+str(e)))
            for f in files:
                await S.goto(f"file:///tmp/bu/{f}#student-donow"); await S.wait_for_timeout(1200)
                if await S.locator("#livebar [data-cls]").count():
                    await S.select_option("#livebar [data-cls]", "8X2"); await S.select_option("#livebar [data-nm]", name); await S.click("#livebar [data-join]"); await S.wait_for_timeout(200)
                q = '#secs .q[data-key="dn1"]' if "l5" in f else '#secs .q[data-key="dn0"]'; await S.fill(q+' input', "7400" if "l5" in f else "5.0"); await S.click(q+' [data-check]'); await S.wait_for_timeout(100)
                r = await S.evaluate(f"liveHandin(state.name, state.cls, 'Do Now 1/4').then(x=>x.ok)"); print(name, f, "joined as", await S.evaluate("state.name+' | '+state.cls"), "handed in:", r)
            return S
        if True:
            S1 = await (await b.new_context(viewport={"width":1280,"height":900})).new_page(); await S1.goto("file:///tmp/bu/l5_live.html#student-donow"); await S1.wait_for_timeout(1200)
            await S1.locator("#livebar").screenshot(path="/tmp/bu/bk_join.png"); print("join bar:", (await S1.inner_text("#livebar")).replace("\n"," ")[:90])
        A = await student("Nia Cole", ["l5_live.html", "l4_live.html"]); Z = await student("Zoë Brown", ["l4_live.html"])
        await T.click(".bk-top [data-back]"); await T.wait_for_timeout(1200)
        await T.fill(".bk-top [data-q]", "nia"); await T.wait_for_timeout(200); print("search nia:", (await T.inner_text(".bk-body")).replace("\n"," | ")[:120])
        await T.screenshot(path="/tmp/bu/bk_shelf.png")
        await T.click(".bk-unit"); await T.wait_for_timeout(1200); print("toc:", await T.evaluate("[...document.querySelectorAll('.bk-toc button')].map(b=>b.innerText.replace(/\\n/g,' · '))"))
        await T.screenshot(path="/tmp/bu/bk_cover.png"); await T.keyboard.press("ArrowRight"); await T.wait_for_timeout(900); await T.screenshot(path="/tmp/bu/bk_page.png")
        print("page 2 head:", await T.inner_text(".bk-ph"))
        # student opens their own book on the standalone page
        S = await (await b.new_context(viewport={"width":1280,"height":900})).new_page(); S.on("pageerror", lambda e: errs.append("S:"+str(e)))
        await S.goto("file:///tmp/bu/books_live.html"); await S.wait_for_timeout(600); await S.click("#me"); await S.wait_for_timeout(300)
        await S.fill("#bkC", "8X2"); await S.fill("#bkN", "Zoë Brown"); await S.fill("#bkK", code["Nia Cole"]); await S.click(".bk-msg [data-go]"); await S.wait_for_timeout(800)
        print("wrong code (Nia's code for Zoë):", await S.inner_text(".bk-msg [data-m]"))
        await S.fill("#bkK", code["Zoë Brown"]); await S.click(".bk-msg [data-go]"); await S.wait_for_timeout(1200)
        print("Zoë's book toc:", await S.evaluate("[...document.querySelectorAll('.bk-toc button')].map(b=>b.innerText.replace(/\\n/g,' · '))"))
        await S.screenshot(path="/tmp/bu/bk_student.png")
        print("errors:", errs); await b.close()
asyncio.run(main())
