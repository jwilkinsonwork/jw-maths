import asyncio
exec(open("/tmp/bu/tall.py").read().split("async def main")[0])
H2 = "http://localhost:8787/page/wraplib.html"
async def main():
    post({"t": "authoff", "on": True})
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        T = await (await b.new_context(viewport={"width": 1200, "height": 700})).new_page(); T.on("pageerror", lambda e: errs.append(str(e)))
        async def slow(route):
            if "t=staff" in route.request.url: await asyncio.sleep(2.5)
            await route.continue_()
        await T.route("**/exec?**", slow)
        await T.goto(H2); await asyncio.sleep(1); G = T.frames[1]; await until(G, "!!document.querySelector('[data-teach]')"); await G.click("[data-teach]")
        await until(G, "!!document.querySelector('#tu')"); await G.fill("#tu", "jwilkinson"); await G.fill("#tk", "owl"); await G.click("[data-go]")
        await asyncio.sleep(1.4); print(await G.evaluate("(document.querySelector('.wbar')||{}).innerText")); await T.screenshot(path="/tmp/shots/waitbar.png")
        await until(G, "!!document.querySelector('.stabs')"); print("staff open; refresh button:", await G.evaluate("!!document.querySelector('[data-reload]')"))
        print("learned:", await G.evaluate("localStorage.getItem('jw-wait-ms')")); print("errors:", errs[:3]); await b.close()
asyncio.run(main())
