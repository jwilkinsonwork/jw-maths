# U4-L6 explorer: linear or not? Guided steps (a wrong pick or click first, then the right one) and 20 free-play tasks solved from the task
import asyncio, os, json
from playwright.async_api import async_playwright
async def main():
    os.makedirs("/tmp/shots/u4-l6", exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
        await pg.goto("file:///home/claude/web/out_u4-l6.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(700)
        SL = "#stage .slide.active "
        fb = lambda: pg.inner_text(SL + "[data-fb]"); opt = lambda i: pg.click(SL + f'[data-o="{i}"]'); btn = lambda k: pg.click(SL + f'[data-b2="{k}"]')
        async def at(x, y):
            bb = await pg.locator(SL + "[data-g] svg").bounding_box(); k = bb["width"] / 440; pad, iw = 26, 440 - 52
            await pg.mouse.click(bb["x"] + (pad + (x + 6) / 12 * iw) * k, bb["y"] + (pad + (6 - y) / 12 * iw) * k); await pg.wait_for_timeout(40)
        async def task(): return json.loads(await pg.get_attribute(SL + ".u6x >> xpath=..", "data-task"))
        async def solve():
            T = await task()
            if T["kind"] == "judge":
                right = 0 if T["lin"] else 1; await opt(1 - right); w = (await fb()).replace("\n", " "); await opt(right); return w, (await fb()).replace("\n", " ")
            await at(T["tx"], T["ty"] + (1 if T["ty"] < 6 else -1)); w = (await fb()).replace("\n", " "); await at(T["tx"], T["ty"]); return w, (await fb()).replace("\n", " ")
        for s in range(4):
            w, r = await solve(); print(f"{s + 1} wrong: {w[:150]}\n  right: {r[:200]}"); await pg.screenshot(path=f"/tmp/shots/u4-l6/ex{s + 1}.png"); await btn("next")
        bad = 0; kinds = {}
        for i in range(20):
            T = await task(); kinds[T["kind"] + ("-lin" if T.get("lin") else "")] = kinds.get(T["kind"] + ("-lin" if T.get("lin") else ""), 0) + 1
            w, r = await solve()
            if not w.startswith("✗"): bad += 1; print("BAD wrong", w[:100])
            if not r.startswith("✓"): bad += 1; print("BAD", r[:120])
            if i in (2, 3): await pg.screenshot(path=f"/tmp/shots/u4-l6/exfree{i}.png")
            await btn("new")
        print("free play 20, bad:", bad, kinds); print("errors:", errs); await b.close()
asyncio.run(main())
