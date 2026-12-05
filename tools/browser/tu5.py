import asyncio, sys
from playwright.async_api import async_playwright
LID=sys.argv[1]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg=await b.new_page(viewport={"width":1366,"height":800}); errs=[]
        pg.on("pageerror",lambda e:errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
        await pg.goto(f"file:///home/claude/web/out_{LID}.html"); await pg.wait_for_timeout(900)
        # every similar-question generator, 30 versions each: no errors, numbers all finite, choice answers in range
        bad = await pg.evaluate("""(()=>{const out=[];for(let ci=0;ci<L.cycles.length;ci++)for(const t of ['green','yellow','red'])for(let i=0;i<3;i++){const slot=`${ci}-${t}-${i}`;for(let v=1;v<=30;v++){try{const q=SIM.make(slot,v); if(!q.q||!q.parts||!q.parts.length) out.push(slot+' empty'); q.parts.forEach(p=>{ if(p.t==='num'&&!isFinite(p.v)) out.push(slot+' NaN '+q.q); if(p.t==='choice'&&!(p.v>=0&&p.v<p.opts.length)) out.push(slot+' choice'); }); if(/NaN|undefined/.test(q.q+q.a)) out.push(slot+' text '+q.q+' | '+q.a);}catch(e){out.push(slot+' '+e.message)}}} return [...new Set(out)].slice(0,12)})()""")
        print("generator problems:", bad)
        print("samples:", await pg.evaluate("['0-green-0','0-red-1','1-yellow-1','1-red-2'].map(s=>SIM.make(s,3).q)"))
        # answer checking: money, commas, keep
        print("checks:", await pg.evaluate("[checkPart({t:'num',v:4},'£4'), checkPart({t:'num',v:4000},'4,000'), checkPart({t:'num',v:5.49},'£5.49'), checkPart({t:'num',v:3.4,keep:'3.40'},'3.4'), checkPart({t:'num',v:3.4,keep:'3.40'},'3.40'), checkPart({t:'num',v:650},'650kg')]"))
        # extension: 40 questions per level, answers right by construction
        print("ext:", await pg.evaluate("['easy','medium','hard'].map(l=>{let bad=0,ex='';for(let i=0;i<40;i++){const q=EXT.make(l); if(!isFinite(q.ans)||/NaN|undefined/.test(q.q+q.work)){bad++;ex=q.q}} return l+':'+bad+' '+ex+' e.g. '+EXT.make(l).q})"))
        # student: Part 1 yellow Q1 typed with £ and Enter
        await pg.click('#student .tabs button[data-sec="p1"]'); await pg.wait_for_timeout(300)
        await pg.click('#secs .tierpick button:has-text("Yellow")') if await pg.locator('#secs .tierpick button:has-text("Yellow")').count() else None
        await pg.wait_for_timeout(200)
        card = pg.locator('#secs .q', has_text="Round £8.47").first
        await card.locator('input').first.fill('£8'); await card.locator('input').first.press('Enter'); await pg.wait_for_timeout(200)
        print("£8 for £8.47:", (await card.inner_text()).split('\n')[-3:])
        # Build it up card 1
        bu = pg.locator('#secs .bu-card').first
        q = await bu.locator('.bu-q, b').first.inner_text()
        lo = await pg.evaluate("(()=>{const t=document.querySelector('#secs .bu-card').innerText.match(/£(\\d+)\\.(\\d\\d)/);return t?[+t[1],+t[2]]:null})()")
        await bu.locator('input').first.fill(str(lo[0])); await bu.locator('input').first.press('Enter'); await pg.wait_for_timeout(300)
        await bu.locator('input').nth(1).fill(str(lo[0]+1)); await bu.locator('input').nth(1).press('Enter'); await pg.wait_for_timeout(500)
        print("build it up card 1:", lo, "->", await pg.evaluate("document.querySelector('#secs .bu-dot').className"))
        # explorer
        await pg.click('#student .tabs button[data-sec="explore"]'); await pg.wait_for_timeout(400)
        await pg.click('[data-m="2"]'); await pg.fill('[data-in]', '3449'); await pg.press('[data-in]', 'Enter'); await pg.wait_for_timeout(200)
        a = await pg.inner_text('[data-r]'); await pg.fill('[data-in]', '3450'); await pg.press('[data-in]', 'Enter'); await pg.wait_for_timeout(200)
        print("explorer 3449/3450 →", a, await pg.inner_text('[data-r]'), "|", (await pg.inner_text('[data-why]'))[:90])
        line = await pg.locator('[data-line] svg').bounding_box(); await pg.mouse.click(line['x']+line['width']*0.8, line['y']+line['height']*0.5); await pg.wait_for_timeout(200)
        print("after drag:", await pg.inner_text('[data-v]'), await pg.inner_text('[data-r]'))
        await pg.screenshot(path=f"/tmp/ll/{LID}_explore.png")
        print("errors:", errs); await b.close()
asyncio.run(main())
