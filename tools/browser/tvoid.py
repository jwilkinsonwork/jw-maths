import asyncio, json, time
exec(open("/tmp/bu/tall.py").read().split("async def main")[0])
HIDE = "() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); }"
SHOW = "() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); document.dispatchEvent(new Event('visibilitychange')); }"
async def signin(b, wrap, name, code, errs, tag):
    S = await (await b.new_context(viewport={"width": 1280, "height": 900})).new_page(); S.on("pageerror", lambda e: errs.append(tag + str(e)[:200]))
    await S.goto(H + wrap); F = S.frames[1]; await until(F, "!!document.querySelector('#hC:not([disabled])')")
    await F.select_option("#hC", "8X2"); await F.select_option("#hN", name); await F.fill("#hK", code); await F.click("[data-go]"); await until(F, "!!document.querySelector('.donext')")
    return S, F
async def begin(F):
    await until(F, "!!document.querySelector('[data-ut]')"); await F.click("[data-ut]"); await until(F, "!!document.querySelector('[data-begin]')")
    warn = await F.inner_text(".ut-warn"); await F.click("[data-begin]"); await until(F, "!!document.querySelector('.ut-q')", 60); return warn
async def answer2(F):
    for i in range(2):
        inp = F.locator(".ut-q").nth(i).locator("input").first
        if await inp.count(): await inp.fill("5")
        else: await F.locator(".ut-q").nth(i).locator("[data-v]").first.click()
