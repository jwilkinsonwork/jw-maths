import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1280, "height": 900}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto("file:///home/claude/web/out_u5-l8.html#student-p1"); await pg.wait_for_timeout(1500)
        await pg.evaluate("document.querySelector('#student').classList.remove('gated')"); await pg.click('[data-sec="p1"]'); await pg.wait_for_timeout(600)
        el = pg.locator('#secs .q.ido-ex').first; await el.scroll_into_view_if_needed(); await pg.wait_for_timeout(300)
        box = await el.bounding_box(); await pg.screenshot(path="/tmp/shots/l8_wedo.png", clip={"x": 0, "y": max(0, box["y"] - 10), "width": 1280, "height": 820})
        print("errors:", errs); await b.close()
asyncio.run(main())
