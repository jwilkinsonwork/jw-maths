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
async def main():
    post({"t": "authoff", "on": True})
    codes = {r["name"]: r["code"] for r in get("t=codes&key=owl")["rows"]}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        pg = await (await b.new_context(viewport={"width": 1280, "height": 860})).new_page(); pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto(H + "wraph.html"); F = pg.frames[1]
        print("home: sign-in boxes ready after", await until(pg.frames[1], "!!document.querySelector('#hC:not([disabled])')"), "s")
        F = pg.frames[1]; await F.select_option("#hC", "8X2"); await F.select_option("#hN", "Cole, Nia"); await F.fill("#hK", codes["Cole, Nia"]); await F.click("[data-go]")
        print("home: lessons shown after", await until(F, "!!document.querySelector('.donext')"), "s")
        await F.locator("[data-open]").first.click()
        lf = None
        for _ in range(60):
            await asyncio.sleep(0.25); fr = [x for x in pg.frames if x.url.startswith("blob:")]
            if fr: lf = fr[0]; break
        print("lesson inside home: signed in as Nia after", await until(lf, "typeof state !== 'undefined' && state.verified && document.querySelector('#secs') && !!document.querySelector('#secs').offsetParent"), "s |", await lf.evaluate("state.name"))
        await pg.screenshot(path="/tmp/shots/d/h1_in_home.png")
        await F.click(".lesson-ov [data-back]"); await asyncio.sleep(1)
        await pg.reload(); F = pg.frames[1]; print("home reloaded: straight in after", await until(F, "!!document.querySelector('.donext')"), "s")
        # the teacher
        T = await (await b.new_context(viewport={"width": 1366, "height": 860})).new_page(); T.on("pageerror", lambda e: errs.append("T:" + str(e)))
        await T.goto(H + "wraph.html"); G = T.frames[1]; await until(G, "!!document.querySelector('[data-teach]')"); await G.click("[data-teach]")
        print("staff: username box after", await until(G, "!!document.querySelector('#tu')"), "s")
        await G.fill("#tu", "jwilkinson"); await G.fill("#tk", "owl"); await G.click("[data-go]")
        print("staff area open after", await until(G, "!!document.querySelector('.stabs')"), "s | tabs:", await G.evaluate("[...document.querySelectorAll('.stabs button')].map(b=>b.textContent).join(', ')"))
        await G.click('[data-t="teach"]'); await until(G, "!!document.querySelector('[data-teachit]')"); await G.click("[data-teachit]")
        lf = None
        for _ in range(60):
            await asyncio.sleep(0.25); fr = [x for x in T.frames if x.url.startswith("blob:")]
            if fr: lf = fr[0]; break
        print("lesson to teach: teacher view after", await until(lf, "!document.getElementById('teacher').classList.contains('hidden')"), "s | key ready:", await lf.evaluate("liveKey()"))
        await T.screenshot(path="/tmp/shots/d/h2_teach.png")
        await T.reload(); G = T.frames[1]; print("staff page reloaded: straight in after", await until(G, "!!document.querySelector('.stabs')"), "s")
        # a lesson opened directly (its own page on the site): no long wait
        D = await (await b.new_context(viewport={"width": 1280, "height": 860})).new_page()
        await D.goto(H + "wrapl.html"); print("direct lesson link: join boxes usable after", await until(D.frames[1], "!!document.querySelector('#livebar [data-cls]') && !document.querySelector('#livebar .gate-site')"), "s")
        print("errors:", errs); await b.close()
    post({"t": "authoff", "on": False})
asyncio.run(main())
