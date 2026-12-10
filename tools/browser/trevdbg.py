import asyncio
exec(open("/tmp/bu/tall.py").read().split("async def main")[0])
async def main():
    codes = {r["name"]: r["code"] for r in get("t=codes&key=owl")["rows"]}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        S = await (await b.new_context(viewport={"width": 1280, "height": 900})).new_page(); S.on("pageerror", lambda e: errs.append(str(e)[:300])); S.on("console", lambda m: errs.append("c:" + m.text[:200]) if m.type == "error" else None)
        await S.goto(H + "wraph.html"); F = S.frames[1]; await until(F, "!!document.querySelector('#hC:not([disabled])')")
        await F.select_option("#hC", "8T"); await F.select_option("#hN", "Brown, Zoe"); await F.fill("#hK", codes["Brown, Zoe"]); await F.click("[data-go]"); await until(F, "!!document.querySelector('.donext')", 30)
        await asyncio.sleep(2); print((await F.inner_text("body"))[:1500]); await S.screenshot(path="/tmp/bu/revdbg.png", full_page=True); print(errs); await b.close()
asyncio.run(main())
