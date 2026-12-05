# whole-lesson check: every teacher slide (overflow + screenshot) and every student tab; JS errors
import asyncio, sys, os
from playwright.async_api import async_playwright
LID = sys.argv[1]; URL = f"file:///home/claude/web/out_{LID}.html"; OUT = f"/tmp/shots/{LID}/"; os.makedirs(OUT, exist_ok=True)
INIT = "try{localStorage.setItem('jw-live-key','owl');localStorage.setItem('jw-key-ok','owl')}catch(e){} document.addEventListener('DOMContentLoaded',()=>{new MutationObserver(()=>{const b=document.querySelector('[data-asst]');if(b&&b.offsetParent)b.click()}).observe(document.body,{childList:true,subtree:true})});"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        c = await b.new_context(viewport={"width": 1440, "height": 900}); await c.add_init_script(INIT)
        T = await c.new_page(); T.on("pageerror", lambda e: errs.append("T: " + str(e))); T.on("console", lambda m: m.type == "error" and errs.append("T console: " + m.text[:200]))
        await T.goto(URL + "#teacher"); await T.wait_for_timeout(1500)
        n = await T.evaluate("slides.length"); print("slides:", n)
        bad = []
        for i in range(n):
            await T.fill("#goto", str(i + 1)); await T.press("#goto", "Enter"); await T.wait_for_timeout(350)
            info = await T.evaluate("""(()=>{const s=document.querySelector('#stage .slide.active'); if(!s) return null; const r=s.getBoundingClientRect();
              const over=[...s.querySelectorAll('*')].filter(e=>{const q=e.getBoundingClientRect(); return q.width>0 && (q.bottom>r.bottom+2||q.right>r.right+2)}).map(e=>e.className&&String(e.className).slice(0,30)||e.tagName).slice(0,4);
              return {kind: slides[cur] && slides[cur].kind, title: (s.querySelector('h2,h1')||{}).innerText||'', sh: s.scrollHeight, ch: s.clientHeight, over}})()""")
            if info is None: info = await T.evaluate("({kind: slides[cur] && slides[cur].kind})")
            tag = f"{i+1:02d}_{info.get('kind')}"
            await T.screenshot(path=OUT + tag + ".png")
            if info.get("over") or (info.get("sh", 0) > info.get("ch", 0) + 2): bad.append((i + 1, info.get("kind"), info.get("title", "")[:40], info.get("sh"), info.get("ch"), info.get("over")))
        print("overflowing slides:", len(bad)); [print("  ", x) for x in bad]
        S = await c.new_page(); S.on("pageerror", lambda e: errs.append("S: " + str(e)))
        await S.goto(URL + "#student-donow"); await S.wait_for_timeout(1500)
        tabs = await S.evaluate("[...document.querySelectorAll('#student nav button, #student .tabs button, [data-tab]')].map(b=>b.dataset.tab||b.innerText).filter(Boolean)")
        print("student tabs:", tabs)
        for i, t in enumerate(tabs):
            try:
                await S.evaluate(f"(()=>{{const b=[...document.querySelectorAll('#student nav button, #student .tabs button, [data-tab]')][{i}]; b && b.click()}})()"); await S.wait_for_timeout(500)
                await S.screenshot(path=OUT + f"s{i:02d}.png", full_page=True)
            except Exception as e: errs.append("tab " + str(t) + ": " + str(e)[:100])
        print("errors:", errs[:12]); await b.close()
asyncio.run(main())
