import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        await pg.goto(f"file:///home/claude/web/out_{sys.argv[1]}.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", sys.argv[2]); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(1200)
        print(await pg.evaluate("""(()=>{const out=[];document.querySelectorAll('#stage svg[aria-label="'+%r+'"]').forEach(sv=>{if(!sv.getBoundingClientRect().width)return;let e=sv,ch=[];for(let i=0;i<5&&e;i++){ch.push((e.tagName+'.'+[...e.classList].join('.'))+' w='+Math.round(e.getBoundingClientRect().width));e=e.parentElement}out.push(ch.join(' < '))});return out.join('\\n')})()""" % sys.argv[3]))
        await b.close()
asyncio.run(main())
