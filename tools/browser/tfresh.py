import asyncio, json, shutil, subprocess, os, time
from playwright.async_api import async_playwright
H = "http://localhost:8787/page/"; D = "/tmp/bu/dist/"
async def until(F, js, limit=30):
    t = time.time()
    while time.time() - t < limit:
        try:
            if await F.evaluate(js): return round(time.time() - t, 1)
        except Exception: pass
        await asyncio.sleep(0.2)
async def main():
    man = json.load(open(D + "manifest.json")); f = man["files"]["home"]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); ctx = await b.new_context(); pg = await ctx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto(H + "wraph.html"); await until(pg.frames[1], "!!document.querySelector('[data-teach]')")
        print("1st visit shows:", await pg.frames[1].evaluate("window.JWBUILT"))
        # publish a 'newer' home: same page with a marker
        html = open(D + f["file"]).read().replace("window.JWBUILT = built;", "window.JWBUILT = built; window.NEWER = 1;", 1)
        open(D + "home-newer000001.html", "w").write(html); man["files"]["home"] = {"v": "newer000001", "file": "home-newer000001.html", "size": len(html)}; json.dump(man, open(D + "manifest.json", "w"))
        await pg.reload(); t = await until(pg.frames[1], "window.NEWER === 1 && !!document.querySelector('[data-teach]')", 20)
        print("2nd visit (after publish): newest version shown after", t, "s")
        await pg.reload(); t = await until(pg.frames[1], "window.NEWER === 1 && !!document.querySelector('[data-teach]')", 20); print("3rd visit (no change): shown after", t, "s")
        print("errors:", errs); await b.close()
    man["files"]["home"] = f; json.dump(man, open(D + "manifest.json", "w")); os.remove(D + "home-newer000001.html")
asyncio.run(main())
