import asyncio, sys
from playwright.async_api import async_playwright
# time the pen on a crowded shared board and on the teacher's marking pad: old engine vs new
MOVE = """async (n) => { const c = document.querySelector('.sb-board canvas.ink'), r = c.getBoundingClientRect(); const ev = (t, x, y) => c.dispatchEvent(new PointerEvent(t, { clientX: r.left + x, clientY: r.top + y, pointerId: 1, bubbles: true, isPrimary: true, pointerType: 'pen' }));
  for (let s = 0; s < n; s++) { const y = 20 + (s % 40) * (r.height - 40) / 40; ev('pointerdown', 20, y); for (let i = 1; i < 30; i++) ev('pointermove', 20 + i * (r.width - 40) / 30, y + (i % 2) * 6); ev('pointerup', r.width - 20, y); } }"""
TIME = """async () => { const c = document.querySelector('.sb-board canvas.ink'), r = c.getBoundingClientRect(); const ev = (t, x, y) => c.dispatchEvent(new PointerEvent(t, { clientX: r.left + x, clientY: r.top + y, pointerId: 1, bubbles: true, isPrimary: true, pointerType: 'pen' }));
  const t0 = performance.now(); ev('pointerdown', 30, 200); for (let i = 1; i < 60; i++) ev('pointermove', 30 + i * 8, 200 + (i % 2) * 6); const t1 = performance.now(); ev('pointerup', 520, 200); const t2 = performance.now();
  return [(t1 - t0) / 59, t2 - t1]; }"""
async def run(b, url):
    T = await (await b.new_context(viewport={"width":1440,"height":900})).new_page()
    A = await (await b.new_context(viewport={"width":1200,"height":760})).new_page()
    await A.goto(url); await A.wait_for_timeout(600); bar = A.locator("#livebar"); await bar.locator("input").nth(0).fill("Amy Ade"); await bar.locator("input").nth(1).fill("8X2"); await bar.locator("button").first.click(); await A.wait_for_timeout(200); await A.evaluate("window.__live.send('beat')")
    await T.goto(url+"#teacher"); await T.wait_for_timeout(800); await T.evaluate("localStorage.setItem('jw-live-key','owl')")
    await T.click("button[aria-label*='Settings'], button:has-text('⚙')"); await T.wait_for_timeout(200); await T.click('[data-a="live"]'); await T.wait_for_timeout(1500)
    await T.click(".lv-h [data-gb]"); await T.wait_for_timeout(800); await T.select_option(".sb-pick [data-c]", "8X2"); await T.click(".sb-pick [data-all]"); await T.click(".sb-pick [data-go]"); await T.wait_for_timeout(1200)
    await T.evaluate(MOVE, 250)  # a full board: 250 lines of writing
    await T.wait_for_timeout(500)
    await T.evaluate("(() => { const t0 = performance.now(); return 0; })()")
    res = [await T.evaluate(TIME) for _ in range(5)]
    mv = sum(r[0] for r in res) / 5; up = sum(r[1] for r in res) / 5
    await T.context.close(); await A.context.close(); return mv, up
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        for name in ("l5_old", "l5_live"):
            mv, up = await run(b, f"file:///tmp/bu/{name}.html")
            print(f"{name}: each pen movement {mv:.2f} ms | pen lift {up:.2f} ms")
        await b.close()
asyncio.run(main())
