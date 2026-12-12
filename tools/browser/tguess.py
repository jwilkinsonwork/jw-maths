import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        pg = await (await br.new_context(viewport={"width": 1366, "height": 768})).new_page(); pg.on("pageerror", lambda x: errs.append(str(x)[:200]))
        await pg.goto("file:///tmp/bu/l58.html#student-p2"); await pg.wait_for_timeout(1200)
        k = "exB1"
        await pg.evaluate("""(k) => { state.redoWas = { [k]: { id: 'x', q: 'q', a: '1', log: [{ v: ['9'], ok: false }] } }; REDO.list = [{ id: 'r1', parts: ['q:' + k], status: 'open' }]; delete (state.relearn || {})[k]; RELEARN.open(k); state.relearn[k].step = 2; RELEARN.open(k); }""", k)
        S = "state.relearn['exB1']"
        # 1. click straight away
        await pg.click(".rl-ov [data-pick]"); await pg.wait_for_timeout(100)
        print("fast click:", await pg.evaluate(f"[{S}.m.s, {S}.fast, (document.querySelector('.rl-slow')||{{}}).textContent]"))
        # 2. wait, pick a wrong one on step 1
        await pg.wait_for_timeout(2100)
        wrong = await pg.evaluate("""() => { const b = [...document.querySelectorAll('.rl-ov [data-pick]')]; const x = b.find(e => !/^5 and 3$/.test(e.dataset.pick)); x.click(); return x.dataset.pick; }""")
        await pg.wait_for_timeout(100)
        print("wrong pick", wrong, "->", await pg.evaluate(f"[{S}.m.s, JSON.stringify({S}.m.w), document.querySelector('.rl-ov .rl-step .rl-no').textContent]"))
        # 3. right answers for steps 2 and 3, waiting each time
        for ans in ["5 × 3 = 15", "15 ÷ 4 = 3.75, so 4 tins"]:
            await pg.wait_for_timeout(2100)
            await pg.evaluate("(a) => [...document.querySelectorAll('.rl-ov [data-pick]')].find(e => e.dataset.pick === a).click()", ans); await pg.wait_for_timeout(100)
        print("method done:", await pg.evaluate(f"[{S}.m.s, !document.querySelector('.rl-ov [data-next]').disabled]"))
        await pg.screenshot(path="/tmp/bu/tg_s2.png")
        # 4. common mistakes: one wrong (after waiting), then go to step 4 directly
        await pg.click(".rl-ov [data-next]"); await pg.wait_for_timeout(2200)
        await pg.evaluate("""() => { const S = state.relearn['exB1'], cy = L.cycles[1], m = (cy.miscons||[])[0]; const l = [...document.querySelectorAll('.rl-ov [data-line]')]; l[(m.wrong + 1) % l.length].click(); }"""); await pg.wait_for_timeout(100)
        await pg.evaluate(f"() => {{ {S}.step = 4; RELEARN.open('exB1'); }}"); await pg.wait_for_timeout(300)
        print("step 4:", await pg.evaluate("[document.querySelector('.rl-ov .rl-pips').textContent.trim(), document.querySelectorAll('.rl-ov .rl-pips > span').length, document.querySelector('.rl-ov .rl-foot, .rl-ov [class*=foot]') ? '' : '', [...document.querySelectorAll('.rl-ov .rl-mut.rl-small')].map(x=>x.textContent).find(t=>/in a row/.test(t))]"))
        await pg.screenshot(path="/tmp/bu/tg_s4.png")
        # 5. what the teacher gets
        out = await pg.evaluate(f"""() => {{ const sent = []; const f0 = window.fetch; window.fetch = (u, o) => {{ if (o && o.body && /relearn/.test(o.body)) sent.push(JSON.parse(o.body)); return Promise.resolve({{ json: () => ({{ ok: true }}) }}); }};
            const S = {S}; S.end = 'done'; S.sent = 0; RELEARN.resend(); window.fetch = f0; return sent.map(x => x.status + ' | ' + x.text); }}""")
        print("teacher gets:", out)
        print("errors:", errs[:4]); await br.close()
asyncio.run(main())
