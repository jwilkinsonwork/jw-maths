import asyncio, json, time, datetime
exec(open("/tmp/bu/tall.py").read().split("async def main")[0])
def ms(y, m, d, hh, mm): return int(datetime.datetime(y, m, d, hh, mm).timestamp() * 1000)
QS = [("dn0", "Do Now", "Q1"), ("dn1", "Do Now", "Q2"), ("a0-green-0", "L.O.1", "Activity Q1 (green)"), ("a0-green-1", "L.O.1", "Activity Q2 (green)"), ("a1-green-0", "L.O.2", "Activity Q1 (green)"), ("exA0", "Exit ticket A", "Q1")]
TXT = {"dn0": ("Round 7,349 to the nearest 100.", "7300"), "dn1": ("Round 0.0456 to 2 significant figures.", "0.046"), "a0-green-0": ("Estimate 59 × 412.", "24000"), "a0-green-1": ("Estimate 3.9 × 21.", "80"), "a1-green-0": ("Estimate 812 ÷ 19.", "40"), "exA0": ("Estimate 48 × 0.51.", "25")}
def chap(name, rs, exit, i, lesson="U5-L2", day=4):
    qs = [{"k": k, "s": s, "l": l, "r": r, "n": 1} for (k, s, l), r in zip(QS, rs)]
    st = {"v": 5, "los": [{"n": 1, "head": "Estimate products", "tried": 2, "first": sum(1 for r in rs[2:4] if r == 1)}, {"n": 2, "head": "Estimate quotients", "tried": 1, "first": 1 if rs[4] == 1 else 0}], "exit": exit, "exitB": [], "dn": [], "qs": qs, "fb": 0}
    html = "".join(f'<div data-k="{k}" data-q="{TXT[k][0]}" data-a="{TXT[k][1]}"><p><b>{l}</b></p></div>' for k, s, l in QS)
    return {"row": [ms(2026, 12, day, 11, i), "U5", "Accuracy and estimation", "8T", name, lesson, "Estimating", f"ID{i}{lesson}", "Handed in"], "stats": st, "html": html}
E = lambda *r: [{"lo": i + 1, "res": x[0], "conf": x[1]} for i, x in enumerate(r)]
async def main():
    post({"t": "authoff", "on": True}); post({"t": "classes", "key": "owl", "classes": {"8T": ["Jamie Holt", "Kofi Ade", "Zoe Brown", "Nia Cole", "Amir Khan"]}})
    post({"t": "links", "key": "owl", "links": [{"id": "U5-L2", "title": "Estimating", "unit": "Year 8 · Accuracy and estimation", "year": "8"}]})
    post({"t": "seed", "key": "owl", "books": [
        chap("Holt, Jamie", [1, 1, 1, 1, 1, 1], E((1, 3)), 1), chap("Ade, Kofi", [1, 3, 1, 2, 1, 2], E((2, 2)), 2),
        chap("Brown, Zoe", [3, 3, 3, 1, 1, 3], E((3, 3)), 3), chap("Cole, Nia", [1, 3, 2, 1, 1, 1], E((1, 1)), 4), chap("Khan, Amir", [3, 2, 3, 1, 1, 1], E((1, 2)), 5),
        chap("Holt, Jamie", [3, 3, 3, 3, 3, 3], E((3, 2)), 9, "U5-L1", 3)]})
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        T = await (await b.new_context(viewport={"width": 1440, "height": 950})).new_page(); T.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await T.goto(H + "wraph.html"); G = T.frames[1]; await until(G, "!!document.querySelector('[data-teach]')"); await G.click("[data-teach]")
        await until(G, "!!document.querySelector('#tu')"); await G.fill("#tu", "jwilkinson"); await G.fill("#tk", "owl"); await G.click("[data-go]"); await until(G, "!!document.querySelector('.side')", 30); await asyncio.sleep(2)
        await G.click('.side [data-t="teach"]'); await until(G, "!!document.querySelector('[data-wcf]')", 30)
        await G.click("[data-wcf]"); await until(G, "!!document.querySelector('.wcf-ed')", 30)
        print("mistakes picked:", await G.evaluate("[...document.querySelectorAll('[data-ek]')].map(s=>s.selectedOptions[0].textContent)"))
        print("question text:", await G.evaluate("[...document.querySelectorAll('.wcf-qq')].map(x=>x.textContent)"))
        print("well:", await G.evaluate("document.querySelector('[data-well]').value"))
        print("praise:", await G.evaluate("[...document.querySelectorAll('.wcf-chip')].map(x=>x.textContent)"))
        await G.fill('[data-mis="0"]', "Rounded to the wrong place value"); await G.fill('[data-fix="0"]', "Find the digit in the place you're rounding to, then look one to the right")
        sheet = await G.inner_text(".wcf-prev .wcf-sheet"); print("class sheet has a pupil name:", any(n in sheet for n in ["Holt","Ade","Brown","Cole","Khan","Jamie","Kofi","Zoe","Nia","Amir"]))
        print("example copy:\n" + await G.inner_text(".wcf-pc"))
        await T.screenshot(path="/tmp/bu/wcf.png")
        await G.click("[data-send]"); await asyncio.sleep(0.3); print("confirm:", await G.inner_text("[data-send]")); await G.click("[data-send]"); await asyncio.sleep(4)
        print("after send:", await G.inner_text("[data-send]"))
        notes = get({"t": "notes", "key": "owl"}) if False else None
        await G.click("[data-board]"); await asyncio.sleep(0.8); print("board open:", await G.locator(".wcf-board").count()); await T.screenshot(path="/tmp/bu/wcf_board.png"); await T.keyboard.press("Escape"); await asyncio.sleep(0.3); print("board closed, editor still open:", await G.locator(".wcf-board").count() == 0, await G.locator(".wcf-ov").count() == 1)
        print("errors:", errs[:5]); await b.close()
asyncio.run(main())
