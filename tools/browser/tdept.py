import asyncio, json, urllib.request
from playwright.async_api import async_playwright
H = "http://localhost:8787/page/home.html"; SH = "/tmp/shots/d/"
def get(q): return json.load(urllib.request.urlopen("http://127.0.0.1:8787/exec?" + q))
async def draw(pg, sel, pts):
    bb = await pg.locator(sel).bounding_box()
    for stroke in pts:
        await pg.mouse.move(bb["x"] + stroke[0][0], bb["y"] + stroke[0][1]); await pg.mouse.down()
        for x, y in stroke[1:]: await pg.mouse.move(bb["x"] + x, bb["y"] + y, steps=4)
        await pg.mouse.up()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        T = await (await b.new_context(viewport={"width": 1366, "height": 900})).new_page(); T.on("pageerror", lambda e: errs.append("T:" + str(e)))
        await T.goto(H + "?teacher"); await T.wait_for_timeout(600); await T.fill("#tu", "jwilkinson"); await T.fill("#tk", "owl"); await T.click("[data-go]"); await T.wait_for_timeout(1500)
        print("teacher tabs:", await T.evaluate("[...document.querySelectorAll('.stabs button')].map(b=>b.textContent)"))
        print("kpis:", await T.evaluate("[...document.querySelectorAll('.kpi')].map(k=>k.querySelector('b').textContent+' '+k.querySelector('span').textContent)"))
        print("lines:", (await T.inner_text(".lines"))[:300].replace("\n", " / "))
        await T.screenshot(path=SH + "1_dept_full.png", full_page=True)
        await T.select_option('[data-f="cls"]', "8X2"); await T.wait_for_timeout(300); await T.select_option('[data-f="group"]', "PP"); await T.wait_for_timeout(300)
        print("8X2 PP students:", await T.locator("[data-st] tr").count()); await T.select_option('[data-f="group"]', ""); await T.select_option('[data-f="cls"]', ""); await T.wait_for_timeout(300)
        await T.click('[data-sv="sup"]'); await T.wait_for_timeout(200); print("to support:", await T.locator("[data-st] tr").count())
        await T.locator("[data-st] tr").first.click(); await T.wait_for_timeout(400); await T.screenshot(path=SH + "2_profile.png"); print("profile:", (await T.inner_text("h1"))[:60].replace("\n", " ")); await T.click("text=Back"); await T.wait_for_timeout(500)
        # staff access, settings, notes
        await T.click('[data-t="access"]'); await T.wait_for_timeout(300); await T.click("[data-add]"); await T.fill('tbody tr:last-child [data-f="user"]', "okoro"); await T.fill('tbody tr:last-child [data-f="name"]', "Mrs Okoro"); await T.select_option('tbody tr:last-child [data-f="role"]', "leader"); await T.fill('tbody tr:last-child [data-f="key"]', "hod-key-123"); await T.click("[data-save]"); await T.wait_for_timeout(500); print("access:", await T.inner_text("[data-note]"))
        await T.click('[data-t="settings"]'); await T.wait_for_timeout(300); await T.check("[data-po]"); await T.click("[data-save]"); await T.wait_for_timeout(400); print("settings:", await T.inner_text("[data-note]"))
        await T.click('[data-t="students"]'); await T.wait_for_timeout(300); await T.click("[data-pc]"); await T.wait_for_timeout(700); print("parent code Nia:", await T.inner_text('tr[data-n="Cole, Nia"] code')); await T.screenshot(path=SH + "3_students.png", full_page=True)
        pcode = await T.inner_text('tr[data-n="Cole, Nia"] code')
        await T.click('[data-t="notes"]'); await T.wait_for_timeout(300); await T.select_option("[data-c]", "8X2"); await T.fill("#nt", "Before next lesson: round 0.04567 to 2 significant figures and tell me how you did it."); await T.check("[data-ask]"); await T.click("[data-send]"); await T.wait_for_timeout(700)
        print("note sent:", await T.locator(".sent").count())
        # student: note, reply, book question
        codes = {r["name"]: r["code"] for r in get("t=codes&key=owl")["rows"]}
        S = await (await b.new_context(viewport={"width": 1280, "height": 860})).new_page(); S.on("pageerror", lambda e: errs.append("S:" + str(e)))
        await S.goto(H); await S.wait_for_timeout(1200); await S.select_option("#hC", "8X2"); await S.select_option("#hN", "Cole, Nia"); await S.fill("#hK", codes["Cole, Nia"]); await S.click("[data-go]"); await S.wait_for_timeout(1500)
        await S.screenshot(path=SH + "4_student_home.png", full_page=True)
        print("student bq buttons:", await S.evaluate("[...document.querySelectorAll('[data-bq]')].map(b=>b.dataset.bq+': '+b.textContent)"))
        await S.fill(".note-card textarea", "0.04567 rounds to 0.046. I looked at the 3rd s.f. (5) so the 4 rounds up to 5... wait, 0.046."); await S.click(".note-card [data-send]"); await S.wait_for_timeout(900)
        print("reply shown:", await S.locator(".reply").count())
        await S.click('[data-bq="U5-L4"]'); await S.wait_for_timeout(500)
        print("question:", await S.inner_text(".bq-now .bq-q"))
        await S.screenshot(path=SH + "5_bq_empty.png")
        await draw(S, ".bq-now canvas", [[(80, 60), (120, 70), (160, 66), (200, 74), (240, 64)], [(80, 120), (140, 128), (210, 118), (300, 126)], [(90, 180), (130, 172), (170, 186), (220, 176)]])
        await S.fill("#bqA", "6"); await S.wait_for_timeout(200); await S.screenshot(path=SH + "6_bq_written.png")
        await S.click("[data-submit]"); await S.wait_for_timeout(1200)
        print("after hand-in:", await S.evaluate("[...document.querySelectorAll('[data-bq]')].map(b=>b.dataset.bq+': '+b.textContent)"))
        # teacher marks it: not yet
        await T.click('[data-t="mark"]'); await T.wait_for_timeout(300); await T.click('[data-t="mark"]'); await T.wait_for_timeout(1300)
        await T.goto(H + "?teacher"); await T.wait_for_timeout(1500); await T.click('[data-t="mark"]'); await T.wait_for_timeout(500)
        print("to mark rows:", await T.locator(".mrow").count()); await T.locator(".mrow").first.click(); await T.wait_for_timeout(900)
        await draw(T, "[data-ink] canvas", [[(260, 50), (275, 70), (300, 30)], [(320, 120), (360, 160)], [(360, 120), (320, 160)]])
        await T.fill("[data-fb]", "Your first line is right. Look at which column the 6 is in, and write it."); await T.screenshot(path=SH + "7_marking.png"); await T.click("[data-no]"); await T.wait_for_timeout(900)
        print("after marking:", await T.inner_text("main h1"), "| empty:", await T.locator(".empty").count())
        await S.reload(); await S.wait_for_timeout(1800); print("student now:", await S.evaluate("[...document.querySelectorAll('[data-bq]')].map(b=>b.dataset.bq+': '+b.textContent)"))
        await S.click('[data-bq="U5-L4"]'); await S.wait_for_timeout(1200); print("new question:", await S.inner_text(".bq-now .bq-q")); print("feedback shown:", await S.inner_text(".bq-fb p")); await S.screenshot(path=SH + "8_bq_again.png", full_page=True); await S.click(".bq-ov [data-x]")
        # admin: read-only
        A = await (await b.new_context(viewport={"width": 1366, "height": 900})).new_page(); A.on("pageerror", lambda e: errs.append("A:" + str(e)))
        await A.goto(H); await A.wait_for_timeout(800); await A.click("[data-teach]"); await A.wait_for_timeout(300); await A.fill("#tu", "okoro"); await A.fill("#tk", "hod-key-123"); await A.click("[data-go]"); await A.wait_for_timeout(1500)
        print("admin tabs:", await A.evaluate("[...document.querySelectorAll('.stabs button')].map(b=>b.textContent)"), "| who:", await A.inner_text(".who"))
        await A.click('[data-t="notes"]'); await A.wait_for_timeout(300); print("admin compose:", await A.locator(".compose").count(), "| sent:", await A.locator(".sent").count())
        await A.click('[data-t="shelf"]'); await A.wait_for_timeout(1500); print("admin shelf: codes button:", await A.locator("[data-codes]").count(), "| students:", await A.locator(".bk-st").count())
        print("admin codes request:", get("t=codes&key=hod-key-123&user=okoro").get("error"))
        # parent
        Pp = await (await b.new_context(viewport={"width": 1280, "height": 860})).new_page(); Pp.on("pageerror", lambda e: errs.append("P:" + str(e)))
        await Pp.goto(H); await Pp.wait_for_timeout(1000); await Pp.click('[data-mode="parent"]'); await Pp.wait_for_timeout(600)
        await Pp.select_option("#hC", "8X2"); await Pp.select_option("#hN", "Cole, Nia"); await Pp.fill("#hK", pcode); await Pp.click("[data-go]"); await Pp.wait_for_timeout(1500)
        print("parent:", (await Pp.inner_text("main"))[:160].replace("\n", " / "), "| open buttons:", await Pp.locator("a.open").count(), "| reply boxes:", await Pp.locator(".note-card textarea").count())
        await Pp.screenshot(path=SH + "9_parent.png", full_page=True)
        await Pp.click("[data-work]"); await Pp.wait_for_timeout(1200); print("parent book overlay:", await Pp.locator(".bk-ov").count())
        print("errors:", errs); await b.close()
asyncio.run(main())
