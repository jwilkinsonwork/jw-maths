import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        pg = await (await br.new_context(viewport={"width": 1366, "height": 768})).new_page(); pg.on("pageerror", lambda x: errs.append(str(x)[:200]))
        await pg.goto("file:///tmp/bu/l58.html#student-p2"); await pg.wait_for_timeout(1200)
        k = "exB1"
        await pg.evaluate("""(k) => { state.redoWas = { [k]: { id: 'x', q: 'q', a: '1', log: [{ v: ['9'], ok: false }] } }; REDO.list = [{ id: 'r1', parts: ['q:' + k], status: 'open' }]; delete (state.relearn || {})[k]; RELEARN.open(k); const S = state.relearn[k];
           S.step = 4; S.m = { s: 3, w: { 1: 1 }, shown: {} }; S.k = { i: 3, res: { 0: { first: false, pick: 0 }, 1: { first: true }, 2: { first: true }, 3: { first: true } }, seq: [0,1,2,3] }; RELEARN.open(k); }""", k)
        await pg.wait_for_timeout(300)
        print(await pg.evaluate("[...document.querySelectorAll('.rl-ov .rl-dot')].map(d => d.className.replace('rl-dot','').trim() + ':' + d.querySelector('span').textContent + ':' + d.title)"))
        await pg.screenshot(path="/tmp/bu/rlfix_dots.png", clip={"x":0,"y":0,"width":1366,"height":140})
        await pg.evaluate("(k) => { const S = state.relearn[k]; S.step = 2; RELEARN.open(k); }", k); await pg.wait_for_timeout(300)
        await pg.screenshot(path="/tmp/bu/rlfix_s2.png")
        print("errors:", errs[:4]); await br.close()
asyncio.run(main())
