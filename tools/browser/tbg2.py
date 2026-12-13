# A student's lesson tab sits in the background for N minutes in a real, visible Chrome (no Playwright in that Chrome: plain DevTools protocol),
# with Chrome's normal background-tab throttling. The teacher's Live screens (a separate Chrome) is watched throughout.
import asyncio, json, time, sys, subprocess, shutil, urllib.request, websockets
from playwright.async_api import async_playwright
URL = "file:///home/claude/web/out_u14-l12.html"; MIN = float(sys.argv[1]) if len(sys.argv) > 1 else 7
INIT = "try{localStorage.setItem('jw-live-key','owl');localStorage.setItem('jw-key-ok','owl')}catch(e){} document.addEventListener('DOMContentLoaded',()=>{new MutationObserver(()=>{const b=document.querySelector('[data-asst]'); if(b) b.click();}).observe(document.documentElement,{childList:true,subtree:true})});"
SPY = "window.__hb=[];window.__tk=[];const _f=window.fetch;window.fetch=function(u,o){try{const s=String(u)+' '+String(o&&o.body||'');if(/\\/hb/.test(s))window.__hb.push(Math.round(performance.now()/1000));}catch(e){}return _f.apply(this,arguments)};"
class CDP:
    def __init__(s, ws): s.ws, s.n, s.wait = ws, 0, {}
    async def run(s):
        async for m in s.ws:
            d = json.loads(m)
            if "id" in d and d["id"] in s.wait: s.wait.pop(d["id"]).set_result(d)
    async def send(s, method, params=None, sid=None):
        s.n += 1; f = asyncio.get_event_loop().create_future(); s.wait[s.n] = f
        msg = {"id": s.n, "method": method, "params": params or {}}
        if sid: msg["sessionId"] = sid
        await s.ws.send(json.dumps(msg)); d = await asyncio.wait_for(f, 30)
        if "error" in d: raise RuntimeError(str(d["error"]))
        return d["result"]
    async def ev(s, sid, expr):
        r = await s.send("Runtime.evaluate", {"expression": expr, "returnByValue": True, "awaitPromise": True}, sid); return r["result"].get("value")
async def main():
    shutil.rmtree("/tmp/bu/prof2", ignore_errors=True)
    ch = subprocess.Popen(["/usr/bin/google-chrome", "--remote-debugging-port=9333", "--user-data-dir=/tmp/bu/prof2", "--no-first-run", "--no-default-browser-check", "--no-sandbox",
        "--disable-dev-shm-usage", "--window-size=1100,750", "about:blank"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(50):
        try: ver = json.load(urllib.request.urlopen("http://127.0.0.1:9333/json/version")); break
        except Exception: await asyncio.sleep(0.2)
    ws = await websockets.connect(ver["webSocketDebuggerUrl"], max_size=None); c = CDP(ws); asyncio.create_task(c.run())
    tg = [t for t in (await c.send("Target.getTargets"))["targetInfos"] if t["type"] == "page"][0]["targetId"]
    A = (await c.send("Target.attachToTarget", {"targetId": tg, "flatten": True}))["sessionId"]
    await c.send("Page.enable", sid=A); await c.send("Page.addScriptToEvaluateOnNewDocument", {"source": INIT + SPY}, A)
    await c.send("Page.navigate", {"url": URL + "#student-donow"}, A); await asyncio.sleep(3)
    print("student signs in:", await c.ev(A, """(async()=>{const bar=document.querySelector('#livebar');const ins=[...bar.querySelectorAll('input')].filter(i=>i.offsetParent);
      const set=(i,v)=>{i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}))};set(ins[0],'Ade, Amy');set(ins[1],'8X2');
      [...bar.querySelectorAll('button')].find(b=>b.offsetParent).click();await new Promise(r=>setTimeout(r,800));return document.visibilityState})()"""))
    async with async_playwright() as p:
        tb = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); tc = await tb.new_context(viewport={"width": 1440, "height": 900}); await tc.add_init_script(INIT)
        T = await tc.new_page(); errs = []; T.on("pageerror", lambda x: errs.append("T: " + str(x)[:150]))
        await T.goto(URL + "#teacher"); await T.wait_for_timeout(900)
        await T.click("#setBtn"); await T.wait_for_timeout(200); await T.click('[data-a="live"]'); await T.wait_for_timeout(1200)
        await T.click(".lv-h [data-mon]"); await asyncio.sleep(6)
        st = """(()=>{const t=[...document.querySelectorAll('.cc-tile')].find(x=>x.innerText.includes('Amy'));if(!t)return 'no tile';
          const cls=[...t.classList].filter(c=>c.startsWith('st-')).join(' ');return cls+' | lag '+(t.dataset.lag||'0')+' | '+t.innerText.replace(/\\s+/g,' ').slice(0,60)})()"""
        print("before:", await T.evaluate(st))
        # a new tab in the same window comes to the front, as when a student opens another tab
        nt = (await c.send("Target.createTarget", {"url": "about:blank", "newWindow": False, "background": False}))["targetId"]
        await c.send("Target.activateTarget", {"targetId": nt}); await asyncio.sleep(2)
        print("Amy's lesson tab is now:", await c.ev(A, "document.visibilityState"), "| heartbeats so far:", await c.ev(A, "window.__hb.length"))
        h0 = await c.ev(A, "window.__hb.length"); t0 = time.time(); last = None; shot = False
        while time.time() - t0 < MIN * 60:
            s = await T.evaluate(st); el = round(time.time() - t0)
            if s != last: print(f"{el:>4}s  {s}", flush=True); last = s
            if el >= 365 and not shot: await T.screenshot(path="/tmp/shots/bg_6min.png"); shot = True
            await asyncio.sleep(2)
        hb = (await c.ev(A, "window.__hb"))[h0:]; gaps = [b - a for a, b in zip(hb, hb[1:])]; s0 = hb[0] if hb else 0
        print("heartbeats while hidden:", len(hb), "| largest gap in the first 5 min:", max([g for g, t in zip(gaps, hb[1:]) if t - s0 < 290] or [0]), "s | gaps after:", [g for g, t in zip(gaps, hb[1:]) if t - s0 >= 290][:15])
        await c.send("Target.activateTarget", {"targetId": tg}); t1 = time.time()
        print("tab back in front:", await c.ev(A, "document.visibilityState"))
        for _ in range(24):
            s = await T.evaluate(st)
            if s != last: print(f"back +{round(time.time() - t1, 1)}s  {s}", flush=True); last = s
            await asyncio.sleep(0.5)
        print("teacher page errors:", errs); await tb.close()
    ch.terminate()
asyncio.run(main())
