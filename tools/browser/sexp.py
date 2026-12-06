import asyncio, sys
from playwright.async_api import async_playwright
LID, SEC = sys.argv[1], sys.argv[2]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1366, "height": 900}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto(f"file:///home/claude/web/out_{LID}.html#teacher"); await pg.wait_for_timeout(1000)
        await pg.click("button:has-text('Student: work')"); await pg.wait_for_timeout(1200)
        await pg.click("button:has-text(\"I'm the teacher\")"); await pg.wait_for_timeout(400)
        await pg.fill('#student input[placeholder="Teacher key"]', "owl"); await pg.press('#student input[placeholder="Teacher key"]', "Enter"); await pg.wait_for_timeout(1500)
        await pg.click(f'#student .tabs button[data-sec="{SEC}"]'); await pg.wait_for_timeout(800)
        if len(sys.argv) > 3:
            for c in sys.argv[3].split("|"): await pg.click(c); await pg.wait_for_timeout(400)
        await pg.screenshot(path=f"/tmp/shots/{LID}/st_{SEC}.png"); print(errs); await b.close()
asyncio.run(main())
