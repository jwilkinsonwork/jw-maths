import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg=await (await b.new_context(viewport={"width":1366,"height":680})).new_page(); errs=[]
        pg.on("pageerror",lambda e:errs.append(str(e)))
        await pg.goto("file:///tmp/bu/l10_live.html"); await pg.wait_for_timeout(900)
        for sec in ["donow","p1","p2","practice","exit"]:
            await pg.click(f'#student .tabs button[data-sec="{sec}"]'); await pg.wait_for_timeout(250)
        print("draw buttons:", await pg.evaluate("[...document.querySelectorAll('[data-drawq]')].map(b=>b.dataset.drawq+': '+(QTEXT[b.dataset.drawq].q||'').slice(0,50)+' -> '+drawLinesIn(QTEXT[b.dataset.drawq].q).map(l=>l.text+' ['+l.kind+']').join(' & '))"))
        print("questions known:", await pg.evaluate("Object.keys(QTEXT).length"))
        # settings panel fits on a short screen
        await pg.click('#student .tabs button[data-sec="p1"]'); await pg.wait_for_timeout(200)
        await pg.locator('#secs [data-np]').first.click(); await pg.wait_for_timeout(300)
        await pg.click('.np-tools [data-set]'); await pg.wait_for_timeout(200)
        r=await pg.evaluate("(()=>{const b=document.querySelector('.np-set.cfg').getBoundingClientRect();return [Math.round(b.top),Math.round(b.bottom),innerHeight]})()"); print("settings top/bottom/screen:", r)
        await pg.screenshot(path="/tmp/bu/set_fit.png")
        await pg.click('.np-set .cfg-h [data-ok]'); print("closed from top:", await pg.locator('.np-set.cfg').count()==0)
        print(errs); await b.close()
asyncio.run(main())
