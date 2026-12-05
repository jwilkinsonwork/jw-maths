import asyncio, re
exec(open("tkeep.py").read().split("async def main")[0])
async def main():
    j = post({"t": "classes", "key": "owl", "classes": {"8X2": ["Nia Cole"]}}); codes = {r["name"]: r["code"] for r in j["rows"]}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        ctx = await b.new_context(viewport={"width": 1280, "height": 860}); A = await ctx.new_page(); A.on("pageerror", lambda x: errs.append(str(x)))
        await A.goto(URL + "#student-kw"); await A.wait_for_timeout(1200); await join(A, "Cole, Nia", codes["Cole, Nia"]); await A.wait_for_timeout(1500)
        await A.click('[data-sec="kw"]'); await A.wait_for_timeout(500)
        n = await A.locator(".st-match .mt-word").count()
        # first try: join word i to definition (i+1) for the first two (wrong), the rest right
        for i in range(n):
            d = 1 if i == 0 else 0 if i == 1 else i
            await A.click(f'.st-match [data-w="{i}"]'); await A.click(f'.st-match [data-d="{d}"]')
        await A.wait_for_timeout(400)
        for i in range(2): await A.click(f'.st-match [data-w="{i}"]'); await A.click(f'.st-match [data-d="{i}"]')
        await A.wait_for_timeout(1200); print("keyword match:", await A.evaluate("JSON.stringify({tries: state.kwmatch.tries, ok: state.kwmatch.ok, first: state.kwmatch.first})"))
        await A.evaluate("KEEP.push()"); await A.wait_for_timeout(800)
        await A.reload(); await A.wait_for_timeout(2500); await A.click('[data-sec="kw"]'); await A.wait_for_timeout(600)
        print("after reload, match shows:", await A.inner_text(".st-match .mt-msg"), "| ticks:", await A.locator(".st-match .mt-item.ok").count())
        # Do now answer, and part 1 We do
        await A.click('[data-sec="donow"]'); await A.locator('#secs .q[data-key="dn1"] input').fill("7300"); await A.click('#secs .q[data-key="dn1"] [data-check]')
        await A.click('[data-sec="p1"]'); await A.wait_for_timeout(500)
        print("L.O.1 cards:", await A.evaluate("[...document.querySelectorAll('#secs .q .qn')].map(x=>x.textContent).slice(0,8)"))
        await A.evaluate("""() => { const pts = []; for (let i = 0; i < 6; i++) { const s = []; for (let t = 0; t < 30; t++) s.push(120 + i * 90 + t * 2, 120 + Math.sin(t / 3) * 15); pts.push({ p: s, c: '#1F2A44', w: 3 }); }
          state.np = state.np || {}; state.np['wd0-0'] = { s: pts, t: '', h: 600 }; save(); }""")
        await A.locator('#secs .q[data-key="wd0-0"] [data-show]').click(); await A.locator('#secs .q[data-key="wd0-0"] [data-self="1"]').click()
        # a board from L.O.1's I do slide
        await A.evaluate("state.boards = [{ id: 'w1', at: Date.now(), img: 'data:image/png;base64,iVBORw0KGgo=', title: 'L.O.1 · I do, we do 1' }, { id: 'w2', at: Date.now(), img: 'data:image/png;base64,iVBORw0KGgo=', title: 'Whiteboard' }]; save();")
        h = await A.evaluate("bookChapter('test').html")
        order = re.findall(r'<h3[^>]*>(.*?)</h3>|<p style="margin:0 0 4px;font-size:11pt"><b>(.*?)</b>|<b>(I do, we do 1)</b>', h)
        flat = [x[0] or x[1] or x[2] for x in order]
        print("book order:"); [print("   ", f[:70]) for f in flat[:16]]
        imgs = re.findall(r'<img src="data:(image/\w+);base64,([A-Za-z0-9+/=]{0,40})[^"]*" alt="Notepad"', h)
        print("notepad pictures:", [i[0] for i in imgs], "| width px:", await A.evaluate("(() => { const i = new Image(); i.src = NP.image('wd0-0', 1.5, 'image/png', true); return new Promise(r => i.onload = () => r(i.width)); })()"))
        # dark mode
        await A.click("#darkBtn"); await A.wait_for_timeout(300); print("dark on:", await A.evaluate("document.documentElement.classList.contains('jw-dark')"), "| saved:", await A.evaluate("localStorage.getItem('jw-dark')"))
        await A.click('[data-sec="p1"]'); await A.wait_for_timeout(300); await A.screenshot(path="/tmp/shots/dark_student.png")
        await A.locator('#secs .q[data-key="wd0-0"] .npbtn').click(); await A.wait_for_timeout(600); await A.screenshot(path="/tmp/shots/dark_notepad.png")
        print("errors:", errs); await b.close()
asyncio.run(main())
