import asyncio, json, time, datetime, urllib.parse
exec(open("/tmp/bu/tall.py").read().split("async def main")[0])
def ms(y, m, d, hh, mm): return int(datetime.datetime(y, m, d, hh, mm).timestamp() * 1000)
QS = [("dn0", "Do Now", "Q1"), ("dn1", "Do Now", "Q2"), ("a0-green-0", "L.O.1", "Activity Q1 (green)"), ("a0-green-1", "L.O.1", "Activity Q2 (green)"), ("a1-green-0", "L.O.2", "Activity Q1 (green)"), ("exA0", "Exit ticket A", "Q1"), ("mc0-0", "L.O.1", "Multiple choice 1")]
TXT = {"dn0": ("Round 7,349 to the nearest 100.", "7300"), "dn1": ("Round 0.0456 to 2 significant figures.", "0.046"), "a0-green-0": ("Estimate 59 × 412.", "24000"), "a0-green-1": ("Estimate 3.9 × 21.", "80"), "a1-green-0": ("Estimate 812 ÷ 19.", "40"), "exA0": ("Estimate 48 × 0.51.", "25"), "mc0-0": ("Pick one", "B")}
def chap(name, rs, i, lesson="U5-L2", title="Estimating", day=4):
    qs = [{"k": k, "s": s, "l": l, "r": r, "n": 1} for (k, s, l), r in zip(QS, rs)]
    st = {"v": 5, "los": [], "exit": [], "exitB": [], "dn": [], "qs": qs, "fb": 0}
    html = "".join(f'<div data-k="{k}" data-q="{TXT[k][0]}" data-a="{TXT[k][1]}"><p><b>{l}</b></p><p>{TXT[k][0]}</p></div>' for k, s, l in QS)
    return {"row": [ms(2026, 12, day, 11, i), "U5", "Accuracy and estimation", "8T", name, lesson, title, f"ID{i}{lesson}", "Handed in"], "stats": st, "html": html}
