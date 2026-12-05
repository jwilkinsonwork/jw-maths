import asyncio
from playwright.async_api import async_playwright
URL="file:///tmp/bu/l10_live.html"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        S = await (await b.new_context(viewport={"width":1280,"height":800})).new_page(); eS=[]; S.on("pageerror", lambda x: eS.append(str(x)))
        await S.goto(URL); await S.wait_for_timeout(800)
        bar = S.locator("#livebar"); await bar.locator("input").nth(0).fill("Nia Cole"); await bar.locator("input").nth(1).fill("8X2"); await bar.locator("button").click(); await S.wait_for_timeout(300)
        await S.evaluate("window.__live.send('beat')"); await S.wait_for_timeout(800)
        T = await (await b.new_context(viewport={"width":1400,"height":900})).new_page(); eT=[]; T.on("pageerror", lambda x: eT.append(str(x)))
        await T.goto(URL+"#teacher"); await T.wait_for_timeout(900); await T.evaluate("localStorage.setItem('jw-live-key','owl')")
        await T.click("button[aria-label*='Settings'], button:has-text('⚙')"); await T.wait_for_timeout(200); await T.click('[data-a="live"]'); await T.wait_for_timeout(1500)
        await T.locator(".lv-card", has_text="Nia Cole").click(); await T.wait_for_timeout(600)
        await T.click(".lv-det [data-sb]"); await T.wait_for_timeout(1500)
        W = T.locator(".sb-ov")
        await W.locator('[data-add="grid"]').click(); await T.wait_for_timeout(300)
        await T.screenshot(path="/tmp/bu/g_dialog.png")
        # bad input
        await T.fill('.sb-gpop [data-g="x1"]', "-8"); await T.click(".sb-gpop [data-ok]"); print("error shown:", await T.inner_text(".sb-gpop .gerr"))
        # real-life graph: time 0-10, distance 0-50
        await T.click('.sb-gpop [data-pre="5"]'); await T.fill('.sb-gpop [data-g="xl"]', "Time (seconds)"); await T.fill('.sb-gpop [data-g="yl"]', "Distance (m)")
        await T.click(".sb-gpop [data-ok]"); await T.wait_for_timeout(300)
        # second grid: -3..8 by 0.5 lines, numbered every 1, same scale
        await W.locator('[data-add="grid"]').click(); await T.wait_for_timeout(200)
        for k,v in {"x0":"-3","x1":"8","xs":"0.5","xn":"1","y0":"-2","y1":"5","ys":"0.5","yn":"1"}.items(): await T.fill(f'.sb-gpop [data-g="{k}"]', v)
        await T.click(".sb-gpop [data-ok]"); await T.wait_for_timeout(300)
        print("objects:", await T.evaluate("document.querySelectorAll('.sb-obj').length"))
        # stretch the first grid into a wide rectangle (no longer forced square)
        g = T.locator(".sb-obj").nth(0); await g.click(position={"x":30,"y":30}); g = T.locator(".sb-obj").last; await T.wait_for_timeout(150); h = await T.locator(".sb-obj.sel .sb-h").bounding_box()
        await T.mouse.move(h['x']+8, h['y']+8); await T.mouse.down(); await T.mouse.move(h['x']+200, h['y']-150, steps=5); await T.mouse.up(); await T.wait_for_timeout(200)
        print("first grid size:", await T.evaluate("(()=>{const r=[...document.querySelectorAll('.sb-obj')].find(e=>e.textContent.includes('Time')).querySelector('rect');return [r.getAttribute('width'),r.getAttribute('height')]})()"))
        # edit the second grid with the gear
        gb = await T.locator(".sb-obj", has_text="−3").bounding_box(); await T.mouse.click(gb['x']+40, gb['y']+gb['height']-20); await T.wait_for_timeout(150)
        await T.locator(".sb-obj.sel .sb-edit").click(); await T.wait_for_timeout(200)
        print("edit dialog prefilled x0:", await T.input_value('.sb-gpop [data-g="x0"]'), "xs:", await T.input_value('.sb-gpop [data-g="xs"]'))
        await T.fill('.sb-gpop [data-g="x1"]', "10"); await T.click(".sb-gpop [data-ok]"); await T.wait_for_timeout(300)
        await T.click(".sb-board", position={"x":5,"y":5}) if False else None
        await T.screenshot(path="/tmp/bu/g_teacher.png")
        await S.evaluate("window.__live.send('beat')"); await S.wait_for_timeout(3500)
        print("student objects:", await S.evaluate("document.querySelectorAll('.sb-obj').length"), "| student gear buttons:", await S.evaluate("document.querySelectorAll('.sb-edit').length"))
        print("student sees labels:", await S.evaluate("[...document.querySelectorAll('.sb-obj text')].map(t=>t.textContent).filter(t=>t.length>3)"))
        await S.screenshot(path="/tmp/bu/g_student.png")
        print("errors:", eS, eT); await b.close()
asyncio.run(main())
