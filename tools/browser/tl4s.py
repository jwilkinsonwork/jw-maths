import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg=await b.new_page(viewport={"width":1366,"height":800}); errs=[]
        pg.on("pageerror",lambda e:errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
        await pg.goto("file:///home/claude/web/out_u5-l4.html"); await pg.wait_for_timeout(900)
        await pg.click('#student .tabs button[data-sec="explore"]'); await pg.wait_for_timeout(300)
        ex = pg.locator("#secs .u5x").first
        print("48 × 31:", await ex.locator("[data-e]").inner_text(), "|", await ex.locator("[data-x]").inner_text(), "|", await ex.locator("[data-v]").inner_text())
        await ex.locator('[data-op="÷"]').click(); await ex.locator("[data-a]").fill("612"); await ex.locator("[data-b]").fill("29"); await pg.wait_for_timeout(150)
        print("612 ÷ 29:", await ex.locator("[data-e]").inner_text(), "|", await ex.locator("[data-x]").inner_text(), "|", await ex.locator("[data-v]").inner_text(), "|", await ex.locator("[data-why]").inner_text())
        for i in range(3): await ex.locator("[data-rand]").click()
        print("random:", await ex.locator("[data-e]").inner_text(), "|", await ex.locator("[data-x]").inner_text())
        await ex.locator('[data-op="×"]').click(); await ex.locator("[data-a]").fill("48"); await ex.locator("[data-b]").fill("31"); await pg.wait_for_timeout(150)
        await pg.screenshot(path="/tmp/bu/l4s_explorer.png")
        # Part 2 yellow Q2: estimate 1500, exact 1484, overestimate
        await pg.click('#student .tabs button[data-sec="p2"]'); await pg.wait_for_timeout(300)
        if await pg.locator('#secs .tierpick button:has-text("Yellow")').count(): await pg.click('#secs .tierpick button:has-text("Yellow")'); await pg.wait_for_timeout(200)
        card = pg.locator("#secs .q", has_text="Then use a calculator. Is your estimate").first
        ins = card.locator('input'); await ins.nth(0).fill('1500'); await ins.nth(1).fill('1,484')
        await card.locator("button", has_text="Overestimate").first.click(); await card.locator("[data-check]").click(); await pg.wait_for_timeout(250)
        print("28 × 53:", await card.locator(".fb").inner_text())
        print("errors:", errs); await b.close()
asyncio.run(main())
