import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u2-l7.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(700)
        SL = "#stage .slide.active "
        fb = lambda: pg.inner_text(SL + "[data-fb]"); rd = lambda: pg.inner_text(SL + "[data-read]"); nxt = lambda: pg.click(SL + '[data-b="next"]')
        async def sl(v): await pg.evaluate(f"""()=>{{const e=document.querySelector('{SL}[data-s]'); e.value={v}; e.dispatchEvent(new Event('input',{{bubbles:true}}))}}""")
        async def chk(v): await pg.fill(SL + "[data-n]", str(v)); await pg.click(SL + '[data-b="check"]')
        dis = lambda: pg.evaluate(f"document.querySelector('{SL}[data-b=\"next\"]').disabled")
        print("start:", (await fb())[:90], "| next disabled:", await dis())
        await sl(30); print("1 x=30:", (await fb())[:80]); await sl(50); print("1 x=50:", (await fb())[:60]); await pg.screenshot(path="/tmp/shots/u2-l7/ex1over.png")
        await sl(40); print("1 x=40:", (await fb())[:80], "| next disabled:", await dis()); print("  read:", (await rd()).replace(chr(10), " / ")[:140]); await pg.screenshot(path="/tmp/shots/u2-l7/ex1.png"); await nxt()
        await chk(50); print("2 x=50:", (await fb())[:80]); await chk(60); print("2 x=60:", (await fb())[:80]); await pg.screenshot(path="/tmp/shots/u2-l7/ex2.png"); await nxt()
        await chk(5); print("3 x=5:", (await fb())[:70]); await chk(15); print("3 x=15:", (await fb())[:70]); await chk(20); print("3 x=20:", (await fb())[:80]); await pg.screenshot(path="/tmp/shots/u2-l7/ex3.png"); await nxt()
        await sl(45); print("4 x=45:", (await fb())[:70]); await chk(40); print("4 x=40:", (await fb())[:90]); await pg.screenshot(path="/tmp/shots/u2-l7/ex4.png"); await nxt()
        for i in range(6):
            await pg.click(SL + '[data-b="new"]'); eq = await pg.inner_text(SL + "[data-eq]")
            print("free:", eq.replace(chr(10), " ")[:50])
        await pg.screenshot(path="/tmp/shots/u2-l7/ex5.png"); print("errors:", errs); await b.close()
asyncio.run(main())
