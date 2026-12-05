import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg = await b.new_page(viewport={"width":1440,"height":900})
        import os
        async def route(r):
            u=r.request.url
            if "cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/" in u:
                rel=u.split("/0.16.9/")[1]; path="/tmp/kx/package/dist/"+rel
                if os.path.exists(path):
                    ct="text/css" if path.endswith(".css") else "application/javascript" if path.endswith(".js") else "font/woff2"
                    await r.fulfill(path=path, content_type=ct); return
            await r.abort()
        await pg.route("**/*", lambda r: route(r) if r.request.url.startswith("http") else r.continue_())
        errs=[]; pg.on("pageerror", lambda e: errs.append(str(e))); pg.on("console", lambda m: errs.append(m.text) if m.type=="error" else None)
        await pg.goto("file:///home/claude/web/out_l9.html"); await pg.wait_for_timeout(1200)
        await pg.evaluate("localStorage.clear()")
        await pg.goto("file:///home/claude/web/out_l9.html"); await pg.wait_for_timeout(1000)
        n = int((await pg.inner_text("#counter")).split("/")[1])
        print("slides", n)
        shots=[0,2,4,6,8,9,13,15,19,20,24,25,40,44,47]
        for i in shots:
            await pg.evaluate(f"show({i})"); await pg.wait_for_timeout(150)
            # reveal everything
            for _ in range(8): 
                await pg.evaluate("(() => { const sl=document.querySelector('.slide.active'); sl.querySelectorAll('.step').forEach(s=>s.classList.add('shown')); if (sl.querySelector('.rv')) { sl.classList.add('revealed'); revealExtras(sl); } })()")
            await pg.wait_for_timeout(600); await pg.screenshot(path=f"shots/t{i:02d}.png")
        titles = await pg.evaluate("slides.map((s,i)=>i+':'+(s.kind||'-')+':'+s.title).join(' | ')")
        print(titles)
        # student
        await pg.click("#mStudent"); await pg.wait_for_timeout(500)
        await pg.click("#student .q button[data-val='true']"); await pg.click("#student .q [data-check]")
        print("dn1:", await pg.inner_text("#student .q .fb"))
        await pg.fill("#student .q:nth-of-type(2) input", "(0, 3), (1, 4), (-2, 1)")
        await pg.screenshot(path="shots/s_donow.png", full_page=True)
        await pg.click("button[data-sec='p1']"); await pg.wait_for_timeout(400)
        await pg.click("#student .wline[data-i='3']"); await pg.wait_for_timeout(200)
        await pg.screenshot(path="shots/s_p1.png", full_page=True)
        await pg.click("button[data-sec='exit']"); await pg.wait_for_timeout(400)
        cards = await pg.query_selector_all("#student .q")
        inp = await cards[0].query_selector("input"); await inp.fill("90"); await (await cards[0].query_selector("[data-check]")).click()
        await (await cards[1].query_selector("button[data-val='0']")).click(); await (await cards[1].query_selector("[data-check]")).click()
        inp = await cards[2].query_selector("input"); await inp.fill("2"); await (await cards[2].query_selector("[data-check]")).click()
        await pg.wait_for_timeout(300)
        print("exit summary:", await pg.inner_text(".summary"))
        await pg.screenshot(path="shots/s_exit.png", full_page=True)
        await pg.click("button[data-sec='explore']"); await pg.wait_for_timeout(600)
        await pg.screenshot(path="shots/s_explore.png")
        print("errors:", errs[:8])
        await b.close()
asyncio.run(main())
