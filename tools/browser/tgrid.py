import asyncio
from playwright.async_api import async_playwright
async def ctxk(b, **kw):
    c = await b.new_context(**kw); await c.add_init_script("try{localStorage.setItem('jw-live-key','owl');localStorage.setItem('jw-key-ok','owl')}catch(e){} document.addEventListener('DOMContentLoaded',()=>{new MutationObserver(()=>{const b=document.querySelector('[data-asst]'); if(b) b.click();}).observe(document.documentElement,{childList:true,subtree:true})})"); return c
URL="file:///tmp/bu/l5_rt.html"
async def chk(pg, key, val):
    q = pg.locator(f'#secs .q[data-key="{key}"]'); await q.locator("input").first.fill(val); await q.locator("[data-check]").first.click(); await asyncio.sleep(0.4)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs=[]; S={}
        for nm, cl in [("Nia Cole","8X2"),("Amir Khan","8X2"),("Zoe Brown","8X2"),("Leo Hart","8X2")]:
            pg = await (await ctxk(b, viewport={"width":1280,"height":760})).new_page(); pg.on("pageerror", lambda x, nm=nm: errs.append(nm+": "+str(x)))
            await pg.goto(URL+"#student-donow"); await pg.wait_for_timeout(700)
            bar = pg.locator("#livebar"); await bar.locator("input").nth(0).fill(nm); await bar.locator("input").nth(1).fill(cl); await bar.locator("button").first.click(); await pg.wait_for_timeout(300)
            S[nm.split()[0]] = pg
        await chk(S["Nia"], "dn1", "7300")
        await chk(S["Amir"], "dn1", "999"); await chk(S["Amir"], "dn1", "999")
        await chk(S["Zoe"], "dn1", "999"); await chk(S["Leo"], "dn1", "12"); await chk(S["Leo"], "dn1", "7300")
        await asyncio.sleep(1.5)
        print("Amir payload:", await S["Amir"].evaluate("(()=>{const p=window.__live.payload('beat');return [p.rk.slice(0,60),p.g.slice(0,10),p.gw.slice(0,10)]})()"))
        T = await (await ctxk(b, viewport={"width":1440,"height":900})).new_page(); T.on("pageerror", lambda x: errs.append("T: "+str(x)))
        await T.goto(URL+"#teacher"); await T.wait_for_timeout(800)
        await T.click("#setBtn"); await T.wait_for_timeout(200); await T.click('[data-a="live"]'); await T.wait_for_timeout(1500)
        await T.click(".lv-h [data-mon]"); await asyncio.sleep(4)
        print("tiles:", await T.locator(".cc-tile").count())
        await T.click('[data-view="grid"]'); await asyncio.sleep(1)
        print("grid shown:", await T.evaluate("[!document.querySelector('.gv').hidden, document.querySelector('.cc-grid').hidden, document.querySelectorAll('.gv-t tbody tr').length, document.querySelectorAll('.gv-t [data-gk]').length]"))
        print("rows:", await T.evaluate("[...document.querySelectorAll('.gv-t tbody tr')].map(r=>r.querySelector('.gv-n').innerText.trim()+': '+[...r.querySelectorAll('.gv-c')].slice(0,4).map(c=>c.className.match(/k\\d/)[0]+(c.innerText||'')).join(' '))"))
        print("footer dn0:", await T.evaluate("document.querySelectorAll('.gv-t tfoot td')[2].innerText.replace(/\\n/g,' ')"))
        await T.click('.gv-t [data-gk="dn1"]'); await asyncio.sleep(2)
        print("panel:", (await T.locator(".gv-side").inner_text())[:600])
        await T.screenshot(path="/tmp/bu/grid.png")
        await S["Zoe"].click('#student .tabs button[data-sec="p1"]'); await asyncio.sleep(0.5)
        await T.click(".gv-send"); await asyncio.sleep(2.5)
        print("Zoe sent to the question:", await S["Zoe"].evaluate("[document.querySelector('#student .tabs button[aria-pressed=\"true\"]')?.dataset.sec, (()=>{const r=document.querySelector('#student .q[data-key=\"dn1\"]').getBoundingClientRect();return r.top<innerHeight&&r.bottom>0})()]"))
        await T.locator(".gv-t tbody .gv-n", has_text="Zoe").click(); await asyncio.sleep(1.5)
        print("focus on Zoe:", await T.evaluate("[!document.querySelector('.mon-focus').hidden, document.querySelector('.gv').hidden]"))
        await T.keyboard.press("Escape"); await asyncio.sleep(0.5)
        print("back to grid:", await T.evaluate("[!document.querySelector('.gv').hidden, document.querySelector('.cc-grid').hidden]"))
        await T.click('[data-view="tiles"]'); await asyncio.sleep(2)
        print("tiles again, painted:", await T.evaluate("[document.querySelector('.cc-grid').hidden, [...document.querySelectorAll('.cc-host')].filter(h=>h.shadowRoot&&h.shadowRoot.querySelector('.q[data-key]')).length]"))
        print("errors:", errs[:5]); await b.close()
asyncio.run(main())
