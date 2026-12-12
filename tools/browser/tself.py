import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1280, "height": 900}); errs = []; pg.on("pageerror", lambda x: errs.append(str(x)[:300]))
        await pg.goto("file:///home/claude/web/out_u5-l8.html#student-p1"); await pg.wait_for_timeout(1200)
        await pg.click('#student .tabs button[data-sec="p1"]'); await asyncio.sleep(0.5)
        q = pg.locator('#secs .q[data-key="wd0-0"]')
        print("has send box:", await q.locator(".wd-send").count(), "| show hidden:", await q.locator("[data-show]").is_hidden())
        await pg.evaluate("() => { state.np = state.np || {}; state.np['wd0-0'] = { s: [{ c: '#1D2C7A', w: 3, p: [120, 140, 400, 150] }], t: '40 x 30', h: 1000 }; save(); }")
        await pg.evaluate("document.querySelector('#secs .q[data-key=\"wd0-0\"] [data-show]').hidden = false")
        await q.locator("[data-show]").click(); await asyncio.sleep(0.3)
        await q.locator("[data-self='1']").click(); await asyncio.sleep(0.3)
        print("after I got it:", await pg.evaluate("JSON.stringify({ok: state['wd0-0'].ok, cls: document.querySelector('#secs .q[data-key=\"wd0-0\"] [data-self=\"1\"]').className, fb: document.querySelector('#secs .q[data-key=\"wd0-0\"] .fb').textContent})"))
        bg = await pg.evaluate("getComputedStyle(document.querySelector('#secs .q[data-key=\"wd0-0\"] [data-self=\"1\"]')).backgroundColor"); print("bg:", bg)
        await q.screenshot(path="/tmp/bu/self.png"); print(errs[:3]); await b.close()
asyncio.run(main())
