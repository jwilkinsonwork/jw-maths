# U3-L5 explorer: the shape stretcher, guided steps and free play
import asyncio, os
from playwright.async_api import async_playwright
async def main():
    os.makedirs("/tmp/shots/u3-l5", exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u3-l5.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(700)
        SL = "#stage .slide.active "
        fb = lambda: pg.inner_text(SL + "[data-fb]")
        btn = lambda k: pg.click(SL + f'[data-b2="{k}"]')
        dis = lambda k: pg.eval_on_selector(SL + f'[data-b2="{k}"]', "b => b.disabled")
        async def setx(v):
            await pg.eval_on_selector(SL + "[data-v]", "(el, v) => { el.value = v; el.dispatchEvent(new Event('input')); }", str(v))
        async def run(vals, tag):
            for v in vals:
                await setx(v); await btn("test")
            print(tag, (await pg.inner_text(SL + "[data-words]")).replace("\n", " "), "|", (await fb()).replace("\n", " ")[-200:], "| next disabled:", await dis("next"))
        print("start next disabled:", await dis("next"))
        await run([3, 6, 8], "1:"); await pg.screenshot(path="/tmp/shots/u3-l5/ex1.png"); await btn("next")
        await run([3, 6, 8], "2:"); await pg.screenshot(path="/tmp/shots/u3-l5/ex2.png"); await btn("next")
        await run([20, 30, 40], "3:"); await pg.screenshot(path="/tmp/shots/u3-l5/ex3.png"); await btn("next")
        await run([30, 45, 60], "4:"); await pg.screenshot(path="/tmp/shots/u3-l5/ex4.png"); await btn("next")
        for i in range(6):
            await btn("new"); await btn("test"); await btn("show")
            print("free:", (await pg.inner_text(SL + "[data-words]")).replace("\n", ""), "|", (await pg.inner_text(SL + "[data-calc]")).replace("\n", ""), "|", (await fb()).replace("\n", " "))
        await pg.screenshot(path="/tmp/shots/u3-l5/exfree.png")
        print("errors:", errs); await b.close()
asyncio.run(main())
