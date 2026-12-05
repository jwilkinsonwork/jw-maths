import asyncio, json, urllib.request, time
from playwright.async_api import async_playwright
H = "http://localhost:8787/page/"
def get(q): return json.load(urllib.request.urlopen("http://127.0.0.1:8787/exec?" + q))
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        ctx = await b.new_context(viewport={"width": 1280, "height": 860}); pg = await ctx.new_page(); pg.on("pageerror", lambda e: errs.append(str(e)))
        t0 = time.time(); await pg.goto(H + "wrapl.html"); await pg.wait_for_timeout(4000); F = pg.frames[1]
        print("first open (download):", await F.evaluate("typeof L !== 'undefined' ? L.id : 'no lesson'"), "| locked for sign-in:", await F.evaluate("document.getElementById('student') && document.getElementById('student').classList.contains('gated')"), "| build:", await F.evaluate("BUILD"))
        await pg.screenshot(path="/tmp/shots/d/l1_loaded.png")
        n0 = len([1 for _ in range(1)])
        await pg.reload(); await pg.wait_for_timeout(1500); F = pg.frames[1]; print("second open (from this device):", await F.evaluate("typeof L !== 'undefined' ? L.id : 'no lesson'"))
        # a lesson error is reported
        await F.evaluate("setTimeout(() => { null.boom(); }, 0)"); await pg.wait_for_timeout(800)
        rows = get("t=errors&user=jwilkinson&key=owl").get("rows", []); print("reported:", [(r["where"], r["msg"][:50], r["who"]) for r in rows][-1:])
        # the home page through its loader, and the Health tab
        await get_owner(b, errs)
        print("errors:", errs); await b.close()
async def get_owner(b, errs):
    ctx = await b.new_context(viewport={"width": 1366, "height": 900}); pg = await ctx.new_page(); pg.on("pageerror", lambda e: errs.append("H:" + str(e)))
    await pg.goto(H + "wraph.html"); await pg.wait_for_timeout(3500); F = pg.frames[1]
    await F.click("[data-teach]"); await F.wait_for_timeout(500); await F.fill("#tu", "jwilkinson"); await F.fill("#tk", "owl"); await F.click("[data-go]"); await pg.wait_for_timeout(1800)
    await F.click('[data-t="health"]'); await pg.wait_for_timeout(1500)
    print("health pages:", (await F.inner_text("[data-pages]"))[:120].replace("\n", " | "))
    print("health problems:", (await F.inner_text("[data-errs]"))[:140].replace("\n", " | "))
    await F.fill("[data-n]", "12"); await F.click("[data-run]"); await pg.wait_for_timeout(15000)
    print("load test:", (await F.inner_text("[data-lt]"))[:600].replace("\n", " | "))
    print("pretend class gone:", "ZZLOAD" not in get("t=classes")["classes"])
    await pg.screenshot(path="/tmp/shots/d/l2_health.png", full_page=True)
asyncio.run(main())
