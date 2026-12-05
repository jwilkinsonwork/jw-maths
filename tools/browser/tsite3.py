import asyncio, json, urllib.request
from playwright.async_api import async_playwright
H = "http://localhost:8787/page/"; SH = "/tmp/shots/d/"
def get(q): return json.load(urllib.request.urlopen("http://127.0.0.1:8787/exec?" + q))
def post(d): return json.load(urllib.request.urlopen(urllib.request.Request("http://127.0.0.1:8787/exec", data=json.dumps(d).encode(), headers={"Content-Type": "text/plain"})))
async def main():
    U5 = "Year 8 · Accuracy and estimation"
    links = [{"id": f"U5-L{k}", "title": t, "unit": U5, "url": f"https://sites.google.com/example/u5-l{k}", "bq": "auto", "year": "8"} for k, t in [(1, "Rounding using a number line"), (2, "What might the rounded number have been?"), (3, "Rounding to decimal places"), (4, "Estimation"), (5, "Significant figures"), (6, "Rounding to one significant figure")]]
    links += [{"id": "U3-L1", "title": "Pythagoras' theorem", "unit": "Year 9 · Right-angled triangles", "url": "https://sites.google.com/example/y9", "year": "9"}, {"id": "X-L1", "title": "Just for 8Y1", "unit": "Extra", "url": "https://sites.google.com/example/x", "classes": "8Y1"}]
    post({"t": "links", "key": "owl", "links": links})
    cl = get("t=classes")["classes"]; cl["8X2"] = cl["8X2"] + ["Pupil New"]; post({"t": "classes", "key": "owl", "classes": cl})
    codes = {r["name"]: r["code"] for r in get("t=codes&key=owl")["rows"]}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        ctx = await b.new_context(viewport={"width": 1280, "height": 900}); O = await ctx.new_page(); O.on("pageerror", lambda e: errs.append("O:" + str(e)))
        await O.goto(H + "home.html?teacher"); await O.wait_for_timeout(700); await O.fill("#tu", "jwilkinson"); await O.fill("#tk", "owl"); await O.click("[data-go]"); await O.wait_for_timeout(1500)
        print("owner in:", await O.inner_text(".who"))
        L = await ctx.new_page(); L.on("pageerror", lambda e: errs.append("L:" + str(e)))
        await L.goto(H + "wrap.html"); await L.wait_for_timeout(3500); F = L.frames[1]  # the lesson in its own storage, inside the site, like Google Sites
        print("lesson student page, owner signed in on home: work visible:", await F.evaluate("!!document.querySelector('#secs').offsetParent"), "| bar:", (await F.inner_text("#livebar"))[:80], "| teacher key ready:", await F.evaluate("localStorage.getItem('jw-live-key')"))
        await L.screenshot(path=SH + "s1_lesson_staff.png")
        H2 = await ctx.new_page(); await H2.goto(H + "home.html"); await H2.wait_for_timeout(2500); print("another page of the site:", (await H2.inner_text("header"))[:60].replace("\n", " "))
        # delete a class
        await O.click('[data-t="shelf"]'); await O.wait_for_timeout(1500); await O.click(".bk-ov [data-lists]"); await O.wait_for_timeout(600)
        O.on("dialog", lambda d: asyncio.ensure_future(d.accept()))
        blk = O.locator(".bk-cl", has=O.locator('[data-cn][value="8Y1"]')); await blk.locator("[data-delcls]").click(); await O.wait_for_timeout(400)
        print("after delete click:", await O.inner_text(".bk-ov [data-m]")); await O.click(".bk-ov [data-save]"); await O.wait_for_timeout(900); print("classes now:", sorted(get("t=classes")["classes"]))
        await O.click(".bk-ov [data-x]"); await O.wait_for_timeout(300)
        # sign out of the staff area: other pages sign out too
        await O.goto(H + "home.html"); await O.wait_for_timeout(2500); await O.click("[data-off]"); await O.wait_for_timeout(1200); print("signed out:", await O.inner_text("[data-note]"))
        await L.reload(); await L.wait_for_timeout(3500); F = L.frames[1]; print("lesson after staff sign-out, locked:", not await F.evaluate("!!document.querySelector('#secs').offsetParent"), "| key forgotten:", not await F.evaluate("localStorage.getItem('jw-live-key')"))
        # a student who missed a lesson
        S = await (await b.new_context(viewport={"width": 1280, "height": 900})).new_page(); S.on("pageerror", lambda e: errs.append("S:" + str(e)))
        await S.goto(H + "home.html"); await S.wait_for_timeout(1200); await S.select_option("#hC", "8X2"); await S.select_option("#hN", "New, Pupil"); await S.fill("#hK", codes.get("New, Pupil") or get("t=codes&key=owl")["rows"][-1]["code"])
        code = next(r["code"] for r in get("t=codes&key=owl")["rows"] if r["name"] == "New, Pupil"); await S.fill("#hK", code); await S.click("[data-go]"); await S.wait_for_timeout(1800)
        print("latest:", (await S.inner_text(".latest"))[:90].replace("\n", " | "))
        print("missed:", (await S.inner_text(".missed"))[:120].replace("\n", " | "))
        print("units shown:", await S.evaluate("[...document.querySelectorAll('details.unit h3')].map(h=>h.textContent)"), "| lessons:", await S.locator("[data-list] li").count())
        await S.screenshot(path=SH + "s2_student_lessons.png", full_page=True)
        await S.fill("[data-q]", "signif"); await S.wait_for_timeout(200); print("search signif:", await S.evaluate("[...document.querySelectorAll('[data-list] li b')].map(b=>b.textContent)"))
        await S.fill("[data-q]", ""); await S.click('[data-k="new"]'); await S.wait_for_timeout(200); print("not started:", await S.locator("[data-list] li").count())
        print("errors:", errs); await b.close()
asyncio.run(main())
