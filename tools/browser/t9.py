import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg=await b.new_page(viewport={"width":1400,"height":860}, has_touch=True); errs=[]
        pg.on("pageerror",lambda e:errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
        await pg.goto("file:///home/claude/web/out_l10.html"); await pg.wait_for_timeout(900)
        await pg.click("text=Teacher: present"); await pg.wait_for_timeout(300)
        idx=await pg.evaluate("[...document.querySelectorAll('.slide')].findIndex(s=>s.querySelector('[data-buildup]'))")
        await pg.evaluate(f"show({idx})"); await pg.wait_for_timeout(400)
        n = lambda: pg.input_value('#goto')
        print('on slide', await n())
        svg = pg.locator('[data-buildup] .bu-card').first.locator('svg.bu-svg'); bb = await svg.bounding_box()
        await pg.touchscreen.tap(bb['x']+bb['width']/2, bb['y']+bb['height']/2); await pg.wait_for_timeout(400)
        await pg.mouse.click(bb['x']+30, bb['y']+30); await pg.wait_for_timeout(400)
        await pg.mouse.click(700, 160); await pg.wait_for_timeout(400)
        print('after taps on graph, card and title:', await n())
        await pg.evaluate(f"show({idx+1})"); await pg.wait_for_timeout(400); await pg.mouse.click(700, 400); await pg.wait_for_timeout(400)
        print('slide 8 tapped ->', await n()); print(errs); await b.close()
asyncio.run(main())
