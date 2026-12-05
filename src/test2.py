import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg = await b.new_page(viewport={"width":1280,"height":800})
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
        await pg.goto("file:///home/claude/web/out_l9.html"); await pg.wait_for_timeout(800)
        await pg.evaluate("show(4)"); await pg.wait_for_timeout(500)
        cv = await pg.query_selector(".slide.active canvas")
        r = await cv.bounding_box(); ow = await pg.evaluate("document.querySelector('.slide.active canvas').offsetWidth")
        k = r["width"]/ow; pad = round(ow*0.06)
        def scr(x,y):
            px = pad + (x+10)/20*(ow-2*pad); py = ow - pad - (y+10)/20*(ow-2*pad)
            return r["x"]+px*k, r["y"]+py*k
        print("before:", (await pg.inner_text(".slide.active .status")).replace("\n"," "))
        x0,y0 = scr(2,0); x1,y1 = scr(4,-1)
        await pg.mouse.move(x0,y0); await pg.mouse.down(); await pg.mouse.move(x1,y1, steps=8); await pg.mouse.up()
        await pg.wait_for_timeout(200)
        print("after drag B end to (4,-1):", (await pg.inner_text(".slide.active .status")).replace("\n"," "))
        await pg.click(".slide.active [data-act=turn]"); await pg.wait_for_timeout(1200)
        print("after turn:", (await pg.inner_text(".slide.active .status")).replace("\n"," "))
        await b.close()
asyncio.run(main())
