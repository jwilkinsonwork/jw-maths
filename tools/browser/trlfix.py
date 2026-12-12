import asyncio
from playwright.async_api import async_playwright
SET = """(a) => { const [k, st] = a; state.redoWas = { [k]: { id: 'x', q: 'q', a: '1', log: [{ v: ['9'], ok: false }] } }; REDO.list = [{ id: 'r1', parts: ['q:' + k], status: 'open' }]; delete (state.relearn || {})[k]; RELEARN.open(k); state.relearn[k].step = st; RELEARN.open(k); }"""
STEP2 = """() => { const b = document.querySelector('.rl-ov .rl-body'); return { ido: b.querySelector('.rl-side').innerText.replace(/\\s+/g,' '), steps: [...b.querySelectorAll('.rl-step')].map(x => x.innerText.replace(/\\s+/g,' ').trim()) }; }"""
async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        pg = await (await br.new_context(viewport={"width": 1366, "height": 768})).new_page(); pg.on("pageerror", lambda x: errs.append(str(x)[:200]))
        await pg.goto("file:///tmp/bu/l58.html#student-p2"); await pg.wait_for_timeout(1200)
        for k in ["exB1", "a1-yellow-1", "a0-green-2"]:
            await pg.evaluate(SET, [k, 2]); await pg.wait_for_timeout(300)
            print("==", k); r = await pg.evaluate(STEP2); print("  side:", r["ido"][:160])
            for i in range(3):
                r = await pg.evaluate(STEP2); print("  ", r["steps"][i][:150])
                # pick the first option that is wrong once (to test the mark), then the right one
                await pg.evaluate("""(i) => { const S = state.relearn[Object.keys(state.relearn).pop()]; }""", i)
                opts = await pg.query_selector_all(".rl-ov [data-pick]")
                done = False
                for o in opts:
                    await o.click(); await pg.wait_for_timeout(80)
                    if await pg.evaluate("(i) => document.querySelectorAll('.rl-ov .rl-step')[i].querySelector('.rl-chip') != null", i): done = True; break
                    opts2 = await pg.query_selector_all(".rl-ov [data-pick]")
                    if not opts2: break
                    o = None
                    break
                if not done:
                    # retry the right one by trying each
                    for j in range(4):
                        opts2 = await pg.query_selector_all(".rl-ov [data-pick]")
                        if j < len(opts2): await opts2[j].click(); await pg.wait_for_timeout(80)
                        if await pg.evaluate("(i) => document.querySelectorAll('.rl-ov .rl-step')[i].querySelector('.rl-chip') != null", i): break
            if k == "exB1": await pg.screenshot(path="/tmp/bu/rlfix_s2.png")
            print("  done:", [s[:90] for s in (await pg.evaluate(STEP2))["steps"]])
            print("  dots:", await pg.evaluate("[...document.querySelectorAll('.rl-ov .rl-dot')].map(d => d.className.replace('rl-dot','').trim() + ':' + d.querySelector('span').textContent)"))
            # step 3: pick a wrong line
            await pg.click(".rl-ov [data-next]"); await pg.wait_for_timeout(200)
            wrong = await pg.evaluate("""() => { const b = document.querySelector('.rl-ov .rl-body'); const l = [...b.querySelectorAll('[data-line]')], o = [...b.querySelectorAll('[data-h]')]; const S = state.relearn[Object.keys(state.relearn).pop()];
               (l.length ? l : o)[l.length ? 0 : 0].click(); return [...document.querySelectorAll('.rl-ov .rl-card')].map(c => c.className).filter(c => /rl-yes|rl-why/.test(c)); }""")
            print("  step3 feedback card:", wrong)
            await pg.click(".rl-ov [data-next]"); await pg.wait_for_timeout(200)
            print("  dots:", await pg.evaluate("[...document.querySelectorAll('.rl-ov .rl-dot')].map(d => d.className.replace('rl-dot','').trim() + ':' + d.querySelector('span').textContent)"))
            if k == "exB1": await pg.screenshot(path="/tmp/bu/rlfix_s3.png")
        print("errors:", errs[:4]); await br.close()
asyncio.run(main())
