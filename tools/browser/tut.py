import asyncio, json, time
exec(open("tall.py").read().split("async def main")[0])
FILL = """async (o) => { const k = Object.keys(localStorage).find((x) => x.startsWith('jw-test:')); const st = JSON.parse(localStorage.getItem(k));
  const qs = [...document.querySelectorAll('.ut-q')]; for (const i of o.idx) { const it = st.items[i], li = qs[i];
    it.q.p.forEach((p, j) => { const pe = li.querySelectorAll('.ut-p')[j]; if (p.t === 'num') { const inp = pe.querySelector('input'); inp.value = o.wrong ? '999' : (p.k || String(p.v)); inp.dispatchEvent(new Event('input')); }
      else { const want = o.wrong ? (p.t === 'yn' ? !p.v : (p.v + 1) % (p.o || [1, 2]).length) : p.v; pe.querySelector(`[data-v='${JSON.stringify(want)}']`).click(); } }); } return st.items.length; }"""
async def main():
    post({"t": "authoff", "on": True}); post({"t": "classes", "key": "owl", "classes": {"8X2": ["Nia Cole"]}})
    codes = {r["name"]: r["code"] for r in get("t=codes&key=owl")["rows"]}
    post({"t": "links", "key": "owl", "links": [{"id": f"U5-L{i}", "title": f"Lesson {i}", "unit": "Year 8 · Accuracy and estimation", "year": "8"} for i in range(1, 6)]})
    now = int(time.time() * 1000)
    post({"t": "seed", "books": [{"row": [now - 86400000, "U5", "Acc", "8X2", "Cole, Nia", f"U5-L{i}", f"Lesson {i}", f"F{i}", "Handed in"], "html": "<p>x</p>"} for i in (1, 2, 3)]})
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        S = await (await b.new_context(viewport={"width": 1280, "height": 900})).new_page(); S.on("pageerror", lambda e: errs.append(str(e)))
        await S.goto(H + "wraph.html"); F = S.frames[1]; await until(F, "!!document.querySelector('#hC:not([disabled])')")
        await F.select_option("#hC", "8X2"); await F.select_option("#hN", "Cole, Nia"); await F.fill("#hK", codes["Cole, Nia"]); await F.click("[data-go]"); await until(F, "!!document.querySelector('.donext')")
        print("Do next:", await F.evaluate("[...document.querySelectorAll('.dn-list li .dn-t b')].map(x=>x.textContent)"))
        await F.click('.tools [data-tool="ut"]'); await until(F, "!!document.querySelector('[data-ut]')"); print("units:", await F.inner_text(".ut"))
        await F.click("[data-ut]"); await until(F, "!!document.querySelector('[data-begin]')")
        print("start page:", (await F.inner_text(".ut-start")).replace("\n", " | ")[:300], "| calc choice shown:", await F.locator(".ut-calc").count())
        await F.click("[data-begin]"); await until(F, "!!document.querySelector('.ut-q')", 60)
        st = await F.evaluate("JSON.parse(localStorage.getItem(Object.keys(localStorage).find(x => x.startsWith('jw-test:'))))")
        its = st["items"]; print("questions:", len(its), "| levels:", "".join(x["level"][0] for x in its), "| marks:", [x["m"] for x in its], "total", sum(x["m"] for x in its), "| justify:", sum(1 for x in its if x["q"].get("mk") == "dep"), "| yes/no outside justify:", sum(1 for x in its for p in x["q"]["p"] if p["t"] == "yn" and x["q"].get("mk") != "dep"))
        print("lessons covered:", sorted({x["lid"] for x in its}), "| distinct types:", len({x["lid"] + x["q"]["s"] for x in its}), "| calculator mentioned:", any("calculator" in x["q"]["q"].lower() for x in its))
        for x in its[:3] + its[-2:]: print("   ", x["level"], x["lid"], x["q"]["q"][:90])
        print("any ticks before handing in:", await F.locator(".okt, .ut-how, .ut-res").count())
        await F.evaluate(FILL, {"idx": list(range(10)), "wrong": False})
        await F.evaluate("(() => { const r = Date.now; Date.now = () => r() + 31 * 60000; })()"); await asyncio.sleep(1.5)
        print("timer after 31 min:", await F.inner_text(".ut-bar"), "| over:", await F.evaluate("document.querySelector('.ut-bar').classList.contains('over')"))
        await F.evaluate(FILL, {"idx": [10, 11], "wrong": False}); await F.evaluate(FILL, {"idx": [12, 13, 14], "wrong": True})
        await S.screenshot(path="/tmp/shots/ut_test.png")
        await F.click("[data-finish]"); await until(F, "!!document.querySelector('.ut-score')", 30)
        print("score:", (await F.inner_text(".ut-score")).replace("\n", " | "))
        print("by lesson:", (await F.inner_text(".ut-by")).replace("\n", " | ")[:300])
        print("how-to shown for:", await F.locator(".ut-how").count(), "questions | first:", (await F.locator(".ut-how").first.inner_text()).replace("\n", " ")[:200])
        await S.screenshot(path="/tmp/shots/ut_results.png", full_page=True)
        await F.click("[data-again]"); await until(F, "!!document.querySelector('[data-begin]')"); await F.click("[data-begin]"); await until(F, "!!document.querySelector('.ut-q')", 60)
        st2 = await F.evaluate("JSON.parse(localStorage.getItem(Object.keys(localStorage).find(x => x.startsWith('jw-test:'))))")
        a = {x["lid"] + x["q"]["s"] for x in its}; bb = {x["lid"] + x["q"]["s"] for x in st2["items"]}; same_q = {x["q"]["q"] for x in its} & {x["q"]["q"] for x in st2["items"]}
        print("second test: question types repeated from the first:", len(a & bb), "of 15 | identical questions:", len(same_q))
        print("results sent:", [(t["name"], t["score"], t["max"], t["inTime"]) for t in get("t=utests&key=owl")["rows"]])
        T = await (await b.new_context(viewport={"width": 1366, "height": 900})).new_page(); T.on("pageerror", lambda e: errs.append("T " + str(e)))
        await T.goto(H + "wraph.html"); G = T.frames[1]; await until(G, "!!document.querySelector('[data-teach]')"); await G.click("[data-teach]")
        await until(G, "!!document.querySelector('#tu')"); await G.fill("#tu", "jwilkinson"); await G.fill("#tk", "owl"); await G.click("[data-go]")
        await until(G, "!!document.querySelector('.stabs')"); await G.click(".stabs button:has-text('Unit tests')"); await until(G, "!!document.querySelector('.ttab')")
        print("teacher table:", (await G.inner_text(".ttab tbody tr")).replace("\t", " | "))
        await G.click("[data-tn]"); await G.click("[data-ti]"); await until(G, "!!document.querySelector('.tq li')"); print("teacher detail rows:", await G.locator(".tq li").count())
        await T.screenshot(path="/tmp/shots/ut_staff.png")
        print("errors:", errs); await b.close()
asyncio.run(main())
