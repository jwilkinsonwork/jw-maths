import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u2-l2.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(700)
        SL = "#stage .slide.active "
        fb = lambda: pg.inner_text(SL + "[data-fb]"); rd = lambda: pg.inner_text(SL + "[data-read]"); nxt = lambda: pg.click(SL + '[data-b="next"]')
        async def sl(k, v): await pg.evaluate(f"""()=>{{const e=document.querySelector('{SL}[data-s="{k}"]'); e.value={v}; e.dispatchEvent(new Event('input',{{bubbles:true}}))}}""")
        ch = lambda i: pg.click(SL + f'[data-c="{i}"]')
        await ch(0); print("1 early:", (await fb())[:60]); await sl("x", 5); await sl("x", -3); await ch(1); print("1 wrong:", (await fb())[:50]); await ch(0); print("1:", (await fb())[:60]); await nxt()
        await sl("x", 1); await sl("x", 5); await ch(1); print("2 nofind:", (await fb())[:50]); await sl("x", 3); await ch(1); print("2:", (await fb())[:60]); await pg.screenshot(path="/tmp/shots/u2-l2/ex2.png"); await nxt()
        await sl("x", 0); await sl("x", 8); await ch(0); print("3 trap:", (await fb())[:60]); await ch(1); print("3:", (await fb())[:60]); await nxt()
        await sl("x", 2); await sl("x", 6); await sl("x", -1); await ch(1); print("4 wrong:", (await fb())[:50]); await ch(2); print("4:", (await fb())[:60]); await nxt()
        await ch(1); print("5 wrong:", (await fb())[:50]); await ch(0); print("5:", (await fb())[:60]); await nxt()
        print("free:", await pg.inner_text(SL + "[data-ch]"))
        await pg.evaluate(f"""()=>{{const e=document.querySelector('{SL}[data-f="b"]'); e.value=7; e.dispatchEvent(new Event('input',{{bubbles:true}}))}}"""); print("free b=7:", await pg.inner_text(SL + "[data-ch]"))
        await pg.evaluate(f"""()=>{{const e=document.querySelector('{SL}[data-f="a"]'); e.value=4; e.dispatchEvent(new Event('input',{{bubbles:true}}))}}"""); print("free a=4:", await pg.inner_text(SL + "[data-ch]")); await pg.screenshot(path="/tmp/shots/u2-l2/ex6.png")
        print("errors:", errs); await b.close()
asyncio.run(main())
