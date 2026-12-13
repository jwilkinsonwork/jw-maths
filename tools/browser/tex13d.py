import asyncio
from playwright.async_api import async_playwright
GX, GY, S = 32, 26, 32
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u13-l4.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(700)
        SL = "#stage .slide.active "
        async def X(gx, gy):  # grid units → screen
            return tuple(await pg.evaluate("([x,y])=>{const s=document.querySelector('#stage .slide.active [data-svg]'),m=s.getScreenCTM(),p=s.createSVGPoint();p.x=x;p.y=y;const q=p.matrixTransform(m);return [q.x,q.y]}", [GX + gx * S, GY + gy * S]))
        async def drag(a, b2):
            await pg.mouse.move(*(await X(*a))); await pg.mouse.down()
            for k in range(1, 9): await pg.mouse.move(*(await X(a[0] + (b2[0] - a[0]) * k / 8, a[1] + (b2[1] - a[1]) * k / 8)))
            await pg.mouse.up(); await pg.wait_for_timeout(80)
        fb = lambda: pg.inner_text(SL + "[data-fb]"); rd = lambda: pg.inner_text(SL + "[data-read]"); nxt = lambda: pg.click(SL + '[data-b="next"]')
        dis = lambda: pg.evaluate("document.querySelector('#stage .slide.active [data-b=\"next\"]').disabled")
        # 1: a 5 by 4 first (wrong), then fix to 6 by 4
        await drag((2.5, 2.5), (6.5, 5.5)); print("1a:", (await fb())[:90], await dis())
        await pg.click(SL + '[data-b="clear"]'); await drag((2.5, 2.5), (7.5, 5.5)); print("1:", (await fb())[:90], "|", (await rd()).replace("\n", " "), await dis()); await nxt()
        # 2: add a 3 by 4 rectangle on top of the left end → L
        await drag((2.5, 0.5), (4.5, 1.5)); print("2:", (await fb())[:200].replace("\n", " "), await dis()); await nxt()
        # 3: missing sides: L is x 2..8, y 0..6: notch runs: horizontal y=2 from 5..8 (3), vertical x=5 from 0..2 (2)
        print("ask shown:", await pg.is_visible(SL + "[data-ask]"))
        svgtxt = await pg.evaluate("[...document.querySelectorAll('#stage .slide.active [data-svg] text')].map(t=>t.textContent).join(' ')"); print("labels:", svgtxt)
        await drag((9.5, 8.5), (10.5, 9.5)); print("locked:", (await fb())[:60])
        await pg.fill(SL + '[data-m="h"]', "3"); await pg.fill(SL + '[data-m="v"]', "1"); await pg.click(SL + '[data-b="chk"]'); print("3a:", (await fb())[:120])
        await pg.fill(SL + '[data-m="v"]', "2"); await pg.click(SL + '[data-b="chk"]'); print("3:", (await fb())[:200], await dis()); await nxt()
        # 4: semicircle on the bottom edge y=6 from x 2..6 (bulges down)
        await drag((2, 6), (6, 6)); print("4:", (await fb())[:220], "|", (await rd()).replace("\n", " "))
        await pg.screenshot(path="/tmp/shots/u13-l4/explore4.png"); await nxt()
        # 5: cut a semicircle from the left edge x=2 from y 1..3? Cell rows 0..5 at x 2..4; left edge x=2, y 2..4 diameter 2 → radius 1 into x 2..3 ✓
        await drag((2, 0), (2, 5)); print("5 too big?:", (await fb())[:100])
        await drag((2, 2), (2, 4)); print("5:", (await fb())[:260], "|", (await rd()).replace("\n", " "))
        await pg.screenshot(path="/tmp/shots/u13-l4/explore5.png"); await nxt()
        print("free:", (await fb())[:80])
        # free: remove the cut semicircle by tapping in it with Remove
        await pg.click(SL + '[data-tool="rem"]'); await pg.mouse.click(*(await X(2.4, 3))); await pg.wait_for_timeout(80); print("after remove:", (await rd()).replace("\n", " "))
        # erase squares under the stuck-on semicircle's edge → semicircle should be dropped
        await drag((2.5, 5.5), (3.5, 5.5)); print("drop:", (await fb())[:90], "|", (await rd()).replace("\n", " "))
        print("errors:", errs); await b.close()
asyncio.run(main())
