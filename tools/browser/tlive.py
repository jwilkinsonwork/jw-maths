import asyncio, json, urllib.request
from playwright.async_api import async_playwright
URL = "file:///tmp/bu/l10_live.html"
INIT = "window.__off=0; (()=>{const n=Date.now; Date.now=()=>n()+window.__off;})();"
async def student(b, name, cls):
    ctx = await b.new_context(viewport={"width":1280,"height":850}); await ctx.add_init_script(INIT)
    pg = await ctx.new_page(); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(900)
    if await pg.locator("text=Student: work").count(): await pg.click("text=Student: work")
    await pg.wait_for_timeout(300)
    bar = pg.locator("#livebar")
    await bar.locator("input").nth(0).fill(name); await bar.locator("input").nth(1).fill(cls); await bar.locator("button").click()
    await pg.wait_for_timeout(400); return ctx, pg, errs
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        sA, A, eA = await student(b, "Sam Patel", "8x2"); sB, B, eB = await student(b, "Ali Khan", "8X2"); sC, C, eC = await student(b, "Zoe Brown", "8Y1")
        print("bar A:", (await A.locator("#livebar").inner_text()).strip())
        await A.screenshot(path="/tmp/bu/lv_student.png")
        # A answers the first Do Now question (any answer)
        inp = A.locator("#student input[type=text]").nth(2)
        await A.click('#student .tabs button[data-sec="donow"]'); await A.wait_for_timeout(200)
        q = A.locator('#student .q').first; await q.locator("input").first.fill("7"); await q.locator("button", has_text="Check").first.click(); await A.wait_for_timeout(200)
        await A.click('#student .tabs button[data-sec="p1"]'); await A.wait_for_timeout(1800)
        # B goes to another tab
        await B.evaluate("Object.defineProperty(document,'hidden',{get:()=>true,configurable:true});Object.defineProperty(document,'visibilityState',{get:()=>'hidden',configurable:true});document.dispatchEvent(new Event('visibilitychange'))"); await B.wait_for_timeout(600)
        # C sits idle for 2 minutes
        await C.evaluate("window.__off=125000; window.__live.send('beat')"); await C.wait_for_timeout(500)
        # teacher
        tctx = await b.new_context(viewport={"width":1400,"height":900}); T = await tctx.new_page(); eT=[]; T.on("pageerror", lambda e: eT.append(str(e)))
        await T.goto(URL); await T.wait_for_timeout(900); await T.click("text=Teacher: present"); await T.wait_for_timeout(300)
        await T.click("button[aria-label*='Settings'], button:has-text('⚙')"); await T.wait_for_timeout(300)
        await T.click('[data-a="live"]'); await T.wait_for_timeout(500)
        await T.fill("[data-lvk]", "owl"); await T.click("[data-lvks]"); await T.wait_for_timeout(1500)
        print("counts:", (await T.locator(".lv-counts").inner_text()).replace("\n"," | "))
        for c in await T.locator(".lv-card").all(): print("  card:", (await c.inner_text()).replace("\n"," | "))
        await T.locator(".lv-card").first.click(); await T.wait_for_timeout(300)
        await T.screenshot(path="/tmp/bu/lv_teacher.png")
        print("detail rows:", await T.locator(".lv-det tr").count())
        # A hands in
        await A.click('#student .tabs button[data-sec="handin"]'); await A.wait_for_timeout(400)
        print("handin button:", await A.locator("[data-pdf]").inner_text())
        await A.click("[data-pdf]"); await A.wait_for_timeout(1200)
        print("handin msg:", await A.locator("[data-msg]").inner_text())
        # A closes the lesson
        await A.close(); await T.wait_for_timeout(6000)
        for c in await T.locator(".lv-card").all(): print("  card:", (await c.inner_text()).replace("\n"," | ")[:60])
        dump = json.load(urllib.request.urlopen("http://127.0.0.1:8787/?t=dump"))
        print("handins:", dump["handins"])
        print("errors:", eA, eB, eC, eT); await b.close()
asyncio.run(main())
