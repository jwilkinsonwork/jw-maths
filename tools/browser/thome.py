import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs=[]
        S = await (await b.new_context(viewport={"width":1366,"height":800})).new_page(); S.on("pageerror", lambda e: errs.append(str(e)))
        await S.goto("file:///tmp/bu/l5_live.html#student-donow"); await S.wait_for_timeout(6000)
        a = S.locator(".gate-home")
        print("home button:", await a.count(), "| href:", await a.first.get_attribute("href"), "| target:", await a.first.get_attribute("target"))
        await S.locator("#livebar").screenshot(path="/tmp/shots/gate_home.png"); print("errors:", errs); await b.close()
asyncio.run(main())
