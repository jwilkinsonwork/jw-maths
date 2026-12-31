# U3-L7 explorer: the bar tester, guided steps and free play (each free-play statement is judged independently, then picked)
import asyncio, os, re
from playwright.async_api import async_playwright
OPS = {"<": lambda a, b: a < b - 1e-9, "≤": lambda a, b: a <= b + 1e-9, ">": lambda a, b: a > b + 1e-9, "≥": lambda a, b: a >= b - 1e-9}
def side(t, v):
    t = t.replace("−", "-").replace(" ", ""); m = re.fullmatch(rf"(\d*){v}([+-]\d+)?", t)
    return (int(m.group(1)) if m.group(1) else 1), int(m.group(2) or 0)
def judge(label):
    m = re.match(r"Bars for (.+?) (<|≤|>|≥) (.+?) with x", label); (kx, a), s, (ky, b) = side(m.group(1), "x"), m.group(2), side(m.group(3), "y")
    t = [OPS[s](kx * x + a, ky * y + b) for x in [i / 4 for i in range(-80, 200)] for y in [i / 4 for i in range(-80, 200)] if x > y]
    return "Always" if all(t) else "Never" if not any(t) else "Sometimes"
async def main():
    os.makedirs("/tmp/shots/u3-l7", exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u3-l7.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(700)
        SL = "#stage .slide.active "
        fb = lambda: pg.inner_text(SL + "[data-fb]")
        btn = lambda k: pg.click(SL + f'[data-b2="{k}"]')
        lab = lambda: pg.eval_on_selector(SL + "[data-g] svg", "s => s.getAttribute('aria-label')")
        dis = lambda k: pg.eval_on_selector(SL + f'[data-b2="{k}"]', "b => b.disabled")
        async def setv(sel, v): await pg.eval_on_selector(SL + sel, "(el, v) => { el.value = v; el.dispatchEvent(new Event('input')); }", str(v))
        await setv("[data-y]", 12); print("y pushed past x: ", await lab())
        for i, (want, wrong) in enumerate([("Always", "Never"), ("Always", "Sometimes"), ("Sometimes", "Never"), ("Never", "Always")]):
            await btn("test"); print(f"{i + 1}:", await lab(), "| judged:", judge(await lab()))
            await btn(wrong); print("   wrong:", (await fb()).replace("\n", " ")[:110])
            await btn(want); print("   right:", (await fb()).replace("\n", " ")[:170], "| next disabled:", await dis("next"))
            await pg.screenshot(path=f"/tmp/shots/u3-l7/ex{i + 1}.png"); await btn("next")
        bad = 0
        for i in range(20):
            await btn("new"); j = judge(await lab()); await btn(j); f = await fb()
            if not f.startswith("✓"): bad += 1; print("BAD", await lab(), j, f[:100])
        await pg.screenshot(path="/tmp/shots/u3-l7/exfree.png")
        print("free play judged and accepted: 20, bad:", bad); print("errors:", errs); await b.close()
asyncio.run(main())
