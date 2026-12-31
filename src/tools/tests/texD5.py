# U4-L5 explorer: the rule plotter. Guided steps (a wrong click or pick first, then the right ones) and 20 free-play tasks solved from the rule
import asyncio, os
from playwright.async_api import async_playwright
async def main():
    os.makedirs("/tmp/shots/u4-l5", exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
        await pg.goto("file:///home/claude/web/out_u4-l5.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(700)
        SL = "#stage .slide.active "
        fb = lambda: pg.inner_text(SL + "[data-fb]"); opt = lambda i: pg.click(SL + f'[data-o="{i}"]'); btn = lambda k: pg.click(SL + f'[data-b2="{k}"]')
        async def at(x, y):
            bb = await pg.locator(SL + "[data-g] svg").bounding_box(); k = bb["width"] / 440; pad, iw = 26, 440 - 52
            await pg.mouse.click(bb["x"] + (pad + (x + 6) / 12 * iw) * k, bb["y"] + (pad + (6 - y) / 12 * iw) * k); await pg.wait_for_timeout(40)
        async def solve():
            kind, k, c = (await pg.get_attribute(SL + ".u6x >> xpath=..", "data-rule")).split(",")
            if kind == "plot":
                k, c = int(k), int(c); xs = [x for x in range(-6, 7) if abs(k * x + c) <= 6]
                await at(xs[0], k * xs[0] + c + (1 if k * xs[0] + c < 6 else -1)); w = (await fb()).replace("\n", " ")
                await at(xs[0], k * xs[0] + c); await at(xs[0], k * xs[0] + c); again = await fb()
                for x in xs[1:3]: await at(x, k * x + c)
                return w, (await fb()).replace("\n", " "), "already" in again
            await opt(3); w = (await fb()).replace("\n", " "); await opt(0); return w, (await fb()).replace("\n", " "), True
        for s in range(4):
            w, r, _ = await solve(); print(f"{s + 1} wrong: {w[:150]}\n  right: {r[:200]}"); await pg.screenshot(path=f"/tmp/shots/u4-l5/ex{s + 1}.png"); await btn("next")
        bad = 0; kinds = {"plot": 0, "line": 0}
        for i in range(20):
            kinds[(await pg.get_attribute(SL + ".u6x >> xpath=..", "data-rule")).split(",")[0]] += 1
            w, r, ok2 = await solve()
            if not w.startswith("✗"): bad += 1; print("BAD wrong", w[:100])
            if not r.startswith("✓") or not ok2: bad += 1; print("BAD", r[:120])
            if i in (2, 3): await pg.screenshot(path=f"/tmp/shots/u4-l5/exfree{i}.png")
            await btn("new")
        print("free play 20, bad:", bad, kinds); print("errors:", errs); await b.close()
asyncio.run(main())
