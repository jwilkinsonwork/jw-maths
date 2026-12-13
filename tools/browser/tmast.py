# Mastery end to end in the browser, with the real Code.gs mastery code behind the mock (mastsrv.js):
# evidence over 12 days → Revise lists by status (needs work first, then a due check) → the check is marked by the computer and closes the gap →
# the teacher's profile shows strengths and weaknesses, history and evidence; the teacher's judgement goes into the same record.
import asyncio, json, time, datetime, urllib.request
exec(open("/tmp/bu/tall.py").read().split("async def main")[0])
def br(f, a=None): return json.load(urllib.request.urlopen(urllib.request.Request("http://127.0.0.1:8788/", data=json.dumps({"f": f, "a": a or {}}).encode(), headers={"Content-Type": "application/json"})))
def ms(d): return int((datetime.datetime.now() - datetime.timedelta(days=d)).timestamp() * 1000)
TXT = {"a0-green-0": ("Round 3.46 to 1 decimal place.", "3.5"), "a0-green-1": ("Round 12.68 to 1 decimal place.", "12.7"), "a1-green-0": ("Round 0.0456 to 2 significant figures.", "0.046"), "exA0": ("Estimate 59 × 412.", "24000")}
def chap(i, lesson, title, rs, day):
    qs = [{"k": k, "s": "p1" if k.startswith("a0") else "p2" if k.startswith("a1") else "exit", "l": k, "r": r, "n": 1} for k, r in rs]
    html = "".join(f'<div data-k="{k}" data-q="{TXT[k][0]}" data-a="{TXT[k][1]}"><p>{TXT[k][0]}</p></div>' for k, r in rs)
    return {"row": [ms(day), "U5", "Accuracy and estimation", "8T", "Brown, Zoe", lesson, title, f"ID{i}{lesson}", "Handed in"], "stats": {"v": 5, "los": [], "exit": [], "exitB": [], "dn": [], "qs": qs, "fb": 0}, "html": html}
L1 = [("a0-green-0", 1), ("a0-green-1", 1), ("a1-green-0", 3), ("exA0", 1)]
L2 = [("a0-green-0", 3), ("a0-green-1", 3), ("a1-green-0", 1), ("exA0", 3)]
BANK = json.loads((lambda t: t[t.index('id="bank">') + 10:t.rindex("</script>")])(open("/home/claude/web/out_u5-test.html").read()))
def answer_for(q):  # the right answers of a check question, from the bank (as a student who knows the maths would type them)
    for lid, L in BANK["lessons"].items():
        for lv in ("easy", "medium", "hard"):
            for x in L[lv]:
                if x["q"] == q: return [(p["t"], p["v"], p.get("k"), p.get("o")) for p in x["p"]]
