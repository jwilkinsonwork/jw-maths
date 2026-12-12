import asyncio, json, urllib.request, sys
from playwright.async_api import async_playwright
PUSH = sys.argv[1] if len(sys.argv) > 1 else "1"
WRONGS = int(sys.argv[2]) if len(sys.argv) > 2 else 0   # wrong answers to give in step 4 (spread out)
def post(d): return json.load(urllib.request.urlopen(urllib.request.Request("http://127.0.0.1:8787/exec", data=json.dumps(d).encode(), headers={"Content-Type": "text/plain"})))
dump = lambda: json.load(urllib.request.urlopen("http://127.0.0.1:8787/exec?t=rldump"))
ANS = """(() => { const k = document.querySelector('.rl-ov .q[data-key]').dataset.key, P = QTEXT[k].parts; return P.map(p => p.t === 'num' ? String(p.v) : p.t === 'choice' ? p.ans : (p.a || p.v || '')); })()"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        pg = await (await b.new_context(viewport={"width": 1366, "height": 768})).new_page(); pg.on("pageerror", lambda x: errs.append(str(x)[:200] + " @ " + (x.stack or "")[:300]))
        post({"t": "classes", "key": "owl", "classes": {"8X2": ["Zoe Brown", "Nia Cole"]}})
        await pg.goto("file:///tmp/bu/l12_rl.html#student-p1"); await pg.wait_for_timeout(800)
        cd = json.load(urllib.request.urlopen("http://127.0.0.1:8787/exec?t=codes&key=owl")); code = [r for r in (cd.get("codes") or cd.get("rows") or []) if "Zoe" in json.dumps(r)]
        code = (code[0].get("code") if isinstance(code[0], dict) else code[0][2]) if code else ""
        await pg.select_option('#livebar select[aria-label="Your class"]', "8X2"); await asyncio.sleep(0.3); await pg.evaluate("(() => { const s = document.querySelector('#livebar select[aria-label=\"Your name\"]'); const o = [...s.options].find(o => /Zoe/.test(o.textContent)); s.value = o.value; s.dispatchEvent(new Event('change', { bubbles: true })); })()"); await pg.fill('#livebar input[aria-label="Your book code"]', code); await pg.click('#livebar button:has-text("Join")'); await asyncio.sleep(2)
        await pg.click('#student .tabs button[data-sec="p1"]'); await asyncio.sleep(0.5)
        q = pg.locator('#secs .q[data-key="a0-green-0"]'); await q.locator("input").first.fill("45"); await q.locator("[data-check]").first.click(); await asyncio.sleep(3)
        rid = "rd" + PUSH + str(WRONGS)
        post({"t": "_redo", "row": {"id": rid, "at": 1, "cls": "8X2", "name": "Zoe Brown", "lesson": "U12-L2", "title": "", "parts": ["q:a0-green-0"], "note": "Start at north and turn clockwise.", "status": "open", "done": 0, "labels": {"q:a0-green-0": "L.O.1 Activity Q1", "_push": PUSH}},
              "qf": [{"id": "qf" + rid, "at": 1, "cls": "8X2", "name": "Zoe Brown", "lesson": "U12-L2", "ch": "", "k": "a0-green-0", "kind": "redo", "text": "", "status": "open", "q": "", "a": "", "ink": ""}]})
        await pg.reload(); await asyncio.sleep(5)
        if len(sys.argv) > 3:
            await pg.evaluate("document.querySelectorAll('.rl-ov').forEach(x => x.remove())"); await pg.goto("file:///tmp/bu/l12_rl.html#student-relearn=a0-green-0"); await pg.reload(); await asyncio.sleep(5); print("via hash, hash now:", await pg.evaluate("location.hash"))
        ov = pg.locator(".rl-ov")
        print("box open:", await ov.count(), "| title:", await pg.inner_text(".rl-top > b") if await ov.count() else "")
        if not await ov.count():
            print("bar:", await pg.evaluate("(document.getElementById('redobar')||{}).innerText")); await b.close(); return
        await pg.screenshot(path="/tmp/bu/rl1.png")
        print("step1:", (await pg.inner_text(".rl-body"))[:260].replace("\n", " / "))
        await pg.click(".rl-foot [data-next]"); await asyncio.sleep(0.3)
        print("step2 next disabled:", await pg.locator(".rl-foot [data-next]").is_disabled())
        # first step: one wrong pick to see the hint, then the right ones
        wrongs = 0
        for s in range(8):
            if not await pg.locator(".rl-body [data-pick]").count(): break
            right = await pg.evaluate("(() => { const ex = (L.cycles[0].pairs.find(p => [...document.querySelectorAll('.rl-step b')][0] && p.method && p.method.steps[0][0] && document.querySelector('.rl-step b').textContent.includes(p.method.steps[0][0].slice(0,12)))) ; const n = document.querySelectorAll('.rl-step .rl-chip').length; return ex ? ex.ido.steps[n] : null; })()")
            opts = await pg.locator(".rl-body [data-pick]").all_inner_texts()
            if s == 0:
                wr = [o for o in opts if o != right][0]; await pg.locator(".rl-body [data-pick]", has_text=wr).first.click(); await asyncio.sleep(0.2); wrongs += 1
                print("  hint after wrong:", await pg.inner_text(".rl-no")); await pg.screenshot(path="/tmp/bu/rl2.png")
            await pg.locator(".rl-body [data-pick]").filter(has_text=right).first.click(); await asyncio.sleep(0.2)
        print("step2 chips:", await pg.locator(".rl-chip").all_inner_texts(), "| next enabled:", not await pg.locator(".rl-foot [data-next]").is_disabled())
        await pg.click(".rl-foot [data-next]"); await asyncio.sleep(0.3)
        # mistakes
        mis = await pg.evaluate("L.cycles[0].miscons.slice(0,2).map(m => m.wrong)")
        for i, wv in enumerate(mis):
            nxt_dis = await pg.locator(".rl-foot [data-next]").is_disabled()
            if i == 0: await pg.click(f'.rl-body [data-line="{(wv + 1) % 3}"]'); await asyncio.sleep(0.2); print("  miscon wrong:", await pg.inner_text(".rl-no"))
            await pg.click(f'.rl-body [data-line="{wv}"]'); await asyncio.sleep(0.2)
            if i == 0: await pg.screenshot(path="/tmp/bu/rl3.png")
            print(f"  miscon {i+1}: must answer first={nxt_dis} →", (await pg.inner_text(".rl-yes"))[:100].replace("\n", " "))
            await pg.click(".rl-foot [data-next]"); await asyncio.sleep(0.2)
        ans = await pg.evaluate("L.cycles[0].hinge.ans"); await pg.click('.rl-body [data-h="0"]' if ans != "A" else '.rl-body [data-h="1"]'); await asyncio.sleep(0.2)
        print("  hinge wrong:", await pg.inner_text(".rl-no")); await pg.click(f'.rl-body [data-h="{"ABCD".index(ans)}"]'); await asyncio.sleep(0.2)
        print("  hinge:", (await pg.inner_text(".rl-yes"))[:100]); await pg.screenshot(path="/tmp/bu/rl4.png")
        await pg.click(".rl-foot [data-next]"); await asyncio.sleep(0.4)
        # questions
        seen = []; w = WRONGS
        for n in range(14):
            if not await pg.locator(".rl-ov .q[data-key]").count():
                if await pg.locator(".rl-foot [data-next]").count(): print("  after wrong:", (await pg.inner_text(".rl-body"))[60:260].replace("\n", " / ")); await pg.screenshot(path=f"/tmp/bu/rl_w{n}.png"); await pg.click(".rl-foot [data-next]"); await asyncio.sleep(0.3); continue
                break
            k = await pg.evaluate("document.querySelector('.rl-ov .q[data-key]').dataset.key"); qt = await pg.inner_text(".rl-ov .qt")
            if "harder" in (await pg.inner_text(".rl-hd")).lower():
                print("  HARDER:", k, "|", qt[:90]); a = await pg.evaluate(ANS); await pg.fill(".rl-ov .rl-part input", a[0]); await pg.click(".rl-ov [data-check]"); await asyncio.sleep(0.3)
                print("   ", await pg.inner_text(".rl-fb")); await pg.screenshot(path="/tmp/bu/rl5.png"); await pg.click(".rl-ov [data-check]"); await asyncio.sleep(0.5); break
            seen.append((k, qt[:70]))
            a = await pg.evaluate(ANS)
            give_wrong = w > 0 and n in (1, 3, 5)
            await pg.fill(".rl-ov .rl-part input", "7" if give_wrong else a[0]); 
            if give_wrong: w -= 1
            await pg.click(".rl-ov [data-check]"); await asyncio.sleep(0.3)
            if n == 0: await pg.screenshot(path="/tmp/bu/rl_q.png")
            if await pg.locator(".rl-end").count(): break
            if await pg.locator(".rl-fb b.rl-ok").count(): print("  ", k, "✓", await pg.inner_text(".rl-pips")); await pg.click(".rl-ov [data-check]"); await asyncio.sleep(0.3)
        print("questions seen:"); [print("   ", x) for x in seen]
        await asyncio.sleep(1)
        print("result:", (await pg.inner_text(".rl-end"))[:200].replace("\n", " / ") if await pg.locator(".rl-end").count() else "none")
        await pg.screenshot(path="/tmp/bu/rl6.png")
        d = dump(); print("server log:", [(x["status"], x["k"], x["text"]) for x in d["log"]]); print("redo row parts/status:", [(r["id"], r["parts"], r["status"]) for r in d["redo"]]); print("qf:", [(x["kind"], x["status"]) for x in d["qf"]])
        if await pg.locator(".rl-foot [data-close2]").count(): await pg.click(".rl-foot [data-close2]"); await asyncio.sleep(1)
        print("page card state:", await pg.evaluate("JSON.stringify(Object.keys(state).filter(k => k.startsWith('a0-green-0')).map(k => [k, state[k].ok, state[k].tries]))"))
        print("record on page:", (await pg.inner_text("#secs .rl-rec"))[:300].replace("\n", " / ") if await pg.locator("#secs .rl-rec").count() else "none")
        await pg.screenshot(path="/tmp/bu/rl7.png", full_page=False)
        hi = await pg.evaluate("(() => { const el = renderSec(JSON.parse(JSON.stringify(state)), 'p1'); const r = el.querySelector('.rl-rec'); return r ? r.innerText.slice(0,160) : 'none'; })()")
        print("in hand-in copy:", hi.replace("\n", " / "))
        print("errors:", errs[:6]); await b.close()
asyncio.run(main())
