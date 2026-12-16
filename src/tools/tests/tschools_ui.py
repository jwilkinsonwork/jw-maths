# The multi-school screens end to end, in a real browser, on the real Code.gs (gassrv.js on 8787, pages in /tmp/ms/page).
# Company signs in at its own school, adds a second school, goes inside it (support), comes back; the second school's admin
# signs in at their own link, sets permissions and a threshold, downloads the school's data and reads the company log;
# a student signs in at each school with their own code; a lesson opened by the second school's admin uses that school's live paths.
import asyncio, json, urllib.request, re
from playwright.async_api import async_playwright
B = "http://127.0.0.1:8787"; H = B + "/page/"
def get(q): return json.load(urllib.request.urlopen(B + "/exec?" + q))
def post(d, sc=""): return json.load(urllib.request.urlopen(urllib.request.Request(B + "/exec" + ("?sc=" + sc if sc else ""), data=json.dumps(d).encode(), headers={"Content-Type": "text/plain"})))
def H_(f, a=None): return json.load(urllib.request.urlopen(urllib.request.Request(B + "/__", data=json.dumps({"f": f, "a": a or {}}).encode())))
async def until(F, js, limit=40):
    for _ in range(limit * 4):
        try:
            v = await F.evaluate(js)
            if v: return v
        except Exception: pass
        await asyncio.sleep(0.25)
    raise Exception("timed out: " + js)
res = []
def ok(c, m): res.append((bool(c), m)); print(("ok   " if c else "FAIL ") + m)
async def staff_in(b, wrap, user, key, errs, tag):
    P = await (await b.new_context(viewport={"width": 1400, "height": 950}, accept_downloads=True)).new_page()
    P.on("pageerror", lambda e: errs.append(tag + str(e)))
    await P.goto(H + wrap); G = P.frames[1]
    await until(G, "!!document.querySelector('[data-teach]')"); await G.click("[data-teach]")
    await until(G, "!!document.querySelector('#tu')"); await G.fill("#tu", user); await G.fill("#tk", key); await G.click("[data-go]")
    await until(G, "!!document.querySelector('.side nav')"); return P, G
