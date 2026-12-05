import asyncio, json, time
exec(open("tall.py").read().split("async def main")[0])
# answer every question: stepped ones right, plain ones (that have a stepped version) wrong, everything else right
FILL = """() => { const k = Object.keys(localStorage).find((x) => x.startsWith('jw-test:') && localStorage.getItem(x) !== 'null'); const st = JSON.parse(localStorage.getItem(k));
  const qs = [...document.querySelectorAll('.ut-q')]; st.items.forEach((it, i) => { const ps = it.v === 's' ? it.q.sp : it.q.p, wrong = it.v === 'p';
    ps.forEach((p, j) => { const pe = qs[i].querySelectorAll('.ut-p')[j]; if (p.t === 'num' || p.t === 'ex') { const inp = pe.querySelector('input'); inp.value = wrong ? '999' : (p.t === 'ex' ? p.eg : (p.k || String(p.v))); inp.dispatchEvent(new Event('input')); }
      else pe.querySelector(`[data-v='${JSON.stringify(p.v)}']`).click(); }); });
  return st.items.map((it) => it.level[0] + (it.v || '-') + (it.q.xt ? 'X' : '') + it.m); }"""
async def main():
    post({"t": "authoff", "on": True}); post({"t": "classes", "key": "owl", "classes": {"8X2": ["Nia Cole"]}})
    codes = {r["name"]: r["code"] for r in get("t=codes&key=owl")["rows"]}
    post({"t": "links", "key": "owl", "links": [{"id": f"U5-L{i}", "title": f"Lesson {i}", "unit": "Year 8 · Accuracy and estimation", "year": "8"} for i in range(1, 9)]})
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        S = await (await b.new_context(viewport={"width": 1280, "height": 900})).new_page(); S.on("pageerror", lambda e: errs.append(str(e)))
        await S.goto(H + "wraph.html"); F = S.frames[1]; await until(F, "!!document.querySelector('#hC:not([disabled])')")
        await F.select_option("#hC", "8X2"); await F.select_option("#hN", "Cole, Nia"); await F.fill("#hK", codes["Cole, Nia"]); await F.click("[data-go]"); await until(F, "!!document.querySelector('.donext')")
        for n in (1, 2):
            if n == 1: await F.click('.tools [data-tool="ut"]')
            await until(F, "!!document.querySelector('[data-ut]')"); await F.click("[data-ut]"); await until(F, "!!document.querySelector('[data-begin]')")
            await F.click("[data-begin]"); await until(F, "!!document.querySelector('.ut-q')", 60)
            print(f"test {n} plan (level, stepped/plain, X = cross-topic, marks):", " ".join(await F.evaluate(FILL)))
            if n == 1: await S.screenshot(path="/tmp/shots/ut2_test.png", full_page=True)
            await F.click("[data-finish]"); await until(F, "!!document.querySelector('.ut-score')", 30)
            print("  score:", (await F.inner_text(".ut-score")).split("\n")[0:2], "| group:", (await F.inner_text(".ut-grp")).replace("\n", " | ")[:220])
            if n == 2: await S.screenshot(path="/tmp/shots/ut2_results.png", full_page=True)
            await F.click("[data-all]"); await until(F, "!!document.querySelector('[data-ut]')")
        print("unit list:", (await F.inner_text(".ut")).replace("\n", " | "))
        await F.click("[data-plan]"); await until(F, "!!document.querySelector('[data-ca]')", 30)
        q1 = await F.inner_text(".pv-q"); labs = await F.evaluate("[...document.querySelectorAll('[data-a] .ut-p label')].map(x=>x.textContent)")
        print("practice, with steps:", q1, labs)
        await F.evaluate("""() => { document.querySelectorAll('[data-a] input').forEach((i) => (i.value = '1')); }"""); await F.click("[data-ca]")
        print("  after check:", (await F.inner_text("[data-ra]")).replace("\n", " | ")[:250])
        await F.click("[data-nb]"); await until(F, "!!document.querySelector('[data-cb]')"); print("  on your own:", await F.inner_text("[data-b] .pv-q"), "| boxes:", await F.locator("[data-bb] input").count())
        await F.fill("[data-bb] input", "1"); await F.click("[data-cb]"); print("  wrong once:", (await F.inner_text("[data-rb]")).replace("\n", " | ")[:250])
        await S.screenshot(path="/tmp/shots/ut2_practice.png", full_page=True)
        T = await (await b.new_context(viewport={"width": 1366, "height": 900})).new_page(); T.on("pageerror", lambda e: errs.append("T " + str(e)))
        await T.goto(H + "wraph.html"); G = T.frames[1]; await until(G, "!!document.querySelector('[data-teach]')"); await G.click("[data-teach]")
        await until(G, "!!document.querySelector('#tu')"); await G.fill("#tu", "jwilkinson"); await G.fill("#tk", "owl"); await G.click("[data-go]")
        await until(G, "!!document.querySelector('.stabs')"); await G.click(".stabs button:has-text('Unit tests')"); await until(G, "!!document.querySelector('.ttab')")
        print("teacher:", (await G.inner_text(".tgrp")), "|", (await G.inner_text(".ttab tbody tr")).replace("\t", " | "))
        await T.screenshot(path="/tmp/shots/ut2_staff.png")
        print("errors:", errs); await b.close()
asyncio.run(main())
