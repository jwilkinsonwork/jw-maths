import asyncio
from playwright.async_api import async_playwright
async def ctxk(b, **kw):
    c = await b.new_context(**kw); await c.add_init_script("try{localStorage.setItem('jw-live-key','owl');localStorage.setItem('jw-key-ok','owl')}catch(e){} document.addEventListener('DOMContentLoaded',()=>{new MutationObserver(()=>{const b=document.querySelector('[data-asst]'); if(b) b.click();}).observe(document.documentElement,{childList:true,subtree:true})})"); return c
async def ctxs(b, **kw):  # a student's computer: no teacher key
    c = await b.new_context(**kw); await c.add_init_script("document.addEventListener('DOMContentLoaded',()=>{new MutationObserver(()=>{const b=document.querySelector('[data-asst]'); if(b) b.click();}).observe(document.documentElement,{childList:true,subtree:true})})"); return c
URL="file:///tmp/bu/lk_rt.html"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs=[]; S={}
        for nm in ["Nia Cole","Amir Khan"]:
            pg = await (await ctxk(b, viewport={"width":1280,"height":760})).new_page(); pg.on("pageerror", lambda x, nm=nm: errs.append(nm+": "+str(x)))
            await pg.goto(URL+"#student-donow"); await pg.wait_for_timeout(700)
            bar = pg.locator("#livebar"); await bar.locator("input").nth(0).fill(nm); await bar.locator("input").nth(1).fill("8X2"); await bar.locator("button").first.click(); await pg.wait_for_timeout(300)
            S[nm.split()[0]] = pg
        N, A = S["Nia"], S["Amir"]
        T = await (await ctxk(b, viewport={"width":1440,"height":900})).new_page(); T.on("pageerror", lambda x: errs.append("T: "+str(x)))
        await T.goto(URL+"#teacher"); await asyncio.sleep(2)
        print("teacher buttons shown:", await T.evaluate("[!document.getElementById('ccGo').hidden, !document.getElementById('ccLock').hidden]"))
        await T.click("#ccLock"); await asyncio.sleep(2)
        print("locked:", await N.evaluate("!!document.querySelector('.lk-ov')"), await A.evaluate("!!document.querySelector('.lk-ov')"), "| teacher label:", await T.locator("#ccLock").inner_text())
        await N.screenshot(path="/tmp/bu/lock.png")
        inp = N.locator('#secs .q[data-key="dn1"] input').first; 
        try: await inp.click(timeout=1500)
        except Exception as e: print("click blocked: yes")
        await N.keyboard.type("123"); print("typed while locked:", repr(await inp.input_value()))
        await T.click("#ccLock"); await asyncio.sleep(2)
        print("unlocked:", await N.evaluate("!document.querySelector('.lk-ov')"), await A.evaluate("!document.querySelector('.lk-ov')"), "| label:", await T.locator("#ccLock").inner_text())
        # bring class to L.O.1
        await T.click("#ccGo"); await asyncio.sleep(0.4)
        print("menu:", (await T.locator(".cc-menu").inner_text()).replace("\n"," | ")[:200])
        await T.locator(".cc-menu button", has_text="L.O.1").last.click(); await asyncio.sleep(2)
        tab = "document.querySelector('#student .tabs button[aria-pressed=\"true\"]')?.dataset.sec"
        print("students now on:", await N.evaluate(tab), await A.evaluate(tab), "| toast:", await N.evaluate("document.querySelector('.cc-toast')?.textContent"))
        # refresh a student: not moved again
        await A.click('#student .tabs button[data-sec="donow"]'); await A.reload(); await asyncio.sleep(3)
        print("after refresh, Amir stays on his own tab:", await A.evaluate(tab))
        # lock survives a student refresh
        Sx = await (await ctxs(b, viewport={"width":1280,"height":760})).new_page(); Sx.on("pageerror", lambda x: errs.append("Sx: "+str(x)))
        await T.click("#ccLock"); await asyncio.sleep(1.5); await Sx.goto(URL+"#student-donow"); await asyncio.sleep(4)
        print("a student page opened (or refreshed) during the lock, before joining, is locked:", await Sx.evaluate("!!document.querySelector('.lk-ov')"))
        print("still locked after refresh:", await N.evaluate("!!document.querySelector('.lk-ov')"), "| joined again:", await N.evaluate("[document.querySelectorAll('#livebar input').length, document.querySelector('#livebar')?.innerText.slice(0,80), typeof ccLast, JSON.stringify(ccLast&&ccLast.lk)]"))
        # teacher refresh: lock carries on, then unlock
        await T.reload(); await asyncio.sleep(3)
        print("teacher after refresh shows:", await T.locator("#ccLock").inner_text())
        await T.click("#ccLock"); await asyncio.sleep(2); print("unlocked again:", await N.evaluate("!document.querySelector('.lk-ov')"))
        # student computer without key: no buttons
        print("student computer sees teacher buttons:", await Sx.evaluate("[!document.getElementById('ccGo').hidden, !document.getElementById('ccLock').hidden]"))
        print("errors:", errs[:5]); await b.close()
asyncio.run(main())
