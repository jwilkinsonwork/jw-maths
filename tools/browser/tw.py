import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        ctx=await b.new_context(viewport={"width":390,"height":800},has_touch=True,is_mobile=True,device_scale_factor=2); pg=await ctx.new_page()
        await pg.goto("file:///home/claude/web/out_l10.html"); await pg.wait_for_timeout(900)
        print(await pg.evaluate("[innerWidth, document.documentElement.scrollWidth, document.querySelector('meta[name=viewport]')?.content]"))
        await pg.click('#student .tabs button[data-sec="p2"]'); await pg.wait_for_timeout(300)
        print(await pg.evaluate("[innerWidth, document.documentElement.scrollWidth, scrollX]"))
        print(await pg.evaluate("[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>392).map(e=>e.tagName+'.'+e.className+'#'+e.id+' '+Math.round(e.getBoundingClientRect().left)+'-'+Math.round(e.getBoundingClientRect().right)).slice(0,12)"))
        await pg.locator('#secs .q [data-np]').first.click(); await pg.wait_for_timeout(500)
        print(await pg.evaluate("[innerWidth, scrollX, JSON.stringify(document.querySelector('.np-win').getBoundingClientRect()), JSON.stringify(document.querySelector('.np-ov').getBoundingClientRect())]"))
        print(await pg.evaluate("[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>innerWidth+2 && !e.closest('.np-ov')).slice(0,6).map(e=>e.tagName+'.'+e.className+' '+Math.round(e.getBoundingClientRect().right))"))
        await b.close()
asyncio.run(main())
