import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        for lid in ["u5-l1", "u8-l7", "u11-l4", "u13-l6", "u1-l1"]:
            errs = []
            for h in ["#teacher", "#student-donow"]:
                pg = await b.new_page(); pg.on("pageerror", lambda e: errs.append(str(e)[:120]))
                await pg.goto(f"file:///home/claude/web/out_{lid}.html{h}"); await pg.wait_for_timeout(1500); await pg.close()
            print(lid, "errors:", errs)
        await b.close()
asyncio.run(main())
