import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        S = await (await b.new_context(viewport={"width":1280,"height":700})).new_page()
        await S.goto("http://localhost:8787/page/l5_live.html#student-donow"); await S.wait_for_timeout(250); await S.screenshot(path="/tmp/shots/g_wait.png")
        await b.close()
asyncio.run(main())
