import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        for l in sys.argv[1:]:
            pg = await b.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
            await pg.goto(f"file:///home/claude/web/out_{l}.html"); await pg.wait_for_timeout(1500)
            n = await pg.evaluate("document.querySelectorAll('section, .slide').length"); print(l, "slides", n, "errors", errs[:3])
        await b.close()
asyncio.run(main())
