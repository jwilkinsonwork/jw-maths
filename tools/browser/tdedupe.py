import asyncio
exec(open("tkeep.py").read().split("async def main")[0])
async def main():
    j = post({"t": "classes", "key": "owl", "classes": {"8X2": ["Nia Cole", "Amir Khan"]}}); codes = {r["name"]: r["code"] for r in j["rows"]}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        A = await (await b.new_context(viewport={"width":1280,"height":760})).new_page(); A.on("pageerror", lambda x: errs.append(str(x)))
        await A.add_init_script("""window.__saves=0; const f0=window.fetch; window.fetch=function(u,o){ try{ if(o&&o.body&&String(o.body).indexOf('"t":"save"')>=0) window.__saves++; }catch(e){} return f0.apply(this,arguments); };
          const b0=navigator.sendBeacon.bind(navigator); navigator.sendBeacon=function(u,d){ window.__saves++; return b0(u,d); };""")
        await A.goto(URL+"#student-donow"); await A.wait_for_timeout(1500); await join(A, "Cole, Nia", codes["Cole, Nia"]); await A.wait_for_timeout(2500)
        await A.locator('#secs .q[data-key="dn1"] input').fill("7300"); await A.click('#secs .q[data-key="dn1"] [data-check]'); await A.wait_for_timeout(300)
        await A.evaluate("KEEP.push()"); await A.wait_for_timeout(1000); n1 = await A.evaluate("__saves")
        await A.evaluate("state.savedAt=Date.now(); KEEP.changed(); KEEP.push()"); await A.wait_for_timeout(800)
        await A.evaluate("KEEP.changed(); KEEP.now()"); await A.wait_for_timeout(800); n2 = await A.evaluate("__saves")
        await A.locator('#secs .q[data-key="dn1"] input').fill("7400"); await A.click('#secs .q[data-key="dn1"] [data-check]'); await A.wait_for_timeout(300)
        await A.evaluate("KEEP.push()"); await A.wait_for_timeout(1000); n3 = await A.evaluate("__saves")
        sv = get("t=load&lesson=U5-L5&cls=8X2&name=Cole,%20Nia&code=" + codes["Cole, Nia"])["sv"]
        print("saves: after first answer", n1, "| after 'changes' with nothing new", n2, "| after a real change", n3, "| teacher copy has 7400:", "7400" in sv["st"])
        print("errors:", errs); await b.close()
asyncio.run(main())
