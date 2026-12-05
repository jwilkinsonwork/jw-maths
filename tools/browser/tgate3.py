import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        S = await (await b.new_context(viewport={"width":1366,"height":800})).new_page()
        await S.goto("file:///tmp/bu/l5_live.html#student-donow"); await S.wait_for_timeout(2500)
        print("server down:", (await S.inner_text("#livebar")).replace("\n"," / "), "| work visible:", await S.evaluate("!!document.querySelector('#secs').offsetParent"))
        await b.close()
asyncio.run(main())
