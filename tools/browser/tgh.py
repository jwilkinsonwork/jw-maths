import asyncio
exec(open("/tmp/bu/tall.py").read().split("async def main")[0])
async def main():
    post({"t": "authoff", "on": True}); post({"t": "classes", "key": "owl", "classes": {"8X2": ["Nia Cole"]}})
    codes = {r["name"]: r["code"] for r in get("t=codes&key=owl")["rows"]}
    post({"t": "links", "key": "owl", "links": [{"id": "U6-L1", "title": "Parts and wholes", "unit": "Year 8 · Ratio review", "year": "8"}, {"id": "U5-L8", "title": "Lesson 8", "unit": "Year 8 · Accuracy and estimation", "year": "8"}]})
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        S = await (await b.new_context(viewport={"width": 1280, "height": 900})).new_page(); S.on("pageerror", lambda e: errs.append(str(e)))
        await S.goto("http://127.0.0.1:8790/index.html"); print("home shown:", await until(S, "!!document.querySelector('#hC:not([disabled])')"))
        await S.select_option("#hC", "8X2"); await S.select_option("#hN", "Cole, Nia"); await S.fill("#hK", codes["Cole, Nia"]); await S.click("[data-go]")
        print("signed in:", await until(S, "!!document.querySelector('.donext')"))
        await S.screenshot(path="/tmp/shots/gh_home.png")
        print("lessons listed:", (await S.inner_text("body"))[:600].replace("\n", " | "))
        await S.click('.tools [data-tool="ut"]'); print("tests:", await until(S, "!!document.querySelector('[data-ut]')"), (await S.inner_text(".ut"))[:200].replace("\n"," | "))
        await S.click("[data-all]") if await S.locator("[data-all]").count() else None
        await S.goto("http://127.0.0.1:8790/index.html"); await until(S, "!!document.querySelector('.donext')")
        await S.click(".donext button:has-text('Open'), .donext [data-open]")
        fr = await blob(S); print("lesson opened:", bool(fr))
        if fr:
            await asyncio.sleep(3); print("lesson title:", (await fr.evaluate("document.title")), "| slides:", await fr.evaluate("document.querySelectorAll('section, .slide').length"))
        await S.screenshot(path="/tmp/shots/gh_lesson.png")
        log = open("/tmp/gh.log").read(); print("fetched from the GitHub stand-in:", sorted(set(x.split(" ")[1] for x in log.split('"GET ')[1:] if "u6-l1" in x or "manifest" in x))[:4])
        print("errors:", errs); await b.close()
asyncio.run(main())
