import asyncio
from playwright.async_api import async_playwright
URL="file:///tmp/bu/u5l1_live.html"
async def student(b, name, cls, pick):
    S = await (await b.new_context(viewport={"width":1280,"height":800})).new_page(); e=[]; S.on("pageerror", lambda x: e.append(str(x)))
    await S.goto(URL); await S.wait_for_timeout(800)
    bar = S.locator("#livebar"); await bar.locator("input").nth(0).fill(name); await bar.locator("input").nth(1).fill(cls); await bar.locator("button").click(); await S.wait_for_timeout(300)
    await S.click('#student .tabs button[data-sec="p1"]'); await S.wait_for_timeout(300)
    if pick is not None: await S.locator('#secs .smc').last.locator('.smc-opt').nth(pick).click()
    await S.wait_for_timeout(1200); return S, e
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        A, eA = await student(b, "Nia Cole", "8X2", 1); B, eB = await student(b, "Ali Khan", "8X2", 0); C, eC = await student(b, "Zoe Park", "8Y1", None)
        T = await (await b.new_context(viewport={"width":1366,"height":800})).new_page(); eT=[]; T.on("pageerror", lambda x: eT.append(str(x)))
        await T.goto(URL+"#teacher"); await T.wait_for_timeout(900); await T.evaluate("localStorage.setItem('jw-live-key','owl')")
        i = await T.evaluate("slides.findIndex(s=>s.kind==='hinge')"); await T.evaluate(f"show({i})"); await T.wait_for_timeout(400)
        await T.click("#stage .slide.active .tally-btn"); await T.click(".ty-live"); await T.wait_for_timeout(1200)
        await T.select_option(".ty-cls", "8X2"); await T.wait_for_timeout(800)
        await T.click(".ty-show"); await T.wait_for_timeout(1500)
        print("teacher note:", await T.inner_text(".ty-revnote"))
        for S in (A, B, C): await S.evaluate("window.__live.send('beat')")
        await A.wait_for_timeout(1500)
        for nm, S in (("Nia (B, right)", A), ("Ali (A, wrong)", B), ("Zoe (8Y1)", C)):
            card = S.locator('#secs .smc').last
            print(nm, "→", await card.evaluate("e=>e.classList.contains('rev')"), "|", (await card.locator('.smc-fb').inner_text()).replace("\n"," ") if await card.locator('.smc-fb').count() and await card.locator('.smc-fb').is_visible() else "(nothing shown)")
        await B.locator('#secs .smc').last.screenshot(path="/tmp/bu/reveal_student.png")
        await B.locator('#secs .smc').last.locator('.smc-opt').nth(2).click(force=True); await B.wait_for_timeout(200)
        print("Ali can't change after reveal:", await B.evaluate("state.hinge0.pick"))
        await T.click(".ty-fresh"); await T.wait_for_timeout(1000)
        await B.evaluate("window.__live.send('beat')"); await B.wait_for_timeout(1500)
        print("after Start fresh, Ali's card revealed:", await B.locator('#secs .smc').last.evaluate("e=>e.classList.contains('rev')"))
        print("errors:", eA, eB, eC, eT); await b.close()
asyncio.run(main())
