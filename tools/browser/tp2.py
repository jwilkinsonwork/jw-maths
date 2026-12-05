import asyncio, time
exec(open("tkeep.py").read().split("async def main")[0])
COUNT = """window.__n={beat:0,other:0}; const f0=window.fetch; window.fetch=function(u,o){ try{ const b=o&&o.body?String(o.body):''; if(b.indexOf('"t":"beat"')>=0) __n.beat++; else if(String(u).indexOf('/exec')>=0) __n.other++; }catch(e){} return f0.apply(this,arguments); };"""
async def main():
    j = post({"t": "classes", "key": "owl", "classes": {"8X2": ["Nia Cole", "Amir Khan"]}}); codes = {r["name"]: r["code"] for r in j["rows"]}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        S = {}
        for nm in ("Cole, Nia", "Khan, Amir"):
            pg = await (await b.new_context(viewport={"width":1280,"height":760})).new_page(); pg.on("pageerror", lambda x, nm=nm: errs.append(nm + ": " + str(x)))
            await pg.add_init_script(COUNT); await pg.goto(URL+"#student-donow"); await pg.wait_for_timeout(1200); await join(pg, nm, codes[nm]); S[nm] = pg
        N, A = S["Cole, Nia"], S["Khan, Amir"]
        await asyncio.sleep(4); print("live database carrying the class:", await N.evaluate("!!(RTS && RTS.live)"), "| uid:", (await N.evaluate("RT.uid"))[:6])
        b0 = await N.evaluate("__n.beat")
        for v in ("7300", "7310", "7320"):
            await N.locator('#secs .q[data-key="dn1"] input').fill(v); await N.click('#secs .q[data-key="dn1"] [data-check]'); await asyncio.sleep(1.5)
        await asyncio.sleep(30); b1 = await N.evaluate("__n.beat")
        print("script check-ins from Nia in ~35 s while answering:", b1 - b0, "(was about 3 timed + 1 per answer)")
        T = await (await b.new_context(viewport={"width":1440,"height":900})).new_page(); T.on("pageerror", lambda x: errs.append("T: " + str(x)))
        await T.add_init_script("localStorage.setItem('jw-live-key','owl')"); await T.goto(URL+"#teacher"); await T.wait_for_timeout(1500)
        print("teacher on live database:", await T.evaluate("RT.teacher()"))
        await T.evaluate("rtPresence(()=>{})"); await asyncio.sleep(2)
        print("teacher sees (from Firebase):", sorted(await T.evaluate("Object.values(RTT.p).map(p=>p.name)")))
        uid = await N.evaluate("RT.uid")
        a = await T.evaluate(f"RT.once(RT.root()+'/a/{uid}')"); print("Nia's answers via Firebase:", (a or "")[:80])
        # help → On my way
        await N.evaluate("state.help = { q: 'dn1', at: Date.now() - 1000 }; save(); helpPill();"); await asyncio.sleep(0.5)
        await T.evaluate(f"RT.set(RT.root()+'/ts/{uid}/ack', RT.TS)"); t0 = time.time()
        ok = False
        for _ in range(30):
            if await N.evaluate("!!(state.help && state.help.seen)"): ok = True; break
            await asyncio.sleep(0.2)
        print("On my way reached Nia:", ok, "in", round(time.time() - t0, 1), "s")
        # reveal
        await T.evaluate("RT.update(RT.root()+'/mon', { ['rev/' + RT.enc('m1')]: { at: RT.TS, cls: '8X2' }, revAt: RT.TS })"); await asyncio.sleep(1.5)
        print("reveal on Nia's page:", await N.evaluate("JSON.stringify(state.mcRev||{})"))
        # a board: the teacher starts one for Amir; he should be put on it without waiting for a 90-second check-in
        await T.evaluate("livePost({ t: 'gb', op: 'start', b: 'b1', mode: 'copy', ids: ['8X2|Khan, Amir'] })"); t0 = time.time(); on = False
        for _ in range(40):
            if await A.locator(".sb-ov").count(): on = True; break
            await asyncio.sleep(0.25)
        print("debug: Amir beats", await A.evaluate("__n.beat"), "| mon", await T.evaluate("RT.once(RT.root()+'/mon').then(m=>JSON.stringify(m))"), "| mock live", get("t=live&lesson=U5-L5&key=owl")["students"].get("8X2|Khan, Amir", {}).get("int"))
        print("Amir put on the board:", on, "in", round(time.time() - t0, 1), "s | Nia (not on it):", await N.locator(".sb-ov").count())
        print("errors:", errs); await b.close()
asyncio.run(main())
