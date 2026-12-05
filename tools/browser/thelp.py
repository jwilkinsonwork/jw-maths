import asyncio
from playwright.async_api import async_playwright
URL = "file:///tmp/bu/l10_live.html"
async def student(b, name, cls):
    ctx = await b.new_context(viewport={"width":1280,"height":900}); pg = await ctx.new_page(); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(900)
    bar = pg.locator("#livebar"); await bar.locator("input").nth(0).fill(name); await bar.locator("input").nth(1).fill(cls); await bar.locator("button").click(); await pg.wait_for_timeout(300)
    return pg, errs
async def wrong3(pg):
    await pg.click('#student .tabs button[data-sec="p1"]'); await pg.wait_for_timeout(300)
    q = pg.locator('#secs .q:has([data-new])').first; ins = q.locator('.part input')
    for _ in range(3):
        for i in range(await ins.count()): await ins.nth(i).fill('99')
        await q.locator('[data-check]').click(); await pg.wait_for_timeout(120)
    await pg.evaluate("window.__live.send('beat')"); await pg.wait_for_timeout(300)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        A, eA = await student(b, "Sam Patel", "8X2"); B, eB = await student(b, "Ali Khan", "8X2"); C, eC = await student(b, "Zoe Brown", "8X2"); D, eD = await student(b, "Mo Ahmed", "8X2")
        await wrong3(A); await wrong3(B)
        # teacher opens the live view first, so the requests arrive as new alerts
        tc = await b.new_context(viewport={"width":1400,"height":950}); T = await tc.new_page(); eT=[]; T.on("pageerror", lambda e: eT.append(str(e)))
        await T.goto(URL); await T.wait_for_timeout(900); await T.click("text=Teacher: present"); await T.wait_for_timeout(300)
        await T.click("button[aria-label*='Settings'], button:has-text('⚙')"); await T.wait_for_timeout(200); await T.click('[data-a="live"]'); await T.wait_for_timeout(300)
        await T.fill("[data-lvk]", "owl"); await T.click("[data-lvks]"); await T.wait_for_timeout(1500)
        print("alerts at start:", (await T.locator(".lv-alerts").inner_text()).replace("\n"," / "))
        # C asks for help on Part 1 green Q2 using the card's button; D uses the general button
        await C.click('#student .tabs button[data-sec="p1"]'); await C.wait_for_timeout(300)
        await C.locator('#secs .q:has([data-new])').nth(1).locator('[data-help]').click(); await C.wait_for_timeout(300)
        print("C pill:", await C.locator('#helpPill').inner_text())
        await D.click('#student .tabs button[data-sec="draw"]'); await D.wait_for_timeout(300)
        await D.locator('#livebar [data-help]').click(); await D.wait_for_timeout(300)
        print("D pill:", await D.locator('#helpPill').inner_text())
        await T.wait_for_timeout(6000)
        print("alerts:", (await T.locator(".lv-alerts").inner_text()).replace("\n"," / "))
        print("title:", await T.title(), "| new-alert highlight:", await T.locator(".lv-al.new").count())
        await T.screenshot(path="/tmp/bu/help_teacher.png")
        await T.locator('[data-ack="8X2|Zoe Brown"]').click(); await T.wait_for_timeout(800)
        await C.evaluate("window.__live.send('beat')"); await C.wait_for_timeout(800)
        print("C pill after On my way:", await C.locator('#helpPill').inner_text())
        await C.screenshot(path="/tmp/bu/help_student.png")
        await T.wait_for_timeout(5500)
        print("alerts after ack:", (await T.locator(".lv-alerts").inner_text()).replace("\n"," / "))
        await D.locator('#helpPill [data-x]').click(); await D.wait_for_timeout(300); await T.wait_for_timeout(5500)
        print("after D cancels:", (await T.locator(".lv-alerts").inner_text()).replace("\n"," / "))
        print("errors:", eA, eB, eC, eD, eT); await b.close()
asyncio.run(main())
