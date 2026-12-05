import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg=await b.new_page(viewport={"width":1280,"height":720})
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
        for L in sys.argv[1:]:
            await pg.goto(f"file:///home/claude/web/out_{L}.html#teacher"); await pg.wait_for_timeout(900)
            n = await pg.evaluate("[...document.querySelectorAll('.slide')].findIndex(s=>/Tiered practice:/.test(s.textContent))")
            await pg.evaluate(f"go && go({n})") if False else None
            box = pg.locator("[aria-label*='slide number'], input[type=number]").first
            await box.fill(str(n+1)); await box.press("Enter"); await pg.wait_for_timeout(500)
            await pg.screenshot(path=f"/tmp/bu/pv_{L}.png")
        await b.close()
asyncio.run(main())
