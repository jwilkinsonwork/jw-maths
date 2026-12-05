import asyncio
exec(open("tall.py").read().split("async def main")[0])
async def main():
    post({"t": "authoff", "on": True}); codes = {r["name"]: r["code"] for r in get("t=codes&key=owl")["rows"]}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        S = await (await b.new_context(viewport={"width": 1280, "height": 860})).new_page(); S.on("pageerror", lambda e: errs.append(str(e)))
        await S.goto(H + "wraph.html"); F = S.frames[1]; await until(F, "!!document.querySelector('#hC:not([disabled])')")
        await F.select_option("#hC", "8X2"); await F.select_option("#hN", "Cole, Nia"); await F.fill("#hK", codes["Cole, Nia"]); await F.click("[data-go]"); await until(F, "!!document.querySelector('.latest')")
        await F.click("[data-dark]"); await asyncio.sleep(0.4); await S.screenshot(path="/tmp/shots/dark_home.png")
        await F.locator('[data-open="U5-L5"]').first.click(); lf = await blob(S); await asyncio.sleep(2)
        print("lesson inside home is dark too:", await lf.evaluate("document.documentElement.classList.contains('jw-dark')") if lf else None)
        await S.screenshot(path="/tmp/shots/dark_home_lesson.png"); print("errors:", errs); await b.close()
asyncio.run(main())
