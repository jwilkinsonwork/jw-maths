import asyncio, json, time
exec(open("/tmp/bu/tall.py").read().split("async def main")[0])
async def main():
    post({"t": "authoff", "on": True}); j = post({"t": "classes", "key": "owl", "classes": {"8X2": ["Nia Cole", "Amir Khan"]}}); codes = {r["name"]: r["code"] for r in j["rows"]}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        ctx = await b.new_context(viewport={"width": 1280, "height": 900}); S = await ctx.new_page(); S.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await S.goto(H + "wraph.html"); F = S.frames[1]; await until(F, "!!document.querySelector('#hC:not([disabled])')")
        await F.select_option("#hC", "8X2"); await F.select_option("#hN", "Cole, Nia"); await F.fill("#hK", codes["Cole, Nia"]); await F.click("[data-go]"); await until(F, "!!document.querySelector('.donext')")
        await S.reload(); F = S.frames[1]; await until(F, "!!document.querySelector('.donext')", 40); await asyncio.sleep(1)
        await S.reload(); F = S.frames[1]; await until(F, "!!document.querySelector('.donext')", 40); await asyncio.sleep(1)  # within 20 min: not counted again
        L = await ctx.new_page(); L.on("pageerror", lambda e: errs.append("L " + str(e)[:200]))
        await L.goto("file:///tmp/bu/l5_off.html#student-donow"); await L.wait_for_timeout(1500)
        await L.select_option("#livebar [data-cls]", "8X2"); await L.select_option("#livebar [data-nm]", "Cole, Nia"); await L.fill("#livebar [data-code]", codes["Cole, Nia"]); await L.click("#livebar [data-join]")
        await L.wait_for_timeout(5000); await L.close(run_before_unload=True); await asyncio.sleep(1.5)
        rows = get("t=visits&key=owl")["rows"]; print("record:", [(r["name"], r["what"], r["lesson"], r["mins"]) for r in rows])
        T = await (await b.new_context(viewport={"width": 1440, "height": 950})).new_page(); T.on("pageerror", lambda e: errs.append("T " + str(e)[:200]))
        await T.goto(H + "wraph.html"); G = T.frames[1]; await until(G, "!!document.querySelector('[data-teach]')"); await G.click("[data-teach]")
        await until(G, "!!document.querySelector('#tu')"); await G.fill("#tu", "jwilkinson"); await G.fill("#tk", "owl"); await G.click("[data-go]"); await until(G, "!!document.querySelector('.side')", 30)
        await G.click('.side [data-t="visits"]'); await until(G, "!!document.querySelector('.lv-t')", 20); await G.select_option("[data-vc]", "8X2"); await asyncio.sleep(0.3)
        print("table:", [x.replace("\n", " ").replace("\t", " | ") for x in await G.locator(".lv-t tbody tr").all_inner_texts()])
        await G.locator("[data-vw]").first.click(); await asyncio.sleep(0.3); print("every time:", await G.locator(".lv-t .tatt").all_inner_texts())
        await T.screenshot(path="/tmp/mxt/visits_tab.png", full_page=True)
        # parents and teachers aren't recorded
        print("errors:", errs); await b.close()
asyncio.run(main())
