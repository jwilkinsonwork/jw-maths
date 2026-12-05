import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg = await b.new_page(viewport={"width":1100,"height":1000}); errs=[]
        pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
        await pg.goto("file:///home/claude/web/out_l9.html"); await pg.wait_for_timeout(800)
        await pg.click(".tabs button[data-sec=p1]"); await pg.wait_for_timeout(300)
        sel = "div[data-tier=yellow] > div:nth-of-type(3) .q"   # graph question P/Q
        async def state():
            return await pg.evaluate(f"(() => {{ const q = document.querySelector('{sel}'); return [q.querySelector('.wrongs').textContent, !q.querySelector('.hint').classList.contains('hidden'), !q.querySelector('.model:not(.hint)').classList.contains('hidden'), !q.querySelector('[data-new]').hidden]; }})()")
        q = await pg.query_selector(sel)
        ins = await q.query_selector_all("input")
        await ins[0].fill("2"); await ins[1].fill("2"); await (await q.query_selector("button[data-val=false]")).click()
        for k in range(3):
            await (await pg.query_selector(sel + " [data-check]")).click(); await pg.wait_for_timeout(80)
            print("after wrong", k + 1, "->", await state())
        await pg.locator(sel).screenshot(path="shots/retry3.png")
        await pg.click(sel + " [data-new]"); await pg.wait_for_timeout(200)
        print("new version text:", (await pg.inner_text(sel + " .qt"))[:160].replace("\n", " "))
        print("after new ->", await state())
        await pg.locator(sel).screenshot(path="shots/retry_new.png")
        # solve the new version using its stored answers
        sol = await pg.evaluate("(() => { const st = state['a0-yellow-2']; return SIM.make('0-yellow-2', st.ver).parts; })()")
        q = await pg.query_selector(sel); ins = await q.query_selector_all("input")
        await ins[0].fill(str(sol[0]['v'])); await ins[1].fill(str(sol[1]['v']))
        await (await q.query_selector(f"button[data-val={'true' if sol[2]['v'] else 'false'}]")).click()
        await (await q.query_selector("[data-check]")).click(); await pg.wait_for_timeout(100)
        print("solve new:", await pg.inner_text(sel + " .fb"), await state())
        # reload keeps the version
        await pg.reload(); await pg.wait_for_timeout(800); await pg.click(".tabs button[data-sec=p1]"); await pg.wait_for_timeout(200)
        print("after reload:", (await pg.inner_text(sel + " .qt"))[:60].replace("\n"," "), "|", await pg.inner_text(sel + " .fb"))
        await pg.click(".tabs button[data-sec=handin]"); await pg.wait_for_timeout(200)
        rows = await pg.inner_text(".htable tbody"); print([r for r in rows.split("\n") if "Activity Q6" in r])
        print("errors:", errs); await b.close()
asyncio.run(main())
