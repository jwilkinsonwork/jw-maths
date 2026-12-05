import asyncio, json, time
exec(open("tall.py").read().split("async def main")[0])
async def main():
    post({"t": "authoff", "on": True}); post({"t": "classes", "key": "owl", "classes": {"8X2": ["Nia Cole", "Amir Khan"]}})
    codes = {r["name"]: r["code"] for r in get("t=codes&key=owl")["rows"]}
    post({"t": "links", "key": "owl", "links": [{"id": i, "title": t, "unit": "Year 8 · Accuracy and estimation", "year": "8"} for i, t in [("U5-L3", "Rounding to decimal places"), ("U5-L4", "Estimation"), ("U5-L5", "Significant figures")]]})
    now = int(time.time() * 1000)
    st3 = {"v": 2, "los": [{"n": 1, "head": "Round to 1 decimal place", "tried": 10, "first": 9, "later": 1, "not": 0, "look": []}, {"n": 2, "head": "Round to 2 decimal places", "tried": 8, "first": 3, "later": 2, "not": 3, "look": [{"q": "Round 3.456 to 2 decimal places.", "a": "3.46", "gave": "3.45"}]}],
           "exit": [{"lo": 1, "res": 1}, {"lo": 2, "res": 3, "look": {"q": "Round 0.095 to 2 decimal places.", "a": "0.10", "gave": "0.1"}}], "dn": [{"topic": "Rounding to 10", "res": 3, "look": {"q": "Round 745 to the nearest 10.", "a": "750", "gave": "740"}}],
           "fb": [{"where": "Exit ticket A · Q2", "words": "Keep the zero: 0.10, not 0.1", "marks": 1}]}
    post({"t": "seed", "books": [{"row": [now - 86400000, "U5", "Accuracy", "8X2", "Cole, Nia", "U5-L3", "Rounding to decimal places", "F-L3", "Handed in"], "html": "<p>x</p>", "stats": st3},
                                 {"row": [now - 86400000, "U5", "Accuracy", "8X2", "Khan, Amir", "U5-L3", "Rounding to decimal places", "F-L3b", "Handed in"], "html": "<p>x</p>", "stats": {"v": 2}}]})
    post({"t": "note", "key": "owl", "cls": "8X2", "names": ["Cole, Nia"], "text": "Great effort on rounding. Explain why 0.10 needs the zero.", "ask": True, "lesson": "U5-L3"})
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        ctx = await b.new_context(viewport={"width": 1280, "height": 900}); S = await ctx.new_page(); S.on("pageerror", lambda e: errs.append(str(e))); S.on("console", lambda m: errs.append("C:" + m.text[:200]) if m.type in ("error","warning") else None)
        await S.goto(H + "wraph.html"); F = S.frames[1]; await until(F, "!!document.querySelector('#hC:not([disabled])')")
        await F.select_option("#hC", "8X2"); await F.select_option("#hN", "Cole, Nia"); await F.fill("#hK", codes["Cole, Nia"]); await F.click("[data-go]"); await asyncio.sleep(4)
        await S.screenshot(path="/tmp/shots/stud_dbg.png"); print("FRAMES", [f.url[:50] for f in S.frames]); print("APP", (await F.evaluate("document.body.innerHTML.length + ' ' + document.body.innerHTML.slice(0,400)")))
        await asyncio.sleep(1); print("DEBUG", (await F.evaluate("(document.querySelector('.donext')||{}).outerHTML || document.body.innerText.slice(0,300)"))[:600], errs)
        print("Do next:", await F.evaluate("[...document.querySelectorAll('.dn-list li .dn-t b')].map(x=>x.textContent)"))
        print("tools:", await F.evaluate("[...document.querySelectorAll('.tool')].map(x=>x.innerText.replace(/\\n/,' – '))"))
        await S.screenshot(path="/tmp/shots/stud_home.png", full_page=True)
        await F.click('.donext [data-tool="fix"]'); await until(F, "!!document.querySelector('.xview')")
        print("mistakes:", await F.evaluate("[...document.querySelectorAll('.fix .fx-q')].map(x=>x.textContent)"))
        card = F.locator(".fix").first; await card.locator("[data-new]").click(); await asyncio.sleep(0.3)
        q = await card.locator(".px-q").inner_text(); print("new one like it:", q)
        n = await F.evaluate("(q) => { const b = window.BQBANK['U5-L3'].qs.find(x => x.q === q); return b ? (b.keep || String(b.n)) : null; }", q)
        await card.locator(".px input").fill("999"); await card.locator("[data-chk]").click(); print("wrong answer says:", await card.locator(".px-fb").inner_text(), "| shows how:", await card.locator(".px-how").is_visible())
        await card.locator(".px input").fill(str(n)); await card.locator("[data-chk]").click(); await asyncio.sleep(0.2)
        print("right answer says:", await card.locator(".px-fb").inner_text(), "| card:", await card.locator(".fx-btns").inner_text())
        await S.screenshot(path="/tmp/shots/stud_fix.png", full_page=True)
        await F.click("[data-back]"); await until(F, "!!document.querySelector('.donext')")
        await F.click('.tools [data-tool="kw"]'); await until(F, "!!document.querySelector('[data-lang]')"); await F.select_option("[data-lang]", "ar"); await asyncio.sleep(0.2)
        print("key words:", await F.evaluate("[...document.querySelectorAll('.kw dt')].slice(0,3).map(x=>x.innerText.replace(/\\n/,' | '))"))
        await S.screenshot(path="/tmp/shots/stud_kw.png")
        await F.click("[data-back]"); await F.click('.tools [data-tool="how"]'); await until(F, "!!document.querySelector('.how, .card.msg')")
        print("how am I doing:", await F.evaluate("[...document.querySelectorAll('.how li')].map(x=>x.innerText.replace(/\\n/g,' | '))"))
        await S.screenshot(path="/tmp/shots/stud_how.png")
        await F.click("[data-back]"); await F.click('.tools [data-tool="fb"]'); await until(F, "!!document.querySelector('.fbi, .card.msg')")
        print("feedback:", await F.evaluate("[...document.querySelectorAll('.fbi')].map(x=>x.querySelector('.fx-h').innerText.split('\\n')[0])"))
        await F.click("[data-back]"); await until(F, "!!document.querySelector('.donext')")
        print("Do next after reading feedback and fixing one:", await F.evaluate("[...document.querySelectorAll('.dn-list li .dn-t b')].map(x=>x.textContent)"))
        await F.click("[data-out]"); await until(F, "!!document.querySelector('#hC:not([disabled])')"); await asyncio.sleep(0.5)
        print("after sign out, ready for:", await F.evaluate("[document.querySelector('#hC').value, document.querySelector('#hN').value, document.activeElement && document.activeElement.id, document.querySelector('[data-note]').innerText]"))
        print("errors:", errs); await b.close()
asyncio.run(main())
