# Screenshot every teacher slide of a lesson: python3 shotsB.py u2-l1
import asyncio, sys, os
from playwright.async_api import async_playwright
ID = sys.argv[1]; OUT = f"/tmp/shots/{ID}/all"; os.makedirs(OUT, exist_ok=True)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto(f"file:///home/claude/web/out_{ID}.html#teacher"); await pg.wait_for_timeout(1200)
        n = int((await pg.locator("text=/\\/ \\d+/").first.text_content()).strip("/ "))
        import hashlib; last = None; i = 0
        for _ in range(260):
            await pg.wait_for_timeout(700); img = await pg.screenshot()
            h = hashlib.md5(img).hexdigest()
            if h == last: break
            i += 1; open(f"{OUT}/{i:03d}.png", "wb").write(img); last = h
            await pg.keyboard.press("ArrowRight")
        print(n, "slides; errors:", errs); await b.close()
asyncio.run(main())
