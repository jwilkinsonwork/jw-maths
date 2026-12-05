import asyncio, json, urllib.request, time
from playwright.async_api import async_playwright
H = "http://localhost:8787/page/"
def get(q): return json.load(urllib.request.urlopen("http://127.0.0.1:8787/exec?" + q))
def post(d): return json.load(urllib.request.urlopen(urllib.request.Request("http://127.0.0.1:8787/exec", data=json.dumps(d).encode(), headers={"Content-Type": "text/plain"})))
async def until(F, js, limit=30):
    t = time.time()
    while time.time() - t < limit:
        try:
            if await F.evaluate(js): return round(time.time() - t, 1)
        except Exception: pass
        await asyncio.sleep(0.2)
    return None
async def blob(pg):
    for _ in range(80):
        await asyncio.sleep(0.25); fr = [x for x in pg.frames if x.url.startswith("blob:")]
        if fr: return fr[0]
async def main():
    post({"t": "authoff", "on": True})
    codes = {r["name"]: r["code"] for r in get("t=codes&key=owl")["rows"]}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        T = await (await b.new_context(viewport={"width": 1366, "height": 860})).new_page(); T.on("pageerror", lambda e: errs.append("T:" + str(e)))
        await T.goto(H + "wraph.html"); G = T.frames[1]; await until(G, "!!document.querySelector('[data-teach]')"); await G.click("[data-teach]")
        await until(G, "!!document.querySelector('#tu')"); await G.fill("#tu", "jwilkinson"); await G.fill("#tk", "owl"); await G.click("[data-go]")
        await until(G, "!!document.querySelector('.stabs')"); await G.click('[data-t="teach"]'); await until(G, "!!document.querySelector('[data-teachit]')")
        ids = await G.evaluate("[...document.querySelectorAll('[data-teachit]')].map(b=>b.dataset.teachit)"); print("Teach tab lessons:", ids)
        await T.screenshot(path="/tmp/shots/d/teach_list.png")
        for i in ids:
            await G.click(f'[data-teachit="{i}"]'); lf = await blob(T)
            t = await until(lf, "!document.getElementById('teacher').classList.contains('hidden') && !!document.querySelector('#teacher .slide, #teacher section, #teacher')")
            title = await lf.evaluate("(window.L && L.title) || document.title")
            print(f"  {i}: teacher view after {t}s | {title[:40]} | key ready: {await lf.evaluate('liveKey()')}")
            if i == "U5-L1": await T.screenshot(path="/tmp/shots/d/teach_l1.png")
            await G.click(".lesson-ov [data-back]"); await asyncio.sleep(0.8)
        print("back in staff area:", await G.evaluate("!!document.querySelector('.stabs')"))
        S = await (await b.new_context(viewport={"width": 1280, "height": 860})).new_page(); S.on("pageerror", lambda e: errs.append("S:" + str(e)))
        await S.goto(H + "wraph.html"); F = S.frames[1]; await until(F, "!!document.querySelector('#hC:not([disabled])')")
        await F.select_option("#hC", "8X2"); await F.select_option("#hN", "Cole, Nia"); await F.fill("#hK", codes["Cole, Nia"]); await F.click("[data-go]"); await until(F, "!!document.querySelector('.latest')")
        btns = await F.evaluate("[...document.querySelectorAll('[data-open]')].map(b=>b.dataset.open)"); links = await F.evaluate("document.querySelectorAll('a.open').length")
        print("student: open-inside buttons:", sorted(set(btns)), "| new-tab links:", links)
        for i in ["U5-L6"]:
            await F.locator(f'[data-open="{i}"]').first.click(); lf = await blob(S)
            print(f"  student {i}: signed in after", await until(lf, "typeof state !== 'undefined' && state.verified && !!document.querySelector('#secs') && !!document.querySelector('#secs').offsetParent"), "s |", await lf.evaluate("state.name"))
            await F.click(".lesson-ov [data-back]"); await asyncio.sleep(0.8)
        print("errors:", errs); await b.close()
asyncio.run(main())
