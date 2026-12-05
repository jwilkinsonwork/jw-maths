import asyncio, json, urllib.request, time, subprocess, sys
exec(open("tall.py").read().split("async def main")[0])
async def run(b, codes, label):
    reqs = []; errs = []
    ctx = await b.new_context(viewport={"width": 1280, "height": 860}); S = await ctx.new_page(); S.on("pageerror", lambda e: errs.append(str(e)))
    ctx.on("request", lambda r: reqs.append(r.url))
    t0 = time.time(); await S.goto(H + "wraph.html"); F = S.frames[1]; await until(F, "!!document.querySelector('#hC:not([disabled])')", 40)
    home_s = round(time.time() - t0, 1)
    await F.select_option("#hC", "8X2"); await F.select_option("#hN", "Cole, Nia"); await F.fill("#hK", codes["Cole, Nia"]); await F.click("[data-go]"); await until(F, "!!document.querySelector('.latest')")
    t1 = time.time(); await F.locator('[data-open="U5-L6"]').first.click(); lf = await blob(S); les_s = round(time.time() - t1, 1)
    src = [u for u in reqs if "lessonsrc" in u]; gh = [u.split("/")[-1][:40] for u in reqs if ":8790/" in u]
    errsent = [u for u in reqs if "8787/exec" in u]
    print(label, "| home open", home_s, "s | lesson open:", bool(lf), les_s, "s | script page downloads:", len(src), "| from GitHub stand-in:", gh, "| errors:", errs)
    await ctx.close()
async def main():
    post({"t": "authoff", "on": True}); codes = {r["name"]: r["code"] for r in get("t=codes&key=owl")["rows"]}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        await run(b, codes, "GitHub up  ")
        subprocess.run("pkill -f ghserve.py", shell=True); await asyncio.sleep(0.5)
        await run(b, codes, "GitHub down")
        print("error log:", [e.get("msg") for e in get("t=errors&key=owl").get("rows", []) if "GitHub" in str(e)][:3])
        await b.close()
asyncio.run(main())
