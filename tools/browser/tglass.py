import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        SL = "#stage .slide.active "
        async def go(lid):
            await pg.goto(f"file:///home/claude/web/out_{lid}.html#teacher"); await pg.wait_for_timeout(1200)
            await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(700)
        async def setT(v):
            await pg.evaluate(f"(()=>{{const s=document.querySelector('{SL}[data-t]'); s.value={v}; s.dispatchEvent(new Event('input'));}})()"); await pg.wait_for_timeout(150)
        await go("u14-l2"); await setT(60); await pg.screenshot(path="/tmp/shots/g1.png", clip={"x":60,"y":260,"width":960,"height":420})
        await pg.click(SL + '[data-b="next"]', force=True) if False else None
        await pg.click(SL + '[data-b="free"]'); await pg.click(SL + '[data-b="clear"]')
        for xy in ["0,1","1,1","2,1","3,1","0,0","1,0"]: await pg.click(SL + f'[data-grid] [data-c="{xy}"]')
        await setT(100); await pg.screenshot(path="/tmp/shots/g2.png", clip={"x":60,"y":260,"width":960,"height":420})
        await go("u14-l3"); await setT(55); await pg.screenshot(path="/tmp/shots/g3.png", clip={"x":60,"y":260,"width":960,"height":420})
        await go("u14-l4"); await setT(70); await pg.screenshot(path="/tmp/shots/g4.png", clip={"x":60,"y":260,"width":960,"height":420})
        print("errors:", errs); await b.close()
asyncio.run(main())
