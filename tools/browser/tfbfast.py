import asyncio, time
from playwright.async_api import async_playwright
URL="file:///tmp/bu/l5_rt.html"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs=[]
        N = await (await b.new_context()).new_page(); N.on("pageerror", lambda x: errs.append(str(x)))
        await N.goto(URL+"#student-donow"); await N.wait_for_timeout(700)
        bar = N.locator("#livebar"); await bar.locator("input").nth(0).fill("Nia Cole"); await bar.locator("input").nth(1).fill("8X2"); await bar.locator("button").first.click(); await N.wait_for_timeout(1500)
        T = await (await b.new_context()).new_page(); T.on("pageerror", lambda x: errs.append("T:"+str(x)))
        await T.goto(URL+"#teacher"); await T.wait_for_timeout(800); await T.evaluate("localStorage.setItem('jw-live-key','owl')")
        await T.evaluate("RT.teacher().then(()=>{ window.__off = rtPresence(()=>{}); })"); await asyncio.sleep(1.5)
        print("teacher knows Nia:", await T.evaluate("Object.keys(RTT.sid)"))
        t0 = time.time()
        await T.evaluate("rtFb('8X2|Nia Cole', 'dn0', { s: [{ c: '#1E8E3E', w: 3, p: [10,10,200,200] }], w: [] }, false)")
        for i in range(40):
            got = await N.evaluate("!!(state.npFb && state.npFb.dn0)")
            if got: break
            await asyncio.sleep(0.05)
        print("marking reached the student in %.2fs (test server checks every 0.2s)" % (time.time()-t0), "| errors:", errs)
        await b.close()
asyncio.run(main())
