import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u14-l12.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(700)
        SL = "#stage .slide.active "
        fb = lambda: pg.inner_text(SL + "[data-fb]"); nxt = lambda: pg.click(SL + '[data-b="next"]')
        async def base(l, w): await pg.click(SL + f'[data-plan] [data-c="{w-1},{l-1}"]')
        async def hh(h): await pg.click(SL + f'[data-hbar] [data-h="{h}"]')
        async def ans(v): await pg.fill(SL + '[data-a="v"]', str(v)); await pg.click(SL + '[data-b="chk"]')
        await hh(2); print("1 mid:", (await fb())[:60]); await ans(12); print("1 wrong:", (await fb())[:60]); await ans(32); print("1:", (await fb())[:70]); await nxt()
        await base(2, 3); print("2 same:", (await fb())[:60]); await base(6, 2); await hh(1); print("2:", (await fb())[:80]); await nxt()
        await base(6, 2); await hh(2); print("3 a:", (await fb())[:60]); await base(4, 3); print("3 b:", (await fb())[:50]); await hh(2); print("3:", (await fb())[:60])
        print("table:", (await pg.inner_text(SL + "[data-tab]")).replace("\n", " | ")); await pg.screenshot(path="/tmp/shots/u14-l12/ex3.png"); await nxt()
        await base(2, 2); await hh(2); print("4 mid:", (await fb())[:60]); await base(4, 4); await hh(4); print("4:", (await fb())[:80]); await nxt()
        await base(5, 1); await hh(1); await base(3, 2); await base(3, 1); await hh(2); await base(3, 1); await hh(3)
        await base(1, 1); await hh(5); await base(2, 1); await hh(3)
        print("free:", (await fb())[:90]); await pg.screenshot(path="/tmp/shots/u14-l12/ex5.png")
        print("errors:", errs); await b.close()
asyncio.run(main())
