import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u1-l1.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(700)
        SL = "#stage .slide.active "
        r = pg.locator(SL + '[data-g] [data-n="6"]'); print(await r.bounding_box()); print(await pg.locator(SL + "[data-g]").bounding_box())
        pg.on('console', lambda m: print('CON', m.text)); await pg.evaluate("""() => { const s = document.querySelector('#stage .slide.active [data-g]'); s.addEventListener('pointerdown', (e) => console.log('pd', e.clientX, e.clientY, e.target.tagName, JSON.stringify(e.target.dataset)), true); }"""); await r.click(); print(await pg.inner_text(SL + "[data-read]"))
        await b.close()
asyncio.run(main())
