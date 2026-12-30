# U3-L2 explorer: the guided steps, free play and dragging the point
import asyncio, os
from playwright.async_api import async_playwright
async def main():
    os.makedirs("/tmp/shots/u3-l2", exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u3-l2.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(700)
        SL = "#stage .slide.active "
        fb = lambda: pg.inner_text(SL + "[data-fb]")
        async def test(v):
            await pg.eval_on_selector(SL + "[data-v]", "(el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); }", str(v))
            await pg.click(SL + '[data-b2="test"]')
        nxt_disabled = lambda: pg.eval_on_selector(SL + '[data-b2="next"]', "b => b.disabled")
        print("ineq:", await pg.inner_text(SL + "[data-ineq]"), "|", await pg.inner_text(SL + "[data-calc]"))
        for v in (5, 0, 2): await test(v)
        print("1 after 3 tests, next disabled:", await nxt_disabled(), "|", (await fb())[:90])
        await test(3); print("1 boundary:", (await fb())[:220]); print("   next disabled:", await nxt_disabled())
        await pg.screenshot(path="/tmp/shots/u3-l2/ex1.png"); await pg.click(SL + '[data-b2="next"]')
        for v in (0, 6, 2, 4): await test(v)
        print("2:", (await fb())[:200]); await pg.click(SL + '[data-b2="next"]')
        for v in (6, 0, 2, 4): await test(v)
        print("3:", (await fb())[:200]); await pg.screenshot(path="/tmp/shots/u3-l2/ex3.png"); await pg.click(SL + '[data-b2="next"]')
        for v in (0, 4, 1, 2.5): await test(v)
        print("4:", (await fb())[:220]); await pg.click(SL + '[data-b2="next"]')
        box = await pg.locator(SL + "[data-g]").bounding_box(); await pg.mouse.click(box["x"] + box["width"] * 0.75, box["y"] + box["height"] * 0.5)
        print("drag value:", await pg.input_value(SL + "[data-v]"))
        for i in range(5):
            await pg.click(SL + '[data-b2="new"]'); print("free:", await pg.inner_text(SL + "[data-ineq]"), "|", await pg.inner_text(SL + "[data-calc]"))
        await pg.click(SL + '[data-b2="show"]'); print("show:", (await fb())[:160])
        await pg.screenshot(path="/tmp/shots/u3-l2/ex5.png"); print("errors:", errs); await b.close()
asyncio.run(main())
