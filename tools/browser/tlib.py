import asyncio
exec(open("/tmp/bu/tall.py").read().split("async def main")[0])
H2 = "http://localhost:8787/page/wraplib.html"
U5 = "Year 8 · Accuracy and estimation"
async def main():
    post({"t": "authoff", "on": True}); post({"t": "classes", "key": "owl", "classes": {"8T/IB MA1": ["Ella-Mae Lawson-Fuller", "Nia Cole"], "8U/IB MA2": ["Sam Patel"]}})
    seed = [{"id": f"U5-L{i}", "title": "t", "unit": U5, "year": "8", "classes": "8T/IB MA1, 8U/IB MA2"} for i in range(1, 9)] + [{"id": "U6-L1", "title": "Parts and Wholes", "unit": U5, "year": "8"}] + [{"id": f"U7-L{i}", "title": "x", "unit": "Year 8 · Real-life graphs", "year": "8"} for i in range(1, 5)]
    print("seed:", post({"t": "links", "key": "owl", "links": seed})["ok"])
    codes = {r["cls"] + "|" + r["name"]: r["code"] for r in get("t=codes&key=owl")["rows"]}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        T = await (await b.new_context(viewport={"width": 1366, "height": 900})).new_page(); T.on("pageerror", lambda e: errs.append(str(e)))
        await T.goto(H2); await asyncio.sleep(1); G = T.frames[1]; await until(G, "!!document.querySelector('[data-teach]')"); await G.click("[data-teach]")
        await until(G, "!!document.querySelector('#tu')"); await G.fill("#tu", "jwilkinson"); await G.fill("#tk", "owl"); await G.click("[data-go]")
        await until(G, "!!document.querySelector('.stabs')"); await G.click(".stabs button:has-text('Lessons')"); await until(G, "!!document.querySelector('.lib-unit')")
        units = await G.evaluate("[...document.querySelectorAll('.lib-unit .lu-tog')].map(b=>b.innerText.replace(/\\s+/g,' ').trim())"); print("units:", units)
        await T.screenshot(path="/tmp/shots/lib1.png")
        # open Ratio review: is U6-L1 there?
        ratio = G.locator(".lib-unit", has_text="Ratio review"); await ratio.locator("[data-utog]").click()
        print("ratio lessons:", await ratio.evaluate("e=>[...e.querySelectorAll('.li-row')].map(r=>r.dataset.l+(r.classList.contains('on')?'+':'-'))"))
        # show all of Univariate data
        uni = G.locator(".lib-unit", has_text="Univariate data"); await uni.locator("[data-utog]").click(); await uni.locator("[data-uall='1']").click()
        print("note:", await G.inner_text("[data-note]"))
        await T.screenshot(path="/tmp/shots/lib2.png")
        # hide U5-L3 (open its unit first)
        acc = G.locator(".lib-unit", has_text="Accuracy and estimation"); await acc.locator("[data-utog]").click()
        await acc.locator("[data-l='u5-l3'] .sw").click()
        # drag the Univariate unit to the top
        g = G.locator(".lib-unit", has_text="Univariate data").locator("[data-ugrip]"); box = await g.bounding_box()
        top = await G.locator(".lib-unit").first.bounding_box(); off = await T.locator("#f").bounding_box()
        await g.scroll_into_view_if_needed(); box = await g.bounding_box(); top = await G.locator(".lib-unit").first.bounding_box(); await T.mouse.move(box["x"] + box["width"]/2, box["y"] + box["height"]/2); await T.mouse.down(); await asyncio.sleep(0.1); box = await g.bounding_box(); top = await G.locator(".lib-unit").first.bounding_box()
        for k in range(1, 11): await T.mouse.move(box["x"] + 5, box["y"] + (top["y"] - box["y"] - 5) * k / 10); await asyncio.sleep(0.03)
        await T.mouse.up(); await asyncio.sleep(0.3)
        units = await G.evaluate("[...document.querySelectorAll('.lib-unit .lu-tog b')].map(b=>b.innerText)"); print("after drag:", units)
        # keyboard: move U9-L2 above U9-L1
        uni = G.locator(".lib-unit", has_text="Univariate data")
        if not await uni.evaluate("e=>e.classList.contains('is-open')"): await uni.locator("[data-utog]").click()
        await uni.locator("[data-l='u9-l2'] [data-lgrip]").focus(); await T.keyboard.press("ArrowUp"); await asyncio.sleep(0.3)
        print("U9 order:", (await G.evaluate("[...document.querySelectorAll('.lib-unit')].find(e=>e.innerText.includes('Univariate')).querySelectorAll('.li-row')".replace("querySelectorAll('.li-row')", "querySelectorAll('.li-row')]") if False else "[...[...document.querySelectorAll('.lib-unit')].find(e=>e.innerText.includes('Univariate')).querySelectorAll('.li-row')].map(r=>r.dataset.l)"))[:4],
              "focused:", await G.evaluate("document.activeElement && document.activeElement.closest('[data-l]') && document.activeElement.closest('[data-l]').dataset.l"))
        # per-lesson class: U9-L1 only for 8T
        await uni.locator("[data-l='u9-l1'] [data-lmore]").click(); await uni.locator("[data-l='u9-l1'] [data-lcls='8T/IB MA1']").click()
        await T.screenshot(path="/tmp/shots/lib3.png")
        await G.click("[data-save]"); await asyncio.sleep(1.5); print("saved:", await G.inner_text("[data-note]"))
        L = get("t=links")["links"]; print("saved rows:", len(L), "first:", [x["id"] for x in L[:3]], "hidden:", [x["id"] for x in L if x.get("hide")][:6], "u6:", [x["unit"] for x in L if x["id"] == "U6-L1"], "u9l1 classes:", [x.get("classes") for x in L if x["id"] == "U9-L1"])
        await T.screenshot(path="/tmp/shots/lib4.png", full_page=True)
        # teach tab order
        await G.click(".stabs button:has-text('Teach')"); await until(G, "!!document.querySelector('[data-teachit]')")
        print("teach units:", await G.evaluate("[...document.querySelectorAll('[data-tl] h2')].map(h=>h.innerText)"))
        for sid in ("8T/IB MA1|Lawson-Fuller, Ella-Mae", "8U/IB MA2|Patel, Sam"):
            cls, nm = sid.split("|"); S = await (await b.new_context(viewport={"width": 1280, "height": 860})).new_page(); S.on("pageerror", lambda e: errs.append(str(e)))
            await S.goto(H2); await asyncio.sleep(1); F = S.frames[1]; await until(F, "!!document.querySelector('#hC:not([disabled])')")
            await F.select_option("#hC", cls); await F.select_option("#hN", nm); await F.fill("#hK", codes[sid]); await F.click("[data-go]"); await until(F, "!!document.querySelector('.latest, .msg, .unit')")
            seen = await F.evaluate("[...new Set([...document.querySelectorAll('[data-open]')].map(b=>b.dataset.open))]")
            print(cls, "sees", len(seen), ":", seen[:6], "U5-L3?", "U5-L3" in seen, "U9-L1?", "U9-L1" in seen)
            print("  units:", await F.evaluate("[...document.querySelectorAll('details.unit h3')].map(h=>h.innerText)"))
            if cls.startswith("8T"): await S.screenshot(path="/tmp/shots/lib_student.png", full_page=True)
        print("errors:", errs); await b.close()
asyncio.run(main())
