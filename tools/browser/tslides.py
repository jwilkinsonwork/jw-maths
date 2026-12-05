import asyncio, sys
from playwright.async_api import async_playwright
LID=sys.argv[1]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg=await b.new_page(viewport={"width":1280,"height":720}); errs=[]
        pg.on("pageerror",lambda e:errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
        await pg.goto(f"file:///home/claude/web/out_{LID}.html#teacher"); await pg.wait_for_timeout(1200)
        n = await pg.evaluate("document.querySelectorAll('.slide').length"); print("slides", n)
        for i in range(n):
            await pg.screenshot(path=f"/tmp/bu/sl/{i:03d}.png"); await pg.keyboard.press("ArrowRight"); await pg.wait_for_timeout(350)
        print("errors", errs); await b.close()
asyncio.run(main())
