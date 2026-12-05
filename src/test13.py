import asyncio
from playwright.async_api import async_playwright
async def run(pg, path, label):
    html = open(path).read()
    await pg.set_content('<iframe id="f" style="width:1180px;height:880px" sandbox="allow-scripts allow-same-origin allow-popups"></iframe>')
    await pg.evaluate("h => { document.getElementById('f').srcdoc = h; }", html); await pg.wait_for_timeout(1500)
    return pg.frames[1]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg = await b.new_page(viewport={"width":1200,"height":900}); errs=[]
        pg.on("console", lambda m: errs.append(m.text) if m.type == "error" and "ERR_FAILED" not in m.text else None)
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
        f = await run(pg, "/home/claude/web/out_l9_student.html", "student")
        print("student file: modes buttons", await f.locator(".modes").count(), "| slides", await f.locator(".slide").count(), "| tabs", await f.locator(".tabs button").count())
        await f.click(".tabs button[data-sec=p1]"); await f.wait_for_timeout(300)
        print("bar:", (await f.inner_text(".lockbar"))[:120])
        q = (await f.query_selector_all("div[data-tier=yellow] .q"))[0]
        await (await q.query_selector("button[data-val='0']")).click()
        for _ in range(2): await (await q.query_selector("[data-check]")).click()
        print("button:", await (await q.query_selector("[data-show]")).inner_text())
        # simulate an hour later
        await f.evaluate("state.started = Date.now() - 61*60000; save();")
        await f.click(".tabs button[data-sec=p2]"); await f.click(".tabs button[data-sec=p1]"); await f.wait_for_timeout(200)
        q = (await f.query_selector_all("div[data-tier=yellow] .q"))[0]
        print("after an hour:", await f.inner_text("#secs > div > p.small"), "|", await (await q.query_selector("[data-show]")).inner_text())
        for t in ["donow","explore","p2","practice","exit","ext","handin"]:
            await f.click(f".tabs button[data-sec={t}]"); await f.wait_for_timeout(120)
        await f.click(".tabs button[data-sec=p1]"); await f.evaluate("state.started = Date.now(); save();")
        await f.click(".tabs button[data-sec=p2]"); await f.wait_for_timeout(200)
        await pg.screenshot(path="/home/claude/web/shots/student_only.png")
        f = await run(pg, "/home/claude/web/out_l9.html", "teacher")
        print("teacher file: modes", await f.locator(".modes").count(), "| slides", await f.locator(".slide").count(), "| visible mode:", await f.evaluate("document.getElementById('student').classList.contains('hidden') ? 'teacher' : 'student'"))
        print("errors:", errs); await b.close()
asyncio.run(main())
