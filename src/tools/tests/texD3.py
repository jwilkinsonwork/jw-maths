# U4-L2 explorer: the region reader, guided steps (a wrong pick first, then the right one) and 20 free-play tasks
import asyncio, os
from playwright.async_api import async_playwright
async def main():
    os.makedirs("/tmp/shots/u4-l3", exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
        await pg.goto("file:///home/claude/web/out_u4-l3.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(700)
        SL = "#stage .slide.active "
        fb = lambda: pg.inner_text(SL + "[data-fb]"); opt = lambda i: pg.click(SL + f'[data-o="{i}"]'); btn = lambda k: pg.click(SL + f'[data-b2="{k}"]')
        for s in range(4):
            await opt(1); w = (await fb()).replace("\n", " ")[:120]; await opt(0); r = (await fb()).replace("\n", " ")[:120]
            print(f"{s + 1} wrong: {w}\n  right: {r}"); await pg.screenshot(path=f"/tmp/shots/u4-l3/ex{s + 1}.png"); await btn("next")
        bad = 0
        for i in range(20):
            for k in (3, 2): await opt(k)
            if not (await fb()).startswith("✗"): bad += 1
            await opt(0)
            if not (await fb()).startswith("✓"): bad += 1; print("BAD", (await fb())[:100])
            if i == 3: await pg.screenshot(path="/tmp/shots/u4-l3/exfree.png")
            await btn("new")
        print("free play 20, bad:", bad); print("errors:", errs); await b.close()
asyncio.run(main())
