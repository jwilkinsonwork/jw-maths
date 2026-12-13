import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e))); pg.on("console", lambda m: errs.append("CON " + m.text) if "rror" in m.text else None)
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u13-l3.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(700)
        r = await pg.evaluate("""()=>{const s=document.querySelector('#stage .slide.active [data-svg]'); const m=s.getScreenCTM(),p=s.createSVGPoint();p.x=50;p.y=151;const q=p.matrixTransform(m);
          const el=document.elementFromPoint(q.x,q.y); return [q.x,q.y, el && el.tagName, el && el.closest('svg')===s, s.getBoundingClientRect().toJSON()]}""")
        print(r)
        await pg.mouse.move(r[0], r[1]); await pg.mouse.down(); await pg.mouse.move(r[0] + 100, r[1]); await pg.mouse.move(r[0] + 200, r[1]); await pg.mouse.up(); await pg.wait_for_timeout(200)
        print(await pg.evaluate("document.querySelector('#stage .slide.active [data-svg]').textContent.slice(0,80)"))
        print(errs); await b.close()
asyncio.run(main())
