import asyncio, json, time
exec(open("/tmp/bu/tall.py").read().split("async def main")[0])
URL = "file:///tmp/bu/l5_off.html"
HIDE = "() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' }); document.dispatchEvent(new Event('visibilitychange')); }"
SHOW = "() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'visible' }); document.dispatchEvent(new Event('visibilitychange')); }"
JUMP = "(s) => { window.__real = window.__real || Date.now.bind(Date); window.__jb = (window.__jb || 0) + s * 1000; Date.now = () => window.__real() + window.__jb; }"
async def join(pg, name, code):
    await pg.select_option("#livebar [data-cls]", "8X2"); await pg.select_option("#livebar [data-nm]", name); await pg.fill("#livebar [data-code]", code); await pg.click("#livebar [data-join]")
async def main():
    j = post({"t": "classes", "key": "owl", "classes": {"8X2": ["Nia Cole", "Amir Khan"]}}); codes = {r["name"]: r["code"] for r in j["rows"]}
    post({"t": "settings", "key": "owl", "offtab": True, "hours": {str(d): ["00:00", "23:59"] for d in range(1, 6)}})
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        A = await (await b.new_context(viewport={"width": 1280, "height": 760})).new_page(); A.on("pageerror", lambda x: errs.append("A: " + str(x)[:200]))
        await A.goto(URL + "#student-practice"); await A.wait_for_timeout(1500); await join(A, "Cole, Nia", codes["Cole, Nia"]); await A.wait_for_timeout(5000)
        print("on after first check-in:", await A.evaluate("(() => { OFF.set; return window.__live.started(); })()"))
        # another tab for 3 s
        await A.evaluate(HIDE); await A.wait_for_timeout(3000); await A.evaluate(SHOW)
        # lid closed: the page stops (no ticks) for 30 s
        await A.evaluate(HIDE); await A.wait_for_timeout(300); await A.evaluate(JUMP, 30); await A.evaluate(SHOW)
        # another window for 70 s with the lesson on screen
        await A.evaluate("() => { document.hasFocus = () => false; window.dispatchEvent(new Event('blur')); }"); await A.wait_for_timeout(600); await A.evaluate(JUMP, 70); await A.evaluate("() => { document.hasFocus = () => true; window.dispatchEvent(new Event('focus')); }")
        # a short click outside (10 s): not counted
        await A.evaluate("() => { document.hasFocus = () => false; window.dispatchEvent(new Event('blur')); }"); await A.wait_for_timeout(600); await A.evaluate(JUMP, 10); await A.evaluate("() => { document.hasFocus = () => true; window.dispatchEvent(new Event('focus')); }")
        print("waiting on the device:", [(e["k"], round((e["t1"] - e["t0"]) / 1000), e["sec"]) for e in await A.evaluate("OFF.pending()")])
        await A.wait_for_timeout(4000)
        rows = get("t=offtab&key=owl")["rows"]; print("on the server:", [(r["k"], r["secs"], r["sec"]) for r in rows], "| left on device:", len(await A.evaluate("OFF.pending()")))
        # switched off: nothing more is recorded
        post({"t": "settings", "key": "owl", "offtab": False}); await A.evaluate("window.__live.send('beat')"); await A.wait_for_timeout(2500)
        await A.evaluate(HIDE); await A.wait_for_timeout(2000); await A.evaluate(SHOW); await A.wait_for_timeout(500)
        print("after switching off, waiting on device:", len(await A.evaluate("OFF.pending()")))
        post({"t": "settings", "key": "owl", "offtab": True})
        T = await (await b.new_context(viewport={"width": 1440, "height": 950})).new_page(); T.on("pageerror", lambda e: errs.append("T " + str(e)[:200]))
        await T.goto(H + "wraph.html"); G = T.frames[1]; await until(G, "!!document.querySelector('[data-teach]')"); await G.click("[data-teach]")
        await until(G, "!!document.querySelector('#tu')"); await G.fill("#tu", "jwilkinson"); await G.fill("#tk", "owl"); await G.click("[data-go]"); await until(G, "!!document.querySelector('.side')", 30)
        await G.click('.side [data-t="leave"]'); await until(G, "!!document.querySelector('.lv-t')", 20); await G.select_option("[data-lc]", "8X2"); await asyncio.sleep(0.3)
        print("teacher table:", [x.replace("\n", " ").replace("\t", " | ") for x in await G.locator(".lv-t tbody tr").all_inner_texts()])
        await G.locator(".lv-t [data-lw]").first.click(); await asyncio.sleep(0.3); print("every time:", [x for x in await G.locator(".lv-t .tatt").all_inner_texts()])
        await T.screenshot(path="/tmp/mxt/leave_tab.png", full_page=True)
        await G.click('.side [data-t="settings"]'); await until(G, "!!document.querySelector('[data-offtab]')", 10); print("settings switch on:", await G.locator("[data-offtab]").is_checked())
        print("errors:", errs); await b.close()
asyncio.run(main())
