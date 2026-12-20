import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u2-l4.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(700)
        SL = "#stage .slide.active "
        fb = lambda: pg.inner_text(SL + "[data-fb]"); rd = lambda: pg.inner_text(SL + "[data-read]"); nxt = lambda: pg.click(SL + '[data-b="next"]')
        async def sl(k, v): await pg.evaluate(f"""()=>{{const e=document.querySelector('{SL}[data-s="{k}"]'); e.value={v}; e.dispatchEvent(new Event('input',{{bubbles:true}}))}}""")
        async def b(i, a): await pg.click(SL + f'button[data-r="{i}"][data-a="{a}"]')
        async def num(i, v): await pg.fill(SL + f'input[data-r="{i}"]', str(v))
        async def chk(): await pg.click(SL + 'button[data-a="chk"]')
        async def sx(v): await pg.fill(SL + 'input[data-v="x"]', str(v)); await pg.click(SL + 'button[data-a="cx"]')
        async def sa(v): await pg.fill(SL + 'input[data-v="ans"]', str(v)); await pg.click(SL + 'button[data-a="ca"]')
        await b(0, "x"); await b(1, "x"); await chk(); print("1 wrong:", (await fb())[:50]); await num(1, 5); await b(1, "add"); await chk(); print("1 bars:", (await fb())[:40])
        await sx(15); print("1 x wrong:", (await fb())[:50]); await sx(16); await sa(16); print("1:", (await fb())[:60]); await nxt()
        await b(0, "x"); await b(1, "x"); await chk(); print("2 wrong:", (await fb())[:60]); await b(1, "x"); await b(1, "x"); await chk(); await sx(12); await sa(12); print("2 ans=x:", (await fb())[:60]); await sa(36); print("2:", (await fb())[:60]); await pg.screenshot(path="/tmp/shots/u2-l4/ex2.png"); await nxt()
        await b(0, "x"); await b(1, "x"); await num(1, 6); await b(1, "sub"); await chk(); await sx(23); await sa(17); print("3:", (await fb())[:60]); await pg.screenshot(path="/tmp/shots/u2-l4/ex3.png"); await nxt()
        await b(0, "x"); await b(1, "x"); await num(1, 5); await b(1, "add"); await b(2, "x"); await b(2, "x"); await chk(); await sx(15); await sa(30); print("4:", (await fb())[:60]); await nxt()
        print("free:", (await pg.inner_text(SL + "[data-story]"))[:80])
        print("errors:", errs)
asyncio.run(main())
