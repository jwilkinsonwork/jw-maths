import asyncio, json, urllib.request
from playwright.async_api import async_playwright
exec(open("/tmp/bu/tall.py").read().split("async def main")[0])
async def until(F, js, t=15):
    for _ in range(int(t * 10)):
        try:
            if await F.evaluate(js): return True
        except Exception: pass
        await asyncio.sleep(0.1)
    raise Exception("timed out: " + js)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        T = await (await b.new_context(viewport={"width": 1440, "height": 950})).new_page(); T.on("pageerror", lambda e: errs.append("T " + str(e)[:200]))
        await T.goto(H + "wraph.html"); G = T.frames[1]; await until(G, "!!document.querySelector('[data-teach]')"); await G.click("[data-teach]")
        await until(G, "!!document.querySelector('#tu')"); await G.fill("#tu", "jwilkinson"); await G.fill("#tk", "owl"); await G.click("[data-go]"); await until(G, "!!document.querySelector('.side')", 30); await asyncio.sleep(1)
        await G.click('.side [data-t="due"]'); await until(G, "!!document.querySelector('[data-f=cls]')", 30); await asyncio.sleep(1)
        await G.select_option("[data-f=cls]", "8X2"); await until(G, "!!document.querySelector('[data-dm]')", 15)
        el = G.locator(".du-class .du-auto").nth(1); print("card:\n" + await el.inner_text())
        await G.select_option("[data-dm]", "mix"); await asyncio.sleep(2); print("after choosing mix:", await G.evaluate("document.querySelector('[data-dm]').value"), "|", await G.evaluate("(document.querySelector('.du-note, .note, [role=status]')||{}).textContent||''"))
        await G.fill("[data-dt]", "40"); await G.dispatch_event("[data-dt]", "change"); await asyncio.sleep(2); print("threshold:", await G.evaluate("document.querySelector('[data-dt]').value"))
        await G.click("[data-rtd]"); await asyncio.sleep(1.5); print("log:", json.load(urllib.request.urlopen("http://127.0.0.1:8787/exec?t=dnlog")))
        await el.screenshot(path="/tmp/bu/dn_card.png")
        print("errors:", errs[:6]); await b.close()
asyncio.run(main())
