import asyncio
from playwright.async_api import async_playwright
INIT = "document.addEventListener('DOMContentLoaded',()=>{new MutationObserver(()=>{const b=document.querySelector('[data-asst]'); if(b) b.click();}).observe(document.documentElement,{childList:true,subtree:true})})"
async def ctx(b, key, **kw):
    c = await b.new_context(**kw); await c.add_init_script(("try{localStorage.setItem('jw-live-key','owl');localStorage.setItem('jw-key-ok','owl')}catch(e){} " if key else "") + INIT); return c
URL = "file:///tmp/bu/lk_rt.html"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []; S = {}
        T = await (await ctx(b, True, viewport={"width": 1440, "height": 900})).new_page(); T.on("pageerror", lambda x: errs.append("T: " + str(x)))
        await T.goto(URL + "#teacher"); await asyncio.sleep(2); await T.evaluate("openMonitor('')"); await asyncio.sleep(3)
        for nm in ["Nia Cole", "Amir Khan"]:
            pg = await (await ctx(b, True, viewport={"width": 1280, "height": 760})).new_page(); pg.on("pageerror", lambda x, nm=nm: errs.append(nm + ": " + str(x)))
            await pg.goto(URL + "#student-donow"); await pg.wait_for_timeout(700)
            bar = pg.locator("#livebar"); await bar.locator("input").nth(0).fill(nm); await bar.locator("input").nth(1).fill("8X2"); await bar.locator("button").first.click(); await pg.wait_for_timeout(300)
            await pg.click('#student .tabs button[data-sec="p1"]'); await pg.wait_for_timeout(800)
            q = pg.locator("#secs .q:has(.part):visible").nth(1)
            print(nm, "question:", (await q.inner_text())[:110].replace("\n", " "))
            for i in range(await q.locator(".part input").count()): await q.locator(".part input").nth(i).fill("1")
            await q.locator("[data-check]").click(); await pg.wait_for_timeout(500); await q.scroll_into_view_if_needed()
            S[nm] = pg; S[nm + "k"] = await q.get_attribute("data-key"); print("   key:", S[nm + "k"])
        await asyncio.sleep(5)
        await T.locator(".cc-tile", has_text="Nia").locator(".cc-host").click(); await asyncio.sleep(3)
        await T.locator("[data-anbme]").click(); await asyncio.sleep(3)
        print("one piece header:", (await T.locator(".anb-q").inner_text())[:140].replace("\n", " | "))
        await T.locator("[data-m=cmp]").click(); await asyncio.sleep(1)
        await T.locator("[data-rnd=ww]").click(); await asyncio.sleep(1.5)
        print("side by side header:", (await T.locator(".anb-q").inner_text())[:200].replace("\n", " | "))
        print("card questions:", [ (await c.inner_text())[:90].replace("\n"," ") for c in await T.locator(".anb-cq").all()])
        await T.screenshot(path="/tmp/bu/anb_cmp.png")
        await T.locator("[data-m=wrong]").click(); await asyncio.sleep(1)
        print("wrong answers header:", (await T.locator(".anb-q").inner_text())[:200].replace("\n", " | "))
        # different numbers: give pupil B another version of the question, as a similar question would
        await T.locator("[data-m=one]").click(); await asyncio.sleep(0.5)
        await T.evaluate("()=>{ window.__anbP[1].q = 'Red : blue = 7 : 2. How many parts make the whole?'; }")
        await T.locator("[data-m=cmp]").click(); await asyncio.sleep(0.8)
        print("different numbers, side by side header:", (await T.locator(".anb-q").inner_text())[:200].replace("\n", " | "))
        print("card questions:", [(await c.inner_text())[:60].replace("\n", " ") for c in await T.locator(".anb-cq").all()])
        await T.screenshot(path="/tmp/bu/anb_cmp2.png")
        await T.locator("[data-m=wrong]").click(); await asyncio.sleep(0.8); print("different numbers, wrong answers header:", (await T.locator(".anb-q").inner_text())[:200].replace("\n", " | "))
        await T.locator("[data-m=one]").click(); await asyncio.sleep(0.5)
        for _ in range(2):
            await T.locator(".anb-nav [data-next]").click(); await asyncio.sleep(0.6); print("one piece header:", (await T.locator(".anb-q").inner_text())[:60])
        await T.evaluate("window.__pwned = 0")
        bad = 'Bad <img src=x onerror="window.__pwned=1"><script>window.__pwned=1</script><a href="javascript:window.__pwned=1">x</a><svg><foreignObject><img src=x onerror="window.__pwned=1"></foreignObject></svg> <b>ok</b>'
        await T.evaluate("(b)=>{ window.__anbP[1].q = window.__anbClean(b); }", bad); await T.locator(".anb-nav [data-next]").click(); await asyncio.sleep(0.8)
        print("cleaned:", await T.evaluate("(b)=>window.__anbClean(b)", bad))
        print("planted script ran on teacher page:", await T.evaluate("window.__pwned"))
        print("errors:", errs[:5]); await b.close()
asyncio.run(main())
