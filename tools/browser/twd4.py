import asyncio, json, urllib.request
from playwright.async_api import async_playwright
src = open("/tmp/bu/twd.py").read(); exec(src[:src.index("async def main():")])
async def main():
    post({"t": "classes", "key": "owl", "classes": {"8X2": ["Zoe Brown", "Nia Cole", "Sam Lee", "Amy Khan", "Leo Park"]}})
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        S = [await join(b, n, a, errs) for n, a in [("Zoe Brown", "1200"), ("Nia Cole", "120")]]
        # Sam joins but doesn't send
        pg = await (await b.new_context()).new_page(); await pg.goto(URL + "#student-p1"); await pg.wait_for_timeout(900)
        cd = json.load(urllib.request.urlopen("http://127.0.0.1:8787/exec?t=codes&key=owl")); code = [r["code"] for r in cd["rows"] if "Sam" in r["name"]][0]
        await pg.select_option('#livebar select[aria-label="Your class"]', "8X2"); await asyncio.sleep(0.3)
        await pg.evaluate("() => { const s = document.querySelector('#livebar select[aria-label=\"Your name\"]'); const o = [...s.options].find(o => o.textContent.includes('Sam')); s.value = o.value; s.dispatchEvent(new Event('change', { bubbles: true })); }")
        await pg.fill('#livebar input[aria-label="Your book code"]', code); await pg.click('#livebar button:has-text("Join")'); await asyncio.sleep(8)
        T = await (await ctxk(b, viewport={"width": 1440, "height": 900})).new_page(); T.on("pageerror", lambda x: errs.append("T: " + str(x)[:200]))
        await T.goto(URL + "#teacher"); await T.wait_for_timeout(2500)
        await T.evaluate("(() => { const b = document.querySelector('.wd-btn'); const s = b.closest('.slide'); document.querySelectorAll('.slide').forEach(x => x.classList.remove('active')); s.classList.add('active'); window.__s = s; })()")
        await T.evaluate("window.__s.querySelector('.wd-btn').scrollIntoView()"); await T.locator(".wd-btn").first.screenshot(path="/tmp/bu/x.png"); await T.screenshot(path="/tmp/bu/wd4_slide.png"); await T.evaluate("openWdTally(window.__s, 0, 0)"); await asyncio.sleep(6)
        print("rows:", (await T.inner_text(".wd-rows")).replace("\n", " | "), "||", await T.inner_text(".ty-lst"))
        print("out chips:", await T.locator(".wd-out").count())
        await T.screenshot(path="/tmp/bu/wd4_tally.png")
        await T.click(".wd-none .wd-who button >> nth=0"); await asyncio.sleep(0.3); print("after chip click:", (await T.inner_text(".wd-none")).replace("\n", " | "))
        await T.click(".wd-who button[data-wi] >> nth=0"); await asyncio.sleep(3)
        print("work head:", (await T.inner_text(".wdw-h")).replace("\n", " "))
        await T.click(".wdw [data-rv]"); await asyncio.sleep(2)
        print("after reveal:", (await T.inner_text(".wdw-h")).replace("\n", " "), "| write btn:", await T.locator(".wdw [data-mk]").count())
        await T.screenshot(path="/tmp/bu/wd4_work.png")
        await T.click(".wdw [data-x]"); await asyncio.sleep(0.3); print("tally after:", (await T.inner_text(".wd-rows")).replace("\n", " | "))
        await T.check(".wd-names"); await asyncio.sleep(0.4); print("names on:", (await T.inner_text(".wd-rows")).replace("\n", " | "))
        print("errors:", errs[:6]); await b.close()
asyncio.run(main())
