import asyncio, json, urllib.request
from playwright.async_api import async_playwright
URL = "file:///tmp/bu/l11_live.html"
def dump(): return json.load(urllib.request.urlopen("http://127.0.0.1:8787/exec?t=dump"))
async def write(S, txt):
    cv = S.locator('.np-page canvas.ink'); bb = await cv.bounding_box()
    await S.mouse.move(bb['x']+120, bb['y']+120); await S.mouse.down()
    for i in range(20): await S.mouse.move(bb['x']+120+i*8, bb['y']+120+(10 if i%2 else -10))
    await S.mouse.up(); await S.click('.np-tools [data-tool="type"]'); await S.keyboard.type(txt)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        S = await (await b.new_context(viewport={"width":1280,"height":950})).new_page(); eS=[]; S.on("pageerror", lambda e: eS.append(str(e)))
        await S.goto(URL); await S.wait_for_timeout(900)
        bar = S.locator("#livebar"); await bar.locator("input").nth(0).fill("Nia Cole"); await bar.locator("input").nth(1).fill("8X2"); await bar.locator("button").click(); await S.wait_for_timeout(300)
        await S.click('#student .tabs button[data-sec="p1"]'); await S.wait_for_timeout(300)
        q = S.locator('#secs .q:has([data-new])').nth(1); key = await q.locator('[data-np]').get_attribute('data-np'); print("question key:", key)
        await q.locator('[data-np]').click(); await S.wait_for_timeout(400); await write(S, "m = -5 and c = 1")
        await S.click('.np-head [data-close]'); await S.wait_for_timeout(300)
        await S.evaluate("window.__live.send('beat')"); await S.wait_for_timeout(2600)
        T = await (await b.new_context(viewport={"width":1400,"height":950})).new_page(); eT=[]; T.on("pageerror", lambda e: eT.append(str(e)))
        await T.goto(URL+"#teacher"); await T.wait_for_timeout(900); await T.evaluate("localStorage.setItem('jw-live-key','owl'); window.confirm=()=>false; window.alert=()=>{}")
        await T.click("button[aria-label*='Settings'], button:has-text('⚙')"); await T.wait_for_timeout(200); await T.click('[data-a="live"]'); await T.wait_for_timeout(1500)
        await T.locator(".lv-card", has_text="Nia Cole").click(); await T.wait_for_timeout(400)
        print("detail buttons:", await T.evaluate("[...document.querySelectorAll('.lv-det button')].map(b=>b.textContent.trim()).slice(0,12)")); await T.locator(".lv-det button", has_text="All written work").click(); await T.wait_for_timeout(1500); await T.locator("button", has_text="Mark this page").first.click(); await T.wait_for_timeout(1200)
        W = T.locator(".np-ov").last; tb = await W.locator("canvas").bounding_box(); sx = tb['width']/800
        await W.locator('[data-t="ok"]').click(); await T.mouse.click(tb['x']+560*sx, tb['y']+80*sx)
        await W.locator('[data-t="type"]').click(); await T.mouse.click(tb['x']+90*sx, tb['y']+240*sx); await T.wait_for_timeout(200)
        await T.keyboard.type("Good. Check the sign of c."); await T.keyboard.press("Enter"); await T.wait_for_timeout(900)
        await W.locator("[data-fin]").click(); await T.wait_for_timeout(1200)
        m = dump().get("marked", []); print("marked copy sent to Drive:", len(m), m[-1]["label"] if m else None, "| words:", m[-1]["words"] if m else None, "| image bytes:", m[-1]["imgLen"] if m else 0)
        await S.evaluate("window.__live.send('beat')"); await S.wait_for_timeout(2000)
        fbk = await S.evaluate("Object.keys(state.npFb||{})"); print("student has feedback on:", fbk)
        # 1) the student clears their notepad: the teacher's marking stays
        await S.locator(f'[data-np="{key}"]').click(); await S.wait_for_timeout(400)
        await S.click('.np-tools [data-clear]'); await S.wait_for_timeout(200); print("clear box says:", await S.inner_text('.np-set')); await S.click('.np-set [data-y]'); await S.wait_for_timeout(300)
        await S.click('.np-head [data-close]'); await S.wait_for_timeout(300)
        print("after clearing: teacher marks kept:", await S.evaluate(f"NP.hasFb('{key}')"), "| student writing:", await S.evaluate(f"NP.has('{key}')"))
        # 2) hand-in includes the marked page and the feedback summary even though the student's writing is gone
        await S.click('#student .tabs button[data-sec="handin"]'); await S.wait_for_timeout(500)
        pads = await S.inner_text('#handinSheet [data-pads]'); print("hand-in feedback section:", "Feedback from my teacher" in pads, "| comment shown:", "Check the sign of c" in pads, "| marked page image:", await S.locator('#handinSheet [data-pads] img').count())
        await S.locator('#handinSheet [data-pads]').screenshot(path="/tmp/bu/fb_handin.png")
        # 3) try a similar question: the earlier marked attempt is still in the notepad
        await S.click('#student .tabs button[data-sec="p1"]'); await S.wait_for_timeout(300)
        q = S.locator(f'#secs .q[data-key="{key}"]')
        await S.evaluate(f"(()=>{{const e=document.querySelector('#secs .q[data-key=\"{key}\"] [data-new]'); e.hidden=false; e.click();}})()"); await S.wait_for_timeout(400)
        k2 = await S.evaluate(f"document.querySelector('#secs [data-np^=\"{key}~\"]').dataset.np"); print("new version key:", k2)
        await S.locator(f'[data-np="{k2}"]').click(); await S.wait_for_timeout(500)
        print("earlier marked attempt shown in notepad:", await S.locator('.np-prev img').count()); await S.screenshot(path="/tmp/bu/fb_prev.png")
        await S.click('.np-head [data-close]')
        # 4) clear everything on the hand-in page, then join again as the same student
        await S.click('#student .tabs button[data-sec="handin"]'); await S.wait_for_timeout(300)
        await S.evaluate("document.querySelectorAll('details.noprint').forEach(d=>d.open=true)"); await S.click('button:has-text("Clear my answers")'); await S.click('button:has-text("Click again")'); await S.wait_for_timeout(1500)
        print("after clear-everything, feedback in state:", await S.evaluate("Object.keys(state.npFb||{}).length"))
        bar = S.locator("#livebar"); await bar.locator("input").nth(0).fill("Nia Cole"); await bar.locator("input").nth(1).fill("8x2"); await bar.locator("button").click(); await S.wait_for_timeout(300)
        print("same student joins again, feedback back:", await S.evaluate("Object.keys(state.npFb||{})"))
        print("errors:", eS, eT); await b.close()
asyncio.run(main())
