# U4-L12 explorer (J's shared points finder) and J's Venn sorter extension: no page errors; challenges tick off when the clicked point is right
import asyncio, os
from playwright.async_api import async_playwright
async def main():
    os.makedirs("/tmp/shots/u4-l12", exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u4-l12.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(900)
        SL = "#stage .slide.active "
        card = lambda: pg.inner_text(SL + ".ex12-card")
        async def click(x, y):
            X, Y = await pg.evaluate("""([x, y]) => { const s = document.querySelector('#stage .slide.active .ex12-g svg'), r = s.getBoundingClientRect(), px = s.viewBox.baseVal.width, k = r.width / px, iw = px - 52;
              return [r.left + (26 + ((x + 2) / 10) * iw) * k, r.top + (px - 26 - ((y + 3) / 10) * iw) * k]; }""", [x, y])
            await pg.mouse.click(X, Y); await pg.wait_for_timeout(300)
        async def nxt(): await pg.click(SL + '[data-act="next"]'); await pg.wait_for_timeout(300)
        print("start:", (await card()).replace("\n", " | ")[:120])
        await click(1, 1); print("(1, 1) wrong for A only:", (await card()).replace("\n", " | ")[:120], "|", (await pg.inner_text(SL + "[data-work]")).replace("\n", " ")[:120])
        await click(0, -2); print("(0, −2):", (await card()).replace("\n", " | ")[:120]); await nxt()
        await click(7, 0); print("(7, 0):", (await card()).replace("\n", " | ")[:120]); await nxt()
        await click(3, 4); print("(3, 4):", (await card()).replace("\n", " | ")[:120], "|", (await pg.inner_text(SL + "[data-work]")).replace("\n", " ")[:140]); await nxt()
        await pg.select_option(SL + "[data-b]", "par"); await pg.wait_for_timeout(300); await click(0, -2); await click(0, 3); print("parallel:", (await card()).replace("\n", " | ")[:140]); await nxt()
        await pg.select_option(SL + "[data-b]", "xax"); await pg.wait_for_timeout(300); await click(1, 0); print("x-axis (1, 0):", (await card()).replace("\n", " | ")[:140])
        await pg.screenshot(path="/tmp/shots/u4-l12/ex1.png")
        # student page: tabs, J's Venn sorter extension, Draw graphs
        pg = await b.new_page(viewport={"width": 1440, "height": 900}); pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u4-l12.html#teacher"); await pg.wait_for_timeout(1000)
        await pg.click("button:has-text('Student: work')"); await pg.wait_for_timeout(1200)
        await pg.click("button:has-text(\"I'm the teacher\")"); await pg.wait_for_timeout(400)
        await pg.fill('#student input[placeholder="Teacher key"]', "owl12345"); await pg.press('#student input[placeholder="Teacher key"]', "Enter"); await pg.wait_for_timeout(1500)
        tabs = await pg.eval_on_selector_all("#student .tabs button", "bs => bs.map(b => b.dataset.sec)"); print("tabs:", tabs)
        await pg.click('#student .tabs button[data-sec="ext"]'); await pg.wait_for_timeout(1000)
        for lv in ["Easy", "Medium", "Hard"]:
            await pg.click(f'#secs .ext .tierpick button:has-text("{lv}")'); await pg.wait_for_timeout(300)
            qtxt = (await pg.inner_text("#secs .ext [data-q]")).replace("\n", " ")
            # answer it from the working (Show working gives the region), then press the right button
            await pg.click("#secs .ext [data-work]"); await pg.wait_for_timeout(200)
            w = (await pg.inner_text("#secs .ext [data-w]")).replace("\n", " | ")
            print(lv, "q:", qtxt[:40], "| working:", w[:200])
        await pg.click("#secs .ext [data-new]"); await pg.wait_for_timeout(300)
        r = await pg.evaluate("() => { const L = EXT; return null; }")
        await pg.click('#secs .ext [data-r="mid"]'); await pg.wait_for_timeout(200)
        print("score:", (await pg.inner_text("#secs .ext [data-score]")), "| fb:", (await pg.inner_text("#secs .ext .fb")))
        await pg.screenshot(path="/tmp/shots/u4-l12/ext.png")
        await pg.click('#student .tabs button[data-sec="draw"]'); await pg.wait_for_timeout(1200); print("draw:", (await pg.inner_text("#secs")).replace("\n", " | ")[:160])
        print("errors:", errs); await b.close()
asyncio.run(main())
