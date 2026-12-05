import asyncio, subprocess, os
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await (await b.new_context()).new_page()
        await pg.goto("http://localhost:8787/page/wrapl.html"); await pg.wait_for_timeout(3500); print("before:", await pg.frames[1].evaluate("document.title"))
        s = open("/home/claude/web/lesson.html").read(); open("/home/claude/web/lesson.html", "w").write(s.replace("<title>", "<title>FIXED ", 1))
        env = dict(os.environ, DIST="/tmp/bu/dist/", LIVE_URL="http://127.0.0.1:8787/exec", NO_FIREBASE="1"); subprocess.run(["python3", "/home/claude/web/publish.py"], env=env, capture_output=True)
        open("/home/claude/web/lesson.html", "w").write(s)
        await pg.reload(); await pg.wait_for_timeout(2500); print("next visit (opens the copy, fetches the fix):", await pg.frames[1].evaluate("document.title"))
        await pg.reload(); await pg.wait_for_timeout(2500); print("visit after:", await pg.frames[1].evaluate("document.title"))
        await b.close()
asyncio.run(main())
