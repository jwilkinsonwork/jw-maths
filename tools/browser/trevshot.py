import asyncio, urllib.parse
exec(open("/tmp/bu/tall.py").read().split("async def main")[0])
async def main():
    codes = {r["name"]: r["code"] for r in get("t=codes&key=owl")["rows"]}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        S = await (await b.new_context(viewport={"width": 1280, "height": 900})).new_page()
        await S.goto(H + "wraph.html"); F = S.frames[1]; await until(F, "!!document.querySelector('#hC:not([disabled])')")
        await F.select_option("#hC", "8T"); await F.select_option("#hN", "Ade, Kofi"); await F.fill("#hK", codes["Ade, Kofi"]); await F.click("[data-go]"); await until(F, "!!document.querySelector('.donext')", 30)
        await F.click('[data-nav="ut"]'); await until(F, "!!document.querySelector('[data-ut]')"); await S.screenshot(path="/tmp/bu/rev_s1.png")
        await F.click("[data-ut]"); await until(F, "!!document.querySelector('[data-begin]')"); await S.screenshot(path="/tmp/bu/rev_s2.png")
        await F.click(".ut-rev [data-rev]"); await until(F, "document.querySelector('[data-q]') && document.querySelector('[data-q]').textContent !== 'Getting the question…'", 30)
        await F.click("[data-seew]"); await asyncio.sleep(2); await F.click("[data-show]"); await asyncio.sleep(0.5); await S.screenshot(path="/tmp/bu/rev_s3.png"); await b.close()
asyncio.run(main())
