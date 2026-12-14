import asyncio
from playwright.async_api import async_playwright
INIT = "document.addEventListener('DOMContentLoaded',()=>{new MutationObserver(()=>{const b=document.querySelector('[data-asst]'); if(b) b.click();}).observe(document.documentElement,{childList:true,subtree:true})})"
async def ctx(b, key, **kw):
    c = await b.new_context(**kw); await c.add_init_script(("try{localStorage.setItem('jw-live-key','owl');localStorage.setItem('jw-key-ok','owl')}catch(e){} " if key else "") + INIT); return c
URL = "file:///tmp/bu/lk_rt.html"
LK = "!!document.querySelector('.lk-ov')"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []; S = {}
        for nm in ["Nia Cole", "Amir Khan", "Zoe Park"]:
            pg = await (await ctx(b, True, viewport={"width": 1280, "height": 760})).new_page(); pg.on("pageerror", lambda x, nm=nm: errs.append(nm + ": " + str(x)))
            await pg.goto(URL + "#student-donow"); await pg.wait_for_timeout(700)
            bar = pg.locator("#livebar"); await bar.locator("input").nth(0).fill(nm); await bar.locator("input").nth(1).fill("8X2"); await bar.locator("button").first.click(); await pg.wait_for_timeout(300)
            S[nm.split()[0]] = pg
        N, A, Z = S["Nia"], S["Amir"], S["Zoe"]
        async def state(tag):
            print(f"{tag:46s} locked  Nia={await N.evaluate(LK)!s:5} Amir={await A.evaluate(LK)!s:5} Zoe={await Z.evaluate(LK)!s:5}")
        T = await (await ctx(b, True, viewport={"width": 1440, "height": 900})).new_page(); T.on("pageerror", lambda x: errs.append("T: " + str(x)))
        await T.goto(URL + "#teacher"); await asyncio.sleep(2)
        await T.evaluate("openMonitor('')"); await asyncio.sleep(5)
        tile = lambda nm: T.locator(".cc-tile", has_text=nm).locator("[data-lk]")
        print("wall tiles:", await T.locator(".cc-tile").count(), "| wall lock-all button:", await T.locator(".mon-h [data-cc=lock]").inner_text())
        await state("start")
        await tile("Nia").click(); await asyncio.sleep(2.5); await state("lock Nia only (tile padlock)")
        print("   wall:", await T.locator(".mon-h [data-cc=lock]").inner_text(), "| Nia tile:", await tile("Nia").inner_text(), "| toast:", await T.evaluate("document.querySelector('.cc-toast')?.textContent"))
        await T.screenshot(path="/tmp/bu/wall_lock.png"); await T.locator(".mon-h [data-cc=lock]").click(); await asyncio.sleep(2.5); await state("lock all")
        await tile("Amir").click(); await asyncio.sleep(2.5); await state("lock all, then unlock Amir")
        print("   wall:", await T.locator(".mon-h [data-cc=lock]").inner_text())
        # Amir can work while locked class
        inp = A.locator('#secs .q[data-key="dn1"] input').first; await inp.click(timeout=3000); await A.keyboard.type("12"); print("   Amir can type:", repr(await inp.input_value()))
        # large view button for Zoe
        await T.locator(".cc-tile", has_text="Zoe").locator(".cc-host").click(); await asyncio.sleep(1.5)
        print("   large view button:", await T.locator("[data-lkme]").inner_text())
        await T.locator("[data-lkme]").click(); await asyncio.sleep(2.5); await state("large view: unlock Zoe")
        print("   large view button now:", await T.locator("[data-lkme]").inner_text(), "| list:", (await T.locator("[data-list]").inner_text()).replace("\n", ", "))
        await T.locator("[data-lkme]").click(); await asyncio.sleep(2.5); await state("large view: lock Zoe again")
        await T.screenshot(path="/tmp/bu/wall_lock2.png"); await N.screenshot(path="/tmp/bu/stud_lock.png"); await T.keyboard.press("Escape"); await asyncio.sleep(0.5)
        # student refresh keeps their own state
        await A.reload(); await asyncio.sleep(4); await state("Amir refreshes (stays unlocked)")
        await N.reload(); await asyncio.sleep(4); await state("Nia refreshes (stays locked)")
        # teacher refresh: carries on
        await T.reload(); await asyncio.sleep(4)
        print("teacher after refresh, top-bar button:", await T.locator("#ccLock").inner_text())
        await T.evaluate("openMonitor('')"); await asyncio.sleep(5)
        print("   wall tiles after refresh:", [await tile(n).inner_text() for n in ["Nia", "Amir", "Zoe"]])
        await T.locator(".mon-h [data-cc=lock]").click(); await asyncio.sleep(2.5); await state("unlock all")
        await tile("Zoe").click(); await asyncio.sleep(2.5); await state("lock Zoe only")
        await tile("Zoe").click(); await asyncio.sleep(2.5); await state("unlock Zoe")
        print("   top-bar label:", await T.evaluate("document.getElementById('ccLock').textContent"))
        print("errors:", errs[:6]); await b.close()
asyncio.run(main())
