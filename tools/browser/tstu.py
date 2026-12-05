import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width":1280,"height":900}); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto("file:///home/claude/web/out_u5-l5.html#student-donow"); await pg.wait_for_timeout(900)
        secs = await pg.evaluate("[...document.querySelectorAll('#student .tabs button[data-sec]')].map(b=>b.dataset.sec)")
        for i,s in enumerate(secs):
            await pg.click(f'#student .tabs button[data-sec="{s}"]'); await pg.wait_for_timeout(400)
            if s == "practice": await pg.click('.tierpick button[data-t="bronze"]'); await pg.wait_for_timeout(300)
            await pg.screenshot(path=f"/tmp/bu/stu_{i:02d}_{s}.png")
        print(secs, errs); await b.close()
asyncio.run(main())
