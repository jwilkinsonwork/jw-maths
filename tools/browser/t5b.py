import asyncio, json, subprocess
from playwright.async_api import async_playwright
def strokes(s): return json.loads(subprocess.check_output(["node","/tmp/bu/gen.js",s]))[s]
def fmt(v):
    from fractions import Fraction
    f=Fraction(v).limit_denominator(6); return str(f.numerator) if f.denominator==1 else f"{f.numerator}/{f.denominator}"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg=await b.new_page(viewport={"width":1300,"height":900}); errs=[]
        pg.on("pageerror",lambda e:errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
        await pg.goto("file:///home/claude/web/out_l10.html"); await pg.wait_for_timeout(900)
        await pg.evaluate("localStorage.clear()"); await pg.reload(); await pg.wait_for_timeout(900)
        await pg.click('#student .tabs button[data-sec="p1"]'); await pg.wait_for_timeout(300)
        await pg.evaluate("(()=>{const h=document.querySelector('#student .bu-host');mountBuildUp(h,BUILDUP[0],{store:{load:()=>({done:7}),save(){}}})})()")
        await pg.wait_for_timeout(800)
        cd = pg.locator('#student .bu-card').nth(7)
        await cd.scroll_into_view_if_needed()
        await pg.evaluate("(()=>{const el=document.querySelectorAll('#student .bu-card')[7];const G=el.__bu.G;const L=G.lattice();G.pick(L[1]);G.pick(L[2])})()")
        await pg.wait_for_timeout(300)
        async def write(k, text):
            row = cd.locator('.bu-step').nth(k); pad = row.locator('.ink-pad canvas')
            await pad.scroll_into_view_if_needed(); bb = await pad.bounding_box()
            for st in strokes(text):
                await pg.mouse.move(bb['x']+st[0][0], bb['y']+st[0][1]); await pg.mouse.down()
                for pt in st[1:]: await pg.mouse.move(bb['x']+pt[0], bb['y']+pt[1])
                await pg.mouse.up()
            await pg.wait_for_timeout(1100)
            if k==3: await row.screenshot(path='/tmp/bu/ink3.png')
            dbg = await row.evaluate("r=>{const c=r.querySelector('canvas');return [c.width,c.height,r.className, r.querySelector('.ink').className]}")
            print('   dbg', dbg, errs[-1:] if errs else '')
            return (await row.locator('.ink-read').inner_text()).replace('\n',' ')
        tri = await cd.evaluate("el=>el.__bu.G.tri"); line = await cd.evaluate("el=>el.__bu.Q.line")
        m = tri['rise']/tri['run']
        answers = [str(tri['run']), str(tri['rise']), fmt(m)]
        mt = fmt(line['m']); mt = {'1':'','-1':'-'}.get(mt, mt)
        c = line['c']; eq = f"{mt}x" + ('' if c==0 else (f"+{c}" if c>0 else f"{c}"))
        answers.append(eq)
        print('line', line['m'], line['c'], 'tri', tri['run'], tri['rise'], 'answers', answers)
        for k, a in enumerate(answers, start=1):
            for attempt in range(3):
                r = await write(k, a); print(f' step {k} wrote {a!r}: {r}')
                row = cd.locator('.bu-step').nth(k)
                if 'I read' in r and await row.locator('.ink-read .go').count():
                    await row.locator('.ink-read .go').click(); await pg.wait_for_timeout(200)
                    if 'done' in (await row.get_attribute('class')): break
                    print('   feedback:', (await row.locator('.bu-fb').inner_text()))
                await row.locator('.ink-clear').click() if await row.locator('.ink-clear').count() else None
            if k==2: await pg.screenshot(path='/tmp/bu/ink1.png')
        await pg.wait_for_timeout(300); await pg.screenshot(path='/tmp/bu/ink2.png', full_page=False)
        print('card done:', await cd.locator('.bu-end').count()); print(errs); await b.close()
asyncio.run(main())
