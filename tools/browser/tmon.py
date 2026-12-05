import asyncio
from playwright.async_api import async_playwright
URL="file:///tmp/bu/l5_live.html"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs=[]
        studs = {}
        for nm, cl in [("Nia Cole","8X2"),("Amir Khan","8X2"),("Zoe Brown","8X2")]:
            pg = await (await b.new_context(viewport={"width":1280,"height":760})).new_page(); pg.on("pageerror", lambda x, nm=nm: errs.append(nm+": "+str(x)))
            await pg.goto(URL+"#student-donow"); await pg.wait_for_timeout(700)
            bar = pg.locator("#livebar"); await bar.locator("input").nth(0).fill(nm); await bar.locator("input").nth(1).fill(cl); await bar.locator("button").first.click(); await pg.wait_for_timeout(300)
            await pg.evaluate("window.__live.send('beat')"); studs[nm.split()[0]] = pg
        N = studs["Nia"]
        print("student bar:", (await N.inner_text("#livebar"))[:110])
        q = '#secs .q[data-key="dn1"]'; await N.fill(q+' input', "7300"); await N.click(q+' [data-check]')
        await studs["Amir"].click('#student .tabs button[data-sec="p1"]'); await studs["Amir"].wait_for_timeout(300); await studs["Amir"].locator('#secs .q[data-key="a0-green-1"] input').first.fill("72")
        for pg in studs.values(): await pg.evaluate("window.__live.send('beat')")
        T = await (await b.new_context(viewport={"width":1440,"height":900})).new_page(); T.on("pageerror", lambda x: errs.append("T: "+str(x)))
        await T.goto(URL+"#teacher"); await T.wait_for_timeout(800); await T.evaluate("localStorage.setItem('jw-live-key','owl')")
        await T.click("#setBtn"); await T.wait_for_timeout(200); await T.click('[data-a="live"]'); await T.wait_for_timeout(1500)
        await T.click(".lv-h [data-mon]"); await T.wait_for_timeout(2500)
        print("tiles:", await T.evaluate("[...document.querySelectorAll('.mon-tile')].map(t=>t.innerText.replace(/\\n+/g,' | ').slice(0,140))"))
        await T.screenshot(path="/tmp/bu/mon_grid.png")
        # students learn the monitor is open
        for pg in studs.values(): await pg.evaluate("window.__live.send('beat')")
        await T.locator(".mon-tile", has_text="Nia").click(); await T.wait_for_timeout(600)
        await N.evaluate("window.__live.send('beat')"); await N.wait_for_timeout(500)
        # Nia moves to L.O.1 and scrolls, then opens a notepad and writes
        await N.click('#student .tabs button[data-sec="p1"]'); await N.wait_for_timeout(300); await N.mouse.wheel(0, 600); await N.wait_for_timeout(300)
        await asyncio.sleep(5)
        fr = T.frame_locator(".mon-frame").first
        print("mirror frames:", await T.locator(".mon-frame").count(), "| msg hidden:", await T.evaluate("document.querySelector('[data-msg]').hidden"))
        print("mirror tab:", await T.evaluate("(()=>{const f=document.querySelector('.mon-frame');return f&&f.contentDocument.querySelector('#student .tabs button[aria-pressed=\"true\"]')?.textContent})()"),
              "| mirror scroll:", await T.evaluate("document.querySelector('.mon-frame')?.contentWindow.scrollY"), "| student scroll:", await N.evaluate("scrollY"))
        await T.screenshot(path="/tmp/bu/mon_focus.png")
        await N.locator('#secs .q[data-key="a0-green-1"] [data-np]').first.click(); await N.wait_for_timeout(400)
        cv = N.locator(".np-ov canvas.ink"); bb = await cv.bounding_box()
        await N.mouse.move(bb["x"]+60, bb["y"]+60); await N.mouse.down()
        for i in range(10): await N.mouse.move(bb["x"]+60+i*25, bb["y"]+60+(i%2)*20)
        await N.mouse.up(); await asyncio.sleep(5)
        print("mirror notepad open:", await T.evaluate("(()=>{const f=document.querySelector('.mon-frame');const o=f&&f.contentDocument.querySelector('.np-ov');return o?o.dataset.k:null})()"))
        await T.screenshot(path="/tmp/bu/mon_np.png")
        # Nia leaves the lesson (another window gets focus)
        await studs["Amir"].bring_to_front(); await N.evaluate("window.dispatchEvent(new Event('blur'))"); await asyncio.sleep(4.5)
        print("away banner:", await T.evaluate("(()=>{const a=document.querySelector('[data-away]');return a.hidden?'hidden':a.textContent})()"))
        await T.keyboard.press("ArrowRight"); await T.wait_for_timeout(400); print("after →:", await T.inner_text("[data-who]"))
        await T.keyboard.press("Escape"); await T.wait_for_timeout(400); print("Esc → grid shown:", await T.evaluate("!document.querySelector('.mon-grid').hidden"))
        await T.click(".mon-h [data-x]"); await T.wait_for_timeout(500); print("closed:", await T.locator(".mon-ov").count() == 0, "| live class still open:", await T.locator(".lv-ov").count())
        for pg in studs.values(): await pg.evaluate("window.__live.send('beat')")
        await asyncio.sleep(1)
        print("errors:", errs); await b.close()
asyncio.run(main())
