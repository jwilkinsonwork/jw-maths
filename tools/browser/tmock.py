import asyncio, json, random, urllib.request
from playwright.async_api import async_playwright
random.seed(7)
def post(d):
    req = urllib.request.Request("http://127.0.0.1:8787/exec", data=json.dumps(d).encode(), headers={"Content-Type": "text/plain"}); urllib.request.urlopen(req).read()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        T = await (await b.new_context(viewport={"width":1440,"height":900})).new_page()
        await T.goto("file:///tmp/bu/l5_live.html#teacher"); await T.wait_for_timeout(800); await T.evaluate("localStorage.setItem('jw-live-key','owl')")
        await T.evaluate("setMode('student')"); await T.wait_for_timeout(300)
        keys = await T.evaluate("(gather(), Object.keys(QLABEL))"); print(len(keys), keys[:12])
        by = lambda pre: [k for k in keys if k.startswith(pre)]
        names = ["Adebayo, Tomi","Ahmed, Zara","Brown, Zoë","Chen, Leo","Cole, Nia","Davies, Ellie","Evans, Jack","Fernandes, Ana","Green, Oscar","Hussain, Amina","Jones, Rhys","Kaur, Simran","Khan, Amir","Lewis, Maya","Mensah, Kofi","Novak, Lena","O'Brien, Sean","Patel, Riya","Quinn, Ella","Smith, Oliver","Taylor, Freya","Wright, Noah","Yilmaz, Can","Zielinski, Ola"]
        labels = await T.evaluate("Object.fromEntries(Object.entries(QLABEL))")
        texts = {}
        for sec in ["donow", "p1", "p2"]:
            await T.click(f'#student .tabs button[data-sec="{sec}"]'); await T.wait_for_timeout(300)
            texts.update(await T.evaluate("Object.fromEntries([...document.querySelectorAll('#student .q[data-key]')].map(q=>{const c=q.querySelector('.qt').cloneNode(true); c.querySelectorAll('button, .wk-tag, .katex-mathml, [data-help], .qn, .wrongs').forEach(x=>x.remove()); return [q.dataset.key, c.textContent.replace(/\\s+/g,' ').trim().slice(0,100)]}))"))
        pool = [k for k in keys if k.startswith(("a0-", "a1-", "dn")) and "·" in labels.get(k, "")]
        for i, n in enumerate(names):
            vq = random.choice(pool); sec = labels[vq].split(" · ")[0]
            n_q = 30; done = random.randint(3, 18); r = "".join(random.choice("1112") if j < done else "0" for j in range(n_q))
            d = {"t": "beat", "lesson": "U5-L5", "name": n, "cls": "8X2", "vis": "visible", "focus": True, "idle": random.randint(0, 30), "sec": sec, "r": r, "w": "0"*n_q, "vq": vq, "ty": "", "npo": ""}
            if i in (3, 14): d["vis"] = "hidden"
            if i == 9: d["idle"] = 240
            if i in (1, 6, 12, 20): d["ty"] = random.choice(["0.0072", "3", "7300", "4 s.f.", "60 × 400"])
            if i in (5, 17): d["npo"] = vq
            if i == 10: d["help"] = {"q": "L.O.2 · Activity Q4 (yellow)", "at": 1}
            d["vqt"] = texts.get(vq, "")
            post(d)
        post({"t": "bye", "lesson": "U5-L5", "name": "Davies, Ellie", "cls": "8X2"})
        await T.evaluate("setMode('teacher')"); await T.wait_for_timeout(300)
        await T.click("#setBtn"); await T.wait_for_timeout(200); await T.click('[data-a="live"]'); await T.wait_for_timeout(1500)
        await T.click(".lv-h [data-mon]"); await T.wait_for_timeout(2500)
        await T.screenshot(path="/tmp/shots/live_screens_whole_class.png")
        await b.close()
asyncio.run(main())
