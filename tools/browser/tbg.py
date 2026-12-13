# A student's tab goes to the background for 7 minutes in a real (visible) Chrome with its normal background-tab throttling.
import asyncio, time, sys
from playwright.async_api import async_playwright
URL = "file:///home/claude/web/out_u14-l12.html"; MIN = float(sys.argv[1]) if len(sys.argv) > 1 else 7
INIT = "try{localStorage.setItem('jw-live-key','owl');localStorage.setItem('jw-key-ok','owl')}catch(e){} document.addEventListener('DOMContentLoaded',()=>{new MutationObserver(()=>{const b=document.querySelector('[data-asst]'); if(b) b.click();}).observe(document.documentElement,{childList:true,subtree:true})});"
SPY = "window.__hb=[];const _f=window.fetch;window.fetch=function(u,o){try{const s=String(u)+' '+String(o&&o.body||'');if(/\\/hb/.test(s))window.__hb.push(Math.round(performance.now()/1000));}catch(e){}return _f.apply(this,arguments)};"
async def main():
    async with async_playwright() as p:
        # the student's Chrome: visible, with Chrome's own throttling left on (Playwright normally switches it off)
        import shutil; shutil.rmtree("/tmp/bu/prof", ignore_errors=True)
        sc = await p.chromium.launch_persistent_context("/tmp/bu/prof", executable_path="/usr/bin/google-chrome", headless=False, viewport={"width": 1100, "height": 700},
            ignore_default_args=["--disable-background-timer-throttling", "--disable-renderer-backgrounding", "--disable-backgrounding-occluded-windows", "--disable-ipc-flooding-protection"])
        tb = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        await sc.add_init_script(INIT + SPY)
        A = sc.pages[0] if sc.pages else await sc.new_page(); errs = []; A.on("pageerror", lambda x: errs.append("A: " + str(x)[:150]))
        await A.goto(URL + "#student-donow"); await A.wait_for_timeout(800)
        bar = A.locator("#livebar"); await bar.locator("input:visible").nth(0).fill("Ade, Amy"); await bar.locator("input:visible").nth(1).fill("8X2"); await bar.locator("button:visible").first.click(); await A.wait_for_timeout(400)
        tc = await tb.new_context(viewport={"width": 1440, "height": 900}); await tc.add_init_script(INIT)
        T = await tc.new_page(); T.on("pageerror", lambda x: errs.append("T: " + str(x)[:150]))
        await T.goto(URL + "#teacher"); await T.wait_for_timeout(900)
        await T.click("#setBtn"); await T.wait_for_timeout(200); await T.click('[data-a="live"]'); await T.wait_for_timeout(1200)
        await T.click(".lv-h [data-mon]"); await asyncio.sleep(5)
        st = """(()=>{const t=[...document.querySelectorAll('.cc-tile')].find(x=>x.innerText.includes('Amy'));if(!t)return 'no tile';
          const cls=[...t.classList].filter(c=>c.startsWith('st-')).join(' ');const s=t.querySelector('.cc-st, [data-st], .st')||t;
          return cls+' | lag '+(t.dataset.lag||'0')+' | '+t.innerText.replace(/\\s+/g,' ').slice(0,70)})()"""
        print("before:", await T.evaluate(st), "| Amy's page visible:", await A.evaluate("document.visibilityState"))
        # another tab comes to the front: Amy's lesson tab is now in the background
        cdp = await sc.new_cdp_session(A); await cdp.send("Emulation.setFocusEmulationEnabled", {"enabled": False})
        async with sc.expect_page() as pi: await A.evaluate("window.open('about:blank', '_blank')")
        B = await pi.value; cdpb = await sc.new_cdp_session(B); await cdpb.send("Emulation.setFocusEmulationEnabled", {"enabled": False})
        wa = await cdp.send("Browser.getWindowForTarget"); wb = await cdpb.send("Browser.getWindowForTarget"); print("same window:", wa["windowId"] == wb["windowId"])
        await B.bring_to_front(); await asyncio.sleep(1.5)
        print("Amy's tab now:", await A.evaluate("document.visibilityState"), "| heartbeats sent so far:", len(await A.evaluate("window.__hb")))
        t0 = time.time(); last = None; log = []
        await T.screenshot(path="/tmp/shots/bg_0.png")
        while time.time() - t0 < MIN * 60:
            s = await T.evaluate(st); el = round(time.time() - t0)
            if s != last: log.append((el, s)); print(f"{el:>4}s  {s}", flush=True); last = s
            if el in range(355, 362) and not any("6min" in x for x in errs): await T.screenshot(path="/tmp/shots/bg_6min.png"); errs.append("6min shot")
            await asyncio.sleep(2)
        hb = await A.evaluate("window.__hb"); start = hb[0] if hb else 0
        gaps = [b - a for a, b in zip(hb, hb[1:])]
        print("heartbeats sent while hidden:", len(hb), "| gaps (s) in first 5 min (max):", max([g for g, t in zip(gaps, hb[1:]) if t - start < 300] or [0]), "| gaps after 5 min:", [g for g, t in zip(gaps, hb[1:]) if t - start >= 300][:20])
        await A.bring_to_front(); t1 = time.time()
        for _ in range(20):
            s = await T.evaluate(st)
            if s != last: print(f"back +{round(time.time() - t1, 1)}s  {s}", flush=True); last = s
            await asyncio.sleep(0.5)
        print("errors:", [e for e in errs if e != "6min shot"])
        await sc.close(); await tb.close()
asyncio.run(main())
