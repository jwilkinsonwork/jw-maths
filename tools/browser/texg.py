import asyncio, json, time, datetime
exec(open("/tmp/bu/tall.py").read().split("async def main")[0])
def ms(y, m, d, hh, mm): return int(datetime.datetime(y, m, d, hh, mm).timestamp() * 1000)
def chap(name, lesson, title, exit, exitB, i, day=3):
    st = {"v": 5, "los": [{"n": 1, "head": "a", "tried": 3, "first": 2}, {"n": 2, "head": "b", "tried": 3, "first": 2}], "exit": exit, "exitB": exitB, "dn": [], "qs": [], "fb": 0}
    return {"row": [ms(2026, 12, day, 11, i), "U5", "Accuracy and estimation", "8T", name, lesson, title, f"ID{i}{lesson}", "Handed in"], "stats": st}
E = lambda *r: [{"lo": i + 1, "res": x[0], "conf": x[1]} for i, x in enumerate(r)]
async def main():
    post({"t": "authoff", "on": True}); post({"t": "classes", "key": "owl", "classes": {"8T": ["Jamie Holt", "Kofi Ade", "Zoe Brown", "Nia Cole", "Amir Khan", "Leo Hart"]}})
    post({"t": "links", "key": "owl", "links": [{"id": "U5-L1", "title": "Rounding", "unit": "Year 8 · Accuracy and estimation", "year": "8"}, {"id": "U5-L2", "title": "Estimating", "unit": "Year 8 · Accuracy and estimation", "year": "8"}]})
    post({"t": "seed", "key": "owl", "books": [
        chap("Holt, Jamie", "U5-L2", "Estimating", E((1, 3), (1, 2)), [], 1, 4),          # ready
        chap("Ade, Kofi", "U5-L2", "Estimating", E((1, 2), (2, 2)), [], 2, 4),            # check: retry
        chap("Brown, Zoe", "U5-L2", "Estimating", E((3, 3), (1, 2)), [], 3, 4),           # reteach, certain but wrong
        chap("Cole, Nia", "U5-L2", "Estimating", E((1, 1), (1, 3)), [], 4, 4),            # check: guessing
        chap("Khan, Amir", "U5-L2", "Estimating", E((3, 2), (1, 2)), [{"lo": 1, "res": 1, "conf": 2}], 5, 4),  # check: right on exit B
        chap("Holt, Jamie", "U5-L1", "Rounding", E((3, 2), (3, 2)), [], 6, 3)]})           # older lesson
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        T = await (await b.new_context(viewport={"width": 1440, "height": 950})).new_page(); T.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await T.goto(H + "wraph.html"); G = T.frames[1]; await until(G, "!!document.querySelector('[data-teach]')"); await G.click("[data-teach]")
        await until(G, "!!document.querySelector('#tu')"); await G.fill("#tu", "jwilkinson"); await G.fill("#tk", "owl"); await G.click("[data-go]"); await until(G, "!!document.querySelector('.side')", 30); await asyncio.sleep(2)
        await G.click('.side [data-t="teach"]'); await until(G, "!!document.querySelector('.exg-cols')", 30)
        print("chosen:", await G.evaluate("[document.querySelector('[data-egc]').value, document.querySelector('[data-egl]').value]"))
        for k in ("ready", "check", "reteach"): print(k, "|", (await G.inner_text(f".exg-{k}")).replace("\n", " | ")[:300])
        print("L.O. line:", await G.inner_text(".exg-los")); print("no ticket:", await G.inner_text(".exg-nt"))
        await T.screenshot(path="/tmp/bu/exg.png")
        await G.select_option("[data-egl]", "U5-L1"); await asyncio.sleep(0.5)
        print("older lesson reteach:", (await G.inner_text(".exg-reteach")).replace("\n", " | ")[:200])
        print("errors:", errs[:5]); await b.close()
asyncio.run(main())
