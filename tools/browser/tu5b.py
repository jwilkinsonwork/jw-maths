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
        print("samples:", await pg.evaluate("['0-green-0','0-red-1','0-red-2','1-green-2','1-red-1','1-red-2'].map(s=>{const q=SIM.make(s,5);return q.q+' => '+q.a+' | '+JSON.stringify(q.parts.map(p=>p.v))})"))
        print("ext samples:", await pg.evaluate("['easy','medium','hard','hard','hard'].map(l=>{const q=EXT.make(l);return q.q.replace(/<[^>]+>/g,'')+' => '+q.ans})"))
        print("buildup:", await pg.evaluate("BUILDUP[0].cards.map(c=>{const m=c.make();return c.title+': '+m.q+' '+JSON.stringify(m.steps.map(s=>s.ans||(s.lines||[]).map(l=>l.ans)))}).slice(0,8)"))
        print("errors:", errs); await b.close()
asyncio.run(main())
