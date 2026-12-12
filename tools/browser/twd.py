import asyncio, json, urllib.request
from playwright.async_api import async_playwright
exec(open("/tmp/bu/tgrid.py").read().split("async def main")[0])
URL = "file:///tmp/bu/l58.html"
def post(d): return json.load(urllib.request.urlopen(urllib.request.Request("http://127.0.0.1:8787/exec", data=json.dumps(d).encode(), headers={"Content-Type": "text/plain"})))
async def join(b, name, ans, errs):
    pg = await (await b.new_context(viewport={"width": 1280, "height": 900})).new_page(); pg.on("pageerror", lambda x: errs.append(name + ": " + str(x)[:200]))
    await pg.goto(URL + "#student-p1"); await pg.wait_for_timeout(900)
    cd = json.load(urllib.request.urlopen("http://127.0.0.1:8787/exec?t=codes&key=owl")); code = [r["code"] for r in cd["rows"] if name.split()[0] in r["name"]][0]
    await pg.select_option('#livebar select[aria-label="Your class"]', "8X2"); await asyncio.sleep(0.3)
    await pg.evaluate("(n) => { const s = document.querySelector('#livebar select[aria-label=\"Your name\"]'); const o = [...s.options].find(o => o.textContent.includes(n)); s.value = o.value; s.dispatchEvent(new Event('change', { bubbles: true })); }", name.split()[0])
    await pg.fill('#livebar input[aria-label="Your book code"]', code); await pg.click('#livebar button:has-text("Join")'); await asyncio.sleep(2)
    await pg.click('#student .tabs button[data-sec="p1"]'); await asyncio.sleep(0.6)
    q = pg.locator('#secs .q[data-key="wd0-0"]')
    # working in the notepad
    await pg.evaluate("() => { state.np = state.np || {}; state.np['wd0-0'] = { s: [{ c: '#1D2C7A', w: 3, p: [120, 140, 400, 150, 600, 145] }], t: '40 x 30 = ' + Math.random().toFixed(2), h: 1000, upd: Date.now() }; save(); NP.sync('wd0-0'); }")
    await q.locator("[data-wda]").fill(ans); await q.locator("[data-wds]").click(); await asyncio.sleep(0.5)
    return pg, q
async def main():
    post({"t": "classes", "key": "owl", "classes": {"8X2": ["Zoe Brown", "Nia Cole", "Sam Lee"]}})
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        S = [await join(b, n, a, errs) for n, a in [("Zoe Brown", "1200"), ("Nia Cole", "1,200 m²"), ("Sam Lee", "120")]]
        await S[0][0].evaluate("() => { state.np['wd0-0'].t = '40 x 30 = 1200 (fixed)'; state.np['wd0-0'].s.push({ c: '#1D2C7A', w: 3, p: [100, 300, 500, 300] }); save(); }")
        await S[0][1].locator("[data-wda]").fill("1,200"); await S[0][1].locator("[data-wds]").click(); await asyncio.sleep(0.4)
        print("zoe after update:", await S[0][1].locator(".wd-m").inner_text(), "| button:", await S[0][1].locator("[data-wds]").inner_text())
        await S[0][1].locator("[data-wds]").click(); await asyncio.sleep(0.3); print("same again:", await S[0][1].locator(".wd-m").inner_text())
        print("student card:", (await S[0][1].locator(".wd-send").inner_text()).replace("\n", " / "), "| show-answer hidden:", await S[0][1].locator("[data-show]").is_hidden())
        await S[0][0].screenshot(path="/tmp/bu/wd_student.png")
        await asyncio.sleep(5)
        await asyncio.sleep(20)
        lv = json.load(urllib.request.urlopen("http://127.0.0.1:8787/exec?t=live&lesson=U5-L8&key=owl")); print("live np/wd:", [(k, v.get("np"), v.get("wd")) for k, v in lv["students"].items()])
        print("student name/index:", await S[0][0].evaluate("JSON.stringify([state.name, NP.index()])"))
        T = await (await ctxk(b, viewport={"width": 1440, "height": 900})).new_page(); T.on("pageerror", lambda x: errs.append("T: " + str(x)[:200]))
        await T.goto(URL + "#teacher"); await T.wait_for_timeout(2500)
        print("buttons on slides:", await T.locator(".wd-btn").count())
        await T.evaluate("(() => { const b = document.querySelector('.wd-btn'); const s = b.closest('.slide'); document.querySelectorAll('.slide').forEach(x => x.classList.remove('active')); s.classList.add('active'); window.__s = s; })()")
        await T.evaluate("openWdTally(window.__s, 0, 0)"); await asyncio.sleep(6)
        print("rows:", (await T.inner_text(".wd-rows")).replace("\n", " | "), "||", await T.inner_text(".ty-lst"))
        await T.screenshot(path="/tmp/bu/wd_teacher.png")
        await T.check(".wd-names"); await asyncio.sleep(0.5); print("names:", (await T.inner_text(".wd-rows")).replace("\n", " | "))
        await T.uncheck(".wd-names"); await asyncio.sleep(0.3)
        await T.click(".wd-who button >> nth=0"); await asyncio.sleep(14)
        print("work view:", (await T.inner_text(".wdw")).replace("\n", " / ")[:200], "| canvas:", await T.locator(".wdw-pad canvas").count())
        await T.screenshot(path="/tmp/bu/wd_work.png")
        print("later (faded):", (await T.locator(".wdw-later").inner_text()).replace("\n", " / "), "| faded canvases:", await T.locator(".wdw-old canvas").count())
        await T.click(".wdw [data-n]"); await asyncio.sleep(2); print("next:", (await T.inner_text(".wdw-h")).replace("\n", " "))
        await T.click(".wdw [data-x]"); await T.click(".wd-ans"); await asyncio.sleep(5)
        print("model:", await T.inner_text(".wd-model"))
        print("student after reveal:", await S[2][1].locator(".wd-m").inner_text(), "| show-answer visible:", await S[2][1].locator("[data-show]").is_visible())
        q3 = S[2][1]; await q3.locator("[data-show]").click(); await asyncio.sleep(0.3); await q3.locator("[data-self='1']").click(); await asyncio.sleep(0.3)
        print("I got it:", await S[2][0].evaluate("JSON.stringify([state['wd0-0'].ok, document.querySelector('#secs .q[data-key=\"wd0-0\"] [data-self=\"1\"]').className, getComputedStyle(document.querySelector('#secs .q[data-key=\"wd0-0\"] [data-self=\"1\"]')).backgroundColor, document.querySelector('#secs .q[data-key=\"wd0-0\"] .fb').textContent])"))
        await q3.screenshot(path="/tmp/bu/wd_self.png")
        print("errors:", errs[:6]); await b.close()
asyncio.run(main())
