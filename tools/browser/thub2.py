import asyncio
from playwright.async_api import async_playwright
ROW = "REDO.list = [{ id: 'r9', parts: ['q:tp-silver-2', 'exit', 'donow'], status: 'open', note: 'Have another go at these.' }];"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        pg = await (await b.new_context(viewport={"width": 1366, "height": 768})).new_page(); pg.on("pageerror", lambda x: errs.append(str(x)[:200]))
        await pg.goto("file:///tmp/bu/l58.html#student-relearn=tp-silver-2%2C%40exit%2C%40donow"); await pg.wait_for_timeout(300)
        await pg.evaluate("() => { state['tp-silver-2'] = { v: ['3'], tries: 1, ok: false, log: [{ v: ['3'], ok: false }] }; state.exA1 = { v: ['5'], tries: 1, ok: false, log: [{ v: ['5'], ok: false }] }; state.exA0 = { v: ['70'], tries: 1, ok: true }; " + ROW + " REDO.apply(); save(); }")
        await pg.wait_for_timeout(5000)
        print("hub:", (await pg.inner_text(".rl-hub")).replace("\n", " | "))
        await pg.screenshot(path="/tmp/bu/hub3.png")
        # the lesson reloads itself after applying a redo: the Relearn page must come back
        await pg.reload(); await pg.wait_for_timeout(300); await pg.evaluate("() => { " + ROW + " }"); await pg.wait_for_timeout(5000)
        print("after reload hash:", await pg.evaluate("location.hash"), "| hub:", await pg.locator(".rl-hub").count(), (await pg.inner_text(".rl-hub")).replace("\n", " | ")[:300] if await pg.locator(".rl-hub").count() else "")
        await pg.click(".rl-hub [data-rl='exA1']"); await pg.wait_for_timeout(600)
        print("exit carousel:", (await pg.inner_text(".rl-top")).replace("\n", " ")[:70])
        await pg.click(".rl-ov [data-close]"); await pg.wait_for_timeout(400); print("back on hub:", await pg.locator(".rl-hub").count(), await pg.locator(".rl-ov").count())
        await pg.click(".rl-hub [data-rl='tp-silver-2']"); await pg.wait_for_timeout(600); print("practice carousel:", (await pg.inner_text(".rl-top")).replace("\n", " ")[:70])
        print("errors:", errs[:5]); await b.close()
asyncio.run(main())
