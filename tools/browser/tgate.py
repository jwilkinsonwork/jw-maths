import asyncio, json, urllib.request
from playwright.async_api import async_playwright
SH="/tmp/shots/"
def codes():
    j = json.load(urllib.request.urlopen("http://127.0.0.1:8787/exec?t=codes&key=owl")); return j
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs=[]
        T = await (await b.new_context(viewport={"width":1366,"height":800})).new_page(); T.on("pageerror", lambda e: errs.append("T:"+str(e)))
        await T.goto("file:///tmp/bu/l5_live.html#teacher"); await T.wait_for_timeout(900); await T.evaluate("localStorage.setItem('jw-live-key','owl')")
        await T.click("#setBtn"); await T.wait_for_timeout(300); await T.click('[data-a="books"]'); await T.wait_for_timeout(1200)
        await T.click(".bk-top [data-lists]"); await T.wait_for_timeout(300)
        await T.fill(".bk-cl [data-cn]", "8x2"); await T.fill(".bk-cl [data-cs]", "Nia Cole\nAmir Khan"); await T.click(".bk-msg [data-save]"); await T.wait_for_timeout(1200)
        await T.click(".bk-top [data-back]"); await T.wait_for_timeout(900); await T.click(".bk-top [data-codes]"); await T.wait_for_timeout(300)
        code = {r[0]: r[1] for r in await T.evaluate("[...document.querySelectorAll('.bk-codes tr')].slice(1).map(r=>r.innerText.split('\\t'))")}
        ctx = await b.new_context(viewport={"width":1366,"height":800}); S = await ctx.new_page(); S.on("pageerror", lambda e: errs.append("S:"+str(e)))
        await S.goto("file:///tmp/bu/l5_live.html#student-donow"); await S.wait_for_timeout(1500)
        vis = lambda: S.evaluate("[!!document.querySelector('#student .tabs').offsetParent, !!document.querySelector('#secs').offsetParent]")
        print("1 not signed in: tabs/work visible:", await vis(), "| gated:", await S.evaluate("document.getElementById('student').classList.contains('gated')"))
        await S.screenshot(path=SH+"g1_locked.png")
        await S.select_option("#livebar [data-cls]", "8X2"); await S.select_option("#livebar [data-nm]", "Cole, Nia"); await S.fill("#livebar [data-code]", "nope"); await S.click("#livebar [data-join]"); await S.wait_for_timeout(700)
        print("2 wrong code: visible:", await vis(), "|", await S.inner_text("#livebar [data-err]"))
        await S.fill("#livebar [data-code]", code["Cole, Nia"]); await S.click("#livebar [data-join]"); await S.wait_for_timeout(900)
        print("3 right code: visible:", await vis())
        await S.reload(); await S.wait_for_timeout(1500); print("4 after refresh: visible:", await vis(), "| ask:", await S.evaluate("[...document.querySelectorAll('.ui-ask')].map(x=>x.innerText)"))
        await S.click("#livebar [data-me]"); await S.wait_for_timeout(400); print("5 'Not you?': visible:", await vis())
        await S.fill("#livebar [data-code]", code["Cole, Nia"]); await S.select_option("#livebar [data-cls]", "8X2"); await S.select_option("#livebar [data-nm]", "Cole, Nia"); await S.click("#livebar [data-join]"); await S.wait_for_timeout(900)
        # teacher changes Nia's code -> next visit she has to sign in again
        urllib.request.urlopen(urllib.request.Request("http://127.0.0.1:8787/exec", data=json.dumps({"t":"setcode","key":"owl","cls":"8X2","name":"Cole, Nia","code":"zebra-77"}).encode(), headers={"Content-Type":"text/plain"})) ; await T.wait_for_timeout(300)
        print("setcode reply:", await T.evaluate("liveGet({t:'check', cls:'8X2', name:'Cole, Nia', code:'zebra-77'})"))
        await S.reload(); await S.wait_for_timeout(1800); print("ask?", await S.evaluate("[...document.querySelectorAll('.ui-ask')].map(x=>x.innerText)")); print("6 code changed by teacher, after refresh: visible:", await vis(), "|", (await S.inner_text("#livebar"))[:120].replace("\n"," / "))
        await S.screenshot(path=SH+"g2_new_code.png")
        # teacher on a fresh computer
        U = await (await b.new_context(viewport={"width":1366,"height":800})).new_page(); U.on("pageerror", lambda e: errs.append("U:"+str(e)))
        await U.goto("file:///tmp/bu/l5_live.html#student-donow"); await U.wait_for_timeout(1500)
        await U.click("#livebar [data-tk]"); await U.fill("#livebar [data-tkw] input", "cat"); await U.click("#livebar [data-tkw] button"); await U.wait_for_timeout(700)
        print("7 wrong teacher key:", await U.evaluate("[!!document.querySelector('#secs').offsetParent, localStorage.getItem('jw-live-key')]"), await U.inner_text("#livebar [data-tke]"))
        await U.fill("#livebar [data-tkw] input", "owl"); await U.click("#livebar [data-tkw] button"); await U.wait_for_timeout(900)
        print("8 right teacher key: work visible:", await U.evaluate("!!document.querySelector('#secs').offsetParent"))
        # the teacher's own computer that already used Live class
        await T.goto("file:///tmp/bu/l5_live.html#student-donow"); await T.reload(); await T.wait_for_timeout(1500)
        print("9 teacher computer (key used in Live class):", await T.evaluate("!!document.querySelector('#secs').offsetParent"))
        # a student who typed a made-up key into Live class settings stays locked
        V = await (await b.new_context(viewport={"width":1366,"height":800})).new_page()
        await V.goto("file:///tmp/bu/l5_live.html#student-donow"); await V.wait_for_timeout(300); await V.evaluate("localStorage.setItem('jw-live-key','guess')"); await V.reload(); await V.wait_for_timeout(1500)
        print("10 made-up key in storage:", await V.evaluate("!!document.querySelector('#secs').offsetParent"))
        print("errors:", errs)
        await b.close()
asyncio.run(main())
