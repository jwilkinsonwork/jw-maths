# U4-L1 explorer: the point plotter, guided steps (with wrong clicks) and 20 free-play tasks solved from the task text
import asyncio, os, re
from playwright.async_api import async_playwright
def norm(t): return re.sub(r"\s+", "", re.sub("[\U0001D400-\U0001D7FF]", "", t.replace("−", "-")))
def pts_for(rule):
    rule = norm(rule)
    m = re.search(r"thex-coordinateis(-?\d+)", rule)
    if m: return [(int(m[1]), y) for y in (-3, 1, 4)]
    tests = [(r"x\+y=(-?\d+)", lambda m: lambda x: int(m[1]) - x), (r"they-coordinateis(-?\d+)", lambda m: lambda x: int(m[1])),
             (r"yis(\d+)morethanx", lambda m: lambda x: x + int(m[1])), (r"yis(\d+)lessthanx", lambda m: lambda x: x - int(m[1])),
             (r"yisthesameasx", lambda m: lambda x: x), (r"yisdoublex", lambda m: lambda x: 2 * x), (r"yis(\d+)timesx", lambda m: lambda x: int(m[1]) * x)]
    for pat, mk in tests:
        m = re.search(pat, rule)
        if m: f = mk(m); return [(x, f(x)) for x in range(-6, 7) if -6 <= f(x) <= 6][:3]
    raise ValueError(rule)
async def main():
    os.makedirs("/tmp/shots/u4-l1", exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
        await pg.goto("file:///home/claude/web/out_u4-l1.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(700)
        SL = "#stage .slide.active "
        async def click(x, y):
            bb = await pg.locator(SL + "[data-g] svg").bounding_box(); k = bb["width"] / 440
            await pg.mouse.click(bb["x"] + (26 + (x + 6) / 12 * 388) * k, bb["y"] + (26 + (6 - y) / 12 * 388) * k); await pg.wait_for_timeout(60)
        fb = lambda: pg.inner_text(SL + "[data-fb]"); task = lambda: pg.inner_text(SL + "[data-task]")
        btn = lambda k: pg.click(SL + f'[data-b2="{k}"]')
        await click(3, 4); print("1 wrong:", (await fb())[:110].replace("\n", " ")); await click(4, 3); print("1:", (await fb())[:120].replace("\n", " ")); await btn("next")
        await click(5, 2); print("2 wrong:", (await fb())[:110].replace("\n", " ")); await click(-5, 2); print("2:", (await fb())[:100].replace("\n", " ")); await btn("next")
        await click(-4, 3); print("3 wrong:", (await fb())[:110].replace("\n", " ")); await click(3, -4); print("3:", (await fb())[:100].replace("\n", " ")); await pg.screenshot(path="/tmp/shots/u4-l1/ex3.png"); await btn("next")
        await click(1, 3); await click(2, 3); print("4 wrong:", (await fb())[:90].replace("\n", " ")); await click(2, 2); await click(2, 2); print("4 dup:", (await fb())[:60]); await click(5, -1)
        print("4:", (await fb())[:150].replace("\n", " ")); await pg.screenshot(path="/tmp/shots/u4-l1/ex4.png"); await btn("next")
        bad = 0; kinds = {}
        for i in range(20):
            t = (await task()).replace("\n", " "); m = re.search(r"^Plot\((-?\d+),(-?\d+)\)", norm(t))
            if m: kinds["plot"] = kinds.get("plot", 0) + 1; await click(int(m[1]), int(m[2]))
            else:
                kinds["rule"] = kinds.get("rule", 0) + 1
                for x, y in pts_for(t): await click(x, y)
            if not (await fb()).startswith("✓"): bad += 1; print("BAD", t, (await fb())[:100])
            if i == 5: await pg.screenshot(path="/tmp/shots/u4-l1/exfree.png")
            await btn("new")
        print("free play:", kinds, "bad:", bad); print("errors:", errs); await b.close()
asyncio.run(main())
