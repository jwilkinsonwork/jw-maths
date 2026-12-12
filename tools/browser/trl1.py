import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await (await b.new_context()).new_page()
        import json,urllib.request; urllib.request.urlopen(urllib.request.Request("http://127.0.0.1:8787/exec", data=json.dumps({"t": "classes", "key": "owl", "classes": {"8X2": ["Zoe Brown", "Nia Cole"]}}).encode(), headers={"Content-Type": "text/plain"})); await pg.goto("file:///tmp/bu/l12_rl.html#student-p1"); await pg.wait_for_timeout(1500)
        print(await pg.evaluate("[...document.querySelectorAll('#livebar input, #livebar select, #livebar button')].map(e => e.tagName + ':' + (e.getAttribute('aria-label')||e.placeholder||e.textContent).slice(0,30) + ':' + !!e.offsetParent).join(' | ')"))
        await b.close()
asyncio.run(main())
