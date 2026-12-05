import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs=[]
        S = await (await b.new_context(viewport={"width":1366,"height":800})).new_page(); S.on("pageerror", lambda e: errs.append(str(e)))
        await S.goto("file:///tmp/bu/l5_live.html#student-donow"); await S.wait_for_timeout(1500); await S.screenshot(path="/tmp/shots/g1_locked.png")
        M = await (await b.new_context(viewport={"width":390,"height":800})).new_page(); await M.goto("file:///tmp/bu/l5_live.html#student-donow"); await M.wait_for_timeout(1500); await M.screenshot(path="/tmp/shots/g3_phone.png")
        print("errors:", errs); await b.close()
asyncio.run(main())
