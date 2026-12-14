import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u1-l8.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(700)
        SL = "#stage .slide.active "
        fb = lambda: pg.inner_text(SL + "[data-fb]"); rd = lambda: pg.inner_text(SL + "[data-read]"); nxt = lambda: pg.click(SL + '[data-b="next"]')
        async def sl(k, v): await pg.evaluate(f"""()=>{{const e=document.querySelector('{SL}[data-s="{k}"]'); e.value={v}; e.dispatchEvent(new Event('input',{{bubbles:true}}))}}""")
        async def rule(r): await pg.click(SL + f'[data-r="{r}"]')
        async def ans(**kw):
            for k, v in kw.items(): await pg.fill(SL + f'[data-a="{k}"]', str(v))
            await pg.click(SL + '[data-b="chk"]')
        print("1 read:", (await rd()).replace("\n", " / ")[:150]); await ans(v=23); print("1 wrong:", (await fb())[:30]); await ans(v=19); print("1:", (await fb())[:40]); await nxt()
        print("2 before:", (await fb())[:40]); await rule("mul"); await ans(v=11); print("2 wrong:", (await fb())[:40]); await ans(v=48); print("2:", (await fb())[:60]); await nxt()
        print("3 start:", (await fb())[:60]); await rule("mul"); await sl("a", 2); print("3 mid:", (await fb())[:40]); await sl("b", 3); print("3:", (await fb())[:60]); await nxt()
        await rule("fib"); await ans(v=13); print("4 wrong:", (await fb())[:40]); await ans(v=21); print("4:", (await fb())[:40]); await nxt()
        print("5 read:", (await rd()).replace("\n", " / ")[:120]); await ans(v=403); print("5 wrong:", (await fb())[:50]); await ans(v=399); print("5:", (await fb())[:60], "|", (await rd()).replace("\n", " / ")[-60:])
        await pg.screenshot(path="/tmp/shots/u1-l8/ex5.png"); await nxt()
        await rule("sub"); await sl("a", 20); await sl("b", 7); print("free sub:", (await rd()).replace("\n", " / ")[:170]); await rule("mul"); await sl("b", 9); print("free mul clamp:", await pg.inner_text(SL + '[data-sv="b"]')); await pg.screenshot(path="/tmp/shots/u1-l8/ex6.png")
        print("errors:", errs); await b.close()
asyncio.run(main())
