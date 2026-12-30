# U3-L4 explorer: the bar balancer, guided steps and free play
import asyncio, os
from playwright.async_api import async_playwright
async def main():
    os.makedirs("/tmp/shots/u3-l4", exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u3-l4.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(700)
        SL = "#stage .slide.active "
        fb = lambda: pg.inner_text(SL + "[data-fb]")
        btn = lambda k: pg.click(SL + f'[data-b2="{k}"]')
        dis = lambda k: pg.eval_on_selector(SL + f'[data-b2="{k}"]', "b => b.disabled")
        print("1 share disabled:", await dis("share")); await btn("take"); print("1:", (await fb()).replace("\n", " ")[:220], "| next disabled:", await dis("next"))
        await btn("next"); print("2 take disabled:", await dis("take")); await btn("share"); print("2:", (await fb()).replace("\n", " ")[:200])
        await btn("next"); await btn("share"); print("3 share first:", (await fb()).replace("\n", " ")[:160]); await btn("take"); await btn("share"); print("3:", (await fb()).replace("\n", " ")[:220])
        await pg.screenshot(path="/tmp/shots/u3-l4/ex3.png")
        await btn("next"); await btn("take"); await btn("share"); print("4:", (await fb()).replace("\n", " ")[:220]); await btn("next")
        for i in range(5):
            await btn("new"); print("free:", (await pg.inner_text(SL + "[data-ineq]")).replace("\n", ""))
        print("errors:", errs); await b.close()
asyncio.run(main())
