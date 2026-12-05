import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width":1280,"height":900})
        await pg.goto("file:///home/claude/web/out_u5-l5.html#student-donow"); await pg.wait_for_timeout(900)
        out=set()
        for s in ["donow","kw","explore","p1","p2","practice","ext","exit","board","handin"]:
            await pg.click(f'#student .tabs button[data-sec="{s}"]'); await pg.wait_for_timeout(300)
            r = await pg.evaluate("""(()=>{const o=[];for(const e of document.querySelectorAll('#student *')){const cs=getComputedStyle(e);if(parseFloat(cs.borderTopWidth)>=2&&(cs.borderTopColor==='rgb(15, 61, 69)')&&e.offsetWidth>60)o.push(e.tagName.toLowerCase()+'.'+String(e.className).trim().split(/\\s+/)[0]);}return o})()""")
            out.update(r)
        print(sorted(out)); await b.close()
asyncio.run(main())
