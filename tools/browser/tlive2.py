import asyncio, sys, time
exec(open("/tmp/bu/tlive.py").read().split("\nasync def main")[0])
async def wait_ink(pg, r, limit=12, gone=False):
    t0 = time.time()
    while time.time()-t0 < limit:
        v = await pg.evaluate(INK, r)
        if (v == 0) if gone else (v > 0): return round(time.time()-t0, 1)
        await asyncio.sleep(0.05)
    return None
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        A = await join(b, "Nia Cole", errs); B = await join(b, "Amir Khan", errs)
        T = await (await ctxk(b, viewport={"width":1440,"height":900})).new_page(); T.on("pageerror", lambda x: errs.append("T: "+str(x)))
        await T.goto(URL+"#teacher"); await T.wait_for_timeout(900); await T.evaluate("localStorage.setItem('jw-live-key','owl'); localStorage.setItem('jw-board-livedraw','1')")
        n = await T.evaluate("slides.findIndex(s=>s.kind==='ido')"); await T.fill("#goto", str(n+1)); await T.keyboard.press("Enter"); await T.wait_for_timeout(600)
        await T.click(".slide.active [data-slideboard]")
        t0 = time.time()
        while time.time()-t0 < 20 and not (await A.locator(".sb-ov").count() and await B.locator(".sb-ov").count()): await asyncio.sleep(0.1)
        await asyncio.sleep(2)
        print("switch remembered and on:", await T.is_checked("[data-rtd]"), "| Amir:", await B.inner_text(".sb-ov [data-st]"))
        await scribble(T, LEFT); print("teacher line on Amir's:", await wait_ink(B, LEFT))
        # work together: Amir sees Nia's line as she draws it
        await T.click("[data-mode=collab]"); await asyncio.sleep(3.5)
        task = asyncio.ensure_future(slow(A, RIGHT, 2.4)); t = await wait_ink(B, RIGHT)
        print(f"Work together: Amir sees Nia's line after {t} s, pen still down: {not task.done()}"); await task; await A.mouse.up()
        # back to I do, you do: Amir no longer gets Nia's lines
        await T.click("[data-mode=copy]"); await asyncio.sleep(3.5)
        print("I do, you do again: Nia's line hidden on Amir's:", await B.evaluate(INK, RIGHT) == 0)
        await scribble(A, LOW); await asyncio.sleep(2.5); print("Nia's new line not on Amir's:", await B.evaluate(INK, LOW) == 0)
        # late joiner gets the teacher's writing
        C = await join(b, "Zoe Brown", errs); await C.evaluate("window.__live.send('beat')")
        t0 = time.time()
        while time.time()-t0 < 20 and not await C.locator(".sb-ov").count(): await asyncio.sleep(0.1)
        print("late joiner: board", await C.locator(".sb-ov").count(), "| teacher's line after", await wait_ink(C, LEFT), "s | status", await C.inner_text(".sb-ov [data-st]"))
        # Nia reloads: her writing comes back, and her next line reaches the teacher
        await A.reload(); await A.wait_for_timeout(800); await A.evaluate("window.__live.send('beat')")
        t0 = time.time()
        while time.time()-t0 < 20 and not await A.locator(".sb-ov").count(): await asyncio.sleep(0.1)
        print("Nia after reload: board", await A.locator(".sb-ov").count(), "| her earlier line back after", await wait_ink(A, LOW, 15), "s | teacher's line:", await wait_ink(A, LEFT))
        await T.click(".sb-side .sb-tile:has-text('Nia')"); await asyncio.sleep(1)
        await scribble(A, [0.05, 0.75, 0.4, 0.88]); print("her new line on the teacher's view of her board after", await wait_ink(T, [0.05, 0.75, 0.4, 0.88]), "s | older lines still there:", await T.evaluate(INK, LOW) > 0)
        await T.screenshot(path="/tmp/bu/tlive2_t.png")
        print("errors:", errs)
        await b.close()
asyncio.run(main())
