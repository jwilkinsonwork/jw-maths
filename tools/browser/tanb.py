import asyncio
from playwright.async_api import async_playwright
async def ctxk(b, **kw):
    c = await b.new_context(**kw); await c.add_init_script("try{localStorage.setItem('jw-live-key','owl');localStorage.setItem('jw-key-ok','owl')}catch(e){} document.addEventListener('DOMContentLoaded',()=>{new MutationObserver(()=>{const b=document.querySelector('[data-asst]'); if(b) b.click();}).observe(document.documentElement,{childList:true,subtree:true})})"); return c
URL="file:///tmp/bu/l5_rt.html"
async def chk(pg, key, val):
    q = pg.locator(f'#secs .q[data-key="{key}"]'); await q.locator("input").first.fill(val); await q.locator("[data-check]").first.click(); await asyncio.sleep(0.4)
async def draw(pg, key):
    await pg.locator(f'#secs .q[data-key="{key}"] [data-np]').first.click(); await pg.wait_for_timeout(500)
    cv = pg.locator(".np-ov canvas.ink"); bb = await cv.bounding_box()
    for row in range(3):
        await pg.mouse.move(bb["x"]+60, bb["y"]+60+row*50); await pg.mouse.down()
        for i in range(10): await pg.mouse.move(bb["x"]+60+i*25, bb["y"]+60+row*50+(i%2)*12)
        await pg.mouse.up()
    await pg.wait_for_timeout(400); await pg.locator(".np-ov .np-head button").first.click(); await pg.wait_for_timeout(300)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs=[]; S={}
        for nm in ["Nia Cole","Amir Khan","Zoe Brown","Leo Hart"]:
            pg = await (await ctxk(b, viewport={"width":1280,"height":760})).new_page(); pg.on("pageerror", lambda x, nm=nm: errs.append(nm+": "+str(x)))
            await pg.goto(URL+"#student-donow"); await pg.wait_for_timeout(700)
            bar = pg.locator("#livebar"); await bar.locator("input").nth(0).fill(nm); await bar.locator("input").nth(1).fill("8X2"); await bar.locator("button").first.click(); await pg.wait_for_timeout(300)
            S[nm.split()[0]] = pg
        T = await (await ctxk(b, viewport={"width":1440,"height":900})).new_page(); T.on("pageerror", lambda x: errs.append("T: "+str(x)))
        await T.goto(URL+"#teacher"); await T.wait_for_timeout(800)
        await T.click("#setBtn"); await T.wait_for_timeout(200); await T.click('[data-a="live"]'); await T.wait_for_timeout(1500)
        await T.click(".lv-h [data-mon]"); await asyncio.sleep(3)
        await chk(S["Nia"], "dn1", "7300"); await draw(S["Nia"], "dn1")
        await chk(S["Amir"], "dn1", "999"); await draw(S["Amir"], "dn1")
        await chk(S["Zoe"], "dn1", "999"); await chk(S["Leo"], "dn1", "7300")
        await asyncio.sleep(3)
        await T.click('[data-view="grid"]'); await asyncio.sleep(1); await T.click('.gv-t [data-gk="dn1"]'); await asyncio.sleep(1.5)
        await T.click('[data-anbq]'); await asyncio.sleep(2.5)
        print("board open:", await T.locator(".anb-ov").count(), "| question:", (await T.inner_text(".anb-q"))[:60])
        print("one piece:", (await T.inner_text(".anb-show")).replace("\n"," | ")[:120], "| has ink canvas:", await T.locator(".anb-show canvas").count())
        print("drawer:", (await T.inner_text(".anb-drawer")).replace("\n"," | ")[:300])
        names = await T.evaluate("document.querySelector('.anb-ov').innerText"); print("any real name shown:", any(n in names for n in ["Nia","Amir","Zoe","Cole","Khan","Brown"]))
        await T.screenshot(path="/tmp/bu/anb_one.png")
        await T.click('[data-m="cmp"]'); await asyncio.sleep(1)
        print("compare:", await T.evaluate("[...document.querySelectorAll('.anb-show .anb-card')].map(c=>c.querySelector('.anb-lab')?.textContent+':'+(c.querySelector('.anb-ans')?.innerText.replace(/\\n/,' ')||'-')+':ink='+!!c.querySelector('canvas'))"))
        ans = "[...document.querySelectorAll('.anb-show .anb-card')].map(c=>(c.querySelector('.anb-ans')?.innerText.includes('7300')?'right':'wrong')).join('+')"
        for kind in ["rr","ww","rw","rw","rw"]:
            await T.click(f'[data-rnd="{kind}"]'); await asyncio.sleep(0.4); print(kind, "->", await T.evaluate(ans))
        print("random group shown only in compare:", await T.evaluate("!document.querySelector('.anb-rnd').hidden"))
        # pen
        st = T.locator(".anb-stage"); bb = await st.bounding_box(); await T.mouse.move(bb["x"]+200, bb["y"]+150); await T.mouse.down()
        for i in range(15): await T.mouse.move(bb["x"]+200+i*15, bb["y"]+150+(i%3)*10)
        await T.mouse.up(); 
        px = "(()=>{const c=document.querySelector('.anb-ink');const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i])n++;return n})()"
        print("pen pixels:", await T.evaluate(px)); await T.screenshot(path="/tmp/bu/anb_cmp.png")
        await T.click("[data-undo]"); print("after undo:", await T.evaluate(px))
        await T.click('[data-m="wrong"]'); await asyncio.sleep(0.6); print("wrong answers:", (await T.inner_text(".anb-show")).replace("\n"," | ")[:200]); await T.screenshot(path="/tmp/bu/anb_wrong.png")
        await T.keyboard.press("Escape"); await asyncio.sleep(0.4)
        print("Esc closed board only:", await T.locator(".anb-ov").count() == 0, await T.locator(".mon-ov").count() == 1)
        # from a student's screen
        await T.click('[data-view="tiles"]'); await asyncio.sleep(1); await T.locator(".cc-tile", has_text="Amir").click(); await asyncio.sleep(2)
        await T.click("[data-anbme]"); await asyncio.sleep(2.5)
        print("vq:", await T.evaluate("RTT.p[Object.keys(RTT.p).find(u=>RTT.p[u].name===\"Amir Khan\")].vq")); print("from Amir screen:", (await T.inner_text(".anb-show")).replace("\n"," | ")[:100], "| drawer hidden:", await T.evaluate("document.querySelector('.anb-drawer').hidden"))
        print("errors:", errs[:5]); await b.close()
asyncio.run(main())
