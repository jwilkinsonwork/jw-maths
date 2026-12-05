import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        T = await (await b.new_context(viewport={"width":1440,"height":900})).new_page()
        await T.goto("file:///tmp/bu/l5_live.html#teacher"); await T.wait_for_timeout(900)
        await T.click("#setBtn"); await T.wait_for_timeout(300); await T.click('[data-a="books"]'); await T.wait_for_timeout(600)
        await T.fill("#bkKey", "anything"); await T.keyboard.press("Enter"); await T.wait_for_timeout(1500)
        print("old script:", (await T.inner_text(".bk-body"))[:200].replace("\n"," | "))
        await T.screenshot(path="/tmp/bu/old_script.png")
        await b.close()
asyncio.run(main())
