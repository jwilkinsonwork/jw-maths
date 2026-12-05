import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width":900,"height":1200})
        await pg.goto("file:///tmp/bu/rep_drive.html"); await pg.wait_for_timeout(500)
        await pg.screenshot(path="/tmp/bu/rep_drive.png", full_page=True)
        await pg.pdf(path="/tmp/bu/rep_drive.pdf", format="A4", print_background=True, margin={"top":"12mm","bottom":"12mm","left":"12mm","right":"12mm"})
        await b.close()
asyncio.run(main())
