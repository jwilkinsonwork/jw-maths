import asyncio
exec(open("/tmp/bu/tall.py").read().split("async def main")[0])
H2 = "http://localhost:8787/page/wraplib.html"
async def main():
    post({"t": "authoff", "on": True})
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        T = await (await b.new_context(viewport={"width": 1366, "height": 900})).new_page(); T.on("pageerror", lambda e: errs.append(str(e)))
        await T.goto(H2); await asyncio.sleep(1); G = T.frames[1]; await until(G, "!!document.querySelector('[data-teach]')"); await G.click("[data-teach]")
        await until(G, "!!document.querySelector('#tu')"); await G.fill("#tu", "jwilkinson"); await G.fill("#tk", "owl"); await G.click("[data-go]")
        await until(G, "!!document.querySelector('.stabs')"); await G.click(".stabs button:has-text('Lessons')"); await until(G, "!!document.querySelector('.lib-unit')")
        print("before:", await G.evaluate("document.querySelector('.stabs [aria-current=true]').innerText"))
        await G.click("[data-reload]"); await asyncio.sleep(3); G = T.frames[1]
        await until(G, "!!document.querySelector('.stabs')")
        print("after refresh:", await G.evaluate("document.querySelector('.stabs [aria-current=true]').innerText"), "| signed in as", await G.evaluate("(document.querySelector('.who')||{}).innerText"))
        await T.screenshot(path="/tmp/shots/refresh.png")
        print("errors:", errs[:3]); await b.close()
asyncio.run(main())
