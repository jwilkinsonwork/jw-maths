import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900}); errs=[]
        pg.on("pageerror", lambda e: errs.append(str(e)[:150]))
        await pg.goto("file:///home/claude/web/out_u10-l1.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(500)
        S = "#stage .slide.active "
        for c in ["1", "0", "0", "3", "2"]:
            await pg.click(S + f"button[data-c='{c}']"); await pg.wait_for_timeout(250)
            print(c, await pg.evaluate("[...document.querySelectorAll('#stage .slide.active button[data-c]')].filter(b=>b.getAttribute('aria-pressed')==='true').map(b=>b.dataset.c+':'+b.querySelector('span').textContent).join(' ')"))
        await pg.click(S + "button[data-c='3']"); await pg.wait_for_timeout(250)
        await pg.screenshot(path="/tmp/shots/u10-l1/s04c.png"); print("slide", await pg.input_value("#goto"), errs); await b.close()
asyncio.run(main())
