import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u1-l5.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(700)
        SL = "#stage .slide.active "
        fb = lambda: pg.inner_text(SL + "[data-fb]"); rd = lambda: pg.inner_text(SL + "[data-read]"); nxt = lambda: pg.click(SL + '[data-b="next"]')
        async def tap(v): await pg.click(SL + f'[data-g] rect[data-v="{v}"]')
        async def ans(**kw):
            for k, v in kw.items(): await pg.fill(SL + f'[data-a="{k}"]', str(v))
            await pg.click(SL + '[data-b="chk"]')
        await tap(22); print("1 wrong cell:", (await fb())[:40]); await tap(28); print("1 down:", (await fb())[:50]); await pg.click(SL + '[data-dir="-1"]'); print("1 read:", (await rd()).replace("\n", " / ")[:130])
        await ans(d=6); print("1 wrong:", (await fb())[:50]); await ans(d="−6"); print("1:", (await fb())[:50]); await nxt()
        print("2 read:", (await rd()).replace("\n", " / ")[:80]); await ans(v=2); print("2 wrong:", (await fb())[:40]); await ans(v=-2); print("2:", (await fb())[:40]); await nxt()
        await ans(z=22); print("3 wrong:", (await fb())[:40]); await ans(z=34); print("3:", (await fb())[:60]); await nxt()
        await ans(v=86); print("4 wrong:", (await fb())[:40]); await ans(v=-86); print("4:", (await fb())[:40]); await nxt()
        await pg.click(SL + '[data-m="2"]'); print("5 read:", (await rd()).replace("\n", " / ")[:120]); await ans(d=-6, z=68); print("5 wrong:", (await fb())[:50]); await ans(d=-12, z=68); print("5:", (await fb())[:70])
        await pg.screenshot(path="/tmp/shots/u1-l5/ex5.png"); await nxt()
        await pg.click(SL + '[data-g] [data-n="8"]'); await tap(34); await pg.click(SL + '[data-dir="-1"]'); await pg.click(SL + '[data-m="3"]'); print("free:", (await rd()).replace("\n", " / ")); await pg.screenshot(path="/tmp/shots/u1-l5/ex6.png")
        print("errors:", errs); await b.close()
asyncio.run(main())
