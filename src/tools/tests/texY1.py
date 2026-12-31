# Y7-U1-L1 explorer (the base 10 board): no page errors; each guided step ticks off only when the board is right
import asyncio, os
from playwright.async_api import async_playwright
async def main():
    os.makedirs("/tmp/shots/y7-u1-l1", exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_y7-u1-l1.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(900)
        SL = "#stage .slide.active "
        async def press(k, a, times=1):
            for _ in range(times): await pg.click(SL + f'button[data-k="{k}"][data-a="{a}"]'); await pg.wait_for_timeout(60)
        st = lambda: pg.inner_text(SL + "[data-fb]")
        rd = lambda: pg.inner_text(SL + "[data-read]")
        nxt = lambda: pg.is_disabled(SL + '[data-b="next"]')
        await press("h", "add", 2); await press("t", "add", 3); await press("o", "add", 5); print("235:", (await rd()).replace("\n", " | "), "| next disabled:", await nxt(), "|", await st())
        await press("o", "sub"); print("234:", (await rd()).replace("\n", " | "), "|", await st(), "| next disabled:", await nxt())
        await pg.click(SL + '[data-b="next"]'); await pg.wait_for_timeout(200)
        await press("t", "up") if False else None
        await press("h", "down"); print("exchange:", (await rd()).replace("\n", " | "), "|", await st())
        await pg.click(SL + '[data-b="next"]'); await pg.wait_for_timeout(200)
        await press("h", "add", 3); await press("t", "add", 4); await press("o", "add", 5); print("345 standard:", (await st()))
        await press("h", "down"); print("345, 14 tens:", (await rd()).replace("\n", " | "), "|", await st())
        await pg.click(SL + '[data-b="next"]'); await pg.wait_for_timeout(200)
        await press("o", "add"); print("1000 step, 10 ones:", await st())
        await press("o", "up"); await press("t", "up"); await press("h", "up"); print("1,000:", (await rd()).replace("\n", " | "), "|", await st())
        await pg.screenshot(path="/tmp/shots/y7-u1-l1/ex1.png")
        await pg.click(SL + '[data-b="next"]'); await pg.wait_for_timeout(200); print("free:", (await pg.inner_text(SL + "[data-head]")))
        await pg.click(SL + '[data-b="look"]'); await pg.wait_for_timeout(200); await pg.screenshot(path="/tmp/shots/y7-u1-l1/ex2.png")
        print("errors:", errs); await b.close()
asyncio.run(main())
