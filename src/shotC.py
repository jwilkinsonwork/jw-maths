import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg = await b.new_page(viewport={"width":1366,"height":800}); errs=[]
        pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
        await pg.goto("file:///home/claude/web/out_l9_C.html#teacher"); await pg.wait_for_timeout(1000)
        await pg.evaluate("setMode('teacher')"); await pg.wait_for_timeout(300)
        titles = await pg.evaluate("[...document.querySelectorAll('.slide')].map(s => (s.querySelector('h2')||{}).textContent||'')")
        want = {"title":0, "kw": titles.index("Key words"), "ido": titles.index("I do, we do 3"), "how": titles.index("How to: are two lines on a graph parallel?"), "mwb": titles.index("Mini whiteboards 1"), "peer": titles.index("Peer review: check Aisha's work"), "act": [i for i,t in enumerate(titles) if t=="Parallel lines"][1], "sec": [i for i,t in enumerate(titles) if t=="Parallel lines"][0]}
        for k, i in want.items():
            await pg.evaluate(f"show({i})"); await pg.wait_for_timeout(250)
            for _ in range(6): await pg.evaluate("step(1)") if k in ("how",) else None
            if k in ("act","mwb"): await pg.evaluate("step(1)")
            if k in ("how",): await pg.evaluate(f"show({i}); document.querySelectorAll('.slide.active .step').forEach(s => s.classList.add('shown'))")
            await pg.wait_for_timeout(450)
            await pg.screenshot(path=f"shots/C_{k}.png")
        await pg.evaluate("setMode('student')"); await pg.wait_for_timeout(300)
        await pg.click(".tabs button[data-sec=p1]"); await pg.wait_for_timeout(300)
        sel = "div[data-tier=yellow] > div:nth-of-type(2) .q"
        q = await pg.query_selector(sel); ins = await q.query_selector_all("input")
        await ins[0].fill("4"); await (await q.query_selector("button[data-val=true]")).click()
        for _ in range(2): await (await q.query_selector("[data-check]")).click()
        await pg.locator(sel).scroll_into_view_if_needed(); await pg.evaluate("window.scrollBy(0,-260)"); await pg.wait_for_timeout(300)
        await pg.screenshot(path="shots/C_student.png")
        await pg.evaluate("window.scrollTo(0,0)"); await pg.wait_for_timeout(200); await pg.screenshot(path="shots/C_student_top.png")
        print(errs); await b.close()
asyncio.run(main())
