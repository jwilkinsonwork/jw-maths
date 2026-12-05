import asyncio, json, urllib.request
from playwright.async_api import async_playwright
URL = "file:///tmp/bu/l10_live.html"
def dump(): return json.load(urllib.request.urlopen("http://127.0.0.1:8787/?t=dump"))
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        S = await (await b.new_context(viewport={"width":1280,"height":800})).new_page(); eS=[]; S.on("pageerror", lambda e: eS.append(str(e)))
        await S.goto(URL); await S.wait_for_timeout(900)
        bar = S.locator("#livebar"); await bar.locator("input").nth(0).fill("Nia Cole"); await bar.locator("input").nth(1).fill("8X2"); await bar.locator("button").click(); await S.wait_for_timeout(300)
        # Do Now Q1: three wrong answers, then ask for help
        q = S.locator('#secs .q').first; inp = q.locator("input").first
        for v in ["9", "8", "7"]:
            await inp.fill(v); await q.locator("[data-check]").click(); await S.wait_for_timeout(100)
        await q.locator("[data-ladder]").click(); await S.wait_for_timeout(200)
        # Exit ticket: draw the line for Q2
        await S.click('#student .tabs button[data-sec="exit"]'); await S.wait_for_timeout(300)
        await S.locator('[data-drawq]').first.click(); await S.wait_for_timeout(600)
        svg = S.locator('.dgm svg').first; bb = await svg.bounding_box(); sc = bb['width']/560; s = 560/13.2
        P = lambda x, y: (bb['x'] + (x+6.6)*s*sc, bb['y'] + (6.6-y)*s*sc)
        await S.mouse.move(*P(-1,5)); await S.mouse.down(); await S.mouse.move(*P(1,1), steps=5); await S.mouse.move(*P(3,-3), steps=5); await S.mouse.up()
        await S.click('.dgm [data-go]'); await S.wait_for_timeout(300)
        print("student draw feedback:", await S.locator('.dgm [data-fb]').inner_text())
        await S.screenshot(path="/tmp/bu/l2_drawit.png")
        await S.click('.dgm-win [data-x]'); await S.wait_for_timeout(200)
        print("draw button now:", await S.locator('[data-drawq]').first.inner_text())
        await S.evaluate("window.__live.send('beat')"); await S.wait_for_timeout(1500)
        d = dump(); print("server answers stored for:", list(d['live']['L10'].keys()))
        # teacher
        T = await (await b.new_context(viewport={"width":1400,"height":900})).new_page(); eT=[]; T.on("pageerror", lambda e: eT.append(str(e)))
        await T.goto(URL); await T.wait_for_timeout(900); await T.click("text=Teacher: present"); await T.wait_for_timeout(300)
        await T.click("button[aria-label*='Settings'], button:has-text('⚙')"); await T.wait_for_timeout(200); await T.click('[data-a="live"]'); await T.wait_for_timeout(300)
        await T.fill("[data-lvk]", "owl"); await T.click("[data-lvks]"); await T.wait_for_timeout(1500)
        print("alerts:", [t.replace("\n"," ") for t in await T.locator(".lv-al").all_inner_texts()])
        await T.screenshot(path="/tmp/bu/l2_alerts.png")
        await T.locator(".lv-card", has_text="Nia Cole").click(); await T.wait_for_timeout(1200)
        rows = await T.locator(".lv-qs tr.lv-qr").all_inner_texts(); print("rows with answers:", [r.replace("\t"," | ") for r in rows if "Not tried" not in r][:6])
        await T.locator(".lv-qs tr.lv-qr", has_text="Exit ticket A").nth(1).click(); await T.wait_for_timeout(300)
        print("expanded:", (await T.locator(".lv-qx").first.inner_text()).replace("\n"," / ")[:200], "| graph shown:", await T.locator(".lv-qx svg").count())
        await T.screenshot(path="/tmp/bu/l2_detail.png")
        # open Do Now Q1 from the help alert, write live
        await T.locator(".lv-al.help [data-open]").click(); await T.wait_for_timeout(1500)
        W = T.locator(".np-ov").last; print("teacher pad question:", (await W.locator(".np-q").inner_text()).replace("\n"," ")[:90])
        print("alert shows looking:", await T.locator(".lv-al .lv-eye").count())
        cv = W.locator("canvas"); tb = await cv.bounding_box(); sx = tb['width']/800
        await T.mouse.move(tb['x']+100*sx, tb['y']+120*sx); await T.mouse.down()
        for i in range(12): await T.mouse.move(tb['x']+(100+i*15)*sx, tb['y']+(120+i*3)*sx)
        await T.mouse.up(); await T.wait_for_timeout(1200)
        print("teacher status:", await W.locator("[data-st]").inner_text())
        # student: no beat forced; the watch arrives with the next beat (8s) then polls every 2s
        await S.wait_for_timeout(9000)
        pill = await S.locator("#fbPill").inner_text() if await S.locator("#fbPill").count() else None
        print("student pill (no Finish pressed yet):", pill and pill.replace("\n"," "))
        await S.click("#fbPill [data-o]"); await S.wait_for_timeout(600)
        print("student sees teacher strokes:", await S.evaluate("(state.npFb && Object.values(state.npFb).map(f=>f.s.length+' strokes, final='+f.final))"))
        # student writes while open; teacher sees it live
        scv = S.locator('.np-page canvas.ink'); sb = await scv.bounding_box()
        await S.mouse.move(sb['x']+150, sb['y']+260); await S.mouse.down()
        for i in range(15): await S.mouse.move(sb['x']+150+i*10, sb['y']+260+(8 if i%2 else -8))
        await S.mouse.up(); await S.wait_for_timeout(5000)
        print("teacher sees student strokes:", await T.evaluate("(()=>{const c=document.querySelectorAll('.np-ov canvas');return c.length})()"))
        # teacher writes more: student sees it live without reopening
        await T.mouse.move(tb['x']+100*sx, tb['y']+400*sx); await T.mouse.down(); await T.mouse.move(tb['x']+300*sx, tb['y']+400*sx, steps=8); await T.mouse.up()
        await S.wait_for_timeout(4500)
        print("student live strokes now:", await S.evaluate("Object.values(state.npFb).map(f=>f.s.length)"))
        await S.screenshot(path="/tmp/bu/l2_student_live.png"); await T.screenshot(path="/tmp/bu/l2_teacher_pad.png")
        await W.locator("[data-fin]").click(); await T.wait_for_timeout(2500)
        print("after Finished, help alerts:", await T.locator(".lv-al.help").count(), "| stuck alerts:", await T.locator(".lv-al.stuck").count())
        await S.evaluate("window.__live.send('beat')"); await S.wait_for_timeout(1500)
        print("student help pill:", (await S.locator("#helpPill").inner_text()).replace("\n"," ") if await S.locator("#helpPill").count() else None)
        print("errors:", eS, eT); await b.close()
asyncio.run(main())
