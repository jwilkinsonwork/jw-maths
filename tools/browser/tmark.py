import asyncio, json, urllib.request
from playwright.async_api import async_playwright
URL = "file:///tmp/bu/l10_live.html"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        sc = await b.new_context(viewport={"width":1280,"height":950}); S = await sc.new_page(); eS=[]; S.on("pageerror", lambda e: eS.append(str(e)))
        await S.goto(URL); await S.wait_for_timeout(900)
        bar = S.locator("#livebar"); await bar.locator("input").nth(0).fill("Nia Cole"); await bar.locator("input").nth(1).fill("8X2"); await bar.locator("button").click(); await S.wait_for_timeout(300)
        await S.click('#student .tabs button[data-sec="p1"]'); await S.wait_for_timeout(300)
        q = S.locator('#secs .q:has([data-new])').nth(1); await q.locator('[data-np]').click(); await S.wait_for_timeout(400)
        print("student pens:", await S.evaluate("[...document.querySelectorAll('.np-tools [data-pen]')].map(b=>b.dataset.pen).join(' ')"))
        cv = S.locator('.np-page canvas.ink'); bb = await cv.bounding_box()
        await S.mouse.move(bb['x']+120, bb['y']+120); await S.mouse.down()
        for i in range(20): await S.mouse.move(bb['x']+120+i*8, bb['y']+120+(10 if i%2 else -10))
        await S.mouse.up(); await S.click('.np-tools [data-tool="type"]'); await S.keyboard.type("m = -5 and c = 1")
        await S.click('.np-head [data-close]'); await S.wait_for_timeout(300)
        await S.evaluate("window.__live.send('beat')"); await S.wait_for_timeout(2600)
        tc = await b.new_context(viewport={"width":1400,"height":950}); T = await tc.new_page(); eT=[]; T.on("pageerror", lambda e: eT.append(str(e)))
        await T.goto(URL); await T.wait_for_timeout(900); await T.click("text=Teacher: present"); await T.wait_for_timeout(300)
        await T.click("button[aria-label*='Settings'], button:has-text('⚙')"); await T.wait_for_timeout(200); await T.click('[data-a="live"]'); await T.wait_for_timeout(300)
        await T.fill("[data-lvk]", "owl"); await T.click("[data-lvks]"); await T.wait_for_timeout(1500)
        await T.locator(".lv-card", has_text="Nia Cole").click(); await T.wait_for_timeout(300)
        await T.locator(".lv-det [data-one]").first.click(); await T.wait_for_timeout(800)
        W = T.locator(".np-ov").last; tcv = W.locator("canvas"); tb = await tcv.bounding_box(); sx = tb['width']/800
        # tick next to the line, a written comment, a circle-ish pen mark in dark green
        await W.locator('[data-t="ok"]').click(); await T.mouse.click(tb['x']+560*sx, tb['y']+80*sx)
        await W.locator('[data-tc="#0B5D2A"]').click(); await W.locator('[data-t="pen"]').click()
        await T.mouse.move(tb['x']+190*sx, tb['y']+95*sx); await T.mouse.down()
        for i in range(12): await T.mouse.move(tb['x']+(190+i*12)*sx, tb['y']+(95+ (i%3))*sx)
        await T.mouse.up()
        await W.locator('[data-tc="#34B05C"]').click(); await W.locator('[data-t="type"]').click(); await T.mouse.click(tb['x']+90*sx, tb['y']+200*sx); await T.wait_for_timeout(200)
        await T.keyboard.type("Good. Check the sign of c: it says +1."); await T.keyboard.press("Enter"); await T.wait_for_timeout(300)
        print("teacher status before send:", await W.locator("[data-st]").inner_text())
        await W.locator("[data-send]").click(); await T.wait_for_timeout(700)
        print("teacher:", await W.locator("[data-st]").inner_text()); await T.screenshot(path="/tmp/bu/mk_teacher.png")
        await S.evaluate("window.__live.send('beat')"); await S.wait_for_timeout(1500)
        print("student pill:", (await S.locator("#fbPill").inner_text()).replace("\n"," "))
        await S.click("#fbPill [data-o]"); await S.wait_for_timeout(500); await S.screenshot(path="/tmp/bu/mk_student.png")
        # the student can't rub out the teacher's marks
        await S.click('.np-tools [data-tool="erase"]'); cv = S.locator('.np-page canvas.ink'); bb=await cv.bounding_box(); k=bb['width']/800
        await S.mouse.move(bb['x']+100*k, bb['y']+190*k); await S.mouse.down(); await S.mouse.move(bb['x']+400*k, bb['y']+190*k); await S.mouse.up()
        print("teacher words still there:", await S.evaluate("Object.values(state.npFb)[0].w.length"))
        await S.click('.np-head [data-close]')
        await S.click('#student .tabs button[data-sec="handin"]'); await S.wait_for_timeout(400)
        await S.locator('#handinSheet [data-pads]').screenshot(path="/tmp/bu/mk_handin.png")
        print("errors:", eS, eT); await b.close()
asyncio.run(main())
