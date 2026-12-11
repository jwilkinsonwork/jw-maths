import asyncio, json, urllib.request
from playwright.async_api import async_playwright
exec(open("/tmp/bu/tgrid.py").read().split("async def main")[0])
def mock(path): return json.loads(urllib.request.urlopen("http://127.0.0.1:8787/exec?" + path).read())
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []; S = {}
        for nm, cl in [("Zoe Brown", "8X2"), ("Amir Khan", "8X2"), ("Leo Hart", "8X2")]:
            pg = await (await ctxk(b, viewport={"width": 1280, "height": 860})).new_page(); pg.on("pageerror", lambda x, nm=nm: errs.append(nm + ": " + str(x)))
            await pg.goto(URL + "#student-donow"); await pg.wait_for_timeout(700)
            bar = pg.locator("#livebar"); await bar.locator("input").nth(0).fill(nm); await bar.locator("input").nth(1).fill(cl); await bar.locator("button").first.click(); await pg.wait_for_timeout(300)
            S[nm.split()[0]] = pg
        await chk(S["Zoe"], "dn1", "7000"); await chk(S["Amir"], "dn1", "7000"); await chk(S["Leo"], "dn1", "8000")
        await asyncio.sleep(2)
        T = await (await ctxk(b, viewport={"width": 1440, "height": 950})).new_page(); T.on("pageerror", lambda x: errs.append("T: " + str(x)))
        await T.goto(URL + "#teacher"); await T.wait_for_timeout(800)
        await T.click("#setBtn"); await T.wait_for_timeout(200); await T.click('[data-a="live"]'); await T.wait_for_timeout(1500)
        await T.click(".lv-h [data-mon]"); await asyncio.sleep(4)
        await T.click('[data-view="grid"]'); await asyncio.sleep(1)
        await asyncio.sleep(4); await T.click('.gv-t [data-gk="dn1"]'); await asyncio.sleep(4)
        print("panel groups:", (await T.inner_text(".gv-side .tg-box")).replace("\n", " | ")[:300])
        g = T.locator(".gv-side .tg-g", has_text="Zoe").first
        await g.locator("[data-open]").click(); await asyncio.sleep(0.4)
        print("choices:", (await g.locator(".tg-ch").inner_text()).replace("\n", " | ")[:400])
        await g.locator('.tg-ch input[value="new"]').check()
        await g.locator(".tg-tag").fill("Rounded to the wrong place value")
        await g.locator(".tg-why").fill("7,349 to the nearest 100: look at the tens digit (4), so it rounds down to 7,300, not 7,000.")
        await T.screenshot(path="/tmp/bu/tag_form.png")
        await g.locator(".tg-send").click(); await asyncio.sleep(1.5)
        print("after send:", (await g.locator(".tg-row").inner_text()).replace("\n", " | "))
        print("stored:", [(t["name"], t["k"], t["ans"], t["tag"]) for t in mock("t=tags&key=owl&lesson=U5-L5&q=dn1")["tags"]])
        # students collect it at their next check-in
        for _ in range(20):
            await asyncio.sleep(1)
            if await S["Zoe"].locator(".mt-card").count(): break
        for nm in ("Zoe", "Amir", "Leo"):
            n = await S[nm].locator(".mt-card").count()
            print(nm, "card:" if n else "card", (await S[nm].inner_text(".mt-card")).replace("\n", " | ")[:260] if n else "none")
        await S["Zoe"].locator(".mt-card").scroll_into_view_if_needed(); await asyncio.sleep(0.3); await S["Zoe"].screenshot(path="/tmp/bu/tag_pupil.png")
        await S["Zoe"].click(".mt-card [data-mtok]"); await asyncio.sleep(1.5)
        print("Zoe after fixing:", await S["Zoe"].inner_text(".mt-card .mt-h"), [(t["name"], t["st"]) for t in mock("t=tags&key=owl&lesson=U5-L5&q=dn1")["tags"]])
        # suggestion next time: reopen the panel
        await T.click('.gv-t [data-gk="dn0"]'); await asyncio.sleep(1); await T.click('.gv-t [data-gk="dn1"]'); await asyncio.sleep(3)
        print("panel again:", (await T.inner_text(".gv-side .tg-box")).replace("\n", " | ")[:300])
        # a fix-it question for an activity question
        print("fix-it for an activity question:", await S["Leo"].evaluate("(()=>{const Q=mtFixQ('a0-green-0','abc123');return Q?Q.q.slice(0,90):null})()"))
        print("errors:", errs[:6]); await b.close()
asyncio.run(main())
