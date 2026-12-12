import asyncio, io
from PIL import Image
from playwright.async_api import async_playwright
exec(open("/tmp/bu/tgrid.py").read().split("async def main")[0])
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        Z = await (await ctxk(b, viewport={"width": 1280, "height": 860})).new_page(); Z.on("pageerror", lambda x: errs.append("Z " + str(x)[:150]))
        await Z.goto(URL + "#student-donow"); await Z.wait_for_timeout(700)
        bar = Z.locator("#livebar"); await bar.locator("input").nth(0).fill("Zoe Brown"); await bar.locator("input").nth(1).fill("8X2"); await bar.locator("button").first.click(); await Z.wait_for_timeout(400)
        await chk(Z, "dn1", "7000"); await asyncio.sleep(2)
        T = await (await ctxk(b, viewport={"width": 3840, "height": 2160})).new_page(); T.on("pageerror", lambda x: errs.append("T " + str(x)[:150]))
        await T.goto(URL + "#teacher"); await T.wait_for_timeout(1000)
        await T.click("#setBtn"); await T.wait_for_timeout(200); await T.click('[data-a="live"]'); await asyncio.sleep(4)
        await T.screenshot(path="/tmp/bu/z_live_4k.png")
        await T.click(".lv-h [data-mon]"); await asyncio.sleep(4); await T.click('[data-view="grid"]'); await asyncio.sleep(1.5)
        await T.screenshot(path="/tmp/bu/z_grid_4k.png")
        await T.click('.gv-t [data-gk="dn1"]'); await asyncio.sleep(3); await T.click('.gv-side [data-anbq]'); await asyncio.sleep(2.5)
        ink = T.locator(".anb-ink, .anb canvas").first; bb = await ink.bounding_box(); print("board canvas on screen:", {k: round(v) for k, v in bb.items()})
        x0, y0 = bb["x"] + 400, bb["y"] + 300
        await T.mouse.move(x0, y0); await T.mouse.down(); await T.mouse.move(x0 + 200, y0 + 150, steps=8); await T.mouse.move(x0 + 400, y0 + 300, steps=8); await T.mouse.up(); await asyncio.sleep(0.4)
        await T.screenshot(path="/tmp/bu/z_board_4k.png")
        img = Image.open(io.BytesIO(await T.screenshot(clip={"x": x0 + 200 - 4, "y": y0 + 150 - 4, "width": 8, "height": 8}))).convert("RGB")
        print("board pen pixel at the middle of the stroke (red = right place):", img.getpixel((4, 4)))
        print("no sideways scroll:", await T.evaluate("document.documentElement.scrollWidth <= innerWidth + 2"), "| zoom", await T.evaluate("pageZoom()"))
        print("errors:", errs[:6]); await b.close()
asyncio.run(main())
