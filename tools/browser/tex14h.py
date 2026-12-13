import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u14-l8.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(700)
        SL = "#stage .slide.active "
        fb = lambda: pg.inner_text(SL + "[data-fb]"); nxt = lambda: pg.click(SL + '[data-b="next"]')
        await pg.evaluate(f"(()=>{{const s=document.querySelector('{SL}[data-n]'); s.value=16; s.dispatchEvent(new Event('input'));}})()"); await pg.screenshot(path="/tmp/shots/u14-l8/ex0.png")
        await pg.evaluate(f"(()=>{{const s=document.querySelector('{SL}[data-n]'); s.value=48; s.dispatchEvent(new Event('input'));}})()")
        print("1:", (await fb())[:80]); await pg.screenshot(path="/tmp/shots/u14-l8/ex1.png"); await nxt()
        await pg.evaluate(f"(()=>{{const s=document.querySelector('{SL}[data-t]'); s.value=45; s.dispatchEvent(new Event('input'));}})()"); await pg.screenshot(path="/tmp/shots/u14-l8/ex2a.png")
        await pg.click(SL + '[data-b="flat"]'); await pg.wait_for_timeout(1400); print("2:", (await fb())[:80]); await pg.screenshot(path="/tmp/shots/u14-l8/ex2.png"); await nxt()
        await pg.fill(SL + '[data-a="c"]', "6.3"); await pg.fill(SL + '[data-a="a"]', "31.4"); await pg.click(SL + '[data-b="chk"]'); print("3 wrong:", (await fb())[:50])
        await pg.fill(SL + '[data-a="c"]', "12.57"); await pg.fill(SL + '[data-a="a"]', "62.8"); await pg.click(SL + '[data-b="chk"]'); print("3:", (await fb())[:70]); await nxt()
        await pg.fill(SL + '[data-a="s"]', "75.4"); await pg.click(SL + '[data-b="chk"]'); print("4 wrong:", (await fb())[:50])
        await pg.fill(SL + '[data-a="s"]', "88"); await pg.click(SL + '[data-b="chk"]'); print("4:", (await fb())[:60]); await nxt()
        await pg.click(SL + '[data-d="r+"]'); print("free:", (await pg.inner_text(SL + "[data-read]")).replace("\n", " "))
        print("errors:", errs); await b.close()
asyncio.run(main())
