import asyncio, json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg = await b.new_page(viewport={"width":1100,"height":900}); errs=[]
        pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
        await pg.goto("file:///home/claude/web/out_l9.html"); await pg.wait_for_timeout(800)
        res = await pg.evaluate("""() => {
          const slots = []; for (const ci of [0,1]) for (const t of ['green','yellow','red']) for (const i of [0,1,2]) slots.push(`${ci}-${t}-${i}`);
          const bad = []; const seen = {};
          for (const sl of slots) { seen[sl] = new Set();
            for (let v = 1; v <= 400; v++) {
              const Q = SIM.make(sl, v);
              if (!Q) { bad.push([sl, 'none']); break; }
              const txt = Q.q + ' ' + Q.a + JSON.stringify(Q.parts);
              if (/undefined|NaN|Infinity|null/.test(txt)) bad.push([sl, v, 'text', Q.q]);
              seen[sl].add(Q.q);
              for (const p of Q.parts) {
                if (p.t === 'num' && !isFinite(p.v)) bad.push([sl, v, 'num', p]);
                if (p.t === 'eq') { const r = parseLine(p.v); if (r.error) bad.push([sl, v, 'eq', p.v]); }
                if (p.t === 'choice' && !(p.v >= 0 && p.v < p.opts.length)) bad.push([sl, v, 'choice']);
                if (p.t === 'num' && !checkPart(p, String(p.v))) bad.push([sl, v, 'selfcheck', p]);
              }
              if (Q.graph) for (const pt of Q.graph.pts) if (Math.abs(pt.x) > 5 || Math.abs(pt.y) > 5) bad.push([sl, v, 'offgrid', pt]);
              // logic checks
              const nums = Q.parts.filter(p => p.t === 'num').map(p => p.v), yn = Q.parts.find(p => p.t === 'yn');
              if (sl.startsWith('0-') && yn && nums.length === 2 && (Math.abs(nums[0]-nums[1]) < 1e-9) !== yn.v) bad.push([sl, v, 'parlogic', Q.q]);
              if ((sl === '1-red-0' || sl === '1-red-1') && yn && nums.length === 2 && (Math.abs(nums[0]*nums[1]+1) < 1e-9) !== yn.v) bad.push([sl, v, 'perplogic', Q.q]);
              if (sl === '1-green-1' && (Math.abs(nums[0]+1) < 1e-9) !== yn.v) bad.push([sl, v, 'g1logic']);
            } }
          const variety = Object.fromEntries(Object.entries(seen).map(([k, s]) => [k, s.size]));
          const sample = Object.fromEntries(slots.map(sl => [sl, SIM.make(sl, 1).q + '  =>  ' + SIM.make(sl, 1).a]));
          return { n: bad.length, bad: bad.slice(0, 6), variety, sample };
        }""")
        print("problems:", res["n"], res["bad"]); print("distinct questions per slot (of 400):", res["variety"])
        for k,v in res["sample"].items(): print(k, "|", v)
        print("errors:", errs); await b.close()
asyncio.run(main())
