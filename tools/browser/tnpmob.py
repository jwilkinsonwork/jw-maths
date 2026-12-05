import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        ctx=await b.new_context(viewport={"width":390,"height":800},has_touch=True,is_mobile=True,device_scale_factor=2); pg=await ctx.new_page(); errs=[]
        pg.on("pageerror",lambda e:errs.append(str(e)))
        await pg.goto("file:///home/claude/web/out_l10.html"); await pg.wait_for_timeout(900)
        await pg.click('#student .tabs button[data-sec="p2"]'); await pg.wait_for_timeout(300)
        await pg.locator('#secs .q [data-np]').first.click(); await pg.wait_for_timeout(500)
        await pg.click('.np-tools [data-set]'); await pg.wait_for_timeout(200); await pg.screenshot(path='/tmp/bu/np_mob_set.png')
        await pg.click('.np-set [data-k="left"][data-v="true"]') if await pg.locator('.np-set [data-k="left"]').count() else None
        await pg.click('.np-set [data-ok]'); await pg.wait_for_timeout(200); await pg.screenshot(path='/tmp/bu/np_mob.png'); print(errs); await b.close()
asyncio.run(main())
