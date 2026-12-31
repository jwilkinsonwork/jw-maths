# U3-L6 explorer: the bar leveller, guided steps and free play (each free-play answer is checked against the starting inequality)
import asyncio, os, re
from playwright.async_api import async_playwright
OPS = {"<": lambda a, b: a < b - 1e-9, "≤": lambda a, b: a <= b + 1e-9, ">": lambda a, b: a > b + 1e-9, "≥": lambda a, b: a >= b - 1e-9}
def side(t):
    t = t.replace("−", "-"); m = re.fullmatch(r"\s*(?:(\d*)x)?\s*(?:([+-])\s*(\d+(?:\.\d+)?))?\s*", t)
    if m and (m.group(1) is not None or m.group(3)):
        k = (int(m.group(1)) if m.group(1) else 1) if m.group(1) is not None else 0; c = float(m.group(3) or 0) * (-1 if m.group(2) == "-" else 1)
        return k, c
    return 0, float(t)
def parse(label):
    s = label.replace("Bar model of ", ""); m = re.match(r"(.+?) (<|≤|>|≥) (.+)", s); return side(m.group(1)), m.group(2), side(m.group(3))
async def main():
    os.makedirs("/tmp/shots/u3-l6", exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u3-l6.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(700)
        SL = "#stage .slide.active "
        fb = lambda: pg.inner_text(SL + "[data-fb]")
        btn = lambda k: pg.click(SL + f'[data-b2="{k}"]')
        lab = lambda: pg.eval_on_selector(SL + "[data-g] svg", "s => s.getAttribute('aria-label')")
        dis = lambda k: pg.eval_on_selector(SL + f'[data-b2="{k}"]', "b => b.disabled")
        print("1 start:", await lab()); await btn("share"); print("  share first:", (await fb()).replace("\n", " ")[:120])
        await btn("takex"); await btn("take"); print("1:", await lab(), "| next disabled:", await dis("next")); await pg.screenshot(path="/tmp/shots/u3-l6/ex1.png"); await btn("next")
        await btn("take"); print("2 take number first:", await lab()); await btn("share"); print("  share with x both sides:", (await fb()).replace("\n", " ")[:100])
        await btn("again"); await btn("takex"); await btn("takex"); print("  take x twice:", (await fb()).replace("\n", " ")[:90]); await btn("take"); await btn("share"); print("2:", await lab()); await pg.screenshot(path="/tmp/shots/u3-l6/ex2.png"); await btn("next")
        for k in ["takex", "takex", "take", "share"]: await btn(k)
        print("3:", await lab()); await btn("next")
        for k in ["takex", "take", "share"]: await btn(k)
        print("4:", await lab(), "|", (await fb()).replace("\n", " ")[-160:]); await pg.screenshot(path="/tmp/shots/u3-l6/ex4.png"); await btn("next")
        bad = 0
        for i in range(25):
            await btn("new"); start = parse(await lab())
            for _ in range(20):
                if await dis("takex"): break
                (a, c), sym, (bb, d) = parse(await lab())
                await btn("takex" if a and bb else "take" if c and d else "share")
            (a, c), sym, (bb, d) = parse(await lab())
            (A, C), S, (BB, D) = start
            xs = [i / 8 for i in range(-400, 400)]
            okv = all(OPS[S](A * x + C, BB * x + D) == OPS[sym](a * x + c, bb * x + d) for x in xs) and ((a == 1 and c == 0 and bb == 0) or (bb == 1 and d == 0 and a == 0))
            if not okv: bad += 1; print("BAD", start, "->", a, c, sym, bb, d)
        await pg.screenshot(path="/tmp/shots/u3-l6/exfree.png")
        print("free play solved and checked: 25, bad:", bad); print("errors:", errs); await b.close()
asyncio.run(main())
