# U3-L8 explorer: the order keeper, guided steps and free play (each free-play operation is judged from its sign, then predicted)
import asyncio, os
from playwright.async_api import async_playwright
async def main():
    os.makedirs("/tmp/shots/u3-l8", exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u3-l8.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(700)
        SL = "#stage .slide.active "
        fb = lambda: pg.inner_text(SL + "[data-fb]")
        btn = lambda k: pg.click(SL + f'[data-b2="{k}"]')
        opt = lambda: pg.inner_text(SL + "[data-op]")
        for i, k in enumerate(["stay", "stay", "rev", "rev"]):
            o = await opt(); await btn("rev" if i == 0 else k) if i == 0 else await btn(k)
            print(f"{i + 1}: {o} |", (await fb()).replace("\n", " ")[:150]); await pg.screenshot(path=f"/tmp/shots/u3-l8/ex{i + 1}.png"); await btn("next")
        bad = 0; seen = set()
        for i in range(30):
            await btn("new"); o = await opt(); seen.add(o); rev = ("× (−" in o) or ("÷ (−" in o); await btn("rev" if rev else "stay")
            if not (await fb()).startswith("✓"): bad += 1; print("BAD", o, (await fb())[:80])
        await pg.screenshot(path="/tmp/shots/u3-l8/exfree.png")
        print("operations seen:", sorted(seen)); print("free play predicted and accepted: 30, bad:", bad); print("errors:", errs); await b.close()
asyncio.run(main())
