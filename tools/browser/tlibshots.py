import asyncio
exec(open("/tmp/bu/tall.py").read().split("async def main")[0])
H2 = "http://localhost:8787/page/wraplib.html"
U5 = "Year 8 · Accuracy and estimation"
async def main():
    post({"t": "classes", "key": "owl", "classes": {"8T/IB MA1": ["Ella-Mae Lawson-Fuller"], "8U/IB MA2": ["Sam Patel"]}})
    seed = [{"id": f"U5-L{i}", "title": "t", "unit": U5, "year": "8"} for i in range(1, 9)] + [{"id": "U6-L1", "title": "Parts and Wholes", "unit": U5, "year": "8"}] + [{"id": f"U7-L{i}", "title": "x", "unit": "Year 8 · Real-life graphs", "year": "8"} for i in range(1, 5)]
    post({"t": "links", "key": "owl", "links": seed})
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        T = await (await b.new_context(viewport={"width": 1366, "height": 860})).new_page()
        await T.goto(H2); await asyncio.sleep(1); G = T.frames[1]; await until(G, "!!document.querySelector('[data-teach]')"); await G.click("[data-teach]")
        await until(G, "!!document.querySelector('#tu')"); await G.fill("#tu", "jwilkinson"); await G.fill("#tk", "owl"); await G.click("[data-go]")
        await until(G, "!!document.querySelector('.stabs')"); await G.click(".stabs button:has-text('Lessons')"); await until(G, "!!document.querySelector('.lib-unit')")
        await G.evaluate("scrollTo(0,0)"); await T.screenshot(path="/tmp/shots/m1_overview.png")
        uni = G.locator(".lib-unit", has_text="Univariate data"); await uni.locator("[data-utog]").click(); await uni.locator("[data-uall='1']").click(); await asyncio.sleep(0.3)
        await uni.locator("[data-l='u9-l5'] .sw").click(); await asyncio.sleep(0.3)
        await uni.scroll_into_view_if_needed(); await G.evaluate("document.querySelector('.lib-unit:last-child').scrollIntoView({block:'start'}); scrollBy(0,-80)"); await T.screenshot(path="/tmp/shots/m2_unit_open.png")
        await uni.locator("[data-l='u9-l2'] [data-lmore]").click(); await uni.locator("[data-l='u9-l2'] [data-lcls='8T/IB MA1']").click(); await asyncio.sleep(0.3)
        await G.evaluate("document.querySelector('[data-l=u9-l2]').scrollIntoView({block:'center'})"); await T.screenshot(path="/tmp/shots/m3_lesson_settings.png")
        await G.click("[data-xall='0']"); await G.evaluate("scrollTo(0,0)"); await asyncio.sleep(0.2)
        g = G.locator(".lib-unit", has_text="Univariate data").locator("[data-ugrip]"); box = await g.bounding_box(); top = await G.locator(".lib-unit").first.bounding_box()
        await T.mouse.move(box["x"] + 10, box["y"] + 10); await T.mouse.down()
        for k in range(1, 7): await T.mouse.move(box["x"] + 10, box["y"] + 10 + (top["y"] + 60 - box["y"]) * k / 6); await asyncio.sleep(0.05)
        await T.screenshot(path="/tmp/shots/m4_dragging.png"); await T.mouse.up(); await asyncio.sleep(0.4)
        await T.screenshot(path="/tmp/shots/m5_after_drag.png")
        await b.close()
asyncio.run(main())
