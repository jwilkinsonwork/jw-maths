# U4-L4 explorer: the lattice point finder. Guided steps (a wrong click or pick first, then the right ones) and 20 free-play tasks solved from the task text
import asyncio, os, re
from playwright.async_api import async_playwright
def ints(a, sa, sb, b): return [v for v in range(-20, 21) if (a <= v if sa == "≤" else a < v) and (v <= b if sb == "≤" else v < b)]
def num(s): return int(s.replace("−", "-"))
async def main():
    os.makedirs("/tmp/shots/u4-l4", exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
        await pg.goto("file:///home/claude/web/out_u4-l4.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(700)
        SL = "#stage .slide.active "
        fb = lambda: pg.inner_text(SL + "[data-fb]"); opt = lambda i: pg.click(SL + f'[data-o="{i}"]'); btn = lambda k: pg.click(SL + f'[data-b2="{k}"]')
        async def at(x, y):
            bb = await pg.locator(SL + "[data-g] svg").bounding_box(); k = bb["width"] / 440; pad, iw = 26, 440 - 52
            await pg.mouse.click(bb["x"] + (pad + (x + 6) / 12 * iw) * k, bb["y"] + (pad + (6 - y) / 12 * iw) * k); await pg.wait_for_timeout(40)
        async def solve(log=False):
            t = await pg.evaluate("(s) => [...document.querySelectorAll(s + ' annotation')].map((a) => a.textContent).join(' and ')", SL + "[data-task]")
            t = re.sub(r"\s+", " ", t.replace("\\le", "≤").replace("\\lt", "<").replace("−", "-"))
            m = re.search(r"(-?\d+) (<|≤) x (<|≤) (-?\d+) and (-?\d+) (<|≤) y (<|≤) (-?\d+)", t)
            if m:
                xs, ys = ints(num(m[1]), m[2], m[3], num(m[4])), ints(num(m[5]), m[6], m[7], num(m[8]))
                await at(xs[0] - 1 if m[2] == "≤" else num(m[1]), ys[0]); w = (await fb()).replace("\n", " ")
                await at(xs[0], ys[0]); await at(xs[0], ys[0]); again = await fb()
                for x in xs:
                    for y in ys:
                        if (x, y) != (xs[0], ys[0]): await at(x, y)
                return w, (await fb()).replace("\n", " "), w.startswith("✗") and "already" in again
            await opt(3); w = (await fb()).replace("\n", " "); await opt(0); return w, (await fb()).replace("\n", " "), True
        for s in range(4):
            w, r, _ = await solve(); print(f"{s + 1} wrong: {w[:140]}\n  right: {r[:200]}"); await pg.screenshot(path=f"/tmp/shots/u4-l4/ex{s + 1}.png"); await btn("next")
        bad = 0; kinds = {"find": 0, "name": 0}
        for i in range(20):
            task = await pg.inner_text(SL + "[data-task]"); kinds["find" if "Click" in task else "name"] += 1
            w, r, ok2 = await solve()
            if not w.startswith("✗"): bad += 1; print("BAD wrong", w[:100])
            if not r.startswith("✓") or ("Click" in task and not ok2): bad += 1; print("BAD", task[:80], r[:120])
            if i in (2, 3): await pg.screenshot(path=f"/tmp/shots/u4-l4/exfree{i}.png")
            await btn("new")
        print("free play 20, bad:", bad, kinds); print("errors:", errs); await b.close()
asyncio.run(main())
