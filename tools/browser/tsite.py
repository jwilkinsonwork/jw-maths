import asyncio, json, urllib.request
from playwright.async_api import async_playwright
SH = "/tmp/shots/"; H = "http://localhost:8787/page/"
def post(d): return json.load(urllib.request.urlopen(urllib.request.Request("http://127.0.0.1:8787/exec", data=json.dumps(d).encode(), headers={"Content-Type": "text/plain"})))
async def main():
    post({"t": "classes", "key": "owl", "classes": {"8X2": ["Nia Cole", "Amir Khan"], "8Y1": ["Ana De Souza"]}})
    codes = {r["name"]: r["code"] for r in post({"t": "setcode", "key": "owl", "cls": "8X2", "name": "Khan, Amir", "code": "kite-55"})["rows"]}
    print("codes:", codes)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        T = await (await b.new_context(viewport={"width": 1280, "height": 800})).new_page(); T.on("pageerror", lambda e: errs.append("T:" + str(e)))
        await T.goto(H + "home.html?teacher"); await T.wait_for_timeout(700)
        await T.fill("#tu", "jwilkinson"); await T.fill("#tk", "owl"); await T.click("[data-go]"); await T.wait_for_timeout(1200); await T.click('[data-t="lessons"]'); await T.wait_for_timeout(400)
        rows = T.locator("tbody tr"); print("teacher: default lessons:", await rows.count())
        await rows.nth(5).locator('[data-f="url"]').fill("https://sites.google.com/example/y8-u5-l6")
        await T.click("[data-save]"); await T.wait_for_timeout(700); print("saved:", await T.inner_text("[data-note]"))
        await T.screenshot(path=SH + "h_teacher.png", full_page=True)
        L = post({"t": "links", "key": "owl", "links": []}) if False else None
        cur = json.load(urllib.request.urlopen("http://127.0.0.1:8787/exec?t=links"))["links"]
        for r in cur:
            if r["id"] == "U5-L5": r["url"] = H + "l5_live.html#student-donow"
        for r in cur:
            if r["id"] == "U5-L4": r["url"] = "https://sites.google.com/example/y8-u5-l4"
        post({"t": "links", "key": "owl", "links": cur})
        ctx = await b.new_context(viewport={"width": 1280, "height": 800}); S = await ctx.new_page(); S.on("pageerror", lambda e: errs.append("S:" + str(e)))
        await S.goto(H + "home.html"); await S.wait_for_timeout(1500); await S.screenshot(path=SH + "h_access.png")
        await S.select_option("#hC", "8X2"); await S.select_option("#hN", "Cole, Nia"); await S.fill("#hK", "wrong"); await S.click("[data-go]"); await S.wait_for_timeout(600)
        print("wrong code:", await S.inner_text("[data-err]"))
        await S.fill("#hK", codes["Cole, Nia"]); await S.click("[data-go]"); await S.wait_for_timeout(1500)
        print("home after sign-in:", (await S.inner_text("main"))[:220].replace("\n", " / "))
        await S.screenshot(path=SH + "h_home.png", full_page=True)
        # opening the lesson from the home page: a new tab, already signed in
        async with ctx.expect_page() as np: await S.click("li:has-text('Significant figures') a.open")
        Lp = await np.value; Lp.on("pageerror", lambda e: errs.append("L:" + str(e))); await Lp.wait_for_timeout(3000)
        print("lesson opened from home: work visible:", await Lp.evaluate("!!document.querySelector('#secs').offsetParent"), "| bar:", (await Lp.inner_text("#livebar"))[:70])
        await Lp.screenshot(path=SH + "h_lesson_in.png")
        # the home page again later: still signed in
        await S.reload(); await S.wait_for_timeout(2000); print("home reloaded, still in:", await S.locator("[data-out]").count() == 1)
        await S.click("[data-work]"); await S.wait_for_timeout(1200); print("My work opens:", await S.locator(".bk-ov").count()); await S.click(".bk-ov [data-x]")
        # sign out on the home page: the lesson signs out too
        await S.click("[data-out]"); await S.wait_for_timeout(1200); print("signed out:", (await S.inner_text("[data-note]"))[:60])
        await Lp.reload(); await Lp.wait_for_timeout(3000); print("lesson after home sign-out: work visible:", await Lp.evaluate("!!document.querySelector('#secs').offsetParent"))
        # a direct link with nobody signed in: the lesson asks; signing in there signs in the home page too
        D = await (await b.new_context(viewport={"width": 1280, "height": 800})).new_page(); D.on("pageerror", lambda e: errs.append("D:" + str(e)))
        await D.goto(H + "l5_live.html#student-donow"); await D.wait_for_timeout(2500)
        print("direct link, not signed in: work visible:", await D.evaluate("!!document.querySelector('#secs').offsetParent"))
        await D.select_option("#livebar [data-cls]", "8X2"); await D.select_option("#livebar [data-nm]", "Khan, Amir"); await D.fill("#livebar [data-code]", "kite-55"); await D.click("#livebar [data-join]"); await D.wait_for_timeout(1500)
        await D.goto(H + "home.html"); await D.wait_for_timeout(2500); print("home after signing in on a lesson:", (await D.inner_text("main"))[:30].replace("\n", " "))
        # the teacher changes Amir's code: the home page asks him to sign in again
        post({"t": "setcode", "key": "owl", "cls": "8X2", "name": "Khan, Amir", "code": "kite-99"})
        await D.reload(); await D.wait_for_timeout(2500); print("after a code change:", (await D.inner_text("[data-note]"))[:80])
        M = await (await b.new_context(viewport={"width": 390, "height": 800})).new_page(); await M.goto(H + "home.html"); await M.wait_for_timeout(1500); await M.screenshot(path=SH + "h_phone.png", full_page=True)
        print("errors:", errs); await b.close()
asyncio.run(main())
