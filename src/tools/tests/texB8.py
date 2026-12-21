import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u2-l8.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(700)
        SL = "#stage .slide.active "
        fb = lambda: pg.inner_text(SL + "[data-fb]")
        async def eq(a, b2, c, d):
            for k, v in zip("abcd", (a, b2, c, d)): await pg.fill(SL + f"[data-{k}]", str(v))
            await pg.click(SL + '[data-b2="eq"]')
        async def ans(x, a): await pg.fill(SL + "[data-x]", str(x)); await pg.fill(SL + "[data-ans]", str(a)); await pg.click(SL + '[data-b2="ans"]')
        nxt = lambda: pg.click(SL + '[data-b2="next"]')
        await eq(3, 0, 0, 26); print("1 wrong:", (await fb())[:140]); await pg.screenshot(path="/tmp/shots/u2-l8/ex1w.png")
        await eq(1, 0, 0, 7); print("1 solved:", (await fb())[:100])
        await eq(3, 5, 0, 26); print("1 right:", (await fb())[:80]); await pg.screenshot(path="/tmp/shots/u2-l8/ex1.png")
        await ans(7, 7); print("1 ans:", (await fb())[:80]); await nxt()
        await eq(2, 26, 0, 50); await ans(12, 12); print("2 x not ans:", (await fb())[:100]); await ans(12, 38); print("2 ok:", (await fb())[:60]); await nxt()
        await eq(3, 2, 0, 63); print("3 wrong:", (await fb())[:120]); await eq(0, 63, 3, 3); print("3 swapped:", (await fb())[:60]); await ans(20, 22); print("3 ok:", (await fb())[:60]); await nxt()
        await eq(2, 3, 1, 8); await pg.screenshot(path="/tmp/shots/u2-l8/ex4.png"); await ans(5, 13); print("4 ok:", (await fb())[:80]); await nxt()
        for i in range(5):
            await pg.click(SL + '[data-b2="new"]'); print("free:", (await pg.inner_text(SL + "[data-story]"))[:90])
        await pg.screenshot(path="/tmp/shots/u2-l8/ex5.png"); print("errors:", errs); await b.close()
asyncio.run(main())
