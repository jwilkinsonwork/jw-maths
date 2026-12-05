import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width":1280,"height":900})
        await pg.goto("file:///home/claude/web/out_u5-l4.html#student-donow"); await pg.wait_for_timeout(700)
        print(await pg.evaluate("[...document.querySelectorAll('#student .tabs button[data-sec]')].map(b=>b.dataset.sec+':'+b.textContent.trim())"))
        await pg.click('#student .tabs button[data-sec="practice"]'); await pg.wait_for_timeout(400)
        print(await pg.evaluate("[...document.querySelectorAll('#secs [data-key], #secs [data-np]')].slice(0,8).map(e=>(e.dataset.key||e.dataset.np))"))
        print(await pg.evaluate("document.querySelector('#secs').innerText.slice(0,600)"))
        await b.close()
asyncio.run(main())
