import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        for lid, n in [("u12-l8", None), ("u13-l3", None), ("u13-l6", 11)]:
            pg = await b.new_page(viewport={"width": 1440, "height": 900})
            await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
            await pg.goto(f"file:///home/claude/web/out_{lid}.html#teacher"); await pg.wait_for_timeout(1000)
            idx = await pg.evaluate("[...document.querySelectorAll('#stage .slide')].findIndex(s=>/How to/.test((s.querySelector('h1,h2')||{}).textContent||''))")
            await pg.fill("#goto", str(idx + 1)); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(500)
            info = await pg.evaluate("(()=>{const s=document.querySelector('#stage .slide.active');return [s.innerText.slice(0,300), s.querySelectorAll('*').length]})()")
            print(lid, idx + 1, info)
            await pg.keyboard.press("ArrowRight"); await pg.wait_for_timeout(400)
            print(" after →:", (await pg.evaluate("document.querySelector('#stage .slide.active').innerText"))[:200].replace("\n", " | "))
        await b.close()
asyncio.run(main())
