import asyncio
from playwright.async_api import async_playwright
async def ctxk(b, **kw):  # a computer where the teacher key has been accepted, so the older tests can use the typed-name join
    c = await b.new_context(**kw); await c.add_init_script("try{localStorage.setItem('jw-live-key','owl');localStorage.setItem('jw-key-ok','owl')}catch(e){} document.addEventListener('DOMContentLoaded',()=>{new MutationObserver(()=>{const b=document.querySelector('[data-asst]'); if(b) b.click();}).observe(document.documentElement,{childList:true,subtree:true})})"); return c

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); S = await (await ctxk(b, viewport={"width":1280,"height":900})).new_page(); errs=[]; S.on("pageerror", lambda e: errs.append(str(e)))
        await S.goto("file:///tmp/bu/l5_live.html#student-donow"); await S.wait_for_timeout(800)
        tags = await S.evaluate("[...document.querySelectorAll('#secs .q[data-key]')].map(q=>q.dataset.key+':'+!!q.querySelector('.wk-tag'))"); print("Do Now tags:", tags)
        q0 = S.locator('#secs .q[data-key="dn0"]'); await q0.locator('input').fill("24000"); await q0.locator('input').press("Enter"); await S.wait_for_timeout(200)
        print("Enter without working:", await q0.locator('.fb').inner_text(), "| tries:", await S.evaluate("state.dn0.tries"))
        await q0.locator('[data-check]').click(); await S.wait_for_timeout(200); print("Check without working, still blocked:", await S.evaluate("state.dn0.tries")==0)
        await q0.screenshot(path="/tmp/bu/wk_block.png")
        await q0.locator('.wk-go').click(); await S.wait_for_timeout(400); print("notepad opened:", await S.locator('.np-ov').count())
        await S.click('.np-tools [data-tool="type"]'); await S.keyboard.type("60 x 400 = 24000"); await S.click('.np-head [data-close]'); await S.wait_for_timeout(300)
        await q0.locator('[data-check]').click(); await S.wait_for_timeout(200); print("after working, checked:", await q0.locator('.fb').inner_text(), "| tries:", await S.evaluate("state.dn0.tries"))
        q1 = S.locator('#secs .q[data-key="dn1"]'); await q1.locator('input').fill("7300"); await q1.locator('[data-check]').click(); await S.wait_for_timeout(200); print("dn1 (no working needed):", await q1.locator('.fb').inner_text())
        # a scribble too small to count
        q3 = S.locator('#secs .q[data-key="dn3"]'); await q3.locator('[data-np]').first.click(); await S.wait_for_timeout(300); await S.click('.np-tools [data-tool="type"]'); await S.keyboard.type("x"); await S.click('.np-head [data-close]'); await S.wait_for_timeout(200)
        await q3.locator('input').nth(0).fill("3x + 5 = 20"); await q3.locator('input').nth(1).fill("5"); await q3.locator('[data-check]').click(); await S.wait_for_timeout(200); print("dn3 with just 'x' typed, blocked:", await S.evaluate("(state.dn3||{}).tries||0")==0)
        print("errors:", errs); await b.close()
asyncio.run(main())
