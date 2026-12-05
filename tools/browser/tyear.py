import asyncio, json, urllib.request, time
exec(open("tall.py").read().split("async def main")[0])
async def main():
    post({"t": "authoff", "on": True})
    cl = get("t=classes")["classes"]; cl["9A1"] = ["Cole, Ada", "Lee, Bo"]; cl["Nurture"] = ["Fox, Cy"]
    print("save:", post({"t": "classes", "key": "owl", "classes": {k: [(" ".join(n.split(", ")[::-1])) for n in v] for k, v in cl.items()}}).get("ok"))
    codes = {r["name"]: r["code"] for r in get("t=codes&key=owl")["rows"]}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        S = await (await b.new_context(viewport={"width": 1280, "height": 900})).new_page(); S.on("pageerror", lambda e: errs.append(str(e)))
        await S.goto(H + "wraph.html"); F = S.frames[1]; await until(F, "!!document.querySelector('#hY:not([disabled])')")
        opts = lambda sel: F.evaluate(f"[...document.querySelectorAll('{sel} option')].map(o=>o.textContent)")
        print("years:", await opts("#hY"), "| class box disabled:", await F.evaluate("document.querySelector('#hC').disabled"))
        await S.screenshot(path="/tmp/shots/y1.png")
        await F.select_option("#hY", "9"); print("Year 9 classes:", await opts("#hC"), "| names:", await opts("#hN"))
        await F.select_option("#hY", "8"); print("Year 8 classes:", await opts("#hC"))
        await F.select_option("#hC", "8X2"); await F.select_option("#hN", "Cole, Nia"); await F.fill("#hK", codes["Cole, Nia"]); await F.click("[data-go]")
        print("signed in:", await until(F, "!!document.querySelector('.latest')"), "s")
        await S.screenshot(path="/tmp/shots/y2.png")
        await S.reload(); F = S.frames[1]; await until(F, "!!document.querySelector('.latest')", 8)
        await F.evaluate("document.querySelector('[data-out]') && document.querySelector('[data-out]').click()"); await asyncio.sleep(1.5)
        print("after sign-out, year remembered:", await F.evaluate("(document.querySelector('#hY')||{}).value"))
        print("errors:", errs); await b.close()
asyncio.run(main())
