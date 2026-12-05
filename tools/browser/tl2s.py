import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg=await b.new_page(viewport={"width":1366,"height":800}); errs=[]
        pg.on("pageerror",lambda e:errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
        await pg.goto("file:///home/claude/web/out_u5-l2.html"); await pg.wait_for_timeout(900)
        tabs = await pg.evaluate("[...document.querySelectorAll('#student .tabs button[data-sec]')].map(b=>b.dataset.sec)"); print("tabs:", tabs)
        for t in tabs:
            await pg.click(f'#student .tabs button[data-sec="{t}"]'); await pg.wait_for_timeout(350)
            await pg.screenshot(path=f"/tmp/bu/l2s_{t}.png")
        # explorer: switch to £1, then 10 cm, drag to test
        await pg.click('#student .tabs button[data-sec="explore"]'); await pg.wait_for_timeout(300)
        ex = pg.locator("#secs .u5x").first
        await ex.locator('[data-m="3"]').click(); print("£1:", await ex.locator(".u5x-read").inner_text())
        await ex.locator('[data-m="4"]').click(); bb = await ex.locator("[data-line] svg").bounding_box()
        await pg.mouse.click(bb['x']+bb['width']*0.73, bb['y']+bb['height']*0.5); print("10 cm pin:", await ex.locator("[data-pin]").inner_text(), "|", (await ex.locator("[data-why]").inner_text())[:120])
        await ex.locator('[data-r="1"]').click(); print("next:", await ex.locator("[data-rv]").inner_text())
        await pg.screenshot(path="/tmp/bu/l2s_explorer.png")
        # Part 1 yellow Q1: 85 and 94
        await pg.click('#student .tabs button[data-sec="p1"]'); await pg.wait_for_timeout(300)
        if await pg.locator('#secs .tierpick button:has-text("Yellow")').count(): await pg.click('#secs .tierpick button:has-text("Yellow")'); await pg.wait_for_timeout(200)
        card = pg.locator('#secs .q', has_text="rounds to 90 to the nearest 10").first
        ins = card.locator('input'); await ins.nth(0).fill('85'); await ins.nth(1).fill('95'); await ins.nth(1).press('Enter'); await pg.wait_for_timeout(250)
        print("85, 95:", (await card.inner_text()).split('\n')[-2:])
        await ins.nth(1).fill('94'); await ins.nth(1).press('Enter'); await pg.wait_for_timeout(250); print("85, 94:", (await card.inner_text()).split('\n')[-2:])
        # Part 2 red Q2: £549.99
        await pg.click('#student .tabs button[data-sec="p2"]'); await pg.wait_for_timeout(300)
        if await pg.locator('#secs .tierpick button:has-text("Red")').count(): await pg.click('#secs .tierpick button:has-text("Red")'); await pg.wait_for_timeout(200)
        card = pg.locator('#secs .q', has_text="TV costs").first; i0 = card.locator('input').first
        await i0.fill('£549.99'); await i0.press('Enter'); await pg.wait_for_timeout(250); print("£549.99:", (await card.inner_text()).split('\n')[-2:])
        print("errors:", errs); await b.close()
asyncio.run(main())
