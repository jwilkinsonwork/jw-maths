import asyncio
from playwright.async_api import async_playwright
H = "http://localhost:8787/page/"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); ctx = await b.new_context(); O = await ctx.new_page()
        await O.goto(H + "home.html?teacher"); await O.wait_for_timeout(700); await O.fill("#tu", "jwilkinson"); await O.fill("#tk", "owl"); await O.click("[data-go]"); await O.wait_for_timeout(1500)
        L = await ctx.new_page(); await L.goto(H + "l5_live.html#student-donow"); await L.wait_for_timeout(2500)
        await O.click("[data-off]"); await O.wait_for_timeout(1200)
        await L.reload(); await L.wait_for_timeout(3000)
        print(await L.evaluate("({ key: localStorage.getItem('jw-live-key'), ok: localStorage.getItem('jw-key-ok'), keyOK: keyOK(), gated: gated(), staff: staffHere, cls: document.getElementById('student').className, bar: document.getElementById('livebar').innerText.slice(0,90) })"))
        await b.close()
asyncio.run(main())
