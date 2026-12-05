import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg = await b.new_page(viewport={"width":1100,"height":900}); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
        await pg.goto("file:///home/claude/web/out_l9.html#student"); await pg.wait_for_timeout(800); await pg.click(".tabs button[data-sec=p1]"); await pg.wait_for_timeout(300)
        w = await pg.query_selector_all("#secs .svgwrap"); await w[-1].screenshot(path="shots/svg1.png")
        await pg.evaluate("setMode(\"teacher\")"); await pg.wait_for_timeout(600)
        await pg.evaluate("show([...document.querySelectorAll('.slide')].findIndex(s => s.querySelector('svg[aria-label]')))"); await pg.wait_for_timeout(400); await pg.screenshot(path="shots/svg2.png")
        print(errs); await b.close()
asyncio.run(main())
