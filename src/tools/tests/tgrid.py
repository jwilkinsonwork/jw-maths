# The class objective grid in Class analysis, from the real Code.gs mastery record (mastsrv.js): three students, two lessons.
import asyncio, json, time, datetime, urllib.request
exec(open("/tmp/bu/tall.py").read().split("async def main")[0])
def br(f, a=None): return json.load(urllib.request.urlopen(urllib.request.Request("http://127.0.0.1:8788/", data=json.dumps({"f": f, "a": a or {}}).encode(), headers={"Content-Type": "application/json"})))
def ms(d): return int((datetime.datetime.now() - datetime.timedelta(days=d)).timestamp() * 1000)
def chap(i, name, lesson, title, rs, day):
    qs = [{"k": k, "s": "p1" if k.startswith("a0") else "p2" if k.startswith("a1") else "exit", "l": k, "r": r, "n": 1} for k, r in rs]
    return {"row": [ms(day), "U5", "Accuracy and estimation", "8T", name, lesson, title, f"ID{i}{lesson}", "Handed in"], "stats": {"v": 5, "los": [], "exit": [], "exitB": [], "dn": [], "qs": qs, "fb": 0}, "html": "<p>x</p>"}
W = {"Brown, Zoe": ([("a0-green-0", 1), ("a0-green-1", 1), ("a1-green-0", 3), ("exA0", 1)], [("a0-green-0", 3), ("a0-green-1", 3), ("a1-green-0", 1), ("exA0", 3)]),
     "Ade, Kofi": ([("a0-green-0", 1), ("a0-green-1", 1), ("a1-green-0", 1), ("exA0", 1)], [("a0-green-0", 3), ("a0-green-1", 1), ("a1-green-0", 1), ("exA0", 3)]),
     "Holt, Jamie": ([("a0-green-0", 1), ("a0-green-1", 1), ("a1-green-0", 1), ("exA0", 1)], [("a0-green-0", 1), ("a0-green-1", 1), ("a1-green-0", 2), ("exA0", 1)])}
async def main():
    post({"t": "authoff", "on": True}); post({"t": "classes", "key": "owl", "classes": {"8T": ["Zoe Brown", "Kofi Ade", "Jamie Holt", "Ola New"]}})
    post({"t": "links", "key": "owl", "links": [{"id": "U5-L1", "title": "Rounding", "unit": "Year 8 · Accuracy and estimation", "year": "8"}, {"id": "U5-L2", "title": "Estimating", "unit": "Year 8 · Accuracy and estimation", "year": "8"}]})
    books = []; i = 0
    for n, (a, b) in W.items(): i += 1; books += [chap(i, n, "U5-L1", "Rounding", a, 5), chap(i + 10, n, "U5-L2", "Estimating", b, 1)]
    post({"t": "seed", "key": "owl", "books": books})
    br("__reset"); br("__classes", {"rows": [["8T", "Brown, Zoe", "z"], ["8T", "Ade, Kofi", "k"], ["8T", "Holt, Jamie", "j"], ["8T", "New, Ola", "o"]]})
    st = lambda rs: {"los": [], "qs": [{"k": k, "r": r} for k, r in rs if not k.startswith("ex")], "exit": [{"lo": 1, "res": dict(rs)["exA0"]}], "exitB": []}
    for n, (a, b) in W.items(): br("__handin", {"cls": "8T", "name": n, "lesson": "U5-L1", "stats": st(a)}); br("__handin", {"cls": "8T", "name": n, "lesson": "U5-L2", "stats": st(b)})
    br("utSubmit", {"cls": "8T", "name": "Ade, Kofi", "unit": "u5", "items": [{"l": "U5-L1", "o": 2, "s": "1-red-0", "m": 2, "got": 0}, {"l": "U5-L1", "o": 2, "s": "1-red-1", "m": 2, "got": 0}], "dg": []})
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        T = await (await b.new_context(viewport={"width": 1440, "height": 1000})).new_page(); T.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await T.goto(H + "wraph.html"); G = T.frames[1]; await until(G, "!!document.querySelector('[data-teach]')"); await G.click("[data-teach]")
        await until(G, "!!document.querySelector('#tu')"); await G.fill("#tu", "jwilkinson"); await G.fill("#tk", "owl"); await G.click("[data-go]")
        await until(G, "!!document.querySelector('.side [data-t=\"dept\"]')", 40); await G.click('.side [data-t="dept"]'); await until(G, "!!document.querySelector('[data-mgrid] .card')", 60)
        print("all classes:", (await G.inner_text("[data-mgrid]")).replace("\n", " | "))
        await G.click('[data-mgc="8T"]'); await until(G, "!!document.querySelector('.mg')", 30)
        print("top:", (await G.inner_text(".mg-top3")).replace("\n", " | "))
        print("columns:", await G.evaluate("[...document.querySelectorAll('.mg thead tr.l2 th:not(.nm)')].map(t=>t.title)"))
        print("need-work row:", await G.evaluate("[...document.querySelectorAll('.mg thead tr.l3 th:not(.nm)')].map(t=>t.innerText.replace(/\\n/,' '))"))
        print("cells:", await G.evaluate("[...document.querySelectorAll('.mg tbody tr')].map(r=>r.querySelector('th').innerText+': '+[...r.querySelectorAll('i')].map(i=>i.className.replace('mg-c ','')).join(' '))"))
        await G.evaluate("document.querySelector('[data-mgrid]').scrollIntoView()"); await G.locator("[data-mgrid] .card").screenshot(path="/tmp/shots/mgrid.png")
        await G.click('[data-mgs="weak"]'); print("sorted weakest first:", await G.evaluate("[...document.querySelectorAll('.mg thead tr.l2 th:not(.nm)')].map(t=>t.title.split(' · ')[0]+' '+t.title.split(' · ')[1].slice(0,25))"))
        await G.locator("[data-mgrid] .card").screenshot(path="/tmp/shots/mgrid_weak.png")
        await G.click('.mg td button[data-sn="Ade, Kofi"][data-mo="U5-L1#2"]'); await until(G, "!!document.querySelector('[data-mm=\"U5-L1#2\"]:not([hidden])')", 40)
        print("opened:", (await G.inner_text(".shead h1")), "| focused objective expanded:", (await G.inner_text('[data-mm="U5-L1#2"] .ms-hist')).replace("\n", " "))
        await G.click("[data-back]"); await until(G, "!!document.querySelector('.mg')", 30); print("back to grid:", await G.locator(".mg").count())
        print("errors:", errs); await b.close()
asyncio.run(main())
