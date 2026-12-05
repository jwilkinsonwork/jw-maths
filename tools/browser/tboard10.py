import asyncio
from playwright.async_api import async_playwright
URL="file:///tmp/bu/l10_live.html"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        S = await (await b.new_context(viewport={"width":1280,"height":800}, has_touch=True)).new_page(); eS=[]; S.on("pageerror", lambda x: eS.append(str(x)))
        await S.goto(URL); await S.wait_for_timeout(800)
        bar = S.locator("#livebar"); await bar.locator("input").nth(0).fill("Nia Cole"); await bar.locator("input").nth(1).fill("8X2"); await bar.locator("button").click(); await S.wait_for_timeout(300)
        await S.click('#student .tabs button[data-sec="p2"]'); await S.evaluate("window.__live.send('beat')"); await S.wait_for_timeout(800)
        T = await (await b.new_context(viewport={"width":1400,"height":900})).new_page(); eT=[]; T.on("pageerror", lambda x: eT.append(str(x)))
        await T.goto(URL+"#teacher"); await T.wait_for_timeout(900); await T.evaluate("localStorage.setItem('jw-live-key','owl')")
        await T.click("button[aria-label*='Settings'], button:has-text('⚙')"); await T.wait_for_timeout(200); await T.click('[data-a="live"]'); await T.wait_for_timeout(1500)
        await T.locator(".lv-card", has_text="Nia Cole").click(); await T.wait_for_timeout(600)
        await T.click(".lv-det [data-sb]"); await T.wait_for_timeout(1500)
        W = T.locator(".sb-ov")
        await W.locator('[data-add="grid"]').click(); await T.click('.sb-gpop [data-ok]'); await T.wait_for_timeout(300)
        await W.locator('[data-add="table"]').click(); await T.fill(".sb-pop [data-r]", "4"); await T.fill(".sb-pop [data-c]", "3"); await T.click(".sb-pop [data-ok]"); await T.wait_for_timeout(300)
        print("teacher objects:", await T.evaluate("document.querySelectorAll('.sb-obj').length"))
        # move the table to the right and make the grid bigger
        tb = await T.locator(".sb-obj").nth(1).bounding_box(); await T.mouse.move(tb['x']+tb['width']/2, tb['y']+tb['height']/2); await T.mouse.down(); await T.mouse.move(tb['x']+tb['width']/2+420, tb['y']+tb['height']/2+120, steps=6); await T.mouse.up(); await T.wait_for_timeout(200)
        g = T.locator(".sb-obj").nth(0); await g.click(); await T.wait_for_timeout(150); h = await T.locator(".sb-obj.sel .sb-h").bounding_box()
        await T.mouse.move(h['x']+8, h['y']+8); await T.mouse.down(); await T.mouse.move(h['x']+80, h['y']+80, steps=5); await T.mouse.up(); await T.wait_for_timeout(200)
        # paper: isometric, via settings (and close it)
        await W.locator("[data-set]").click(); await T.click('.sb-pop [data-paper="iso"]'); await T.click(".sb-pop [data-x]"); print("settings closed:", await T.locator(".sb-pop").count() == 0)
        await W.locator('[data-t="pen"]').click(); bb = await T.locator(".sb-board canvas.ink").bounding_box()
        await T.mouse.move(bb['x']+bb['width']*0.6, bb['y']+bb['height']*0.2); await T.mouse.down()
        for i in range(10): await T.mouse.move(bb['x']+bb['width']*(0.6+i*0.02), bb['y']+bb['height']*(0.2+(i%2)*0.03))
        await T.mouse.up(); await T.wait_for_timeout(800)
        # student receives it on the next beat
        await S.evaluate("window.__live.send('beat')"); await S.wait_for_timeout(3500)
        print("student board open:", await S.locator(".sb-ov").count(), "| objects:", await S.evaluate("document.querySelectorAll('.sb-obj').length"), "| teacher strokes:", await S.evaluate("(()=>{const c=document.querySelector('.sb-board canvas.ink');const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i])n++;return n})()") )
        await S.screenshot(path="/tmp/bu/sb_student.png")
        # student writes; teacher sees
        sb = await S.locator(".sb-board canvas.ink").bounding_box()
        await S.mouse.move(sb['x']+sb['width']*0.2, sb['y']+sb['height']*0.8); await S.mouse.down()
        for i in range(12): await S.mouse.move(sb['x']+sb['width']*(0.2+i*0.015), sb['y']+sb['height']*(0.8-(i%2)*0.03))
        await S.mouse.up(); await S.wait_for_timeout(2500)
        print("teacher sees student writing:", await T.evaluate("(()=>{const c=document.querySelector('.sb-board canvas.ink');const d=c.getContext('2d').getImageData(0,c.height*0.7,c.width,c.height*0.2).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i])n++;return n>0})()"))
        await T.screenshot(path="/tmp/bu/sb_teacher.png")
        # student closes it, then reopens from the pill
        await S.click(".sb-ov [data-hide]"); await S.wait_for_timeout(200); print("pill:", await S.inner_text(".sb-pill")); await S.click(".sb-pill button"); await S.wait_for_timeout(300); print("reopened:", await S.evaluate("getComputedStyle(document.querySelector('.sb-ov')).display"))
        # teacher ends it
        await W.locator("[data-end]").click(); await S.wait_for_timeout(3000)
        print("student board after end:", await S.locator(".sb-ov").count(), "| saved pictures:", await S.evaluate("(state.boards||[]).length"))
        await S.click('#student .tabs button[data-sec="handin"]'); await S.wait_for_timeout(400)
        print("in the hand-in:", "Working with my teacher" in await S.inner_text("#handinSheet"))
        print("errors:", eS, eT); await b.close()
asyncio.run(main())
