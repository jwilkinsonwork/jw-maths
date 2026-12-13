import asyncio
from playwright.async_api import async_playwright
URL = "file:///home/claude/web/out_u14-l12.html"
INK = "(r)=>{const c=document.querySelector('.sb-board canvas.ink');if(!c)return -1;const x0=Math.floor(c.width*r[0]),y0=Math.floor(c.height*r[1]),w=Math.floor(c.width*(r[2]-r[0])),h=Math.floor(c.height*(r[3]-r[1]));const d=c.getContext('2d').getImageData(x0,y0,w,h).data;let n=0;for(let i=3;i<d.length;i+=16)if(d[i])n++;return n}"
TOP = [0.05, 0.05, 0.6, 0.25]; LEFT = [0.05, 0.4, 0.45, 0.65]
async def ctxk(b, **kw):
    c = await b.new_context(**kw); await c.add_init_script("try{localStorage.setItem('jw-live-key','owl');localStorage.setItem('jw-key-ok','owl')}catch(e){} document.addEventListener('DOMContentLoaded',()=>{new MutationObserver(()=>{const b=document.querySelector('[data-asst]'); if(b) b.click();}).observe(document.documentElement,{childList:true,subtree:true})})"); return c
async def slow(page, r, steps=36, dt=0.035):
    bb = await page.locator(".sb-board canvas.ink").bounding_box()
    x0, y0 = bb['x'] + bb['width'] * (r[0] + 0.03), bb['y'] + bb['height'] * ((r[1] + r[3]) / 2)
    await page.mouse.move(x0, y0); await page.mouse.down()
    for i in range(steps): await page.mouse.move(x0 + bb['width'] * (r[2] - r[0] - 0.06) * i / (steps - 1), y0 + ((i % 6) - 3) * bb['height'] * 0.012); await asyncio.sleep(dt)
    await page.mouse.up()
async def watch(page, r, n=60, dt=0.04):
    out = []
    for _ in range(n): out.append(await page.evaluate(INK, r)); await asyncio.sleep(dt)
    return [x for i, x in enumerate(out) if i == 0 or x != out[i - 1]]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []; S = {}; C = {}
        for nm in ["Ade, Amy", "Bo, Ben", "Cox, Cal"]:
            c = await ctxk(b, viewport={"width": 1200, "height": 760}); pg = await c.new_page(); pg.on("pageerror", lambda x, nm=nm: errs.append(nm + ": " + str(x)[:160]))
            await pg.goto(URL); await pg.wait_for_timeout(600)
            bar = pg.locator("#livebar"); await bar.locator("input:visible").nth(0).fill(nm); await bar.locator("input:visible").nth(1).fill("8X2"); await bar.locator("button:visible").first.click(); await pg.wait_for_timeout(300)
            await pg.evaluate("window.__live.send('beat')"); S[nm.split(", ")[1]] = pg; C[nm.split(", ")[1]] = c
        A, B_, Cc = S["Amy"], S["Ben"], S["Cal"]
        TC = await ctxk(b, viewport={"width": 1440, "height": 900}); T = await TC.new_page(); T.on("pageerror", lambda x: errs.append("T: " + str(x)[:160]))
        await T.goto(URL + "#teacher"); await T.wait_for_timeout(900)
        await T.click("#setBtn"); await T.wait_for_timeout(200); await T.click('[data-a="live"]'); await T.wait_for_timeout(1500)
        await T.click(".lv-h [data-gb]"); await T.wait_for_timeout(800)
        await T.select_option(".sb-pick [data-c]", "8X2"); await T.click(".sb-pick [data-all]"); await T.click(".sb-pick [data-go]"); await T.wait_for_timeout(1200)
        for pg in (A, B_, Cc): await pg.evaluate("window.__live.send('beat')")
        await asyncio.sleep(3)
        print("boards open:", [await pg.locator(".sb-ov").count() for pg in (A, B_, Cc)], "| live drawing ticked by default:", await T.evaluate("(()=>{const b=document.querySelector('[data-rtd]');return b?b.checked:null})()"))
        # 1) the teacher draws slowly: what Amy sees
        r = await asyncio.gather(slow(T, TOP), watch(A, TOP, 70))
        print("teacher → student: distinct stages Amy saw while the line was drawn:", len(r[1]), "| ink:", r[1][:12], "…", r[1][-3:])
        await asyncio.sleep(1.5); print("  after: Amy's copy", await A.evaluate(INK, TOP), "| Ben's copy", await B_.evaluate(INK, TOP))
        # 2) the teacher opens Amy's board; Amy writes slowly
        await T.locator(".sb-side .sb-tile", has_text="Amy").click(); await T.wait_for_timeout(500)
        r = await asyncio.gather(slow(A, LEFT), watch(T, LEFT, 70))
        print("student → teacher: distinct stages the teacher saw while Amy wrote:", len(r[1]), "| ink:", r[1][:12], "…", r[1][-3:])
        await asyncio.sleep(1.5); print("  after: teacher's copy of Amy's line", await T.evaluate(INK, LEFT))
        await T.click(".sb-view [data-back]"); await asyncio.sleep(0.5)
        # 3) Ben's connection drops for 8 seconds: his thumbnail on the teacher's board
        lag = "(()=>{const t=[...document.querySelectorAll('.sb-side .sb-tile')].find(x=>x.innerText.includes('Ben'));return t?(t.dataset.lag||'0'):'?'})()"
        await C["Ben"].set_offline(True); m = []
        for i in range(16):
            m.append((round(i * 0.5, 1), await T.evaluate(lag))); await asyncio.sleep(0.5)
            if i == 13: await T.screenshot(path="/tmp/shots/board_lag.png")
        await C["Ben"].set_offline(False)
        for i in range(16): m.append((8 + round(i * 0.5, 1), await T.evaluate(lag))); await asyncio.sleep(0.5)
        print("Ben's tile (seconds, marker):", [x for i, x in enumerate(m) if i == 0 or x[1] != m[i - 1][1]])
        # 4) the teacher's connection drops: what Cal's board shows
        sl = "(()=>{const w=document.querySelector('.sb-win');return w?(w.dataset.lag||'0'):'?'})()"
        await TC.set_offline(True); m = []
        for i in range(14):
            m.append((round(i * 0.5, 1), await Cc.evaluate(sl))); await asyncio.sleep(0.5)
            if i == 12: await Cc.screenshot(path="/tmp/shots/board_student_lag.png", clip={"x": 0, "y": 0, "width": 1200, "height": 120})
        await TC.set_offline(False)
        for i in range(16): m.append((7 + round(i * 0.5, 1), await Cc.evaluate(sl))); await asyncio.sleep(0.5)
        print("Cal's board when the teacher drops (seconds, marker):", [x for i, x in enumerate(m) if i == 0 or x[1] != m[i - 1][1]])
        print("errors:", errs); await b.close()
asyncio.run(main())
