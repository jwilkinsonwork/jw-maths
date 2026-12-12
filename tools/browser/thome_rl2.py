import asyncio, json, urllib.request, time
from playwright.async_api import async_playwright
def post(d): return json.load(urllib.request.urlopen(urllib.request.Request("http://127.0.0.1:8787/exec", data=json.dumps(d).encode(), headers={"Content-Type": "text/plain"})))
async def main():
    post({"t": "classes", "key": "owl", "classes": {"8X2": ["Nia Cole", "Amir Khan"]}})
    code = [r for r in json.load(urllib.request.urlopen("http://127.0.0.1:8787/exec?t=codes&key=owl"))["rows"] if r["name"] == "Cole, Nia"][0]["code"]
    post({"t": "links", "key": "owl", "links": [{"id": "U5-L8", "title": "Applying rounding and estimating knowledge to solve problems", "unit": "Year 8 · Accuracy and estimation", "url": "https://sites.google.com/example/u5-l8"}]})
    post({"t": "_redo", "row": {"id": "rr1", "at": int(time.time()*1000), "cls": "8X2", "name": "Cole, Nia", "lesson": "U5-L8", "title": "", "parts": ["q:exB1", "q:tp-silver-0", "exit"], "note": "Have another go at this question.", "status": "open", "labels": {"q:exB1": "Exit ticket B · Q2", "q:tp-silver-0": "Practice · Silver Q1"}},
          "qf": [{"id": "qa", "at": int(time.time()*1000), "kind": "redo", "cls": "8X2", "name": "Cole, Nia", "lesson": "U5-L8", "k": "exB1", "status": "open", "text": ""}, {"id": "qb", "at": int(time.time()*1000), "kind": "redo", "cls": "8X2", "name": "Cole, Nia", "lesson": "U5-L8", "k": "tp-silver-0", "status": "open", "text": ""}]})
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        S = await (await b.new_context(viewport={"width": 1280, "height": 820})).new_page(); S.on("pageerror", lambda x: errs.append(str(x)[:200]))
        await S.goto("http://localhost:8787/page/home.html"); await S.wait_for_timeout(1500)
        await S.select_option("#hC", "8X2"); await S.select_option("#hN", "Cole, Nia"); await S.fill("#hK", code); await S.click("[data-go]"); await S.wait_for_timeout(2500)
        sec = S.locator("[data-redosec]")
        print("redo section:", (await sec.inner_text()).replace("\n", " | ")[:400] if await sec.count() else "none")
        await S.screenshot(path="/tmp/bu/home_rl.png", full_page=True)
        await S.evaluate("() => { window.__src = null; const o = HTMLIFrameElement.prototype; const d = Object.getOwnPropertyDescriptor(o, 'src'); Object.defineProperty(o, 'src', { set(v) { window.__src = v; d.set.call(this, v); }, get() { return d.get.call(this); } }); }")
        await S.click("[data-redosec] [data-rlopen]"); await S.wait_for_timeout(4000)
        print("overlay:", (await S.inner_text(".lesson-bar")).replace("\n", " ")[:120] if await S.locator(".lesson-bar").count() else "none", "| iframe hash:", await S.evaluate("window.__src && window.__src.split('#')[1]"))
        print("rlopen before:", await S.evaluate("[...document.querySelectorAll('[data-rlopen]')].map(x => x.dataset.rlopen)"))
        fr = [f for f in S.frames if f != S.main_frame][0]
        await fr.evaluate("() => parent.postMessage({ jw: 'relearned', lesson: 'U5-L8', k: 'exB1', drop: ['exit'] }, '*')"); await S.wait_for_timeout(300)
        await fr.evaluate("() => parent.postMessage({ jw: 'close' }, '*')"); await S.wait_for_timeout(2500)
        print("overlay open:", await S.locator(".lesson-ov").count(), "| rlopen after:", await S.evaluate("[...document.querySelectorAll('[data-rlopen]')].map(x => x.dataset.rlopen)"))
        # a message from anything other than the lesson frame is ignored
        await S.evaluate("() => window.postMessage({ jw: 'relearned', lesson: 'U5-L8', k: 'tp-silver-0', drop: [] }, '*')"); await S.wait_for_timeout(200)
        print("errors:", errs[:5]); await b.close()
asyncio.run(main())
