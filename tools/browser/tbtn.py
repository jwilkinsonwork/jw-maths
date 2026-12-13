import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1366, "height": 900})
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u13-l6.html#student"); await pg.wait_for_timeout(1500)
        await pg.click('#student .tabs button[data-sec="p1"]'); await pg.wait_for_timeout(600)
        print(await pg.evaluate("[...document.querySelectorAll('#secs .q:has(.part)')][0].querySelector('.part').innerHTML.slice(0,600)"))
        await b.close()
asyncio.run(main())
