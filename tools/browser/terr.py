import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(); errs=[]
        pg.on("pageerror", lambda x: errs.append(str(x))); pg.on("console", lambda m: m.type=="error" and errs.append("console: "+m.text))
        await pg.goto("file:///tmp/bu/l5_rt.html#student-donow"); await pg.wait_for_timeout(2500)
        print(errs[:5]); print(await pg.evaluate("document.querySelectorAll('#livebar input').length")); await b.close()
asyncio.run(main())
