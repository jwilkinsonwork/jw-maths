import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u2-l6.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(700)
        SL = "#stage .slide.active "
        fb = lambda: pg.inner_text(SL + "[data-fb]"); rd = lambda: pg.inner_text(SL + "[data-read]"); nxt = lambda: pg.click(SL + '[data-b="next"]')
        async def sl(k, v): await pg.evaluate(f"""()=>{{const e=document.querySelector('{SL}[data-s="{k}"]'); e.value={v}; e.dispatchEvent(new Event('input',{{bubbles:true}}))}}""")
        async def do(o, n=None):
            if n is not None: await pg.fill(SL + "[data-n]", str(n))
            await pg.click(SL + f'[data-op="{o}"]')
        eq = lambda: pg.inner_text(SL + "[data-log]")
        await do("addx", 3); print("1a:", (await fb())[:60]); await pg.screenshot(path="/tmp/shots/u2-l6/ex1.png"); await do("sub", 5); await do("div", 5); print("1:", (await fb())[:70]); await nxt()
        await do("subx", 1); print("2 neg:", (await fb())[:60]); await do("undo"); await do("addx", 4); await do("sub", 5); await do("div", 4); print("2:", (await fb())[:70]); await nxt()
        await do("div", 3); print("3 frac:", (await fb())[:60]); await do("undo"); await do("sub", 2); await do("mul", 3); print("3:", (await fb())[:70]); await nxt()
        await do("mul", 6); print("4a:", (await eq()).split(chr(10))[-1][:60]); await do("subx", 2); await do("sub", 30); print("4:", (await fb())[:70]); await pg.screenshot(path="/tmp/shots/u2-l6/ex4.png"); await nxt()
        await do("subx", 0.5); print("free:", (await fb())[:50]); print("errors:", errs)
asyncio.run(main())
