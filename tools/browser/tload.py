import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); ctx = await b.new_context(viewport={"width": 1000, "height": 600}); pg = await ctx.new_page()
        cdp = await ctx.new_cdp_session(pg); await cdp.send("Network.enable"); await cdp.send("Network.emulateNetworkConditions", {"offline": False, "latency": 50, "downloadThroughput": 400000, "uploadThroughput": 100000})
        await pg.goto("http://127.0.0.1:8790/loader.html")
        for i in range(6):
            await pg.wait_for_timeout(500)
            try: print(i, await pg.evaluate("(()=>{const p=document.querySelector('[data-pc]');return p? p.textContent+' '+document.querySelector('[data-m]').textContent : 'loaded: '+document.title})()"))
            except Exception as e: print(i, 'nav', str(e)[:60])
            if i == 2: await pg.screenshot(path="/tmp/shots/loader_mid.png")
        await pg.wait_for_timeout(4000); print(await pg.title())
        await b.close()
asyncio.run(main())