async def main():
    post({"t": "authoff", "on": True}); post({"t": "classes", "key": "owl", "classes": {"8T": ["Zoe Brown", "Kofi Ade", "Jamie Holt"]}})
    codes = {r["name"]: r["code"] for r in get("t=codes&key=owl")["rows"]}
    post({"t": "links", "key": "owl", "links": [{"id": "U5-L1", "title": "Rounding", "unit": "Year 8 · Accuracy and estimation", "year": "8"}, {"id": "U5-L2", "title": "Estimating", "unit": "Year 8 · Accuracy and estimation", "year": "8"}]})
    post({"t": "seed", "key": "owl", "books": [
        chap("Brown, Zoe", [3, 3, 3, 1, 2, 3, 3], 1), chap("Brown, Zoe", [3, 1, 1, 3, 1, 1, 1], 2, "U5-L1", "Rounding", 3),
        chap("Ade, Kofi", [1, 3, 1, 2, 1, 2, 1], 3), chap("Holt, Jamie", [1, 1, 1, 1, 1, 1, 1], 4)],
        "utests": [{"id": "t1", "at": ms(2026, 12, 9, 10, 0), "cls": "8T", "name": "Ade, Kofi", "unit": "u5", "unitName": "Accuracy and estimation", "attempt": 1, "score": 20, "max": 40, "inTime": 18, "secs": 1500, "dg": None}]})
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        S = await (await b.new_context(viewport={"width": 1280, "height": 900})).new_page(); S.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await S.goto(H + "wraph.html"); F = S.frames[1]; await until(F, "!!document.querySelector('#hC:not([disabled])')")
        await F.select_option("#hC", "8T"); await F.select_option("#hN", "Brown, Zoe"); await F.fill("#hK", codes["Brown, Zoe"]); await F.click("[data-go]"); await until(F, "!!document.querySelector('.donext')", 30)
        await F.click('[data-nav="ut"]'); await until(F, "!!document.querySelector('[data-ut]')")
        print("unit card:", (await F.inner_text(".ut")).replace("\n", " | "))
        await F.click("[data-ut]"); await until(F, "!!document.querySelector('[data-begin]')")
        print("start screen nudge:", (await F.inner_text(".ut-rev")).replace("\n", " | "), "| start button:", await F.inner_text("[data-begin]"))
        await S.screenshot(path="/tmp/bu/rev_nudge.png", full_page=True)
        await F.click(".ut-rev [data-rev]"); await until(F, "!!document.querySelector('.rv-card')")
        await until(F, "document.querySelector('[data-q]').textContent !== 'Getting the question…'", 30)
        seen = []
        for step in range(10):
            if not await F.locator(".rv-card").count(): break
            h = (await F.inner_text(".rv-h")).replace("\n", " | "); q = await F.inner_text("[data-q]"); seen.append((h, q))
            if step == 0: await S.screenshot(path="/tmp/bu/rev_card.png", full_page=True)
            await F.click("[data-show]"); await until(F, "!document.querySelector('[data-mark]').hidden")
            a = await F.inner_text("[data-a]")
            if step == 0: await S.screenshot(path="/tmp/bu/rev_ans.png", full_page=True)
            choice = "[data-not]" if step == 1 else "[data-got]"
            print(f"  {h} || {q} || {a} -> {choice}")
            await F.click(choice); await asyncio.sleep(0.4)
            if await F.locator(".rv-card").count(): await until(F, "document.querySelector('[data-q]') && document.querySelector('[data-q]').textContent !== 'Getting the question…'", 30)
        print("round end:", (await F.inner_text(".rv-done")).replace("\n", " | "), "|", await F.inner_text(".rv-top"))
        await F.click("[data-again]"); await until(F, "!!document.querySelector('.rv-card')"); print("round 2 card:", (await F.inner_text(".rv-h")).replace("\n", " | "))
        # practise in the lesson
        await until(F, "document.querySelector('[data-q]').textContent !== 'Getting the question…'", 30)
        await F.click("[data-prac]"); await until(F, "!!document.querySelector('.lesson-ov iframe')", 60)
        src = await F.evaluate("document.querySelector('.lesson-ov iframe').src"); print("lesson opened with:", src.split("#")[1])
        L = None
        for _ in range(60):
            await asyncio.sleep(0.5); fr = [f for f in S.frames if f.parent_frame == F and f.url.startswith('blob:')]
            if fr:
                try:
                    if await fr[0].evaluate("!!document.querySelector('.cc-toast')"): L = fr[0]; break
                except Exception: pass
        if L:
            print("lesson toast:", await L.inner_text(".cc-toast")); print("highlighted:", await L.evaluate("[...document.querySelectorAll('.jq-hi')].map(x=>x.dataset.key)"), "| section:", await L.evaluate("document.querySelector('#student .tabs button[aria-pressed=\"true\"]').textContent"))
            await S.screenshot(path="/tmp/bu/rev_lesson.png")
        else:
            fr = [f for f in S.frames if f.parent_frame == F and f.url.startswith('blob:')]; print("no toast in lesson; frames:", len(fr))
            if fr: print(await fr[0].evaluate("({h: location.hash, j: typeof JUMPQ !== 'undefined' ? JUMPQ : 'none', hid: document.getElementById('student') ? document.getElementById('student').className : 'nostudent', t: document.body.innerText.slice(0, 300)})"))
            await S.screenshot(path="/tmp/bu/rev_lesson.png")
        await F.click(".lesson-ov [data-back]"); await until(F, "!!document.querySelector('.rv-card, .rv-done')", 30)
        print("back to:", await F.inner_text(".xview h1"), "|", await F.inner_text(".rv-top"))
        await F.click("[data-show]"); await until(F, "!document.querySelector('[data-mark]').hidden"); await F.click("[data-got]"); await asyncio.sleep(0.5)
        print("finished:", (await F.inner_text(".rv-done")).replace("\n", " | "))
        await asyncio.sleep(1.5)
        print("server records:", sorted((r["lesson"], r["k"], r["st"]) for r in get("t=mine&cls=8T&name=" + urllib.parse.quote("Brown, Zoe") + "&code=" + codes["Brown, Zoe"])["rev"]))
        await F.click("[data-back]"); await until(F, "!!document.querySelector('.tools')"); await F.click('[data-nav="ut"]'); await until(F, "!!document.querySelector('[data-ut]')")
        print("unit card after:", (await F.inner_text(".ut")).replace("\n", " | "))
        # teacher
        T = await (await b.new_context(viewport={"width": 1440, "height": 950})).new_page(); T.on("pageerror", lambda e: errs.append("T " + str(e)[:200]))
        await T.goto(H + "wraph.html"); G = T.frames[1]; await until(G, "!!document.querySelector('[data-teach]')"); await G.click("[data-teach]")
        await until(G, "!!document.querySelector('#tu')"); await G.fill("#tu", "jwilkinson"); await G.fill("#tk", "owl"); await G.click("[data-go]"); await until(G, "!!document.querySelector('.side')", 30); await asyncio.sleep(1)
        await G.click('.side [data-t="tests"]'); await until(G, "!!document.querySelector('.ttab')", 30); await asyncio.sleep(3)
        print("teacher table:\n" + await G.inner_text(".ttab"))
        await T.screenshot(path="/tmp/bu/rev_teacher.png", full_page=True)
        print("errors:", errs[:6]); await b.close()
asyncio.run(main())