def voids(): return get("t=utests&key=owl").get("voids", [])
async def main():
    post({"t": "authoff", "on": True}); post({"t": "classes", "key": "owl", "classes": {"8X2": ["Nia Cole", "Zoe Brown"]}})
    codes = {r["name"]: r["code"] for r in get("t=codes&key=owl")["rows"]}
    post({"t": "links", "key": "owl", "links": [{"id": "U7-L1", "title": "Representing linear relationships", "unit": "Year 8 · Real-life graphs", "year": "8"}]})
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        # A: no full screen allowed in the embed (falls back), student without rest breaks
        S, F = await signin(b, "wraph.html", "Cole, Nia", codes["Cole, Nia"], errs, "A ")
        await F.click('[data-nav="ut"]'); warn = await begin(F)
        print("A warning:", warn[:120], "...")
        print("A full screen:", await F.evaluate("!!document.fullscreenElement"), "| saved as v3:", await F.evaluate("Object.keys(localStorage).some(k=>k.startsWith('jw-test:')&&localStorage.getItem(k)!=='null'&&JSON.parse(localStorage.getItem(k)).v===3)"))
        await answer2(F); await F.evaluate(HIDE); await asyncio.sleep(0.5); await F.evaluate(SHOW)
        await until(F, "!!document.querySelector('.ut-void')"); print("A after leaving the tab:", (await F.inner_text(".ut-void")).replace("\n", " | ")[:200])
        await S.screenshot(path="/tmp/mxt/void_stopped.png"); await asyncio.sleep(1.5); v = voids(); print("A voids on server:", [(x["name"], x["why"], x["reached"], x["answered"]) for x in v])
        # refresh mid-test
        await F.click("[data-again]"); await until(F, "!!document.querySelector('[data-begin]')"); await F.click("[data-begin]"); await until(F, "!!document.querySelector('.ut-q')", 60); await answer2(F)
        await S.reload(); F = S.frames[1]; await until(F, "!!document.querySelector('.donext')", 40); await asyncio.sleep(2)
        print("A after refresh, voids:", [(x["why"], x["answered"]) for x in voids()])
        # split screen (window much narrower than the screen)
        await F.click('[data-nav="ut"]'); await begin(F)
        await F.evaluate("() => { Object.defineProperty(screen, 'availWidth', { configurable: true, get: () => 4000 }); window.dispatchEvent(new Event('resize')); }")
        await until(F, "!!document.querySelector('.ut-void')"); print("A split screen:", (await F.inner_text(".ut-void b")))
        # Home link: first press warns, second ends
        await F.evaluate("() => { Object.defineProperty(screen, 'availWidth', { configurable: true, get: () => 1280 }); }")
        await F.click("[data-again]"); await until(F, "!!document.querySelector('[data-begin]')"); await F.click("[data-begin]"); await until(F, "!!document.querySelector('.ut-q')", 60)
        await F.click(".xview [data-back]"); print("A Home first press:", await F.inner_text(".xview [data-back]"), "| still in test:", await F.locator(".ut-q").count() > 0)
        await F.click(".xview [data-back]"); await asyncio.sleep(1); print("A Home second press -> home:", await F.locator(".donext").count() > 0)
        # a normal hand-in still works
        await F.click('[data-nav="ut"]'); await begin(F); await F.click("[data-finish]"); await F.click("[data-finish]"); await until(F, "!!document.querySelector('.ut-score')", 30)
        await asyncio.sleep(1.5); print("A handed in normally:", (await F.inner_text(".ut-score")).split("\n")[0], "| voids now:", len(voids()), "| results:", len(get("t=utests&key=owl")["rows"]))
        # B: rest breaks, full screen allowed
        post({"t": "groups", "key": "owl", "rows": [{"cls": "8X2", "name": "Zoe Brown", "groups": ["Rest breaks"]}]})
        S2, F2 = await signin(b, "wraphfs.html", "Brown, Zoe", codes["Brown, Zoe"], errs, "B ")
        await F2.click('[data-nav="ut"]'); warn = await begin(F2); print("B warning:", warn[:90])
        print("B full screen:", await F2.evaluate("!!document.fullscreenElement"))
        await answer2(F2); await asyncio.sleep(2); await F2.evaluate(HIDE); await until(F2, "!!document.querySelector('.ut-void.rest')"); await F2.evaluate(SHOW)
        print("B paused:", (await F2.inner_text(".ut-void")).replace("\n", " | ")[:200]); await S2.screenshot(path="/tmp/mxt/void_paused.png")
        await asyncio.sleep(5); await F2.click("[data-carry]"); await until(F2, "!!document.querySelector('.ut-q')")
        print("B carried on: answers kept:", await F2.locator(".ut-q").first.locator("input, [aria-pressed=true]").count() > 0, "| clock:", await F2.inner_text("[data-clock]"))
        await F2.evaluate("document.exitFullscreen && document.fullscreenElement && document.exitFullscreen()"); await asyncio.sleep(1)
        print("B left full screen ->", "paused" if await F2.locator(".ut-void.rest").count() else "still running" if await F2.locator(".ut-q").count() else "?")
        await F2.click("[data-carry]"); await until(F2, "!!document.querySelector('.ut-q')"); await F2.click("[data-finish]"); await F2.click("[data-finish]"); await until(F2, "!!document.querySelector('.ut-score')", 30)
        print("B finished:", (await F2.inner_text(".ut-score")).split("\n")[:3], "| B voids:", len([x for x in voids() if x["name"].startswith("Zoe")]))
        # teacher view
        T = await (await b.new_context(viewport={"width": 1366, "height": 900})).new_page(); T.on("pageerror", lambda e: errs.append("T " + str(e)[:200]))
        await T.goto(H + "wraph.html"); G = T.frames[1]; await until(G, "!!document.querySelector('[data-teach]')"); await G.click("[data-teach]")
        await until(G, "!!document.querySelector('#tu')"); await G.fill("#tu", "jwilkinson"); await G.fill("#tk", "owl"); await G.click("[data-go]"); await until(G, "!!document.querySelector('.side')", 30)
        await G.click('.side [data-t="tests"]'); await until(G, "!!document.querySelector('.ttab')", 30)
        print("T summary:", (await G.inner_text("[data-tb] p")).replace("\n", " "))
        await G.locator(".ttab [data-tn=\"Cole, Nia\"]").click(); await asyncio.sleep(0.5); print("T attempts:", [x.replace("\n", " ")[:150] for x in await G.locator(".tatt").all_inner_texts()])
        await T.screenshot(path="/tmp/mxt/void_teacher.png", full_page=True)
        await G.click('.side [data-t="students"]'); await asyncio.sleep(1.5); print("T students tab has Rest breaks column:", "Rest breaks" in await G.inner_text("table.groups thead"))
        print("errors:", errs); await b.close()
asyncio.run(main())
