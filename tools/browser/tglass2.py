import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900}, device_scale_factor=2)
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u14-l2.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(700)
        SL = "#stage .slide.active "
        await pg.evaluate(f"(()=>{{const s=document.querySelector('{SL}[data-t]'); s.value=85; s.dispatchEvent(new Event('input'));}})()"); await pg.wait_for_timeout(200)
        await pg.locator(SL + "[data-solid]").screenshot(path="/tmp/shots/g5.png")
        print((await pg.locator(SL + "[data-solid]").inner_html())[:600])
        await b.close()
asyncio.run(main())
