# U4-L10 explorer (J's y = mx + c explorer: six self-checking challenges) and the Laser Line game tab: no page errors; challenges tick off when the typed line is right
import asyncio, os
from playwright.async_api import async_playwright
async def main():
    os.makedirs("/tmp/shots/u4-l10", exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u4-l10.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(900)
        SL = "#stage .slide.active "
        card = lambda: pg.inner_text(SL + ".ex10-card")
        async def typed(s): await pg.fill(SL + "input[data-type]", s); await pg.click(SL + '[data-act="draw"]'); await pg.wait_for_timeout(250)
        print("start:", (await card()).replace("\n", " | ")[:160])
        for s in ["y = 2x - 1", "y = 3x - 1"]: await typed(s); print(s, "→", (await card()).replace("\n", " | ")[:160])
        await pg.screenshot(path="/tmp/shots/u4-l10/ex1.png")
        # the game, in student mode
        pg = await b.new_page(viewport={"width": 1440, "height": 900}); pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u4-l10.html#teacher"); await pg.wait_for_timeout(1000)
        await pg.click("button:has-text('Student: work')"); await pg.wait_for_timeout(1200)
        await pg.click("button:has-text(\"I'm the teacher\")"); await pg.wait_for_timeout(400)
        await pg.fill('#student input[placeholder="Teacher key"]', "owl12345"); await pg.press('#student input[placeholder="Teacher key"]', "Enter"); await pg.wait_for_timeout(1500)
        tabs = await pg.eval_on_selector_all("#student .tabs button", "bs => bs.map(b => b.dataset.sec)"); print("tabs:", tabs)
        await pg.click('#student .tabs button[data-sec="game"]'); await pg.wait_for_timeout(2500)
        print("game:", (await pg.inner_text("#secs")).replace("\n", " | ")[:260]); await pg.screenshot(path="/tmp/shots/u4-l10/game.png")
        st = pg.locator("#secs button:has-text('Start')")
        if await st.count(): await st.first.click(); await pg.wait_for_timeout(4000); print("playing:", (await pg.inner_text("#secs")).replace("\n", " | ")[:300])
        print("errors:", errs); await b.close()
asyncio.run(main())
