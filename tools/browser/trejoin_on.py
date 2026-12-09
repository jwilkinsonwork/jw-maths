import asyncio, sys
sys.path.insert(0, "/tmp/bu")
from playwright.async_api import async_playwright
URL="file:///tmp/bu/l10_live.html"
INK = "(r)=>{const c=document.querySelector('.sb-board canvas.ink');if(!c)return -1;const x0=Math.floor(c.width*r[0]),y0=Math.floor(c.height*r[1]),w=Math.floor(c.width*(r[2]-r[0])),h=Math.floor(c.height*(r[3]-r[1]));const d=c.getContext('2d').getImageData(x0,y0,w,h).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i])n++;return n}"
TOP=[0.05,0.05,0.5,0.2]
async def scribble(page, r):
    bb = await page.locator(".sb-board canvas.ink").bounding_box(); x0, y0 = bb['x']+bb['width']*(r[0]+0.03), bb['y']+bb['height']*((r[1]+r[3])/2)
    await page.mouse.move(x0, y0); await page.mouse.down()
    for i in range(14): await page.mouse.move(x0+bb['width']*(r[2]-r[0]-0.06)*i/13, y0+((-1)**i)*bb['height']*0.04)
    await page.mouse.up()
async def openlive(T):
    await T.click("button[aria-label*='Settings'], button:has-text('⚙')"); await T.wait_for_timeout(200); await T.click('[data-a="live"]'); await T.wait_for_timeout(1500)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs=[]; S=[]
        for nm in ("Amy Ade","Ben Bo"):
            pg = await (await b.new_context()).new_page(); pg.on("pageerror", lambda x: errs.append(str(x))); await pg.goto(URL); await pg.wait_for_timeout(400)
            bar = pg.locator("#livebar"); await bar.locator("input").nth(0).fill(nm); await bar.locator("input").nth(1).fill("8X2"); await bar.locator("button").click(); await pg.evaluate("window.__live.send('beat')"); S.append(pg)
        ctx = await b.new_context(viewport={"width":1440,"height":900}); T = await ctx.new_page(); T.on("pageerror", lambda x: errs.append("T "+str(x)))
        await T.goto(URL+"#teacher"); await T.wait_for_timeout(800); await T.evaluate("localStorage.setItem('jw-live-key','owl');localStorage.setItem('jw-board-livedraw','1')"); await openlive(T)
        await T.click(".lv-h [data-gb]"); await T.wait_for_timeout(700); await T.click(".sb-pick [data-all]"); await T.click(".sb-pick [data-go]"); await T.wait_for_timeout(800)
        await scribble(T, TOP); await asyncio.sleep(1.5)
        await T.close(); T = await ctx.new_page(); T.on("pageerror", lambda x: errs.append("T "+str(x))); await T.goto(URL+"#teacher"); await T.wait_for_timeout(800); await openlive(T)
        print("after reload, button:", await T.inner_text(".lv-h [data-gb]"))
        await T.click(".lv-h [data-gb]"); await asyncio.sleep(3)
        print("board back:", await T.locator(".sb-ov").count(), "| tiles:", await T.locator(".sb-side .sb-tile").count(), "| my earlier writing:", await T.evaluate(INK, TOP) > 0)
        await scribble(T, [0.05,0.7,0.5,0.85]); await S[0].evaluate("window.__live.send('beat')"); await asyncio.sleep(3)
        print("students still get new writing:", await S[0].evaluate(INK, [0.05,0.7,0.5,0.85]) > 0, "| and the old:", await S[0].evaluate(INK, TOP) > 0)
        print("errors:", errs); await b.close()
asyncio.run(main())
