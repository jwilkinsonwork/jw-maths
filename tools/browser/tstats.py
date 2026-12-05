import asyncio, json
from playwright.async_api import async_playwright
async def ctxk(b, **kw):
    c = await b.new_context(**kw); await c.add_init_script("try{localStorage.setItem('jw-live-key','owl');localStorage.setItem('jw-key-ok','owl')}catch(e){} document.addEventListener('DOMContentLoaded',()=>{new MutationObserver(()=>{const b=document.querySelector('[data-asst]'); if(b) b.click();}).observe(document.documentElement,{childList:true,subtree:true})})"); return c
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        S = await (await ctxk(b, viewport={"width": 1280, "height": 900})).new_page(); S.on("pageerror", lambda e: errs.append(str(e)))
        await S.goto("file:///tmp/bu/l5_live.html#student-cyc0"); await S.wait_for_timeout(1200)
        # answer two activity questions (one wrong then right), a multiple choice and the hinge
        r = await S.evaluate("""() => { state['a0-green-0'] = { v: ['6'], tries: 2, log: [{ t: Date.now()-600000, v: ['5'], ok: false }, { t: Date.now()-590000, v: ['6'], ok: true }], pl: 1 };
          state['a0-yellow-0'] = { v: ['5'], tries: 1, log: [{ t: Date.now()-500000, v: ['5', '1'], ok: true }], pl: 1 };
          state['mc0-0'] = { pick: 0, log: [{ t: Date.now()-400000, i: 1 }, { t: Date.now()-390000, i: 0 }] }; state['hinge0'] = { pick: 0, log: [{ t: Date.now()-300000, i: 0 }] };
          state['exA0'] = { tries: 1, ok: true, conf: 3, log: [{ t: Date.now()-100000, v: ['6'], ok: true }] }; state.ext = { tried: 5, correct: 3, best: 2 };
          return chapterStats(); }""")
        print("v:", r["v"], "| tiers L.O.1:", r["tiers"][0], "\nmc:", r["mc"], "\ntime:", r["time"], "| ext:", r["ext"], "| exit:", r["exit"], "| pads:", r["pads"])
        print("errors:", errs); await b.close()
asyncio.run(main())
