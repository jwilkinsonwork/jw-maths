# U4-L9 explorer (J's draggable parallel/perpendicular grid) and the Gradient Slash game tab: no page errors, and the status reads right
import asyncio, os
from playwright.async_api import async_playwright
async def main():
    os.makedirs("/tmp/shots/u4-l9", exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
        await pg.goto("file:///home/claude/web/out_u4-l9.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(900)
        SL = "#stage .slide.active "
        st = lambda: pg.inner_text(SL + ".explorer .status")
        async def act(k): await pg.click(SL + f'[data-act="{k}"]'); await pg.wait_for_timeout(150)
        async def eq(k, s): await pg.fill(SL + f'input[data-k="{k}"]', s); await pg.click(SL + f'[data-go="{k}"]'); await pg.wait_for_timeout(150)
        print("start:", (await st()).replace("\n", " | "))
        await act("par"); print("make parallel:", (await st()).replace("\n", " | "))
        await act("perp"); print("make perpendicular:", (await st()).replace("\n", " | ")); await pg.screenshot(path="/tmp/shots/u4-l9/ex_perp.png")
        await eq("A", "y = 3x + 1"); await eq("B", "y = -1/3x + 2"); print("3 and −1/3:", (await st()).replace("\n", " | "))
        await eq("B", "y = 3x - 4"); print("3 and 3:", (await st()).replace("\n", " | "))
        await eq("B", "y = 3x + 1"); print("same:", (await st()).replace("\n", " | "))
        await eq("B", "y = -3x"); print("3 and −3:", (await st()).replace("\n", " | "))
        await act("par"); await act("turn"); await pg.wait_for_timeout(1400); print("turn 90°:", (await st()).replace("\n", " | "))
        await act("reset"); print("reset:", (await st()).replace("\n", " | "))
        # the game, in student mode
        pg = await b.new_page(viewport={"width": 1440, "height": 900}); pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u4-l9.html#teacher"); await pg.wait_for_timeout(1000)
        await pg.click("button:has-text('Student: work')"); await pg.wait_for_timeout(1200)
        tabs = await pg.eval_on_selector_all("#student .tabs button", "bs => bs.map(b => b.dataset.sec + ':' + b.textContent.trim())"); print("tabs:", tabs)
        await pg.click("button:has-text(\"I'm the teacher\")"); await pg.wait_for_timeout(400)
        await pg.fill('#student input[placeholder="Teacher key"]', "owl12345"); await pg.press('#student input[placeholder="Teacher key"]', "Enter"); await pg.wait_for_timeout(1500)
        await pg.click('#student .tabs button[data-sec="game"]'); await pg.wait_for_timeout(1500)
        print("game:", (await pg.inner_text("#secs")).replace("\n", " | ")[:300]); await pg.screenshot(path="/tmp/shots/u4-l9/game.png")
        await pg.click("#secs button:has-text('Start')"); await pg.wait_for_timeout(5000)
        await pg.screenshot(path="/tmp/shots/u4-l9/game_play.png"); print("playing:", (await pg.inner_text("#secs")).replace("\n", " | ")[160:420])
        print("errors:", errs); await b.close()
asyncio.run(main())
