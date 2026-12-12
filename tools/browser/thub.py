import asyncio
from playwright.async_api import async_playwright
SET = """() => { const ks = ['a1-yellow-1', 'tp-bronze-0']; state.redoWas = state.redoWas || {}; ks.forEach(k => { state.redoWas[k] = { id: 'x', q: (QTEXT[k]||{}).q || 'q', a: '1', log: [{ v: ['9'], ok: false }] }; if (/^tp-/.test(k) && PCHAIN.can(k)) { const f = PCHAIN.fresh(k, 1, ''); if (f) state.redoWas[k].gen = f; } });
  REDO.list = [{ id: 'r1', parts: ks.map(k => 'q:' + k), labels: {}, status: 'open', note: 'Have another go at these two.' }]; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        pg = await (await b.new_context(viewport={"width": 1366, "height": 768})).new_page(); pg.on("pageerror", lambda x: errs.append(str(x)[:200]))
        await pg.goto("file:///tmp/bu/l58.html#student-relearn=a1-yellow-1%2Ctp-bronze-0"); await pg.wait_for_timeout(300)
        await pg.evaluate(SET); await pg.wait_for_timeout(3000)
        print("hub:", (await pg.inner_text(".rl-hub")).replace("\n", " | "))
        print("lesson hidden behind:", await pg.evaluate("getComputedStyle(document.querySelector('.rl-hub')).zIndex"), "hash:", await pg.evaluate("location.hash"))
        await pg.screenshot(path="/tmp/bu/hub1.png")
        await pg.click(".rl-hub [data-rl='a1-yellow-1']"); await pg.wait_for_timeout(600)
        print("carousel open:", await pg.locator(".rl-ov").count(), (await pg.inner_text(".rl-top")).replace("\n", " ")[:80])
        await pg.click(".rl-ov [data-next]"); await pg.wait_for_timeout(300)
        await pg.click(".rl-ov [data-close]"); await pg.wait_for_timeout(500)
        print("after close:", await pg.locator(".rl-ov").count(), (await pg.inner_text(".rl-hub")).replace("\n", " | "))
        await pg.evaluate("() => { state.relearn['a1-yellow-1'].end = 'done'; RELEARN.hub(); }")
        print("after done:", (await pg.inner_text(".rl-hub")).replace("\n", " | "))
        await pg.click(".rl-hub [data-rl='tp-bronze-0']"); await pg.wait_for_timeout(600)
        print("second carousel:", (await pg.inner_text(".rl-top")).replace("\n", " ")[:80])
        await pg.keyboard.press("Escape"); await pg.wait_for_timeout(400)
        await pg.screenshot(path="/tmp/bu/hub2.png")
        # single question: straight into its carousel
        p2 = await (await b.new_context(viewport={"width": 1366, "height": 768})).new_page(); p2.on("pageerror", lambda x: errs.append("p2 " + str(x)[:200]))
        await p2.goto("file:///tmp/bu/l58.html#student-relearn=a1-yellow-1"); await p2.wait_for_timeout(300); await p2.evaluate(SET); await p2.wait_for_timeout(3000)
        print("single → carousel open:", await p2.locator(".rl-ov").count())
        print("errors:", errs[:5]); await b.close()
asyncio.run(main())
