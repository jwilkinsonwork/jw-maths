import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg=await b.new_page(viewport={"width":1366,"height":800}); errs=[]
        pg.on("pageerror",lambda e:errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
        await pg.goto("file:///home/claude/web/out_u5-l3.html"); await pg.wait_for_timeout(900)
        tabs = await pg.evaluate("[...document.querySelectorAll('#student .tabs button[data-sec]')].map(b=>b.dataset.sec)"); print("tabs:", tabs)
        for t in tabs:
            await pg.click(f'#student .tabs button[data-sec="{t}"]'); await pg.wait_for_timeout(350)
            await pg.screenshot(path=f"/tmp/bu/l2s_{t}.png")
        # explorer: switch to £1, then 10 cm, drag to test
        await pg.click('#student .tabs button[data-sec="explore"]'); await pg.wait_for_timeout(300)
        ex = pg.locator("#secs .u5x").first
        await ex.locator("[data-in]").fill("2.96"); await ex.locator("[data-in]").press("Enter"); await pg.wait_for_timeout(200)
        print("2.96 to 1 d.p.:", await ex.locator(".u5x-read").inner_text().__await__() if False else (await ex.locator("[data-r]").inner_text()), "| key:", await pg.locator(".u5pv-key").inner_text())
        await ex.locator('[data-m="2"]').click(); await ex.locator("[data-in]").fill("5.649"); await ex.locator("[data-in]").press("Enter"); r2 = await ex.locator("[data-r]").inner_text()
        await ex.locator('[data-m="1"]').click(); await pg.wait_for_timeout(100); print("5.649: 2 d.p.", r2, "| 1 d.p.", await ex.locator("[data-r]").inner_text(), "| number kept:", await ex.locator("[data-v]").inner_text())
        await pg.screenshot(path="/tmp/bu/l3s_explorer.png")
        # Part 1 yellow Q1: 85 and 94
        await pg.click('#student .tabs button[data-sec="p1"]'); await pg.wait_for_timeout(300)
        if await pg.locator('#secs .tierpick button:has-text("Yellow")').count(): await pg.click('#secs .tierpick button:has-text("Yellow")'); await pg.wait_for_timeout(200)
        card = pg.locator('#secs .q', has_text="Round 9.64").first
        ins = card.locator('input'); await ins.nth(0).fill('9.7'); await ins.nth(0).press('Enter'); await pg.wait_for_timeout(250)
        print("9.7:", (await card.inner_text()).split('\n')[-2:])
        await ins.nth(0).fill('9.6'); await ins.nth(0).press('Enter'); await pg.wait_for_timeout(250); print("9.6:", (await card.inner_text()).split('\n')[-2:])
        # Part 2 red Q2: £549.99
        await pg.click('#student .tabs button[data-sec="p2"]'); await pg.wait_for_timeout(300)
        if await pg.locator('#secs .tierpick button:has-text("Red")').count(): await pg.click('#secs .tierpick button:has-text("Red")'); await pg.wait_for_timeout(200)
        card = pg.locator('#secs .q', has_text="plank is 3.0").first; i0 = card.locator('input').first
        await i0.fill('2.95'); i1 = card.locator('input').nth(1); await i1.fill('3.05'); await i1.press('Enter'); await pg.wait_for_timeout(250); print("2.95, 3.05:", await card.locator('.fb').inner_text())
        # yellow Q3: 13 must be written 13.0
        await pg.click('#student .tabs button[data-sec="p1"]'); await pg.wait_for_timeout(300)
        if await pg.locator('#secs .tierpick button:has-text("Yellow")').count(): await pg.click('#secs .tierpick button:has-text("Yellow")'); await pg.wait_for_timeout(200)
        card = pg.locator('#secs .q', has_text="Round 12.951").first; i0 = card.locator('input').first
        await i0.fill('13'); await i0.press('Enter'); await pg.wait_for_timeout(250); print("13:", (await card.inner_text()).split('\n')[-1])
        await i0.fill('13.0'); await i0.press('Enter'); await pg.wait_for_timeout(250); print("13.0:", (await card.inner_text()).split('\n')[-2:])
        print("errors:", errs); await b.close()
asyncio.run(main())