async def main():
    post({"t": "authoff", "on": True}); post({"t": "classes", "key": "owl", "classes": {"8T": ["Zoe Brown", "Kofi Ade"]}})
    codes = {r["name"]: r["code"] for r in get("t=codes&key=owl")["rows"]}
    post({"t": "links", "key": "owl", "links": [{"id": "U5-L1", "title": "Rounding", "unit": "Year 8 · Accuracy and estimation", "year": "8"}, {"id": "U5-L2", "title": "Estimating", "unit": "Year 8 · Accuracy and estimation", "year": "8"}]})
    post({"t": "seed", "key": "owl", "books": [chap(1, "U5-L1", "Rounding", L1, 12), chap(2, "U5-L2", "Estimating", L2, 0)]})
    # the record, built through the real code over 12 days
    br("__reset"); br("__days", {"days": -12})
    st = lambda rs: {"los": [{"head": "LO one"}, {"head": "LO two"}], "qs": [{"k": k, "r": r} for k, r in rs if not k.startswith("ex")], "exit": [{"lo": 1, "res": dict(rs)["exA0"]}], "exitB": []}
    br("__handin", {"cls": "8T", "name": "Brown, Zoe", "lesson": "U5-L1", "stats": st(L1)})
    br("__days", {"days": 3}); br("relearnSave", {"cls": "8T", "name": "Brown, Zoe", "lesson": "U5-L1", "k": "a1-green-0", "status": "done"})
    br("__days", {"days": 9})
    br("__handin", {"cls": "8T", "name": "Brown, Zoe", "lesson": "U5-L2", "stats": st(L2)})
    br("utSubmit", {"cls": "8T", "name": "Brown, Zoe", "unit": "u5", "unitName": "Accuracy and estimation", "items": [{"l": "U5-L1", "o": 1, "s": "0-yellow-0", "m": 2, "got": 0}, {"l": "U5-L1", "o": 1, "s": "0-red-1", "m": 2, "got": 0}], "dg": []})
    R = {r["o"]: r for r in br("__rows", {"cls": "8T", "name": "Brown, Zoe"})["rows"]}
    print("record before Revise:", {o: (r["st"], r["s"], "overdue" if r["over"] else "") for o, r in R.items()})
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        S = await (await b.new_context(viewport={"width": 1280, "height": 900})).new_page(); S.on("pageerror", lambda e: errs.append("S:" + str(e)[:200]))
        await S.goto(H + "wraph.html"); F = S.frames[1]; await until(F, "!!document.querySelector('#hC:not([disabled])')")
        await F.select_option("#hC", "8T"); await F.select_option("#hN", "Brown, Zoe"); await F.fill("#hK", codes["Brown, Zoe"]); await F.click("[data-go]"); await until(F, "!!document.querySelector('.donext')", 30)
        await F.click('[data-nav="ut"]'); await until(F, "!!document.querySelector('[data-ut]')")
        print("unit card:", (await F.inner_text(".ut")).replace("\n", " | "))
        await F.click(".ut-revb"); await until(F, "!!document.querySelector('.rv-card')")
        seen = []
        for step in range(12):
            if not await F.locator(".rv-card").count(): break
            if await F.locator(".rv-check").count():
                await until(F, "!!document.querySelector('.rv-check .ut-q') || /aren't check/.test(document.querySelector('[data-cq]').textContent)", 30)
                h = (await F.inner_text(".rv-h")).replace("\n", " | "); qs = await F.evaluate("[...document.querySelectorAll('.rv-check .ut-q p')].map(p=>p.textContent)")
                print(f"  CHECK {h} || {len(qs)} questions"); await F.locator(".rv-card").screenshot(path="/tmp/shots/mast_check.png")
                for i, q in enumerate(qs):
                    ans = answer_for(q); print("     ", q[:70], "->", ans)
                    for j, (t, v, k, o) in enumerate(ans or []):
                        pe = F.locator(f'.rv-check .ut-q[data-i="{i}"] .ut-p[data-j="{j}"]')
                        if t in ("num",): await pe.locator("input").fill(str(k or (int(v) if float(v).is_integer() else v)))
                        elif t == "ratio": await pe.locator("input").fill(" : ".join(str(x) for x in v))
                        else: await pe.locator(f"[data-v='{json.dumps(v)}']").click()
                await F.click("[data-mk]"); await until(F, "!!document.querySelector('.rv-check [data-next]')", 20)
                print("     result:", (await F.inner_text(".rv-check [data-next]").__self__.locator("xpath=..").inner_text() if False else await F.evaluate("document.querySelector('.rv-check [data-next]').parentElement.textContent")))
                await F.locator(".rv-card").screenshot(path="/tmp/shots/mast_check_done.png")
                await F.click(".rv-check [data-next]"); await asyncio.sleep(0.4); continue
            await until(F, "document.querySelector('[data-q]') && document.querySelector('[data-q]').textContent !== 'Getting the question…'", 30)
            h = (await F.inner_text(".rv-h")).replace("\n", " | "); ob = await F.evaluate("(document.querySelector('.rv-obj')||{}).textContent||''"); q = await F.inner_text("[data-q]")
            print(f"  {h} || {ob} || {q}"); seen.append(h)
            if step == 1: await F.locator(".rv-card").screenshot(path="/tmp/shots/mast_rev.png")
            await F.click("[data-show]"); await until(F, "!document.querySelector('[data-mark]').hidden")
            await F.click("[data-got]"); await asyncio.sleep(0.4)
        R = {r["o"]: r for r in br("__rows", {"cls": "8T", "name": "Brown, Zoe", "full": 1})["rows"]}
        print("record after Revise:", {o: (r["st"], r["s"]) for o, r in R.items()})
        print("U5-L1#2 history:", [(datetime.datetime.fromtimestamp(h[0] / 1000).strftime("%d %b"), h[1], h[2]) for h in R["U5-L1#2"]["hist"]])
        # the teacher's profile
        T = await (await b.new_context(viewport={"width": 1440, "height": 950})).new_page(); T.on("pageerror", lambda e: errs.append("T:" + str(e)[:200]))
        await T.goto(H + "wraph.html"); G = T.frames[1]; await until(G, "!!document.querySelector('[data-teach]')"); await G.click("[data-teach]")
        await until(G, "!!document.querySelector('#tu')"); await G.fill("#tu", "jwilkinson"); await G.fill("#tk", "owl"); await G.click("[data-go]")
        await until(G, "!!document.querySelector('.side [data-t=\"shelf\"]')", 40); await G.click('.side [data-t="shelf"]'); await until(G, "!!document.querySelector('[data-prof]')", 40)
        await G.click('.bkt-go [data-prof*="Brown"]'); await until(G, "!!document.querySelector('.ms-row')", 40)
        print("profile summary:", (await G.inner_text(".ms-sum")).replace("\n", " "))
        print("rows:", [r.replace("\n", " · ") for r in await G.evaluate("[...document.querySelectorAll('.ms-row')].map(r=>r.innerText)")])
        print("What to work on:", (await G.inner_text("[data-mwork]")).replace("\n", " | ")[:300])
        print("objectives tile:", (await G.inner_text("[data-mobj]")).replace("\n", " "))
        await G.evaluate("document.querySelector('[data-mast]').scrollIntoView()"); await T.screenshot(path="/tmp/shots/mast_profile.png")
        await G.click('.ms-row[data-mo="U5-L1#2"]'); await until(G, "!document.querySelector('[data-mm=\"U5-L1#2\"]').hidden")
        print("U5-L1#2 history:", (await G.inner_text('[data-mm="U5-L1#2"] .ms-hist')).replace("\n", " "))
        print("U5-L1#2 evidence:", (await G.inner_text('[data-mm="U5-L1#2"] .ms-ev')).replace("\n", " | ")[:500])
        await G.evaluate("document.querySelector('[data-mm=\"U5-L1#2\"]').scrollIntoView({block:'center'})"); await T.screenshot(path="/tmp/shots/mast_expand.png")
        await G.click('[data-mf="needs"]'); print("filter needs:", await G.evaluate("[...document.querySelectorAll('.ms-row')].map(r=>r.dataset.mo)"))
        await G.click('.ms-row[data-mo="U5-L2#1"]'); await until(G, "!document.querySelector('[data-mm=\"U5-L2#1\"]').hidden")
        await G.fill('[data-mm="U5-L2#1"] [data-jn]', "explained it well in class"); await G.click('[data-mm="U5-L2#1"] [data-jv="secure"]')
        await until(G, "!!document.querySelector('.ms-row[data-mo=\"U5-L2#1\"]') && /Improving|Secure/.test(document.querySelector('.ms-row[data-mo=\"U5-L2#1\"]').innerText)", 20)
        print("after judgement:", (await G.inner_text('.ms-row[data-mo="U5-L2#1"]')).replace("\n", " · "))
        print("errors:", errs); await b.close()
asyncio.run(main())
