import asyncio, sys
from playwright.async_api import async_playwright
INIT = "try{localStorage.setItem('jw-live-key','owl');localStorage.setItem('jw-key-ok','owl')}catch(e){}"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); c = await b.new_context(viewport={"width":1440,"height":900}); await c.add_init_script(INIT); pg = await c.new_page()
        await pg.goto(f"file:///home/claude/web/out_{sys.argv[1]}.html#teacher"); await pg.wait_for_timeout(1500)
        n = await pg.evaluate("slides.findIndex(s=>s.kind==='how')"); await pg.fill("#goto", str(n+1)); await pg.press("#goto","Enter"); await pg.wait_for_timeout(500)
        print(await pg.evaluate("document.querySelector('#stage .slide.active').innerText.slice(0,400)"))
        print(await pg.evaluate("document.querySelector('#stage .slide.active').innerHTML.length"))
        await b.close()
asyncio.run(main())
