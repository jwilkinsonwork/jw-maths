import asyncio, sys
from playwright.async_api import async_playwright
LID = sys.argv[1] if len(sys.argv) > 1 else "u6-l1"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900}); errs = []
        pg.on("pageerror", lambda e: errs.append("ERR " + str(e)[:200])); pg.on("console", lambda m: errs.append("CON " + m.text[:200]) if m.type == "error" else None)
        await pg.goto(f"file:///home/claude/web/out_{LID}.html#teacher"); await pg.wait_for_timeout(1500)
        n = await pg.evaluate("document.querySelectorAll('#stage .slide').length"); print("slides:", n)
        titles = []
        for i in range(1, n + 1):
            await pg.fill("#goto", str(i)); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(350)
            t = await pg.evaluate("(()=>{const s=document.querySelector('#stage .slide.active')||document.querySelector('#stage .slide:not(.hidden)');return s?(s.querySelector('h1,h2,h3')||{}).textContent||'':''})()")
            titles.append(f"{i}:{t.strip()[:38]}"); await pg.screenshot(path=f"/tmp/shots/{LID}/s{i:02d}.png")
        print(" | ".join(titles))
        # student page: every tab
        s2 = await b.new_page(viewport={"width": 1366, "height": 900}); s2.on("pageerror", lambda e: errs.append("S-ERR " + str(e)[:200]))
        await s2.goto(f"file:///home/claude/web/out_{LID}.html#student"); await s2.wait_for_timeout(1500)
        tabs = await s2.evaluate("[...document.querySelectorAll('#student .tabs button, #student [data-tab]')].map(b=>b.textContent.trim()).slice(0,30)"); print("student tabs:", tabs)
        print("errors:", errs[:12]); await b.close()
asyncio.run(main())
