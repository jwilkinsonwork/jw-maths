import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u1-l4.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(700)
        SL = "#stage .slide.active "
        fb = lambda: pg.inner_text(SL + "[data-fb]"); rd = lambda: pg.inner_text(SL + "[data-read]"); nxt = lambda: pg.click(SL + '[data-b="next"]')
        async def sl(k, v): await pg.evaluate(f"""()=>{{const e=document.querySelector('{SL}[data-s="{k}"]'); e.value={v}; e.dispatchEvent(new Event('input',{{bubbles:true}}))}}""")
        async def tap(n):
            r = await pg.evaluate(f"""()=>{{const s=[...document.querySelectorAll('{SL}[data-g] rect[data-n="{n}"]')].pop().getBoundingClientRect(); return [s.x+s.width/2, s.y+s.height/2]}}"""); await pg.mouse.click(r[0], r[1])
        async def ans(**kw):
            for k, v in kw.items(): await pg.fill(SL + f'[data-a="{k}"]', str(v))
            await pg.click(SL + '[data-b="chk"]')
        await tap(3); print("1 wrong bar:", (await fb())[:40]); await tap(5); print("1 read:", (await rd()).replace("\n", " / ")[:150]); await ans(v=45); print("1 wrong:", (await fb())[:50]); await ans(v=23); print("1:", (await fb())[:50]); await nxt()
        await ans(v=200); print("2 wrong:", (await fb())[:40]); await ans(v=203); print("2:", (await fb())[:50]); await nxt()
        await ans(p=21); print("3 wrong:", (await fb())[:50]); await ans(p=20); print("3:", (await fb())[:60]); await nxt()
        print("4 start:", (await fb())[:70]); await sl("d", 3); print("4 mid:", (await fb())[:70]); await sl("c", 2); print("4:", (await fb())[:60]); await nxt()
        await ans(d=3, c=20); print("5 wrong:", (await fb())[:60]); await ans(d=3, c=17); print("5:", (await fb())[:60], "|", (await rd()).replace("\n", " / ")[-40:])
        await pg.screenshot(path="/tmp/shots/u1-l4/ex5.png"); await nxt()
        await sl("d", 2); await sl("c", -10); print("free c clamp:", await pg.inner_text(SL + "[data-rule]"), "|", (await rd())[:70]); await sl("d", 12); await sl("c", 20); print("free:", (await rd()).replace("\n", " / ")[:120]); await pg.screenshot(path="/tmp/shots/u1-l4/ex6.png")
        await sl("d", 5); await sl("c", -3); await pg.screenshot(path="/tmp/shots/u1-l4/ex7.png")
        print("errors:", errs); await b.close()
asyncio.run(main())
