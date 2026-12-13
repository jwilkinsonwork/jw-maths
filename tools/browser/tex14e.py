import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u14-l5.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(700)
        SL = "#stage .slide.active "
        fb = lambda: pg.inner_text(SL + "[data-fb]"); nxt = lambda: pg.click(SL + '[data-b="next"]')
        async def sweep():
            for v in range(0, 101, 5):
                await pg.evaluate(f"(()=>{{const s=document.querySelector('{SL}[data-s]'); s.value={v}; s.dispatchEvent(new Event('input'));}})()")
        await sweep(); print("1:", (await fb())[:80]); await nxt()
        await sweep(); print("2 nopred:", (await fb())[:40])
        await pg.click(SL + '[data-p="no"]'); await sweep(); print("2:", (await fb())[:80]); await pg.screenshot(path="/tmp/shots/u14-l5/ex2.png"); await nxt()
        for d in ["x", "y", "z"]:
            await pg.click(SL + f'[data-dir="{d}"]'); await sweep()
        print("3:", (await fb())[:80]); await pg.screenshot(path="/tmp/shots/u14-l5/ex3.png"); await nxt()
        for ans in ["yes", "no", "yes", "yes"]:
            await sweep(); await pg.click(SL + f'[data-p="{ans}"]')
        print("4:", (await fb())[:120]); await nxt()
        await pg.select_option(SL + "[data-sol]", "fru"); await sweep(); print("free ok", (await pg.inner_text(SL + "[data-read]"))[:80])
        print("errors:", errs); await b.close()
asyncio.run(main())
