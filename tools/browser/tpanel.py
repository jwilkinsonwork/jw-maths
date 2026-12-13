import asyncio
from playwright.async_api import async_playwright
exec(open("/tmp/bu/tsmooth.py").read().split("URL =")[0].split("from playwright.async_api import async_playwright")[1])
URL = "file:///home/claude/web/out_u14-l12.html"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        c = await ctxk(b, viewport={"width": 1280, "height": 720}); A = await c.new_page()
        await A.goto(URL + "#student-donow"); await A.wait_for_timeout(600)
        bar = A.locator("#livebar"); await bar.locator("input:visible").nth(0).fill("Cole, Nia"); await bar.locator("input:visible").nth(1).fill("8X2"); await bar.locator("button:visible").first.click(); await A.wait_for_timeout(300)
        T = await (await ctxk(b, viewport={"width": 1440, "height": 1000})).new_page(); T.on("pageerror", lambda x: errs.append(str(x)[:150]))
        await T.goto(URL + "#teacher"); await T.wait_for_timeout(800)
        await T.click("#setBtn"); await T.wait_for_timeout(200); await T.click('[data-a="live"]'); await T.wait_for_timeout(1200)
        await T.click(".lv-h [data-mon]"); await asyncio.sleep(3)
        # some scrolling and writing so the delay readout has numbers
        for i in range(12): await A.mouse.wheel(0, 120); await asyncio.sleep(0.15)
        await T.click("[data-tune]"); await asyncio.sleep(2.2)
        await T.locator(".lt-p").screenshot(path="/tmp/shots/panel.png")
        print(await T.inner_text(".lt-p [data-lat]")); print("errors", errs); await b.close()
asyncio.run(main())
