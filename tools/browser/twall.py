import asyncio
from playwright.async_api import async_playwright
async def ctxk(b, **kw):  # a computer where the teacher key has been accepted, so the older tests can use the typed-name join
    c = await b.new_context(**kw); await c.add_init_script("try{localStorage.setItem('jw-live-key','owl');localStorage.setItem('jw-key-ok','owl')}catch(e){} document.addEventListener('DOMContentLoaded',()=>{new MutationObserver(()=>{const b=document.querySelector('[data-asst]'); if(b) b.click();}).observe(document.documentElement,{childList:true,subtree:true})})"); return c

URL="file:///tmp/bu/l5_rt.html"
TILE_Q = """(args)=>{const [name,key]=args; const t=[...document.querySelectorAll('.cc-tile')].find(x=>x.innerText.includes(name)); if(!t) return 'no tile'; const r=t.querySelector('.cc-host').shadowRoot; if(!r) return 'no shadow'; const q=r.querySelector(`.q[data-key="${key}"] input`); return q? q.value : 'no input'}"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs=[]
        studs = {}
        for nm, cl in [("Nia Cole","8X2"),("Amir Khan","8X2"),("Zoe Brown","8X2")]:
            pg = await (await ctxk(b, viewport={"width":1280,"height":760})).new_page(); pg.on("pageerror", lambda x, nm=nm: errs.append(nm+": "+str(x)))
            await pg.goto(URL+"#student-donow"); await pg.wait_for_timeout(700)
            bar = pg.locator("#livebar"); await bar.locator("input").nth(0).fill(nm); await bar.locator("input").nth(1).fill(cl); await bar.locator("button").first.click(); await pg.wait_for_timeout(300)
            studs[nm.split()[0]] = pg
        N = studs["Nia"]; await asyncio.sleep(1)
        print("student RT:", await N.evaluate("[RT.ok, RT.uid, !!RTS]"))
        T = await (await ctxk(b, viewport={"width":1440,"height":900})).new_page(); T.on("pageerror", lambda x: errs.append("T: "+str(x)))
        await T.goto(URL+"#teacher"); await T.wait_for_timeout(800); await T.evaluate("localStorage.setItem('jw-live-key','owl')")
        await T.click("#setBtn"); await T.wait_for_timeout(200); await T.click('[data-a="live"]'); await T.wait_for_timeout(1500)
        await T.click(".lv-h [data-mon]"); await asyncio.sleep(4)
        print("wall tiles:", await T.evaluate("[...document.querySelectorAll('.cc-tile')].map(t=>t.querySelector('.cc-h').innerText.replace(/\\n/g,' '))"))
        print("Nia tile shows questions:", await T.evaluate("(()=>{const t=[...document.querySelectorAll('.cc-tile')].find(x=>x.innerText.includes('Nia'));const r=t&&t.querySelector('.cc-host').shadowRoot;return r?r.querySelectorAll('.q[data-key]').length:-1})()"))
        # Nia types (no check) and Amir goes to L.O.1
        await N.locator('#secs .q[data-key="dn1"] input').fill("73"); await asyncio.sleep(0.4); await N.locator('#secs .q[data-key="dn1"] input').fill("7300"); await asyncio.sleep(2)
        print("Nia's typing on the wall:", await T.evaluate(TILE_Q, ["Nia", "dn1"]))
        await N.click('#secs .q[data-key="dn1"] [data-check]'); await asyncio.sleep(2)
        print("Nia's check on the wall:", await T.evaluate("(()=>{const t=[...document.querySelectorAll('.cc-tile')].find(x=>x.innerText.includes('Nia'));const r=t.querySelector('.cc-host').shadowRoot;const q=r.querySelector('.q[data-key=\"dn1\"]');return q?q.innerText.includes('Correct'):null})()"))
        A = studs["Amir"]; await A.click('#student .tabs button[data-sec="p1"]'); await A.mouse.wheel(0, 500); await asyncio.sleep(2.5)
        print("Amir's tab on the wall:", await T.evaluate("(()=>{const t=[...document.querySelectorAll('.cc-tile')].find(x=>x.innerText.includes('Amir'));const r=t.querySelector('.cc-host').shadowRoot;return [r.querySelector('.tabs button[aria-pressed=\"true\"]')?.textContent, r.querySelector('.scr-page').style.transform]})()"))
        # Nia opens a notepad and draws slowly: the in-progress line should show
        await N.locator('#secs .q[data-key="dn0"] [data-np]').first.click(); await N.wait_for_timeout(500)
        cv = N.locator(".np-ov canvas.ink"); bb = await cv.bounding_box()
        await N.mouse.move(bb["x"]+60, bb["y"]+60); await N.mouse.down()
        for i in range(12): await N.mouse.move(bb["x"]+60+i*20, bb["y"]+60+(i%2)*20); await N.wait_for_timeout(60)
        await asyncio.sleep(1.2)
        mid = await T.evaluate("(()=>{const t=[...document.querySelectorAll('.cc-tile')].find(x=>x.innerText.includes('Nia'));const r=t.querySelector('.cc-host').shadowRoot;const c=r.querySelector('.scr-cur');if(!c)return 'no notepad';const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i])n++;return n})()")
        print("Nia's line while drawing (pixels):", mid)
        await N.mouse.up(); await asyncio.sleep(2)
        done = await T.evaluate("(()=>{const t=[...document.querySelectorAll('.cc-tile')].find(x=>x.innerText.includes('Nia'));const r=t.querySelector('.cc-host').shadowRoot;const c=r.querySelector('.scr-np canvas:not(.scr-cur)');if(!c)return 'no notepad';const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i])n++;return n})()")
        print("Nia's finished line (pixels):", done)
        await T.screenshot(path="/tmp/bu/wall.png")
        # focus on Nia
        await T.locator(".cc-tile", has_text="Nia").click(); await asyncio.sleep(2)
        print("focus shows:", await T.evaluate("(()=>{const r=document.querySelector('.cc-big').shadowRoot;return r?[r.querySelectorAll('.q[data-key]').length, !!r.querySelector('.scr-np .np-ov')]:null})()"))
        await T.screenshot(path="/tmp/bu/wall_focus.png")
        # teacher marks Nia's notepad from Live class? (instant marking): write fb directly through the helper
        await T.keyboard.press("Escape"); await T.wait_for_timeout(300); await T.click(".mon-h [data-x]"); await asyncio.sleep(1.5)
        print("closed:", await T.locator(".mon-ov").count()==0, "| students told:", await N.evaluate("RT.once(RT.root()+'/mon').then(m=>m&&m.on)"))
        await asyncio.sleep(1)
        print("Nia's screen cleared from database:", await N.evaluate("RT.once(RT.root()+'/s/'+RT.uid).then(v=>v===null)"))
        print("errors:", errs[:5]); await b.close()
asyncio.run(main())
