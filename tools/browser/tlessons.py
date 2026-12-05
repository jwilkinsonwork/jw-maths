import asyncio
exec(open("tall.py").read().split("async def main")[0])
async def main():
    post({"t": "authoff", "on": True}); post({"t": "classes", "key": "owl", "classes": {"8T/IB MA1": ["Ella-Mae Lawson-Fuller", "Nia Cole"], "8U/IB MA2": ["Sam Patel"]}})
    codes = {r["cls"] + "|" + r["name"]: r["code"] for r in get("t=codes&key=owl")["rows"]}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        T = await (await b.new_context(viewport={"width": 1366, "height": 900})).new_page(); T.on("pageerror", lambda e: errs.append(str(e)))
        await T.goto(H + "wraph.html"); G = T.frames[1]; await until(G, "!!document.querySelector('[data-teach]')"); await G.click("[data-teach]")
        await until(G, "!!document.querySelector('#tu')"); await G.fill("#tu", "jwilkinson"); await G.fill("#tk", "owl"); await G.click("[data-go]")
        await until(G, "!!document.querySelector('.stabs')"); await G.click(".stabs button:has-text('Lessons')"); await asyncio.sleep(1)
        print("before saving:", (await G.inner_text(".shead p")).split(".")[0])
        await T.screenshot(path="/tmp/shots/lessons_tab.png")
        rows = G.locator("tbody tr")
        ids = await G.evaluate("[...document.querySelectorAll('tbody tr [data-f=id]')].map(i=>i.value)"); print("rows:", ids)
        for lid in ("U5-L8", "U5-L7", "U5-L6"):
            if lid in ids: await G.locator("tbody tr").nth(ids.index(lid)).locator("[data-del]").click(); ids.remove(lid)
        if "U5-L5" not in ids: await G.click("[data-add]"); n = await G.locator("tbody tr").count(); await G.locator("tbody tr").nth(n-1).locator('[data-f="id"]').fill("U5-L5"); ids.append("U5-L5")
        await G.locator("tbody tr").nth(ids.index("U5-L5")).locator('[data-f="classes"]').fill("8T/IB MA1")
        for i in range(len(ids)): await G.locator("tbody tr").nth(i).locator('[data-f="year"]').fill("8")
        await G.click("[data-save]"); await asyncio.sleep(1.5); print("after saving:", await G.inner_text("[data-note]"))
        for sid in ("8T/IB MA1|Lawson-Fuller, Ella-Mae", "8U/IB MA2|Patel, Sam"):
            cls, nm = sid.split("|"); S = await (await b.new_context(viewport={"width": 1280, "height": 860})).new_page(); S.on("pageerror", lambda e: errs.append(str(e)))
            await S.goto(H + "wraph.html"); F = S.frames[1]; await until(F, "!!document.querySelector('#hC:not([disabled])')")
            await F.select_option("#hC", cls); await F.select_option("#hN", nm); await F.fill("#hK", codes[sid]); await F.click("[data-go]"); await until(F, "!!document.querySelector('.latest, .msg')")
            print(cls, "sees:", await F.evaluate("[...new Set([...document.querySelectorAll('[data-open]')].map(b=>b.dataset.open))]"))
            if cls.startswith("8T"): await S.screenshot(path="/tmp/shots/student_lessons.png")
        print("errors:", errs); await b.close()
asyncio.run(main())
