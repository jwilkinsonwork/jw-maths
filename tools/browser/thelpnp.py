import asyncio
from playwright.async_api import async_playwright
exec(open("/tmp/bu/tgrid.py").read().split("async def main")[0])
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        Z = await (await ctxk(b, viewport={"width": 1280, "height": 860})).new_page(); Z.on("pageerror", lambda x: errs.append("Z: " + str(x)))
        await Z.goto(URL + "#student-donow"); await Z.wait_for_timeout(700)
        bar = Z.locator("#livebar"); await bar.locator("input").nth(0).fill("Zoe Brown"); await bar.locator("input").nth(1).fill("8X2"); await bar.locator("button").first.click(); await Z.wait_for_timeout(400)
        ask = Z.locator('#student .q[data-key="dn1"] [data-ladder]').first
        print("ask button:", await ask.count(), await ask.inner_text() if await ask.count() else "")
        await ask.click(); await asyncio.sleep(1)
        print("help sent:", await Z.evaluate("JSON.stringify(state.help)"))
        T = await (await ctxk(b, viewport={"width": 1440, "height": 950})).new_page(); T.on("pageerror", lambda x: errs.append("T: " + str(x)))
        await T.goto(URL + "#teacher"); await T.wait_for_timeout(800)
        await T.click("#setBtn"); await T.wait_for_timeout(200); await T.click('[data-a="live"]'); await asyncio.sleep(5)
        print("alert:", (await T.inner_text(".lv-alerts")).replace("\n", " | "))
        await T.screenshot(path="/tmp/bu/help_alert.png")
        await T.click('.lv-alerts [data-pull]'); await asyncio.sleep(3)
        print("teacher notepad:", (await T.evaluate("(document.querySelector('[role=dialog][aria-label*=otepad], .np-ov, .npt-ov') || {}).innerText || 'none'"))[:140].replace("\n", " | "))
        print("Zoe's notepad open:", await Z.evaluate("(document.querySelector('.np-ov')||{dataset:{}}).dataset.k || null"), "| toast:", await Z.evaluate("(document.querySelector('.cc-toast')||{}).innerText||''"))
        await Z.screenshot(path="/tmp/bu/help_pupil.png")
        print("errors:", errs[:6]); await b.close()
asyncio.run(main())
