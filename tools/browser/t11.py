import asyncio, json, subprocess, sys
from playwright.async_api import async_playwright
def strokes(s): return json.loads(subprocess.check_output(["node","/tmp/bu/gen.js",s]))[s]
def fmt(v):
    from fractions import Fraction
    f=Fraction(v).limit_denominator(6); return str(f.numerator) if f.denominator==1 else f"{f.numerator}/{f.denominator}"
BIG = len(sys.argv)>1
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg=await b.new_page(viewport={"width":1300,"height":900} if not BIG else {"width":1400,"height":860}); errs=[]
        pg.on("pageerror",lambda e:errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
        await pg.goto("file:///home/claude/web/out_l10.html"); await pg.wait_for_timeout(900)
        if BIG:
            await pg.click("text=Teacher: present"); await pg.wait_for_timeout(300)
            idx=await pg.evaluate("[...document.querySelectorAll('.slide')].findIndex(s=>s.querySelector('[data-buildup]'))")
            await pg.evaluate(f"show({idx})"); await pg.wait_for_timeout(300); host="[data-buildup]"; big="true"
        else:
            await pg.click('#student .tabs button[data-sec="p1"]'); await pg.wait_for_timeout(300); host="#student .bu-host"; big="false"
        await pg.evaluate(f"(()=>{{const h=document.querySelector('{host}');mountBuildUp(h,BUILDUP[0],{{big:{big},store:{{load:()=>({{done:7}}),save(){{}}}}}})}})()")
        await pg.wait_for_timeout(800)
        cd = pg.locator(f'{host} .bu-card').nth(7)
        await pg.evaluate(f"(()=>{{const el=document.querySelectorAll('{host} .bu-card')[7];const G=el.__bu.G;const L=G.lattice();G.pick(L[1]);G.pick(L[2])}})()")
        await pg.wait_for_timeout(300)
        tri = await cd.evaluate("el=>el.__bu.G.tri"); line = await cd.evaluate("el=>el.__bu.Q.line")
        mt = fmt(line['m']); mt = {'1':'','-1':'-'}.get(mt, mt); c=line['c']
        ans = [str(tri['run']), str(tri['rise']), f"{tri['rise']}÷{tri['run']}={fmt(tri['rise']/tri['run'])}", "y=" + f"{mt}x" + ('' if c==0 else (f"+{c}" if c>0 else f"{c}"))]
        print('answers', ans)
        canvas = cd.locator('.inkpage canvas'); await canvas.scroll_into_view_if_needed(); bb = await canvas.bounding_box()
        LH = 46 if BIG else 56; sc = bb["height"] / (8+4*LH+10)
        async def write_line(j, text, x0=110):
            for st in strokes(text):
                pts=[(bb['x']+(x0+p[0]*0.62*LH/56)*sc, bb['y']+(8+j*LH+(p[1]-90)*0.62*LH/56+LH-4)*sc) for p in st]
                await pg.mouse.move(*pts[0]); await pg.mouse.down()
                for q in pts[1:]: await pg.mouse.move(*q)
                await pg.mouse.up()
        # first attempt: rise written with the wrong sign, m left blank
        wrong = ans[:]; wrong[1] = str(-tri['rise']) if tri['rise'] else '5'
        for j in (0,1,3): await write_line(j, wrong[j])
        await write_line(0, '7', x0=260); await pg.wait_for_timeout(1200)
        print('with a stray 7 on line 1:', await cd.locator('.ink-got').evaluate_all("g=>g.map(x=>x.textContent)"))
        await cd.locator('.pg-bar .undo').click(); await pg.wait_for_timeout(800)
        print('reads:', await cd.locator('.ink-got').evaluate_all("g=>g.map(x=>x.textContent)"))
        await cd.locator('.pg-bar .go').click(); await pg.wait_for_timeout(400)
        print('marks:', await cd.locator('.ink-mk').evaluate_all("g=>g.map(x=>x.textContent||'·')"), '| fb:', (await cd.locator('.bu-step').nth(1).locator('.bu-fb').inner_text()).replace('\n',' / '))
        await pg.screenshot(path='/tmp/bu/pg1.png' if not BIG else '/tmp/bu/pg1b.png')
        await cd.locator('.pg-bar .rub').click(); await pg.wait_for_timeout(200)
        await write_line(1, ans[1]); await write_line(2, ans[2]); await pg.wait_for_timeout(1200)
        print('reads:', await cd.locator('.ink-got').evaluate_all("g=>g.map(x=>x.textContent)"))
        await cd.locator('.pg-bar .go').click(); await pg.wait_for_timeout(400)
        print('card done:', await cd.locator('.bu-end').count(), '|', (await cd.locator('.bu-step').nth(1).inner_text()).replace('\n',' '))
        await pg.screenshot(path='/tmp/bu/pg2.png' if not BIG else '/tmp/bu/pg2b.png')
        if BIG: print('fit', await cd.evaluate("el=>[el.scrollHeight, el.clientHeight]"))
        print(errs); await b.close()
asyncio.run(main())
