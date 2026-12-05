import asyncio, re
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg=await b.new_page(); errs=[]
        pg.on("pageerror",lambda e:errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
        await pg.goto("file:///home/claude/web/out_u5-l4.html"); await pg.wait_for_timeout(900)
        # every generated similar question: its own parts must pass its own checker with the intended answer
        bad = await pg.evaluate("""(()=>{const out=[];for(const c of [0,1])for(const t of ['green','yellow','red'])for(let i=0;i<3;i++)for(let v=0;v<40;v++){const s=`${c}-${t}-${i}`,q=SIM.make(s,v);
          if(!q||!q.parts||!q.parts.length){out.push(s+' no parts');continue}
          for(const p of q.parts){const val=p.t==='num'?(p.keep||String(p.v)):p.v; if(checkPart(p,val)!==true) out.push(s+' v'+v+' '+JSON.stringify(p)+' | '+q.q)}
          if(/NaN|undefined/.test(q.q+q.a)) out.push(s+' text '+q.q+' '+q.a)}return out.slice(0,12)})()""")
        print("generator problems:", bad)
        # every estimate must equal the first-digit rounding of the numbers in the question
        est = await pg.evaluate(r"""(()=>{const out=[];const pn=(t)=>+t.replace(/,/g,'').replace(/\.$/,'');for(const s of ['0-yellow-0','0-yellow-1','0-yellow-2','0-red-0','1-yellow-0','1-yellow-1','1-yellow-2','1-red-0'])for(let v=0;v<60;v++){const q=SIM.make(s,v);const m=q.q.match(/Estimate ([\d.,]+) ([×÷+−]) ([\d.,]+)(?: ([×÷]) ([\d.,]+))?/);if(!m){out.push(s+' no match '+q.q);continue}
          let E=OPS[m[2]](R1(pn(m[1])),R1(pn(m[3])));if(m[4])E=OPS[m[4]](E,R1(pn(m[5])));if(Math.abs(E-q.parts[0].v)>1e-6)out.push(s+' '+q.q+' gave '+q.parts[0].v+' expected '+E)}return out.slice(0,8)})()""")
        print("estimate problems:", est)
        print("samples:", await pg.evaluate("['0-green-1','0-yellow-1','0-yellow-2','0-red-0','0-red-1','0-red-2','1-red-1','1-red-2'].map(s=>{const q=SIM.make(s,3);return q.q+' => '+q.a+' | '+JSON.stringify(q.parts.map(p=>p.keep||p.v))})"))
        ex = await pg.evaluate("Array.from({length:60},(_,i)=>{const q=EXT.make(['easy','medium','hard'][i%3]);return [q.q,q.ans,q.keep,q.work]})")
        badx=[e for e in ex if any(s in str(e) for s in ("NaN","undefined")) or e[1] is None]
        print("ext problems:", badx[:3]); print("ext samples:", [f"{e[0]} => {e[2] or e[1]}" for e in ex[:9]])
        print("buildup:", await pg.evaluate("BUILDUP[0].cards.map(c=>{const m=c.make();return c.title+': '+m.q+' '+JSON.stringify(m.steps.map(s=>s.keep||s.ans||(s.lines||[]).map(l=>l.keep||l.ans)))})"))
        print("errors:", errs); await b.close()
asyncio.run(main())
