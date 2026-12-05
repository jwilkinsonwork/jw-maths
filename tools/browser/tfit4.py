import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width":1440,"height":900})
        await pg.goto("file:///home/claude/web/out_u5-l5.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "15"); await pg.press("#goto","Enter"); await pg.wait_for_timeout(300)
        print(await pg.evaluate("""(()=>{const s=document.querySelector('#stage .slide.active');const out=[];for(const c of [...s.children]){const d=c.style.display;c.style.display='none';out.push(String(c.className).slice(0,20)+':'+s.scrollHeight);c.style.display=d;}return out})()"""))
        await b.close()
asyncio.run(main())
