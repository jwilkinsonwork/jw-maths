import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u14-l1.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(700)
        SL = "#stage .slide.active "
        fb = lambda: pg.inner_text(SL + "[data-fb]"); nxt = lambda: pg.click(SL + '[data-b="next"]')
        async def targets(attr):
            return await pg.evaluate(f"[...document.querySelectorAll('#stage .slide.active [data-svg] [{attr}]')].map(e=>{{const r=e.getBoundingClientRect();return [e.getAttribute('{attr}'),r.x+r.width/2,r.y+r.height/2]}})")
        async def tap_all(attr, marked):
            for k, x, y in await targets(attr):
                if k in marked: continue
                if attr == "data-f":
                    # click a point inside the face: the bbox centre is inside for convex faces
                    pass
                await pg.mouse.click(x, y); marked.add(k); await pg.wait_for_timeout(30)
        async def rotate(dx, dy):
            box = await pg.locator(SL + "[data-svg]").bounding_box(); cx, cy = box["x"] + 60, box["y"] + 40
            await pg.mouse.move(cx, cy); await pg.mouse.down()
            for k in range(1, 11): await pg.mouse.move(cx + dx * k / 10, cy + dy * k / 10)
            await pg.mouse.up(); await pg.wait_for_timeout(50)
        m = set()
        await tap_all("data-f", m); await rotate(300, 0); await tap_all("data-f", m); await rotate(0, -200); await tap_all("data-f", m)
        print("1:", (await fb())[:100]); await nxt()
        m = set(); await tap_all("data-e", m); print("2:", (await fb())[:100]); await nxt()
        m = set(); await tap_all("data-v", m); print("3:", (await fb())[:100]); await pg.screenshot(path="/tmp/shots/u14-l1/ex3.png"); await nxt()
        await pg.fill(SL + '[data-a="f"]', "5"); await pg.fill(SL + '[data-a="e"]', "9"); await pg.fill(SL + '[data-a="v"]', "6"); await pg.click(SL + '[data-b="chk"]'); print("4:", (await fb())[:100]); await nxt()
        await pg.fill(SL + '[data-a="c"]', "2"); await pg.fill(SL + '[data-a="p"]', "2"); await pg.fill(SL + '[data-a="h"]', "18"); await pg.click(SL + '[data-b="chk"]'); print("5:", (await fb())[:120])
        await pg.screenshot(path="/tmp/shots/u14-l1/ex5.png"); await nxt(); print("free:", (await fb())[:60])
        await pg.select_option(SL + "[data-sol]", "pentpy"); print("free sel ok")
        print("errors:", errs); await b.close()
asyncio.run(main())
