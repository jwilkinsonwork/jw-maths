import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page()
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        for L, vals in (("7", ["4/5", "0.8", "4 / 5", "5/4"]), ("8", ["15", "16"])):
            await pg.goto(f"file:///home/claude/web/out_u12-l{L}.html#teacher"); await pg.wait_for_timeout(800)
            print(L, await pg.evaluate("(v)=>[L.doNow[3].q, ...v.map(x=>x+': '+checkPart(CHECKS.doNow[3][0], x))]", vals))
        await b.close()
asyncio.run(main())
