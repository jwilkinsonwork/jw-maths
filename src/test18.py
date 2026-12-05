import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg = await b.new_page(viewport={"width":1366,"height":800}); errs=[]
        pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
        await pg.goto("file:///home/claude/web/out_l9.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.evaluate("setMode('teacher'); show(slides.findIndex(s=>s.kind==='kw'))"); await pg.wait_for_timeout(400)
        await pg.screenshot(path="/home/claude/web/shots/kw_front.png")
        cards = await pg.query_selector_all(".slide.active .kwcard")
        await cards[0].click(); await cards[3].click(); await pg.wait_for_timeout(800)
        print("slide after flips:", await pg.evaluate("cur"))
        await pg.screenshot(path="/home/claude/web/shots/kw_flip.png")
        await cards[3].click(); await pg.wait_for_timeout(700)
        print("card 4 flipped back:", not await pg.evaluate("document.querySelectorAll('.slide.active .kwcard')[3].classList.contains('flipped')"))
        for k in range(5):
            c = (await pg.query_selector_all(".slide.active .kwcard"))[k]
            if not await pg.evaluate(f"document.querySelectorAll('.slide.active .kwcard')[{k}].classList.contains('flipped')"): await c.click(); await pg.wait_for_timeout(650)
            await pg.click(f".slide.active .kwcard[data-k='{k}'] .kw-zoom"); await pg.wait_for_timeout(2600 if k != 4 else 7000)
            await pg.screenshot(path=f"/home/claude/web/shots/kw_viz{k}.png")
            await pg.click(".kw-close"); await pg.wait_for_timeout(200)
        print("modal closed:", await pg.locator(".kw-modal").count() == 0, "| slide still:", await pg.evaluate("cur"))
        print(errs); await b.close()
asyncio.run(main())
