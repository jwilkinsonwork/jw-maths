# U4-L11 explorer (J's two-point and real-life explorer) and the Temple Escape game tab: no page errors; challenges tick off when the line is right
import asyncio, os
from playwright.async_api import async_playwright
async def main():
    os.makedirs("/tmp/shots/u4-l11", exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u4-l11.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(900)
        SL = "#stage .slide.active "
        card = lambda: pg.inner_text(SL + ".ex11-card")
        async def at(x, y):
            return await pg.evaluate("""([x, y]) => { const s = document.querySelector('#stage .slide.active .ex11-g svg'), r = s.getBoundingClientRect(), px = s.viewBox.baseVal.width, k = r.width / px, iw = px - 52;
              return [r.left + (26 + ((x + 5) / 10) * iw) * k, r.top + (px - 26 - ((y + 5) / 10) * iw) * k]; }""", [x, y])
        async def move(a, z):
            A = await at(*a); Z = await at(*z)
            await pg.mouse.move(*A); await pg.mouse.down(); await pg.mouse.move(*Z, steps=6); await pg.mouse.up(); await pg.wait_for_timeout(300)
        print("start:", (await card()).replace("\n", " | ")[:140])
        await move((-2, -1), (0, 3)); print("P→(0,3):", (await card()).replace("\n", " | ")[:140], "|", (await pg.inner_text(SL + "[data-eq]")).strip())
        await pg.click(SL + '[data-act="next"]'); await pg.wait_for_timeout(300)
        await move((0, 3), (-2, -1)); await move((2, 3), (-2, 3)); print("x = −2:", (await card()).replace("\n", " | ")[:140], "|", (await pg.inner_text(SL + "[data-read]")).replace("\n", " ")[:120])
        await pg.screenshot(path="/tmp/shots/u4-l11/ex1.png")
        await pg.click(SL + '[data-tab="2"]'); await pg.wait_for_timeout(400)
        await pg.eval_on_selector(SL + "[data-c]", "e => { e.value = 20; e.dispatchEvent(new Event('input')); }"); await pg.eval_on_selector(SL + "[data-m]", "e => { e.value = 0; e.dispatchEvent(new Event('input')); }"); await pg.wait_for_timeout(300)
        print("flat £20:", (await card()).replace("\n", " | ")[:140], "|", (await pg.inner_text(SL + "[data-cmp]")).replace("\n", " ")[:160])
        await pg.screenshot(path="/tmp/shots/u4-l11/ex2.png")
        # the game, in student mode
        pg = await b.new_page(viewport={"width": 1440, "height": 900}); pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u4-l11.html#teacher"); await pg.wait_for_timeout(1000)
        await pg.click("button:has-text('Student: work')"); await pg.wait_for_timeout(1200)
        await pg.click("button:has-text(\"I'm the teacher\")"); await pg.wait_for_timeout(400)
        await pg.fill('#student input[placeholder="Teacher key"]', "owl12345"); await pg.press('#student input[placeholder="Teacher key"]', "Enter"); await pg.wait_for_timeout(1500)
        tabs = await pg.eval_on_selector_all("#student .tabs button", "bs => bs.map(b => b.dataset.sec)"); print("tabs:", tabs)
        await pg.click('#student .tabs button[data-sec="game"]'); await pg.wait_for_timeout(2500)
        print("game:", (await pg.inner_text("#secs")).replace("\n", " | ")[:260]); await pg.screenshot(path="/tmp/shots/u4-l11/game.png")
        st = pg.locator("#secs button:has-text('Start'), #secs button:has-text('Play')")
        if await st.count(): await st.first.click(); await pg.wait_for_timeout(4000); print("playing:", (await pg.inner_text("#secs")).replace("\n", " | ")[:300]); await pg.screenshot(path="/tmp/shots/u4-l11/game2.png")
        if "draw" in tabs:
            await pg.click('#student .tabs button[data-sec="draw"]'); await pg.wait_for_timeout(1200); print("draw:", (await pg.inner_text("#secs")).replace("\n", " | ")[:200])
        print("errors:", errs); await b.close()
asyncio.run(main())
