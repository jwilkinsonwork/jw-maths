import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width":1440,"height":900})
        await pg.goto("file:///home/claude/web/out_u5-l5.html#teacher"); await pg.wait_for_timeout(900)
        for n in [int(x) for x in sys.argv[1:]]:
            await pg.fill("#goto", str(n)); await pg.press("#goto","Enter"); await pg.wait_for_timeout(300)
            print(f"--- slide {n}")
            print(await pg.evaluate("""(()=>{const s=document.querySelector('#stage .slide.active')||document.querySelector('#stage .slide:not(.hidden)');const out=[];const walk=(e,d)=>{if(d>4)return;for(const c of e.children){out.push('  '.repeat(d)+c.tagName.toLowerCase()+(c.className&&typeof c.className=='string'?'.'+c.className.trim().replace(/\\s+/g,'.'):'')+(c.children.length?'':' «'+(c.textContent||'').trim().slice(0,30)+'»'));walk(c,d+1)}};walk(s,0);return (s.className)+'\\n'+out.slice(0,45).join('\\n')})()"""))
        await b.close()
asyncio.run(main())
