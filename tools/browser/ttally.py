import asyncio
from playwright.async_api import async_playwright
URL="file:///tmp/bu/u5l1_live.html"
async def student(b, name, cls, picks):
    S = await (await b.new_context(viewport={"width":1280,"height":800})).new_page(); e=[]; S.on("pageerror", lambda x: e.append(str(x)))
    await S.goto(URL); await S.wait_for_timeout(800)
    bar = S.locator("#livebar"); await bar.locator("input").nth(0).fill(name); await bar.locator("input").nth(1).fill(cls); await bar.locator("button").click(); await S.wait_for_timeout(300)
    await S.click('#student .tabs button[data-sec="p1"]'); await S.wait_for_timeout(300)
    mc = S.locator('#secs .smc'); 
    await mc.nth(0).locator('.smc-opt').nth(picks[0]).click()
    await mc.last.locator('.smc-opt').nth(picks[1]).click()   # the hinge, at the end of Part 1
    await S.wait_for_timeout(1500)
    return S, e, await mc.last.locator('.qn').inner_text()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        studs = [await student(b, n, c, pk) for n, c, pk in [("Nia Cole","8X2",(2,1)),("Ali Khan","8X2",(3,0)),("Zoe Park","8Y1",(2,1)),("Ben Ray","8X2",(2,1))]]
        print("last student card:", studs[0][2])
        T = await (await b.new_context(viewport={"width":1366,"height":800})).new_page(); eT=[]; T.on("pageerror", lambda x: eT.append(str(x)))
        await T.goto(URL+"#teacher"); await T.wait_for_timeout(900)
        await T.evaluate("localStorage.setItem('jw-live-key','owl')")
        i = await T.evaluate("slides.findIndex(s=>s.kind==='hinge')"); await T.evaluate(f"show({i})"); await T.wait_for_timeout(500)
        await T.click("#stage .slide.active .tally-btn"); await T.wait_for_timeout(300)
        await T.click(".ty-live"); await T.wait_for_timeout(1500)
        print("live:", (await T.inner_text(".ty-lst")), "| counts:", await T.evaluate("[...document.querySelectorAll('.ty-n')].map(x=>x.textContent).join(' ')"))
        await T.select_option(".ty-cls", "8X2"); await T.wait_for_timeout(1200)
        print("8X2 only:", await T.evaluate("[...document.querySelectorAll('.ty-n')].map(x=>x.textContent).join(' ')"))
        await T.click(".ty-row[data-i='1'] .ty-add"); await T.wait_for_timeout(200)
        print("who chose B:", await T.inner_text(".ty-row[data-i='1'] .ty-who"))
        await T.check(".ty-hidecb"); await T.wait_for_timeout(200); print("hidden:", await T.evaluate("[...document.querySelectorAll('.ty-n')].map(x=>x.textContent).join(' ')"))
        await T.click(".ty-show"); await T.wait_for_timeout(300); print("verdict:", (await T.inner_text(".ty-verdict")).replace("\n"," | ")[:220])
        await T.screenshot(path="/tmp/bu/tally_live.png")
        # a student changes their mind; the tally follows
        S = studs[1][0]; await S.locator('#secs .smc').last.locator('.smc-opt').nth(1).click(); await S.wait_for_timeout(5500)
        print("after Ali changes:", await T.evaluate("[...document.querySelectorAll('.ty-n')].map(x=>x.textContent).join(' ')"))
        await T.click(".ty-fresh"); await T.wait_for_timeout(1200); print("start fresh:", await T.evaluate("[...document.querySelectorAll('.ty-n')].map(x=>x.textContent).join(' ')"))
        await T.click(".ty-live"); await T.wait_for_timeout(200); await T.keyboard.press("a"); await T.keyboard.press("b")
        print("by hand again:", await T.evaluate("[...document.querySelectorAll('.ty-n')].map(x=>x.textContent).join(' ')"))
        print("errors:", [s[1] for s in studs], eT); await b.close()
asyncio.run(main())
