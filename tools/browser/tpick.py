import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs=[]
        # L5: an old-style (broken) picker list in storage, the Copy button, then save, then the picker
        T = await (await b.new_context(viewport={"width":1366,"height":800})).new_page(); T.on("pageerror", lambda e: errs.append("T:"+str(e)))
        await T.goto("file:///tmp/bu/l5_live.html#teacher"); await T.wait_for_timeout(800)
        await T.evaluate("""localStorage.setItem('jw-live-key','owl'); localStorage.setItem('jw-class-lists', JSON.stringify({cur:'8Y1', list:{'8Y1':{names:['Sam Lee','Ava Hart'],used:[]}, '8Z3':['Old Array Shape']}}))""")
        await T.reload(); await T.wait_for_timeout(800)
        await T.click("#setBtn"); await T.wait_for_timeout(300); await T.click('[data-a="books"]'); await T.wait_for_timeout(1200)
        await T.click(".bk-top [data-lists]"); await T.wait_for_timeout(300)
        await T.click("[data-local]"); await T.wait_for_timeout(300)
        print("copied boxes:", await T.evaluate("[...document.querySelectorAll('.bk-cl')].map(b=>b.querySelector('[data-cn]').value+': '+b.querySelector('[data-cs]').value.replace(/\\n/g,' / '))"))
        await T.fill(".bk-cl [data-cn]", "8x2"); await T.fill(".bk-cl [data-cs]", "Nia Cole\nAmir Khan")
        await T.click(".bk-msg [data-save]"); await T.wait_for_timeout(1200)
        await T.evaluate("document.querySelectorAll('.bk-ov').forEach(x=>x.remove())")
        await T.evaluate("openPicker()"); await T.wait_for_timeout(500)
        print("L5 picker classes:", await T.evaluate("[...document.querySelectorAll('.np-class option')].map(o=>o.textContent)"))
        await T.select_option(".np-class", "8X2"); await T.wait_for_timeout(300)
        print("L5 picker 8X2 names:", await T.evaluate("[...document.querySelectorAll('.np-chip')].map(c=>c.textContent)"))
        await T.select_option(".np-class", "8Z3"); await T.wait_for_timeout(300)
        print("L5 picker old-shape class works:", await T.evaluate("[...document.querySelectorAll('.np-chip')].map(c=>c.textContent)"))
        # L6 simulation: a different computer (nothing saved), lists come from the spreadsheet
        U = await (await b.new_context(viewport={"width":1366,"height":800})).new_page(); U.on("pageerror", lambda e: errs.append("U:"+str(e)))
        await U.goto("file:///tmp/bu/l6_sim.html#teacher"); await U.wait_for_timeout(900)
        await U.evaluate("openPicker()"); await U.wait_for_timeout(1200)
        print("L6 fresh computer picker classes:", await U.evaluate("[...document.querySelectorAll('.np-class option')].map(o=>o.textContent)"), "| names:", await U.evaluate("[...document.querySelectorAll('.np-chip')].map(c=>c.textContent)"))
        await U.screenshot(path="/tmp/bu/l6_picker.png")
        print("errors:", errs); await b.close()
asyncio.run(main())
