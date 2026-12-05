import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        ctx=await b.new_context(viewport={"width":390,"height":844}, device_scale_factor=2, is_mobile=True, has_touch=True)
        pg=await ctx.new_page()
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
        await pg.goto("file:///home/claude/web/out_l10.html"); await pg.wait_for_timeout(1000)
        await pg.click('#student .tabs button[data-sec="p1"]'); await pg.wait_for_timeout(500)
        await pg.locator('#student .bu').first.scroll_into_view_if_needed(); await pg.wait_for_timeout(300)
        await pg.screenshot(path="/tmp/bu/m1.png")
        print(await pg.evaluate("(()=>{const v=document.querySelector('#student .bu-view'),c=v.querySelector('.bu-card');const t=document.querySelector('#student .bu-top');return {view:v.clientWidth, card:c.scrollWidth, top:t.scrollWidth, topc:t.clientWidth, doc:document.documentElement.scrollWidth}})()"))
        await pg.click("text=Teacher: present"); await pg.wait_for_timeout(400)
        idx=await pg.evaluate("[...document.querySelectorAll('.slide')].findIndex(s=>s.querySelector('[data-buildup]'))")
        await pg.evaluate(f"show({idx})"); await pg.wait_for_timeout(600); await pg.screenshot(path="/tmp/bu/m2.png")
        await b.close()
asyncio.run(main())
