import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(); errs=[]
        pg.on("pageerror", lambda e: errs.append(str(e)[:300])); pg.on("console", lambda m: m.type=="error" and errs.append("console: "+m.text[:300]))
        await pg.goto(f"file:///home/claude/web/out_{sys.argv[1]}.html#teacher"); await pg.wait_for_timeout(2000)
        print(errs); print(await pg.evaluate("typeof slides+' '+typeof L+' '+typeof SIM"))
        await b.close()
asyncio.run(main())
