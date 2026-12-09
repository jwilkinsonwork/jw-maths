import asyncio, sys, time
exec(open("/tmp/bu/tslide.py").read().split("async def main")[0].replace('URL = "file:///tmp/bu/" + (sys.argv[1] if len(sys.argv) > 1 else "l5_rt.html")', 'URL = "file:///tmp/bu/" + sys.argv[1]'))
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        A = await join(b, "Nia Cole", errs); B = await join(b, "Amir Khan", errs)
        T = await (await ctxk(b, viewport={"width":1440,"height":900})).new_page(); T.on("pageerror", lambda x: errs.append("T: "+str(x)))
        await T.goto(URL+"#teacher"); await T.wait_for_timeout(1500); await T.evaluate("localStorage.setItem('jw-live-key','owl')")
        n = await T.evaluate("slides.findIndex(s=>s.kind==='ido')"); await T.fill("#goto", str(n+1)); await T.keyboard.press("Enter"); await T.wait_for_timeout(2500)
        t0 = time.time(); await T.click(".slide.active [data-slideboard]")
        await T.wait_for_selector(".sb-ov", timeout=30000); t1 = time.time()
        for _ in range(200):
            if all([await pg.locator(".sb-ov").count() for pg in (A, B)]): break
            await asyncio.sleep(0.1)
        t2 = time.time()
        print(f"{sys.argv[1]}: board on the teacher's screen after {t1-t0:.1f} s; on both students' screens after {t2-t0:.1f} s; errors {errs}")
        await b.close()
asyncio.run(main())
