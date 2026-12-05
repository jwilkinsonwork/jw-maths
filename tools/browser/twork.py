import asyncio, json, sys
from playwright.async_api import async_playwright
LS = sys.argv[1:] or ["l9","l10","l11","l12","u5-l1","u5-l2","u5-l3","u5-l4","u5-l5"]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); out = {}
        for L in LS:
            pg = await (await b.new_context(viewport={"width":1280,"height":900})).new_page(); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
            await pg.goto(f"file:///home/claude/web/out_{L}.html#student-donow"); await pg.wait_for_timeout(700)
            secs = await pg.evaluate("[...document.querySelectorAll('#student .tabs button[data-sec]')].map(b=>b.dataset.sec)")
            rows = []
            for s in secs:
                await pg.click(f'#student .tabs button[data-sec="{s}"]'); await pg.wait_for_timeout(250)
                if s == "exit": await pg.evaluate("document.querySelectorAll('#secs details').forEach(d=>d.open=true)")
                r = await pg.evaluate("[...document.querySelectorAll('#secs .q[data-key]')].map(q=>[q.dataset.key, !!q.querySelector('.wk-tag'), (q.querySelector('.qt')||q).innerText.replace(/📝 Notepad|✏️ Working needed|💡 Help|📈 Draw it/g,'').replace(/\\s+/g,' ').trim().slice(0,150)])")
                rows += r
            seen=set(); rows=[r for r in rows if not (r[0] in seen or seen.add(r[0]))]
            out[L] = rows
            print(f"== {L}: {sum(1 for r in rows if r[1])} of {len(rows)} need working | errors {errs}")
            for k,w,t in rows: print(("  W " if w else "    ")+k.ljust(14), t)
        json.dump(out, open("/tmp/bu/work_dump.json","w"))
        await b.close()
asyncio.run(main())
