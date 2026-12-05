import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs=[]
        T = await (await b.new_context(viewport={"width":1440,"height":900})).new_page(); T.on("pageerror", lambda e: errs.append(str(e))); T.on("console", lambda m: errs.append("console: "+m.text) if m.type=="error" else None)
        await T.goto("file:///tmp/bu/l5_live.html#teacher"); await T.wait_for_timeout(900)
        await T.click("#setBtn"); await T.wait_for_timeout(300); await T.click('[data-a="books"]'); await T.wait_for_timeout(800)
        print("1:", (await T.inner_text(".bk-body"))[:120].replace("\n"," | "))
        await T.fill("#bkKey", "wrong"); await T.keyboard.press("Enter"); await T.wait_for_timeout(1500)
        print("2:", (await T.inner_text(".bk-body"))[:160].replace("\n"," | "))
        await T.fill("#bkKey", "owl"); await T.keyboard.press("Enter"); await T.wait_for_timeout(1500)
        print("3:", (await T.inner_text(".bk-body"))[:160].replace("\n"," | "))
        print("errors:", errs); await b.close()
asyncio.run(main())
