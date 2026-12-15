# Book questions retired: nothing about them shows for staff or students; old book-question data doesn't break anything
import asyncio, json, urllib.request
exec(open("/tmp/bu/tall.py").read().split("async def main")[0])
async def main():
    post({"t": "authoff", "on": True}); post({"t": "classes", "key": "owl", "classes": {"8T": ["Zoe Brown", "Kofi Ade"]}})
    post({"t": "links", "key": "owl", "links": [{"id": f"U5-L{i}", "title": f"Lesson {i}", "unit": "Year 8 · Accuracy and estimation", "year": "8"} for i in range(1, 9)]})
    codes = {r["name"]: r["code"] for r in get("t=codes&key=owl")["rows"]}; print("codes for", list(codes)[:3])
    errs = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        T = await (await b.new_context(viewport={"width": 1366, "height": 900})).new_page(); T.on("pageerror", lambda e: errs.append("T:" + str(e)))
        await T.goto(H + "wraph.html"); G = T.frames[1]; await until(G, "!!document.querySelector('[data-teach]')"); await G.click("[data-teach]")
        await until(G, "!!document.querySelector('#tu')"); await G.fill("#tu", "jwilkinson"); await G.fill("#tk", "owl"); await G.click("[data-go]")
        await until(G, "!!document.querySelector('.stabs')"); await asyncio.sleep(3)
        bad = lambda: G.evaluate("(document.body.innerText.match(/book question[^\\n]{0,40}/gi) || [])")
        print("home:", await bad(), "| To mark tile:", await G.evaluate("(document.querySelector('.sh-tile[data-go=mark]')||{}).innerText||'none'"))
        await T.screenshot(path="/tmp/bu/nobq_home.png")
        for t in ["mark", "dept", "lessons", "settings", "students", "shelf"]:
            if not await G.evaluate(f"!!document.querySelector('[data-t={t}]')"): print(t, "no tab"); continue
            await G.click(f"[data-t={t}]"); await asyncio.sleep(3)
            print(t, "→ h1:", await G.evaluate("(document.querySelector('[data-main] h1')||{}).textContent||''"), "| mentions:", await bad())
            if t == "mark": await T.screenshot(path="/tmp/bu/nobq_mark.png")
        S = await (await b.new_context(viewport={"width": 1280, "height": 860})).new_page(); S.on("pageerror", lambda e: errs.append("S:" + str(e)))
        await S.goto(H + "wraph.html"); F = S.frames[1]; await until(F, "!!document.querySelector('#hC:not([disabled])')")
        nm = list(codes)[0]; cl = get("t=codes&key=owl")["rows"][0]["cls"]
        await F.select_option("#hC", cl); await F.select_option("#hN", nm); await F.fill("#hK", codes[nm]); await F.click("[data-go]"); await until(F, "!!document.querySelector('.latest')")
        await asyncio.sleep(2)
        print("student home:", await F.evaluate("document.querySelectorAll('.bq').length"), "bq buttons |", await F.evaluate("(document.body.innerText.match(/book question[^\\n]{0,40}/gi) || [])"))
        for t in ["all", "fb"]:
            await F.click(f'[data-nav="{t}"], [data-t="{t}"], [data-go="{t}"]') if await F.evaluate(f"!!document.querySelector('[data-nav=\"{t}\"], [data-t=\"{t}\"], [data-go=\"{t}\"]')") else None
            await asyncio.sleep(1.5); print("student", t, ":", await F.evaluate("document.querySelectorAll('.bq').length"), "bq buttons")
        print("errors:", errs); await b.close()
asyncio.run(main())
