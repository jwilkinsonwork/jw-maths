import asyncio, sys, json
from playwright.async_api import async_playwright
INIT = "try{localStorage.setItem('jw-live-key','owl');localStorage.setItem('jw-key-ok','owl')}catch(e){}"
JS = r"""(()=>{const bad=[], slots=[]; for(const c of [0,1]) for(const t of ['green','yellow','red']) for(const i of [0,1,2]) slots.push(`${c}-${t}-${i}`);
 const chk=(where,o)=>{const s=JSON.stringify(o); if(/NaN|undefined|Infinity|null/.test(s)) bad.push(where+': '+s.slice(0,300));};
 for(const sl of slots) for(let v=0;v<40;v++){ try{ const q=SIM.make(sl,v); chk(sl,q); (q.parts||[]).forEach(p=>{ if(p.t==='num' && !isFinite(p.v)) bad.push(sl+' part '+JSON.stringify(p)); }); }catch(e){ bad.push(sl+' threw '+e.message); } }
 for(const lv of ['easy','medium','hard']) for(let v=0;v<80;v++){ try{ const q=EXT.make(lv); chk('ext-'+lv,{q:q.q,ans:q.ans,work:q.work}); if(!isFinite(q.ans)) bad.push('ext ans '+q.q);}catch(e){bad.push('ext '+lv+' threw '+e.message);} }
 const B=BUILDUP[0]; B.cards.forEach((c,ci)=>{ for(let v=0;v<30;v++){ try{ const q=c.make(); chk('bu'+ci,q);}catch(e){bad.push('bu'+ci+' threw '+e.message);} } });
 for(const k in KWVIZ) for(let t=0;t<20;t+=0.7){ try{ chk('kw '+k, KWVIZ[k](t).cap); graph(KWVIZ[k](t).spec,300);}catch(e){bad.push('kw '+k+' '+e.message);} }
 for(const k in SECVIZ) for(let t=0;t<30;t+=0.7){ try{ const o=SECVIZ[k](t); chk('sec '+k, [o.cap,o.step]); graph(o.spec,300);}catch(e){bad.push('sec '+k+' '+e.message);} }
 return bad.slice(0,25).concat(['total '+bad.length]);})()"""
SAMPLE = r"""(()=>{const out=[]; for(const sl of ['0-green-0','0-yellow-2','0-red-0','0-red-1','1-green-2','1-yellow-2','1-red-0','1-red-1','1-red-2']){const q=SIM.make(sl,3); out.push(sl+' | '+q.q+' | '+q.a+' | '+JSON.stringify(q.parts.map(p=>[p.v,p.keep||''])));} for(const lv of ['easy','medium','hard']){const q=EXT.make(lv); out.push(lv+' | '+q.q+' | '+q.ans+' '+(q.keep||'')+' | '+q.work);} return out;})()"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); c = await b.new_context(); await c.add_init_script(INIT); pg = await c.new_page()
        await pg.goto(f"file:///home/claude/web/out_{sys.argv[1]}.html#teacher"); await pg.wait_for_timeout(1500)
        for x in await pg.evaluate(JS): print(x)
        for x in await pg.evaluate(SAMPLE): print(" ", x[:330])
        await b.close()
asyncio.run(main())
