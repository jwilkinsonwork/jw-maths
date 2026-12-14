import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u1-l7.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(700)
        SL = "#stage .slide.active "
        fb = lambda: pg.inner_text(SL + "[data-fb]"); rd = lambda: pg.inner_text(SL + "[data-read]"); tab = lambda: pg.inner_text(SL + "[data-tab]"); nxt = lambda: pg.click(SL + '[data-b="next"]')
        async def fam(f): await pg.click(SL + f'[data-f="{f}"]')
        async def ans(**kw):
            for k, v in kw.items(): await pg.fill(SL + f'[data-a="{k}"]', str(v))
            await pg.click(SL + '[data-b="chk"]')
        print("1 tab:", (await tab()).replace("\n", " ").replace("\t", " ")[:120]); await ans(d=3); print("1 wrong:", (await fb())[:30]); await ans(d=2); print("1:", (await fb())[:50]); await nxt()
        await ans(m=2, c=0); print("2 wrong:", (await fb())[:40]); await ans(m=2, c=1); print("2:", (await fb())[:40]); await nxt()
        print("3 before:", (await fb())[:30]); await fam("sq"); print("3 tab:", (await tab()).replace("\n", " ").replace("\t", " ")[:140]); await ans(v=19); print("3 wrong:", (await fb())[:50]); await ans(v=25); print("3:", (await fb())[:50]); await nxt()
        await ans(v=100); print("4:", (await fb())[:40]); await nxt()
        await fam("rect"); await ans(v=21); print("5 wrong:", (await fb())[:40]); await ans(v=110); print("5:", (await fb())[:50])
        await pg.screenshot(path="/tmp/shots/u1-l7/ex5.png"); await nxt()
        await fam("stair"); await pg.evaluate(f"""()=>{{const e=document.querySelector('{SL}[data-s="k"]'); e.value=5; e.dispatchEvent(new Event('input',{{bubbles:true}}))}}""")
        print("free:", (await rd())[:120], "|", (await tab()).replace("\n", " ").replace("\t", " ")[:150]); await pg.screenshot(path="/tmp/shots/u1-l7/ex6.png")
        for f in ["L", "plus", "bar", "sq", "rect", "stair"]: await fam(f)
        print("errors:", errs); await b.close()
asyncio.run(main())
