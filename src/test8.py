import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg = await b.new_page(viewport={"width":1280,"height":800}); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
        await pg.goto("file:///home/claude/web/out_l9.html#teacher"); await pg.wait_for_timeout(800)
        n = await pg.evaluate("document.querySelectorAll('.slide').length"); print("slides", n)
        titles = await pg.evaluate("[...document.querySelectorAll('.slide')].map(s => (s.querySelector('h2')||{}).textContent || '')")
        for i,t in enumerate(titles): print(i, t[:70])
        for i in [1,9,10,11,13,34]:
            await pg.evaluate(f"show({i})"); await pg.wait_for_timeout(250)
            for _ in range(8): await pg.evaluate("step(1)") if False else None
            await pg.screenshot(path=f"shots/t{i}.png")
        print(errs); await b.close()
asyncio.run(main())
