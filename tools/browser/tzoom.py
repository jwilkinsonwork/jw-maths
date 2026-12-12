import asyncio
from playwright.async_api import async_playwright
exec(open("/tmp/bu/tgrid.py").read().split("async def main")[0])
# 4K classroom screen at 100% scaling, and a normal laptop for comparison
async def shot(pg, name): await pg.screenshot(path=f"/tmp/bu/z_{name}.png")
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        for W, H, tag in []:
            S = await (await ctxk(b, viewport={"width": W, "height": H})).new_page(); S.on("pageerror", lambda x: errs.append(str(x)[:160]))
            await S.goto(URL + "#teacher"); await S.wait_for_timeout(1200)
            z = await S.evaluate("pageZoom()"); print(tag, "zoom", z, "| no sideways scroll:", await S.evaluate("document.documentElement.scrollWidth <= innerWidth + 2"))
            await shot(S, f"slides_{tag}")
            await S.click("#mStudent"); await S.wait_for_timeout(800); await shot(S, f"pupil_{tag}")
            print(tag, "pupil column on screen px:", await S.evaluate("Math.round(document.getElementById('student').getBoundingClientRect().width)"))
            # the notepad pen: draw a stroke in the middle of the canvas and check it lands where the mouse went
            btn = S.locator('#student .q[data-key="dn1"] [data-np]').first
            if await btn.count():
                await btn.click(); await S.wait_for_timeout(600)
                cv = S.locator(".np-ov canvas").last; bb = await cv.bounding_box()
                x0, y0 = bb["x"] + bb["width"] * 0.3, bb["y"] + 120; x1 = x0 + 300
                await S.mouse.move(x0, y0); await S.mouse.down(); await S.mouse.move(x0 + 150, y0, steps=6); await S.mouse.move(x1, y0, steps=6); await S.mouse.up(); await S.wait_for_timeout(300)
                await shot(S, f"np_{tag}")
                # read the pixel colour at the middle of the stroke on screen
                img = await S.screenshot(clip={"x": x0 + 150 - 3, "y": y0 - 3, "width": 6, "height": 6})
                from PIL import Image; import io
                px = Image.open(io.BytesIO(img)).convert("RGB").getpixel((3, 3)); print(tag, "notepad pen pixel under cursor (dark = ink):", px)
                await S.keyboard.press("Escape"); await S.evaluate("document.querySelectorAll('.np-ov').forEach(x=>x.remove())")
            await S.close()
        # home sign-in page
        for W, H, tag in [(3840, 2160, "4k"), (1366, 768, "laptop")]:
            S = await (await b.new_context(viewport={"width": W, "height": H})).new_page(); S.on("pageerror", lambda x: errs.append("home " + str(x)[:160]))
            await S.goto("http://localhost:8787/page/" + "wraph.html"); await S.wait_for_timeout(1000); [await asyncio.sleep(0.5) for _ in range(20) if len(S.frames) < 2]; await asyncio.sleep(3)
            for F in S.frames:
                try: print(tag, "frame", F.url[:50], "zoom", await F.evaluate("window.pageZoom ? pageZoom() : 'none'"), "| sideways scroll ok:", await F.evaluate("document.documentElement.scrollWidth <= innerWidth + 2"))
                except Exception as e: pass
            await shot(S, f"home_{tag}"); await S.close()
        print("errors:", errs[:6]); await b.close()
asyncio.run(main())
