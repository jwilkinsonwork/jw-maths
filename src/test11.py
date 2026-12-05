import asyncio, json
from playwright.async_api import async_playwright
html = open("/home/claude/web/out_l9.html").read()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg = await b.new_page(viewport={"width":1200,"height":900}); errs=[]
        pg.on("pageerror", lambda e: errs.append("page: "+str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
        # srcdoc iframe, like the Claude artifact viewer
        await pg.set_content('<iframe id="f" style="width:1180px;height:880px" sandbox="allow-scripts allow-same-origin allow-popups allow-modals"></iframe>')
        await pg.evaluate("h => { document.getElementById('f').srcdoc = h; }", html)
        await pg.wait_for_timeout(1500)
        f = pg.frames[1]
        f.on = None
        mode = await f.evaluate("document.getElementById('student').classList.contains('hidden') ? 'teacher' : 'student'")
        print("start mode:", mode)
        await f.click(".tabs button[data-sec=p1]"); await f.wait_for_timeout(300)
        print("lockbar:", await f.locator(".lockbar").count())
        q = (await f.query_selector_all("div[data-tier=yellow] .q"))[0]
        await (await q.query_selector("button[data-val='0']")).click()
        for _ in range(2): await (await q.query_selector("[data-check]")).click()
        sb = await q.query_selector("[data-show]"); print("button:", await sb.inner_text(), await sb.is_hidden())
        await sb.click(); await f.wait_for_timeout(100)
        print("hint visible:", await (await q.query_selector(".hint")).is_visible(), "| model visible:", await (await q.query_selector(".model:not(.hint)")).is_visible())
        await q.screenshot(path="shots/lock_q.png")
        # wrong then right code
        await f.fill(".lockbar input", "nope"); await f.click(".lockbar button"); print("wrong code:", await f.inner_text(".lockbar .fb"))
        await f.fill(".lockbar input", "Parallel"); await f.click(".lockbar button"); await f.wait_for_timeout(300)
        q = (await f.query_selector_all("div[data-tier=yellow] .q"))[0]
        print("after unlock button:", await (await q.query_selector("[data-show]")).inner_text())
        # teacher PIN gate
        await f.click("#mTeacher"); await f.wait_for_timeout(200)
        print("pin dialog:", await f.locator(".pin-ov").count())
        await f.fill(".pin-ov input", "1111"); await f.click(".pin-ov [data-ok]"); print("wrong pin:", await f.inner_text(".pin-ov .fb"))
        await f.fill(".pin-ov input", "7319"); await f.click(".pin-ov [data-ok]"); await f.wait_for_timeout(300)
        mode = await f.evaluate("document.getElementById('student').classList.contains('hidden') ? 'teacher' : 'student'")
        print("mode after PIN:", mode)
        await f.click("#codes"); await f.wait_for_timeout(100); await pg.screenshot(path="shots/codes.png", clip={"x":700,"y":0,"width":500,"height":260})
        print(errs); await b.close()
asyncio.run(main())
