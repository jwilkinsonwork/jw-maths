import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        await pg.goto(f"file:///home/claude/web/out_{sys.argv[1]}.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", sys.argv[2]); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(1500)
        print(await pg.evaluate("""(()=>{const s=[...document.querySelectorAll('#stage .slide')].find(x=>getComputedStyle(x).display!=='none'&&x.offsetParent!==null)||document.querySelector('#stage .slide.active');
          const f=s&&s.querySelector('.how-fit'); if(!f) return 'no how-fit';
          const kids=[...f.children].slice(0,2).map(c=>{const cs=getComputedStyle(c);return {cls:c.className,txt:c.textContent.slice(0,60),op:cs.opacity,vis:cs.visibility,disp:cs.display,fs:cs.fontSize,h:c.offsetHeight}});
          const cs=getComputedStyle(f); return JSON.stringify({n:f.children.length,fs:cs.fontSize,h:f.offsetHeight,op:cs.opacity,kids})})()"""))
        await b.close()
asyncio.run(main())
