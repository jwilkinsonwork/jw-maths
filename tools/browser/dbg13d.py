import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u13-l3.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(700)
        print(await pg.evaluate("""()=>{const s=document.querySelector('#stage .slide.active [data-svg]'),c=getComputedStyle(s);return [c.height,c.maxHeight,c.width,[...document.styleSheets].flatMap(ss=>{try{return [...ss.cssRules]}catch(e){return []}}).filter(r=>r.selectorText&&s.matches(r.selectorText)).map(r=>r.cssText.slice(0,140))]}"""))
        await b.close()
asyncio.run(main())
