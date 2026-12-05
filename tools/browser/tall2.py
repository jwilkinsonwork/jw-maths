import asyncio, json, urllib.request, sys
sys.argv=[""]; exec(open("tall.py").read().split("async def main")[0])
async def main():
    post({"t": "authoff", "on": True})
    links = get("t=links")["links"]
    for x in links: x["id"] = "Y8-" + x["id"]
    print("save Y8 ids:", post({"t": "links", "key": "owl", "user": "jwilkinson", "links": links}).get("ok"))
    open("/tmp/bu/nopages", "w").write("1")
    print("pages answer now:", get("t=pages"))
    codes = {r["name"]: r["code"] for r in get("t=codes&key=owl")["rows"]}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        T = await (await b.new_context(viewport={"width": 1366, "height": 860})).new_page(); T.on("pageerror", lambda e: errs.append("T:" + str(e)))
        await T.goto(H + "wraph.html"); G = T.frames[1]; await until(G, "!!document.querySelector('[data-teach]')"); await G.click("[data-teach]")
        await until(G, "!!document.querySelector('#tu')"); await G.fill("#tu", "jwilkinson"); await G.fill("#tk", "owl"); await G.click("[data-go]")
        await until(G, "!!document.querySelector('.stabs')"); await G.click('[data-t="teach"]'); await until(G, "!!document.querySelector('[data-teachit]')", 15)
        ids = await G.evaluate("[...document.querySelectorAll('[data-teachit]')].map(b=>b.dataset.teachit)"); print("Teach tab lessons:", ids, "|", await G.evaluate("(document.querySelector('[data-tl]')||{}).innerText||''"[:0]) )
        await T.screenshot(path="/tmp/shots/d/teach_list2.png")
        for i in ids[:2] + ids[-1:]:
            await G.click(f'[data-teachit="{i}"]'); lf = await blob(T)
            t = await until(lf, "!document.getElementById('teacher').classList.contains('hidden')") if lf else None
            print(f"  {i}: teacher view after {t}s | {(await lf.evaluate('(window.L && L.title) || document.title'))[:40] if lf else 'NO FRAME'}")
            await G.click(".lesson-ov [data-back]"); await asyncio.sleep(0.8)
        S = await (await b.new_context(viewport={"width": 1280, "height": 860})).new_page(); S.on("pageerror", lambda e: errs.append("S:" + str(e)))
        await S.goto(H + "wraph.html"); F = S.frames[1]; await until(F, "!!document.querySelector('#hC:not([disabled])')")
        await F.select_option("#hC", "8X2"); await F.select_option("#hN", "Cole, Nia"); await F.fill("#hK", codes["Cole, Nia"]); await F.click("[data-go]"); await until(F, "!!document.querySelector('.latest')")
        btns = await F.evaluate("[...document.querySelectorAll('[data-open]')].map(b=>b.dataset.open)")
        print("student: open-inside buttons:", sorted(set(btns)))
        await F.locator('[data-open="Y8-U5-L2"]').first.click(); lf = await blob(S)
        print("  student Y8-U5-L2: signed in after", await until(lf, "typeof state !== 'undefined' && state.verified && !!document.querySelector('#secs').offsetParent"), "s")
        print("errors:", errs); await b.close()
    os.remove("/tmp/bu/nopages")
    for x in links: x["id"] = x["id"][3:]
    post({"t": "links", "key": "owl", "user": "jwilkinson", "links": links})
import os
asyncio.run(main())
