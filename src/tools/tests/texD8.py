# U4-L8 explorer: the equation matcher. Guided steps (a wrong pick or click first, then the right ones) and 20 free-play tasks solved from the task
import asyncio, os, json
from playwright.async_api import async_playwright
async def main():
    os.makedirs("/tmp/shots/u4-l8", exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
        await pg.goto("file:///home/claude/web/out_u4-l8.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(700)
        SL = "#stage .slide.active "
        fb = lambda: pg.inner_text(SL + "[data-fb]"); opt = lambda i: pg.click(SL + f'[data-o="{i}"]'); btn = lambda k: pg.click(SL + f'[data-b2="{k}"]')
        async def at(x, y):
            bb = await pg.locator(SL + "[data-g] svg").bounding_box(); k = bb["width"] / 440; pad, iw = 26, 440 - 52
            await pg.mouse.click(bb["x"] + (pad + (x + 6) / 12 * iw) * k, bb["y"] + (pad + (6 - y) / 12 * iw) * k); await pg.wait_for_timeout(40)
        async def solve(check_dup=False):
            T = json.loads(await pg.get_attribute(SL + ".u6x >> xpath=..", "data-task"))
            if T["kind"] == "match":
                await opt(1); w = (await fb()).replace("\n", " "); await opt(0); return T, w, (await fb()).replace("\n", " ")
            m, c = T["m"], T["c"]; xs = [x for x in range(-6, 7) if -6 <= m * x + c <= 6]
            x0 = xs[0]; y0 = m * x0 + c; await at(x0, y0 + 1 if y0 < 6 else y0 - 1); w = (await fb()).replace("\n", " ")
            await at(x0, y0)
            if check_dup: await at(x0, y0); d = (await fb()).replace("\n", " "); print("  duplicate:", d[:80])
            await at(xs[-1], m * xs[-1] + c); return T, w, (await fb()).replace("\n", " ")
        for s in range(4):
            T, w, r = await solve(check_dup=(s == 1)); print(f"{s + 1} wrong: {w[:200]}\n  right: {r[:220]}"); await pg.screenshot(path=f"/tmp/shots/u4-l8/ex{s + 1}.png"); await btn("next")
        bad = 0; kinds = {}
        for i in range(20):
            T, w, r = await solve(); kinds[T["kind"]] = kinds.get(T["kind"], 0) + 1
            if not w.startswith("✗"): bad += 1; print("BAD wrong", T, w[:100])
            if not r.startswith("✓"): bad += 1; print("BAD", T, r[:120])
            if T["kind"] == "match" and len(set(T["opts"])) != 4: bad += 1; print("BAD opts", T["opts"])
            if i in (2, 3): await pg.screenshot(path=f"/tmp/shots/u4-l8/exfree{i}.png")
            await btn("new")
        print("free play 20, bad:", bad, kinds); print("errors:", errs); await b.close()
asyncio.run(main())
