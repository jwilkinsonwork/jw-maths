import asyncio
exec(open("/tmp/bu/tall.py").read().split("async def main")[0])
H2 = "http://localhost:8787/page/wraplib.html"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        T = await (await b.new_context(viewport={"width": 1366, "height": 900})).new_page(); T.on("pageerror", lambda e: errs.append(str(e)))
        await T.goto(H2); await asyncio.sleep(1); G = T.frames[1]; await until(G, "!!document.querySelector('[data-teach]')"); await G.click("[data-teach]")
        await until(G, "!!document.querySelector('#tu')"); await G.fill("#tu", "jwilkinson"); await G.fill("#tk", "owl"); await G.click("[data-go]")
        await until(G, "!!document.querySelector('.stabs')"); await G.click(".stabs button:has-text('Lessons')"); await until(G, "!!document.querySelector('.lib-unit')")
        acc = G.locator(".lib-unit", has_text="Accuracy and estimation"); await acc.locator("[data-utog]").click()
        g = G.locator(".lib-unit", has_text="Univariate data").locator("[data-ugrip]")
        print("scrollY", await G.evaluate("scrollY"), "frame doc height", await G.evaluate("document.documentElement.scrollHeight"), "inner", await G.evaluate("innerHeight"))
        box = await g.bounding_box(); print("grip before", box)
        await T.mouse.move(box["x"] + 10, box["y"] + 10); await T.mouse.down(); await asyncio.sleep(0.2)
        box2 = await g.bounding_box(); top = await G.locator(".lib-unit").first.bounding_box(); print("after down", box2, "top", top, "scrollY", await G.evaluate("scrollY"))
        for k in range(1, 11): await T.mouse.move(box["x"] + 10, box2["y"] + 10 + (top["y"] - box2["y"] - 15) * k / 10); await asyncio.sleep(0.05)
        print("during", await G.evaluate("[...document.querySelectorAll('.lib-unit .lu-tog b')].map(b=>b.innerText.slice(9,20))"))
        await T.mouse.up(); await asyncio.sleep(0.3)
        print("after", await G.evaluate("[...document.querySelectorAll('.lib-unit .lu-tog b')].map(b=>b.innerText.slice(9,20))"), errs)
        await b.close()
asyncio.run(main())
