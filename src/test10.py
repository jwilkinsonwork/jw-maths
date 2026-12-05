import asyncio, json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg = await b.new_page(viewport={"width":1100,"height":900}); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
        await pg.goto("file:///home/claude/web/out_l9.html#student"); await pg.wait_for_timeout(800)
        # stress-test the generator: answers consistent with gradient, nice numbers
        res = await pg.evaluate("""() => { const bad = []; const stats = {};
          for (const lv of ['easy','medium','hard']) for (const md of ['par','perp']) for (let i = 0; i < 3000; i++) {
            const q = EXT.make(lv, md); const mA = q.mA[0]/q.mA[1], mB = q.mB[0]/q.mB[1];
            const g = (q.y2 - q.y1) / (q.x2 - q.x1);
            if (Math.abs(g - mB) > 1e-9) bad.push(['grad', q]);
            if (md === 'par' && Math.abs(mA - mB) > 1e-9) bad.push(['par', q]);
            if (md === 'perp' && Math.abs(mA * mB + 1) > 1e-9) bad.push(['perp', q]);
            if (Math.abs(q.ans * 2 - Math.round(q.ans * 2)) > 1e-9) bad.push(['half', q]);
            if (lv !== 'hard' && Math.abs(q.ans - Math.round(q.ans)) > 1e-9) bad.push(['int', q]);
            if (lv === 'easy' && (mB <= 0 || q.miss !== 'y')) bad.push(['easy', q]);
            const k = lv + md + q.miss; stats[k] = (stats[k] || 0) + 1;
          } return { bad: bad.slice(0, 5), n: bad.length, stats }; }""")
        print(json.dumps(res)[:800])
        await pg.click(".tabs button[data-sec=ext]"); await pg.wait_for_timeout(300)
        for lv in ["easy","medium","hard"]:
            await pg.click(f".ext .tierpick button[data-v={lv}]"); await pg.click(".ext .tierpick button[data-v=perp]")
            await pg.click(".ext [data-work]"); await pg.wait_for_timeout(150)
            await pg.screenshot(path=f"shots/ext_{lv}.png", full_page=True)
        # answer one correctly
        await pg.click(".ext .tierpick button[data-v=par]"); await pg.click(".ext .tierpick button[data-v=easy]")
        ans = await pg.evaluate("(() => { const t = document.querySelector('.ext [data-w]').textContent; return t; })()")
        print("working:", ans[:300])
        print(errs); await b.close()
asyncio.run(main())
