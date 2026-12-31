# Y7-U1-L4 explorer (the digit mover): no page errors; each guided step ticks off only when the board is right
import asyncio, os
from playwright.async_api import async_playwright
async def main():
    os.makedirs("/tmp/shots/y7-u1-l4", exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_y7-u1-l4.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(900)
        SL = "#stage .slide.active "
        async def op(o, times=1):
            for _ in range(times): await pg.click(SL + f'button[data-o="{o}"]'); await pg.wait_for_timeout(120)
        st = lambda: pg.inner_text(SL + "[data-fb]")
        rd = lambda: pg.inner_text(SL + "[data-read]")
        nxt = lambda: pg.is_disabled(SL + '[data-b="next"]')
        zeros = lambda: pg.evaluate("() => [...document.querySelectorAll('#stage .slide.active [data-z]')].map(e => e.textContent).length")
        print("start:", await rd(), "| next disabled:", await nxt())
        await op("-1"); print("÷10 (wrong way):", await rd(), "|", await st()); await op("r"); await op("1"); await pg.wait_for_timeout(600); print("×10:", await rd(), "|", await st(), "| zeros:", await zeros())
        await pg.click(SL + '[data-b="next"]'); await pg.wait_for_timeout(300)
        await op("-2"); await pg.wait_for_timeout(600); print("52÷100:", await rd(), "|", await st(), "| zeros:", await zeros())
        await pg.click(SL + '[data-b="next"]'); await pg.wait_for_timeout(300)
        await op("2"); await pg.wait_for_timeout(600); print("0.7×100:", await rd(), "|", await st(), "| zeros:", await zeros())
        await pg.click(SL + '[data-b="next"]'); await pg.wait_for_timeout(300)
        await op("-2"); print("4500÷100:", await rd(), "|", await st()); await op("-1"); print("÷10:", await rd(), "|", await st())
        print("÷ buttons at 0.045? ", end=""); await op("-1"); await op("-1"); print(await rd(), "| ÷10 disabled:", await pg.is_disabled(SL + 'button[data-o="-1"]'), "| ÷100 disabled:", await pg.is_disabled(SL + 'button[data-o="-2"]'))
        await pg.screenshot(path="/tmp/shots/y7-u1-l4/ex1.png")
        await pg.click(SL + '[data-b="next"]'); await pg.wait_for_timeout(200); print("free:", (await pg.inner_text(SL + "[data-head]")))
        await pg.fill(SL + "[data-in]", "0.3"); await pg.click(SL + '[data-b="set"]'); await op("2"); await op("1"); await pg.wait_for_timeout(700); print("own 0.3 ×100 ×10:", await rd(), "| zeros:", await zeros()); await pg.screenshot(path="/tmp/shots/y7-u1-l4/ex2.png")
        await pg.fill(SL + "[data-in]", "12345"); await pg.click(SL + '[data-b="set"]'); print("too long:", await st())
        print("errors:", errs); await b.close()
asyncio.run(main())
