import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u2-l1.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(700)
        SL = "#stage .slide.active "
        fb = lambda: pg.inner_text(SL + "[data-fb]"); rd = lambda: pg.inner_text(SL + "[data-read]"); nxt = lambda: pg.click(SL + '[data-b="next"]')
        async def sl(k, v): await pg.evaluate(f"""()=>{{const e=document.querySelector('{SL}[data-s="{k}"]'); e.value={v}; e.dispatchEvent(new Event('input',{{bubbles:true}}))}}""")
        async def ans(v): await pg.fill(SL + '[data-a="v"]', str(v)); await pg.click(SL + '[data-b="chk"]')
        print("1:", (await rd())[:60], "|", (await fb())[:40]); await sl("x", 4); await ans(34); print("1 wrong:", (await fb())[:40]); await ans(14); print("1:", (await fb())[:50]); await pg.screenshot(path="/tmp/shots/u2-l1/ex1.png"); await nxt()
        await sl("x", -2); await ans(8); print("2 wrong:", (await fb())[:40]); await ans(-4); print("2:", (await fb())[:50]); await nxt()
        await sl("x", 3); print("3 mid:", (await fb())[:40], "|", (await rd())[-40:]); await sl("x", 6); print("3:", (await fb())[:60]); await pg.screenshot(path="/tmp/shots/u2-l1/ex3.png"); await nxt()
        await ans(27); print("4 wrong:", (await fb())[:40]); await ans(7); print("4:", (await fb())[:50]); await nxt()
        await sl("a", 5); print("5 mid:", (await fb())[:40]); await sl("a", 6); print("5:", (await fb())[:60]); await nxt()
        await sl("x", 5); print("free:", (await rd())[:90], "|", (await fb())[:70]); await pg.screenshot(path="/tmp/shots/u2-l1/ex6.png")
        print("errors:", errs); await b.close()
asyncio.run(main())
