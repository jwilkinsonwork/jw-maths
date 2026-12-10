import asyncio, json, urllib.parse
exec(open("/tmp/bu/tall.py").read().split("async def main")[0])
def lessonframe(S, F):
    fr = [f for f in S.frames if f.parent_frame == F and f.url.startswith("blob:")]; return fr[0] if fr else None
async def waitL(S, F, js, t=40):
    for _ in range(t * 4):
        L = lessonframe(S, F)
        if L:
            try:
                if await L.evaluate(js): return L
            except Exception: pass
        await asyncio.sleep(0.25)
    raise Exception("timeout " + js)
async def main():
    post({"t": "authoff", "on": True}); post({"t": "classes", "key": "owl", "classes": {"8T": ["Zoe Brown"]}})
    codes = {r["name"]: r["code"] for r in get("t=codes&key=owl")["rows"]}
    post({"t": "links", "key": "owl", "links": [{"id": "U5-L2", "title": "Estimating", "unit": "Year 8 · Accuracy and estimation", "year": "8"}]})
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        S = await (await b.new_context(viewport={"width": 1366, "height": 900})).new_page(); S.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await S.goto(H + "wraph.html"); F = S.frames[1]; await until(F, "!!document.querySelector('#hC:not([disabled])')")
        await F.select_option("#hC", "8T"); await F.select_option("#hN", "Brown, Zoe"); await F.fill("#hK", codes["Brown, Zoe"]); await F.click("[data-go]"); await until(F, "!!document.querySelector('.donext')", 30)
        await F.evaluate("HOME.openLesson({id:'U5-L2', title:'Estimating'}, 'student')")
        L = await waitL(S, F, "!!document.querySelector('#student .tabs button[data-sec=\"practice\"]')")
        await L.click('#student .tabs button[data-sec="practice"]'); await asyncio.sleep(0.5)
        print("dialog:", await L.evaluate("(document.querySelector('.ui-ask')||{}).innerText||''")); await L.evaluate("document.querySelectorAll('.ui-ask').forEach(x=>x.remove())")
        print("dbg:", errs[:3], (await L.evaluate("document.querySelector('#student').innerText"))[:400].replace("\n"," | "), await L.evaluate("[...document.querySelectorAll('#student .q')].slice(0,4).map(x=>x.dataset.key)"))
        if not await L.locator('#student .q[data-key="tp-bronze-0"]').count(): await L.click('.tierpick button[data-t="bronze"]'); await asyncio.sleep(0.5)
        q = L.locator('#student .q[data-key="tp-bronze-0"]'); print("first question:", (await q.locator(".qt").inner_text())[:120])
        print("buttons:", await q.evaluate("(e)=>[...e.querySelectorAll('button')].map(b=>b.textContent.trim()).join(' / ')"))
        await L.evaluate("""() => { const st = state['tp-bronze-0'] || (state['tp-bronze-0'] = {}); st.tries = 1; st.ok = false; st.log = [{ t: Date.now(), v: ['60 and 80'], ok: false }];
          state['a0-green-0'] = Object.assign(state['a0-green-0'] || {}, { tries: 2, ok: false, log: [{ t: Date.now(), v: ['1000'], ok: false }, { t: Date.now(), v: ['20000'], ok: false }], q: 'Estimate 59 × 412.', a: '24000' });
          state.np = state.np || {}; state.np['tp-bronze-0'] = { s: [{ c: '#1F3E8F', w: 3, p: [100, 120, 300, 140, 420, 260] }], t: 'my working', h: 1000, v: 1 }; save(); }""")
        await asyncio.sleep(12)  # saved to the server
        j = post({"t": "redo", "key": "owl", "cls": "8T", "name": "Brown, Zoe", "lesson": "U5-L2", "parts": ["q:tp-bronze-0", "q:a0-green-0"], "note": "Have another go at these."}); print("redo sent:", j.get("ok"))
        await L.click("text=Reload lesson") if False else None
        await F.click(".lesson-ov [data-relesson]")
        L = await waitL(S, F, "!!document.querySelector('#redobar')", 60)
        print("redo bar:", (await L.inner_text("#redobar"))[:200])
        await L.click('#student .tabs button[data-sec="practice"]'); await asyncio.sleep(0.6)
        print("pairs on practice:", await L.locator(".rd-pair").count())
        if await L.locator(".rd-pair").count():
            print("  first try:", (await L.inner_text(".rd-pair .rd-old")).replace("\n", " | ")[:300])
            print("  new:", (await L.inner_text(".rd-pair .rd-new .qt")).replace("\n", " | ")[:200])
            await L.locator(".rd-pair").scroll_into_view_if_needed(); await asyncio.sleep(0.3); await S.screenshot(path="/tmp/bu/rdp_practice.png")
        await L.click('#student .tabs button[data-sec="p1"]'); await asyncio.sleep(0.6)
        print("pairs on L.O.1:", await L.locator(".rd-pair").count())
        if await L.locator(".rd-pair").count():
            print("  first try:", (await L.inner_text(".rd-pair .rd-old")).replace("\n", " | ")[:300]); print("  new:", (await L.inner_text(".rd-pair .rd-new")).replace("\n", " | ")[:250])
        print("errors:", errs[:6]); await b.close()
asyncio.run(main())