async def main():
    H_("reset")
    errs = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        # the company, at its own school
        P1, G = await staff_in(b, "wrap_s1.html", "jwilkinson", "owl12345", errs, "co: ")
        nav = await G.evaluate("[...document.querySelectorAll('.side nav [data-t]')].map(b => b.dataset.t)")
        ok("company" in nav and "perms" in nav and "school" in nav, f"company sees Schools, Permissions and School ({', '.join(nav)})")
        await G.click('[data-t="company"]'); await until(G, "!!document.querySelector('[data-add]')")
        await G.fill("[data-n]", "Beta Academy"); await G.fill("[data-u]", "badmin"); await G.fill("[data-an]", "Ms Admin"); await G.fill("[data-ae]", "admin@beta.example")
        tmpkey = await G.evaluate("document.querySelector('[data-k]').textContent")
        await G.click("[data-add]"); note = await until(G, "(document.querySelector('[data-note]')||{}).textContent")
        ok("Added Beta Academy" in note and tmpkey in note, "company adds Beta Academy and is shown the admin's temporary key")
        await P1.screenshot(path="/tmp/ms/company.png")
        await until(G, "!!document.querySelector('[data-in=\"s2\"]')"); await G.click('[data-in="s2"]')
        await until(G, "!!document.querySelector('.sup-bar')")
        bar = await G.evaluate("document.querySelector('.sup-bar').textContent"); tagline = await G.evaluate("document.querySelector('.sh-tag').textContent")
        ok("Beta Academy" in bar and tagline == "Beta Academy", "support: inside Beta Academy, with the banner")
        ok("Company (support)" in await G.evaluate("document.querySelector('.sfoot small').textContent"), "support: the role says so")
        await P1.screenshot(path="/tmp/ms/support.png")
        # in support, change a setting: it's logged for the school
        await G.click('[data-t="settings"]'); await until(G, "!!document.querySelector('[data-lv=gapF]')")
        await G.fill("[data-lv=gapF]", "66"); await G.click("[data-save]"); await until(G, "(document.querySelector('[data-note]')||{}).textContent === 'Saved.'")
        ok(get("t=settings&sc=s2")["settings"]["gapF"] == 66 and get("t=settings")["settings"]["gapF"] == 70, "support: the change landed in Beta Academy only")
        await G.click("[data-unsup]"); await until(G, "!document.querySelector('.sup-bar') && !!document.querySelector('[data-t=company]')")
        ok(await G.evaluate("document.querySelector('.sh-tag').textContent") == "Staff area", "back in the company's own school")
        # the second school's admin, at their own link
        P2, A = await staff_in(b, "wrap_s2.html", "badmin", tmpkey, errs, "s2: ")
        nav2 = await A.evaluate("[...document.querySelectorAll('.side nav [data-t]')].map(b => b.dataset.t)")
        ok("company" not in nav2 and "perms" in nav2 and "school" in nav2, "school admin: Permissions and School, no Schools")
        ok(await A.evaluate("document.querySelector('.sh-tag').textContent") == "Beta Academy" and "School admin" in await A.evaluate("document.querySelector('.sfoot small').textContent"), "school admin sees their school's name and role")
        post({"t": "accounts", "user": "badmin", "key": tmpkey, "accounts": [{"user": "tea", "name": "Ms Tea", "role": "teacher", "key": "teach1234"}, {"user": "badmin", "name": "Ms Admin", "role": "admin", "email": "admin@beta.example"}]}, "s2")
        post({"t": "classes", "user": "badmin", "key": tmpkey, "classes": {"8X2": ["Lovelace, Ada"]}}, "s2")
        post({"t": "classes", "user": "jwilkinson", "key": "owl12345", "classes": {"8X2": ["Brown, Zoe"]}})
        await A.click('[data-t="perms"]'); await until(A, "!!document.querySelector('[data-r=teacher][data-k=students]')")
        await A.check('[data-r=teacher][data-k=students]'); await A.select_option('[data-u=tea][data-k="set:gap"]', "1"); await A.click("[data-save]")
        await until(A, "(document.querySelector('[data-note]')||{}).textContent === 'Saved.'")
        pr = get("t=perms&sc=s2&user=badmin&key=" + tmpkey)["perms"]
        ok(pr["roles"]["teacher"].get("students") == 1 and pr["people"]["tea"]["set:gap"] == 1, "admin sets permissions by role and for one person")
        await P2.screenshot(path="/tmp/ms/perms.png")
        await A.click('[data-t="school"]'); await until(A, "!!document.querySelector('[data-log] table')")
        log = await A.evaluate("document.querySelector('[data-log]').textContent")
        ok("settings" in log, "admin sees the company's change in the log")
        async with P2.expect_download() as dl: await A.click("[data-x]")
        d = await dl.value; path = await d.path(); z = open(path, "rb").read()
        ok(d.suggested_filename.endswith(".zip") and b"Lovelace" in z and b"Brown" not in z, "admin downloads the school's data (its own only)")
        await P2.screenshot(path="/tmp/ms/school.png")
        # a lesson the admin opens: live paths under the school
        lk = await A.evaluate("localStorage.getItem('jw-live-sk')")
        ok(lk and len(lk) >= 20, "the admin's lessons get the school's live key")
        # every tab, and a lesson opened to teach, at each school
        lk = [{"id": "U5-L8", "title": "Estimation", "unit": "Year 8 · Accuracy and estimation", "year": "8"}]
        post({"t": "links", "user": "jwilkinson", "key": "owl12345", "links": lk}); post({"t": "links", "user": "badmin", "key": tmpkey, "links": lk}, "s2")
        for P, X, who, want in [(P1, G, "company", "L/U5-L8"), (P2, A, "s2 admin", "S/s2/L/U5-L8")]:
            await X.evaluate("1"); n0 = len(errs)
            for t in await X.evaluate("[...document.querySelectorAll('.side nav [data-t]')].map(b => b.dataset.t)"):
                if t in ("teach",): continue
                await X.click(f'[data-t="{t}"]'); await asyncio.sleep(1.2)
            ok(len(errs) == n0, f"{who}: every tab opens without errors")
            await X.click('[data-t="teach"]'); await until(X, "!!document.querySelector('[data-teachit]')"); await X.click('[data-teachit="U5-L8"]')
            lf = None
            for _ in range(80):
                await asyncio.sleep(0.25); fr = [x for x in P.frames if x.url.startswith("blob:")]
                if fr: lf = fr[0]; break
            await until(lf, "typeof RT === 'object' && typeof L === 'object'")
            root = await lf.evaluate("RT.root()"); k = await lf.evaluate("liveKey()")
            ok(root == want and bool(k), f"{who}: the lesson's live data sits at {root}")
            await X.click(".lesson-ov [data-back]"); await asyncio.sleep(0.8)
        # students at each school
        codes1 = {r["name"]: r["code"] for r in get("t=codes&user=jwilkinson&key=owl12345")["rows"]}
        codes2 = {r["name"]: r["code"] for r in get("t=codes&sc=s2&user=badmin&key=" + tmpkey)["rows"]}
        for wrap, nm, code, other in [("wrap_s1.html", "Brown, Zoe", codes1["Brown, Zoe"], "Lovelace, Ada"), ("wrap_s2.html", "Lovelace, Ada", codes2["Lovelace, Ada"], "Brown, Zoe")]:
            S = await (await b.new_context(viewport={"width": 1280, "height": 860})).new_page(); S.on("pageerror", lambda e: errs.append("st: " + str(e)))
            await S.goto(H + wrap); F = S.frames[1]; await until(F, "!!document.querySelector('#hC:not([disabled])')")
            names = await F.evaluate("document.querySelector('#hC').value='8X2', document.querySelector('#hC').dispatchEvent(new Event('change')), [...document.querySelectorAll('#hN option')].map(o => o.value)")
            ok(nm in names and other not in names, f"{wrap}: the class list is that school's ({nm})")
            await F.select_option("#hC", "8X2"); await F.select_option("#hN", nm); await F.fill("#hK", code); await F.click("[data-go]")
            await until(F, "document.body.innerText.includes('signed in until')"); ok(True, f"{nm} signs in at their own school")
            await until(F, "!!document.querySelector('[data-open=\"U5-L8\"]')"); await F.click('[data-open="U5-L8"]')
            lf = None
            for _ in range(80):
                await asyncio.sleep(0.25); fr = [x for x in S.frames if x.url.startswith("blob:")]
                if fr: lf = fr[0]; break
            await until(lf, "typeof state === 'object' && state.verified && typeof RT === 'object'")
            await lf.evaluate("typeof push === 'function' ? push() : 0"); await asyncio.sleep(4)
            ks = [k for k in H_("eval", {"code": "Object.keys(W_cache())"}) if "|" in k] if False else None
            sc_want = "s2" if wrap == "wrap_s2.html" else "s1"
            ok(await lf.evaluate("RT.root()") == ("S/s2/L/U5-L8" if sc_want == "s2" else "L/U5-L8"), f"{nm}'s lesson uses their school's live data")
            await S.context.close()
        print("page errors:", errs); ok(not errs, "no page errors")
        await b.close()
    bad = [m for c, m in res if not c]; print(f"\n{len(res) - len(bad)}/{len(res)} passed")
asyncio.run(main())
