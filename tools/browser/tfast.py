import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        pg = await (await b.new_context(viewport={"width": 1366, "height": 768})).new_page(); pg.on("pageerror", lambda x: errs.append(str(x)[:200]))
        # A: everything already relearned (server list now empty) -> All done, not "didn't load"
        await pg.goto("file:///tmp/bu/l58.html#student-relearn=exB1"); await pg.wait_for_timeout(200)
        await pg.evaluate("() => { REDO.list = []; }"); await pg.wait_for_timeout(600)
        print("A:", (await pg.inner_text(".rl-hub")).replace("\n", " | ")[:200], "| slides built:", await pg.evaluate("document.querySelectorAll('#stage .slide').length"))
        msgs = await pg.evaluate("() => { window.__m = []; return 0; }")
        # B: a question to relearn; finish it -> message to the parent; section drop worked out
        await pg.goto("about:blank"); await pg.goto("file:///tmp/bu/l58.html#student-relearn=exB1%2C%40exit"); await pg.wait_for_timeout(200)
        await pg.evaluate("""() => { state.exB1 = { v: ['9'], tries: 1, ok: false, log: [{ v: ['9'], ok: false }] }; REDO.list = [{ id: 'r1', parts: ['q:exB1', 'exit'], status: 'open' }]; REDO.apply(); }""")
        await pg.wait_for_timeout(800)
        print("B hub:", (await pg.inner_text(".rl-hub")).replace("\n", " | ")[:260])
        out = await pg.evaluate("""() => { const sent = []; window.fetch = (u, o) => { if (o && o.body) sent.push(JSON.parse(o.body)); return Promise.resolve({ json: () => ({ ok: true }) }); };
            const pm = []; window.parent.postMessage = (m) => pm.push(m);
            RELEARN.open('exB1'); const S = state.relearn.exB1; S.q.streak = 3; S.step = 4; RELEARN.open('exB1'); return new Promise(r => setTimeout(() => r({ sent: sent.filter(x => x.t === 'relearn').map(x => [x.status, x.drop]), pm, end: S.end }), 600)); }""")
        print("B finish:", out)
        # C: leave for the lesson: slides get built then
        await pg.evaluate("() => { window.RL_RELOAD = false; document.querySelector('.rl-ov [data-close2], .rl-ov [data-close]') && document.querySelector('.rl-ov [data-close2], .rl-ov [data-close]').click(); }"); await pg.wait_for_timeout(400)
        print("C hub:", (await pg.inner_text(".rl-hub")).replace("\n", " | ")[:200])
        await pg.evaluate("() => { const x = document.querySelector('.rl-hub [data-sec]'); if (x) x.click(); else { const h = document.querySelector('.rl-hub [data-home]'); h && h.click(); } }"); await pg.wait_for_timeout(600)
        print("C after:", await pg.evaluate("[location.hash, document.querySelectorAll('#stage .slide').length, !!document.querySelector('.rl-hub')]"))
        print("errors:", errs[:5]); await b.close()
asyncio.run(main())
