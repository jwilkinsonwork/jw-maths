# Mind the Gap end to end: the real Code.gs gap code (mastsrv.js) behind the mock; a student's list, Preview, the carousel, levelling up, removing.
import asyncio, json, urllib.request
exec(open("/tmp/bu/tall.py").read().split("async def main")[0])
def br(f, a=None): return json.load(urllib.request.urlopen(urllib.request.Request("http://127.0.0.1:8788/", data=json.dumps({"f": f, "a": a or {}}).encode(), headers={"Content-Type": "application/json"})))
GB = json.loads((lambda t: t[t.index('id="bank">') + 10:t.rindex("</script>")])(open("/home/claude/web/out_u5-gap.html").read()))
ITEM = {it["q"]: it for s in GB["subtopics"] for it in s["items"]}
async def answer(F, right=True):
    q = await F.evaluate("document.querySelector('.mg-qt').textContent")
    it = ITEM.get(q); assert it, "question not in bank: " + q
    for j, p in enumerate(it["p"]):
        if p["t"] in ("num", "ratio", "ex"):
            v = p.get("k") or (" : ".join(str(x) for x in p["v"]) if p["t"] == "ratio" else (str(int(p["v"])) if float(p["v"]).is_integer() else str(p["v"])))
            await F.fill(f"#mg-{j}", v if right else "987654")
        else:
            v = json.dumps(p["v"]) if right else (json.dumps(not p["v"]) if p["t"] == "yn" else json.dumps((p["v"] + 1) % max(2, len(p.get("o", [])))))
            await F.click(f'.ut-p[data-j="{j}"] [data-v=\'{v}\']')
    await F.click("[data-check]"); await until(F, "!!document.querySelector('.mg-fb')", 5)
    return await F.evaluate("document.querySelector('.mg-fb h3').textContent")
async def main():
    post({"t": "authoff", "on": True}); post({"t": "classes", "key": "owl", "classes": {"8T": ["Zoe Brown"]}})
    codes = {r["name"]: r["code"] for r in get("t=codes&key=owl")["rows"]}
    post({"t": "links", "key": "owl", "links": [{"id": f"U5-L{i}", "title": f"Lesson {i}", "unit": "Year 8 · Accuracy and estimation", "year": "8"} for i in range(1, 9)]})
    br("__reset")
    weak = {"n": 3, "first": 1, "tried": 3, "later": 1, "not": 1}
    br("__gaphandin", {"cls": "8T", "name": "Brown, Zoe", "lesson": "U5-L8", "stats": {"tiers": [{"green": weak}, {}], "exit": [{"lo": 2, "res": 3, "gt": 0}]}})
    rows = br("gapGet", {"cls": "8T", "name": "Brown, Zoe"})["rows"]; print("server list:", [(r["o"], r["lv"], r["prov"]) for r in rows])
    errs = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        S = await (await b.new_context(viewport={"width": 1280, "height": 900})).new_page(); S.on("pageerror", lambda e: errs.append(str(e)))
        await S.goto(H + "wraph.html"); F = S.frames[1]; await until(F, "!!document.querySelector('#hC:not([disabled])')")
        await F.select_option("#hC", "8T"); await F.select_option("#hN", "Brown, Zoe"); await F.fill("#hK", codes["Brown, Zoe"]); await F.click("[data-go]"); await until(F, "!!document.querySelector('[data-nav=gap]')")
        await F.click("[data-nav=gap]"); t = await until(F, "document.querySelectorAll('.mg-card').length > 0", 40)
        cards = await F.evaluate("[...document.querySelectorAll('.mg-card')].map(c => c.querySelector('.mg-ls').textContent + ' | ' + c.querySelector('.mg-name').textContent + ' | ' + c.querySelector('.mg-st').textContent)")
        print("cards after", t, "s:", cards); await S.screenshot(path="/tmp/bu/gap_list.png")
        await F.click('[data-pv="0"]'); await until(F, "!!document.querySelector('.mg-pop')", 5)
        print("preview examples:", await F.evaluate("document.querySelectorAll('.mg-pop .mg-ex').length")); await S.screenshot(path="/tmp/bu/gap_preview.png")
        await F.click(".mg-pop [data-x]")
        await F.click('[data-go="0"]'); await until(F, "!!document.querySelector('.mg-qt')", 10); await S.screenshot(path="/tmp/bu/gap_q.png")
        res = []
        for i in range(5):
            res.append(await answer(F, True))
            if i < 4: await F.click("[data-next]"); await until(F, "!!document.querySelector('.mg-qt') && !document.querySelector('.mg-fb')", 5)
        print("5 right:", res[-1]); await S.screenshot(path="/tmp/bu/gap_up.png")
        await F.click("[data-next]"); await until(F, "!document.querySelector('.mg-fb')", 5)
        print("a wrong one:", await answer(F, False)); await S.screenshot(path="/tmp/bu/gap_wrong.png")
        for i in range(5):
            await F.click("[data-next]"); await until(F, "!document.querySelector('.mg-fb')", 5); last = await answer(F, True)
        print("5 more right:", last, "| remove offered:", await F.evaluate("!!document.querySelector('.mg-fb [data-rm]')"))
        await asyncio.sleep(1.5)
        r = [x for x in br("gapGet", {"cls": "8T", "name": "Brown, Zoe"})["rows"] if x["o"] == "U5-L8#1"][0]; print("server:", r["lv"], r["got"], r["n"], r["ok"], "typ", r["typ"])
        await F.click(".mg-fb [data-rm]"); await until(F, "document.querySelectorAll('.mg-card').length === 1", 15)
        print("cards after removing:", await F.evaluate("document.querySelectorAll('.mg-card').length"))
        print("page errors:", errs); await b.close()
asyncio.run(main())
