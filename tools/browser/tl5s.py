import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg=await b.new_page(viewport={"width":1366,"height":800}); errs=[]
        pg.on("pageerror",lambda e:errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
        await pg.goto("file:///home/claude/web/out_u5-l5.html"); await pg.wait_for_timeout(900)
        for t in ["donow","kw","explore","p1","p2","practice","ext","exit"]:
            await pg.click(f'#student .tabs button[data-sec="{t}"]'); await pg.wait_for_timeout(250)
        await pg.click('#student .tabs button[data-sec="explore"]'); await pg.wait_for_timeout(300)
        ex = pg.locator("#secs .u5x").first
        btns = await ex.locator("button").all_inner_texts(); print("explorer buttons:", btns[:10])
        for i in range(4): await ex.locator("button", has_text="10").first.click(); await pg.wait_for_timeout(80)
        print("after ÷10 ×4:", (await ex.inner_text()).replace("\n"," | ")[:330])
        await pg.screenshot(path="/tmp/bu/l5s_explorer.png")
        print("errors:", errs); await b.close()
asyncio.run(main())
