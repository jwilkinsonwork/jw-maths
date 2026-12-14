import asyncio, json
from playwright.async_api import async_playwright
LES = "u6-l1"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); ctx = await b.new_context(viewport={"width": 1366, "height": 900}); pg = await ctx.new_page(); errs = []
        pg.on("pageerror", lambda e: errs.append("A " + str(e)[:200]))
        await ctx.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto(f"file:///home/claude/web/out_{LES}.html#teacher"); await pg.wait_for_timeout(1000)
        await pg.click("button:has-text('Student: work')"); await pg.wait_for_timeout(1200)
        await pg.click("button:has-text(\"I'm the teacher\")"); await pg.wait_for_timeout(400)
        await pg.fill('#student input[placeholder="Teacher key"]', "owl"); await pg.press('#student input[placeholder="Teacher key"]', "Enter"); await pg.wait_for_timeout(1500)
        BU = """()=>{const c=[...document.querySelectorAll('#secs .bu-card')].find(x=>!x.inert&&x.offsetParent); if(!c) return null; const fills=[...c.querySelectorAll('.bu-g circle')].map(x=>x.getAttribute('fill')); return {q:(c.querySelector('.bu-q')||c).innerText.replace(/\\s+/g,' ').slice(0,140), fills:[...new Set(fills)]}}"""
        EXT = """()=>{const e=[...document.querySelectorAll('#secs .ext-q')].find(x=>x.offsetParent); return e?e.innerText.replace(/\\s+/g,' ').slice(0,120):null}"""
        await pg.click('#student .tabs button[data-sec="p1"]'); await pg.wait_for_timeout(900)
        a_bu = await pg.evaluate(BU); print("student build-up:", a_bu); print("student cards:", await pg.evaluate("()=>[...document.querySelectorAll('.bu-card')].map(c=>(c.closest('#student')?'S':'T')+(c.offsetParent?'v':'h')+':'+(c.querySelector('.bu-q')||c).innerText.slice(0,40)).join(' || ')"))
        # answer step 1 so the work (and the seed) is saved
        c = pg.locator("#secs .bu-card:not([inert]) .bu-step").first; inp = c.locator("input").first
        await inp.fill(str(a_bu["q"].split("There are ")[1].split(" ")[0])); await c.locator("button", has_text="Check").first.click(); await pg.wait_for_timeout(400)
        secs = await pg.evaluate("()=>[...document.querySelectorAll('#student .tabs button')].map(b=>b.dataset.sec)"); ext_sec = [s for s in secs if s and "ext" in s][0]
        await pg.click(f'#student .tabs button[data-sec="{ext_sec}"]'); await pg.wait_for_timeout(700)
        a_ext1 = await pg.evaluate(EXT); await pg.click("#secs .ext [data-new]:visible"); await pg.wait_for_timeout(400); a_ext2 = await pg.evaluate(EXT)
        print("student extension:", a_ext1, "| after Next:", a_ext2)
        rs = await pg.evaluate("()=>state.rs"); print("seed saved in state:", bool(rs), "| in storage:", await pg.evaluate("()=>{try{return JSON.parse(localStorage.getItem(SAVE)).rs===state.rs}catch(e){return 'err '+e}}"))
        # the live view: a fresh copy of the lesson built from the student's state, exactly as the teacher's screen does it
        doc = await pg.evaluate("()=>mirrorDoc(Object.assign({}, state), {w:innerWidth,h:innerHeight,y:0,sec:'p1'})")
        m = await ctx.new_page(); m.on("pageerror", lambda e: errs.append("M " + str(e)[:200])); await m.set_viewport_size({"width": 1366, "height": 900})
        m.on("console", lambda c: print("MIRROR CONSOLE:", c.text[:900]) if "RSSET" in c.text else None); doc = doc.replace("if (S && !S.rs) { S.rs =", "if (S && !S.rs) { console.log('RSSET', S===state, Object.keys(S).length, typeof RENDERING!=='undefined'&&RENDERING, new Error().stack); S.rs ="); await m.set_content(doc); await m.wait_for_timeout(2500)
        await m.evaluate("()=>window.__mirrorApply({sec:'p1',y:0})"); await m.wait_for_timeout(900)
        m_bu = await m.evaluate(BU); print("live view build-up:", m_bu); print("mirror store:", await m.evaluate("()=>{const k=Object.keys(window.__MIRROR.store); return [SAVE, k, JSON.parse(window.__MIRROR.store[SAVE]||'{}').rs, Object.keys(state).slice(0,30)]}")); print("mirror rs:", await m.evaluate("()=>state.rs"), "student rs:", rs, "| mirror bu cards:", await m.evaluate("()=>[...document.querySelectorAll('.bu-card')].map(c=>(c.closest('#student')?'S':'T')+(c.offsetParent?'v':'h')+':'+(c.querySelector('.bu-q')||c).innerText.slice(0,40)).join(' || ')"))
        await m.evaluate(f"()=>window.__mirrorApply({{sec:'{ext_sec}',y:0}})"); await m.wait_for_timeout(900)
        m_ext = await m.evaluate(EXT); print("live view extension:", m_ext)
        # a reload on the student's own device
        await pg.reload(); await pg.wait_for_timeout(2500)
        try: await pg.click('#student .tabs button[data-sec="p1"]'); await pg.wait_for_timeout(900)
        except Exception as e: pass
        r_bu = await pg.evaluate(BU)
        print("MATCH build-up (live view):", m_bu and m_bu["q"] == a_bu["q"], "| MATCH extension (live view):", m_ext == a_ext2, "| build-up after reload:", r_bu and r_bu["q"] == a_bu["q"])
        print("errors:", errs); await b.close()
asyncio.run(main())
