import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        pg = await (await b.new_context(viewport={"width": 1366, "height": 768})).new_page(); pg.on("pageerror", lambda x: errs.append(str(x)[:200]))
        await pg.goto("file:///tmp/bu/l58.html#student-relearn=exB1%2C%40exit"); await pg.wait_for_timeout(1000)
        await pg.evaluate("""() => { state.exB1 = { v: ['9'], tries: 1, ok: false, log: [{ v: ['9'], ok: false }] }; REDO.list = [{ id: 'r1', parts: ['q:exB1', 'exit'], status: 'open' }]; REDO.apply(); RELEARN.hub(); }""")
        await pg.wait_for_timeout(300)
        print("hub:", (await pg.inner_text(".rl-hub")).replace("\n", " | ")[:300])
        out = await pg.evaluate("""() => { const sent = []; window.fetch = (u, o) => { if (o && o.body) sent.push(JSON.parse(o.body)); return Promise.resolve({ json: () => ({ ok: true }) }); };
            const pm = []; window.parent.postMessage = (m) => pm.push(m);
            RELEARN.open('exB1'); const S = state.relearn.exB1; S.tries = 1; S.q.streak = 9; S.step = 4; S.pushOn = false; RELEARN.open('exB1');
            return new Promise(r => setTimeout(() => r({ sent: sent.filter(x => x.t === 'relearn').map(x => [x.status, x.n, x.text.split(String.fromCharCode(10))[0]]), pm, end: S.end, secq: JSON.stringify(state.redoSecQ) }), 800)); }""")
        print("finish:", out)
        await pg.evaluate("() => { const c = document.querySelector('.rl-ov [data-close2]'); c && c.click(); }"); await pg.wait_for_timeout(300)
        print("hub after:", (await pg.inner_text(".rl-hub")).replace("\n", " | ")[:300])
        await pg.evaluate("() => { uiNote('Your work from earlier is back, just as you left it.'); }"); await pg.wait_for_timeout(300)
        print("note box:", await pg.evaluate("(() => { const b = document.querySelector('.ui-ask-box'); const r = b.getBoundingClientRect(), t = b.querySelector('p').getBoundingClientRect(), y = b.querySelector('[data-y]').getBoundingClientRect(); return [b.className, Math.round(r.width), Math.round(r.height), Math.round((t.left - r.left) - (r.right - t.right)), Math.round((y.left - r.left) - (r.right - y.right))]; })()"))
        await pg.screenshot(path="/tmp/bu/note.png")
        print("errors:", errs[:5]); await b.close()
asyncio.run(main())
