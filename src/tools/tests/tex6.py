import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u1-l6.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(700)
        SL = "#stage .slide.active "
        fb = lambda: pg.inner_text(SL + "[data-fb]"); rd = lambda: pg.inner_text(SL + "[data-read]"); nxt = lambda: pg.click(SL + '[data-b="next"]')
        async def sl(k, v): await pg.evaluate(f"""()=>{{const e=document.querySelector('{SL}[data-s="{k}"]'); e.value={v}; e.dispatchEvent(new Event('input',{{bubbles:true}}))}}""")
        async def row(i):
            r = await pg.evaluate(f"""()=>{{const s=document.querySelector('{SL}[data-g] rect[data-row="{i}"]').getBoundingClientRect(); return [s.x+s.width/2, s.y+s.height/2]}}"""); await pg.mouse.click(r[0], r[1])
        async def ans(**kw):
            for k, v in kw.items(): await pg.fill(SL + f'[data-a="{k}"]', str(v))
            await pg.click(SL + '[data-b="chk"]')
        await row(2); print("1 wrong row:", (await fb())[:30]); await row(4); print("1 read:", (await rd()).replace("\n", " / ")[:120]); await ans(v=19); print("1 wrong:", (await fb())[:50]); await ans(v=15); print("1:", (await fb())[:40]); await nxt()
        await ans(d=3); print("2 wrong:", (await fb())[:30]); await ans(d=4); print("2:", (await fb())[:40]); await nxt()
        await ans(v=43); print("3 wrong:", (await fb())[:40]); await ans(v=39); print("3:", (await fb())[:60]); await nxt()
        print("4 before:", (await fb())[:40]); await pg.click(SL + '[data-v="groups"]'); await ans(m=1); print("4:", (await fb())[:70]); await nxt()
        await sl("a", 5); print("5 mid:", (await fb())[:70]); await sl("d", 3); await ans(c=5); print("5 wrong:", (await fb())[:50]); await ans(c=2); print("5:", (await fb())[:70], "|", (await rd()).replace("\n", " / ")[-60:])
        await pg.screenshot(path="/tmp/shots/u1-l6/ex5.png"); await nxt()
        await sl("a", 8); await sl("d", 5); await pg.click(SL + '[data-v="groups"]'); await row(3); print("free:", (await rd()).replace("\n", " / ")); await pg.screenshot(path="/tmp/shots/u1-l6/ex6.png")
        print("errors:", errs); await b.close()
asyncio.run(main())
