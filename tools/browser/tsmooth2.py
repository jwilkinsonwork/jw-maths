import asyncio
from playwright.async_api import async_playwright
async def ctxk(b, **kw):
    c = await b.new_context(**kw); await c.add_init_script("try{localStorage.setItem('jw-live-key','owl');localStorage.setItem('jw-key-ok','owl')}catch(e){} document.addEventListener('DOMContentLoaded',()=>{new MutationObserver(()=>{const b=document.querySelector('[data-asst]'); if(b) b.click();}).observe(document.documentElement,{childList:true,subtree:true})})"); return c
URL = "file:///home/claude/web/out_u14-l12.html"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        ctxs, studs = {}, {}
        for nm in ["Cole, Nia", "Khan, Amir", "Brown, Zoe"]:
            c = await ctxk(b, viewport={"width": 1280, "height": 720}); pg = await c.new_page(); pg.on("pageerror", lambda x, nm=nm: errs.append(nm + ": " + str(x)[:150]))
            await pg.goto(URL + "#student-donow"); await pg.wait_for_timeout(600)
            bar = pg.locator("#livebar"); await bar.locator("input:visible").nth(0).fill(nm); await bar.locator("input:visible").nth(1).fill("8X2"); await bar.locator("button:visible").first.click(); await pg.wait_for_timeout(300)
            ctxs[nm[:4]] = c; studs[nm[:4]] = pg
        T = await (await ctxk(b, viewport={"width": 1440, "height": 900})).new_page(); T.on("pageerror", lambda x: errs.append("T: " + str(x)[:150]))
        await T.goto(URL + "#teacher"); await T.wait_for_timeout(800); await T.evaluate("localStorage.setItem('jw-live-key','owl')")
        await T.click("#setBtn"); await T.wait_for_timeout(200); await T.click('[data-a="live"]'); await T.wait_for_timeout(1200)
        await T.click(".lv-h [data-mon]"); await asyncio.sleep(4)
        print("tiles:", await T.locator(".cc-tile").count())
        # 1) Nia scrolls steadily: what the teacher's tile shows, sampled every 40 ms
        N = studs["Cole"]; await N.click('#student .tabs button[data-sec="p1"]'); await asyncio.sleep(1.5)
        tr = "(()=>{const t=[...document.querySelectorAll('.cc-tile')].find(x=>x.innerText.includes('Nia'));const pg=t&&t.querySelector('.cc-host').shadowRoot.querySelector('.scr-page');return pg?pg.style.transform:''})()"
        seen = []
        async def sample(n):
            for _ in range(n): seen.append(await T.evaluate(tr)); await asyncio.sleep(0.04)
        async def scroll():
            for _ in range(20): await N.mouse.wheel(0, 60); await asyncio.sleep(0.06)
        await asyncio.gather(sample(60), scroll())
        vals = [s for i, s in enumerate(seen) if i == 0 or s != seen[i - 1]]
        print("scroll: distinct positions shown on the teacher's tile while scrolling:", len(vals), "| first/last:", vals[0], vals[-1])
        # 2) open Amir large, he writes slowly in a notepad: the live stroke grows bit by bit
        A = studs["Khan"]; await A.click('#student .tabs button[data-sec="p1"]'); await A.wait_for_timeout(400)
        await A.locator("#secs [data-np]").first.click(); await A.wait_for_timeout(500)
        await T.locator(".cc-tile", has_text="Amir").click(); await asyncio.sleep(2.5)
        print("hot sent to students:", await A.evaluate("1"), "| big screen open:", await T.locator(".mon-focus:not([hidden])").count())
        cnt = "(()=>{const h=document.querySelector('.cc-big');const c=h&&h.shadowRoot&&h.shadowRoot.querySelector('.scr-cur');if(!c)return -1;const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=16)if(d[i])n++;return n})()"
        cv = A.locator(".np-ov canvas.ink"); bb = await cv.bounding_box(); grow = []
        async def write():
            await A.mouse.move(bb["x"] + 60, bb["y"] + 80); await A.mouse.down()
            for j in range(40): await A.mouse.move(bb["x"] + 60 + j * 9, bb["y"] + 80 + ((j % 8) - 4) * 6); await asyncio.sleep(0.04)
            await A.mouse.up()
        async def watch():
            for _ in range(55): grow.append(await T.evaluate(cnt)); await asyncio.sleep(0.05)
        await asyncio.gather(write(), watch())
        steps = [g for i, g in enumerate(grow) if i == 0 or g != grow[i - 1]]
        print("pen: distinct live-stroke states on the teacher's screen while writing:", len(steps), "| ink counts:", steps[:14])
        await asyncio.sleep(2.5)
        print("after the stroke: live layer", await T.evaluate(cnt), "| stroke in their notepad copy:", await T.evaluate("(()=>{const h=document.querySelector('.cc-big');const c=h.shadowRoot.querySelector('.scr-np canvas:not(.scr-cur)');if(!c)return -1;const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=16)if(d[i]>200)n++;return n})()"))
        await T.click("[data-back]"); await asyncio.sleep(1)
        # 3) Zoe's connection drops for 7 seconds, then comes back
        lag = "(()=>{const t=[...document.querySelectorAll('.cc-tile')].find(x=>x.innerText.includes('Zoe'));return t?(t.dataset.lag||'0'):'?'})()"
        await ctxs["Brow"].set_offline(True); marks = []
        for s in range(16):
            marks.append((round(s * 0.5, 1), await T.evaluate(lag))); await asyncio.sleep(0.5)
            if s == 6: await T.screenshot(path="/tmp/shots/lag1.png", clip={"x": 0, "y": 60, "width": 1440, "height": 320})
            if s == 13: await T.screenshot(path="/tmp/shots/lag2.png", clip={"x": 0, "y": 60, "width": 1440, "height": 320})
        await ctxs["Brow"].set_offline(False)
        for s in range(16): marks.append((8 + round(s * 0.5, 1), await T.evaluate(lag))); await asyncio.sleep(0.5)
        ch = [m for i, m in enumerate(marks) if i == 0 or m[1] != marks[i - 1][1]]
        print("staleness (seconds since drop, marker):", ch)
        await T.screenshot(path="/tmp/shots/smooth_wall.png")
        # 4) the Smoothness panel
        await T.click("[data-tune]"); await asyncio.sleep(0.3); n = await T.locator(".lt-p input").count()
        await T.fill('.lt-p input[data-k="sendMs"]', "90"); await T.press('.lt-p input[data-k="sendMs"]', "Tab"); await asyncio.sleep(2.5)
        print("panel inputs:", n, "| saved:", await T.evaluate("localStorage.getItem('jw-live-tune')"), "| student now sends every:", await N.evaluate("LIVE_TUNE.sendMs"))
        await T.screenshot(path="/tmp/shots/smooth_panel.png"); await T.click(".lt-p [data-close]")
        print("errors:", errs); await b.close()
asyncio.run(main())
