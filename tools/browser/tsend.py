import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); S = await b.new_page(viewport={"width":1280,"height":900}); errs=[]; S.on("pageerror", lambda e: errs.append(str(e)))
        await S.goto("file:///tmp/bu/l5_live.html#student-donow"); await S.wait_for_timeout(900)
        q = '#secs .q[data-key="dn1"]'; await S.fill(q+' input', "7400"); await S.click(q+' [data-check]'); await S.fill(q+' input', "7300"); await S.click(q+' [data-check]')
        r = await S.evaluate("liveHandin('Nia Cole','8X2','test').then(x=>JSON.stringify(x)).catch(e=>String(e))"); print("send:", r)
        print("errors:", errs); await b.close()
asyncio.run(main())
