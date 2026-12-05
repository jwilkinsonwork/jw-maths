import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs=[]
        pg = await (await b.new_context()).new_page(); pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto("file:///tmp/bu/l5_real.html#student-donow"); await pg.wait_for_timeout(4000)
        print("firebase loaded:", await pg.evaluate("typeof firebase"), "| RT.ok:", await pg.evaluate("RT.ok"), "| errors:", errs[:3])
        await b.close()
asyncio.run(main())
