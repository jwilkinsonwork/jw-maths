import asyncio
exec(open("tall.py").read().split("async def main")[0])
async def main():
    post({"t": "authoff", "on": True}); post({"t": "classes", "key": "owl", "classes": {"8T/IB MA1": ["Ella-Mae Lawson-Fuller"]}})
    codes = {r["cls"] + "|" + r["name"]: r["code"] for r in get("t=codes&key=owl")["rows"]}
    post({"t": "links", "key": "owl", "links": [{"id": "U5-L7", "title": "Estimating to check calculations", "unit": "Year 8 · Accuracy and estimation", "year": "8", "bq": "now"}]})
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        S = await (await b.new_context(viewport={"width": 1280, "height": 860})).new_page(); S.on("pageerror", lambda e: errs.append(str(e)))
        await S.goto(H + "wraph.html"); F = S.frames[1]; await until(F, "!!document.querySelector('#hC:not([disabled])')")
        print("sign-in text:", await F.inner_text(".intro p"))
        sid = "8T/IB MA1|Lawson-Fuller, Ella-Mae"; cls, nm = sid.split("|")
        await F.select_option("#hC", cls); await F.select_option("#hN", nm); await F.fill("#hK", codes[sid]); await F.click("[data-go]"); await until(F, "!!document.querySelector('.hello h1')")
        print("greeting:", await F.inner_text(".hello h1"))
        await F.locator('[data-bq="U5-L7"]').first.click(); await until(F, "!!document.querySelector('.bq-now')")
        q = await F.inner_text(".bq-now h2 + *") if await F.locator(".bq-now h2 + *").count() else ""
        print("recap question:", (await F.inner_text(".bq-now"))[:160].replace("\n", " | "))
        await S.screenshot(path="/tmp/shots/bq_exit.png"); print("errors:", errs); await b.close()
asyncio.run(main())
