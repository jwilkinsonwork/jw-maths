import asyncio, json, urllib.request, time
exec(open("tall.py").read().split("async def main")[0])
async def main():
    post({"t": "authoff", "on": True}); codes = {r["name"]: r["code"] for r in get("t=codes&key=owl")["rows"]}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        S = await (await b.new_context(viewport={"width": 1280, "height": 860})).new_page(); S.on("pageerror", lambda e: errs.append(str(e)))
        await S.goto(H + "wraph.html"); F = S.frames[1]; await until(F, "!!document.querySelector('#hC:not([disabled])')")
        await F.select_option("#hC", "8X2"); await F.select_option("#hN", "Cole, Nia"); await F.fill("#hK", codes["Cole, Nia"]); await F.click("[data-go]"); await until(F, "!!document.querySelector('.latest')")
        open("/tmp/bu/busy", "w").write("2")
        t0 = time.time(); await F.locator('[data-open="U5-L6"]').first.click(); await asyncio.sleep(1.2)
        print("while busy:", await F.evaluate("(document.querySelector('.lesson-wait')||{}).innerText||''"))
        lf = await blob(S); print("opened after 2 busy replies:", bool(lf), round(time.time() - t0, 1), "s")
        await F.click(".lesson-ov [data-back]"); await asyncio.sleep(1)
        await F.evaluate("indexedDB.deleteDatabase('jw-pages')"); open("/tmp/bu/busy", "w").write("9")
        await F.locator('[data-open="U5-L5"]').first.click(); await until(F, "!!document.querySelector('[data-again]')", 40)
        print("gave up screen:", (await F.evaluate("document.querySelector('.lesson-wait').innerText")).replace("\n", " | "))
        await S.screenshot(path="/tmp/shots/busy.png")
        open("/tmp/bu/busy", "w").write("0"); await F.click("[data-again]"); lf = await blob(S); print("try again works:", bool(lf))
        print("errors:", errs); await b.close()
asyncio.run(main())
