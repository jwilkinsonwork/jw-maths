import asyncio
from playwright.async_api import async_playwright
async def ctxk(b, **kw):  # a computer where the teacher key has been accepted, so the older tests can use the typed-name join
    c = await b.new_context(**kw); await c.add_init_script("try{localStorage.setItem('jw-live-key','owl');localStorage.setItem('jw-key-ok','owl')}catch(e){} document.addEventListener('DOMContentLoaded',()=>{new MutationObserver(()=>{const b=document.querySelector('[data-asst]'); if(b) b.click();}).observe(document.documentElement,{childList:true,subtree:true})})"); return c

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        T = await (await ctxk(b, viewport={"width":1366,"height":800})).new_page()
        await T.goto("file:///tmp/bu/l5_live.html#teacher"); await T.wait_for_timeout(1000)
        n = await T.evaluate("[...document.querySelectorAll('.slide')].findIndex(s=>s.querySelector('.kwcard'))")
        await T.fill("#goto", str(n+1)); await T.keyboard.press("Enter"); await T.wait_for_timeout(800)
        await T.screenshot(path="/tmp/bu/kw_cards.png")
        await T.locator(".slide:not(.hidden) .kwcard, .kwcard").nth(1).click(); await T.wait_for_timeout(900); await T.screenshot(path="/tmp/bu/kw_cards_flip.png")
        await b.close()
asyncio.run(main())
