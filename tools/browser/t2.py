import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg=await b.new_page(viewport={"width":1300,"height":900}); errs=[]
        pg.on("pageerror",lambda e:errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
        await pg.goto("file:///home/claude/web/out_l10.html"); await pg.wait_for_timeout(1000)
        await pg.evaluate("localStorage.clear()"); await pg.reload(); await pg.wait_for_timeout(1000)
        await pg.click('#student .tabs button[data-sec="p1"]'); await pg.wait_for_timeout(400)
        bu = pg.locator('#student .bu').first
        await bu.scroll_into_view_if_needed()
        async def card(i): return pg.locator('#student .bu').first.locator('.bu-card').nth(i)
        async def click_pt(cd, x, y):
            await cd.locator('svg.bu-svg').scroll_into_view_if_needed(); box = await cd.locator('svg.bu-svg').bounding_box(); R=5.6
            await pg.mouse.click(box['x']+(x+R)/(2*R)*box['width'], box['y']+(R-y)/(2*R)*box['height'])
        for i in range(8):
            cd = await card(i); await pg.wait_for_timeout(650)
            nsteps = await cd.locator('.bu-step').count()
            for k in range(nsteps):
                row = cd.locator('.bu-step').nth(k)
                kind = await cd.evaluate(f"(el,k)=>el.__bu.Q.steps[k].kind", k)
                if kind=='tri':
                    if i==4:  # one wrong click off the line
                        lat = await cd.evaluate("el=>{const G=el.__bu.G;for(let x=-4;x<=4;x++)for(let y=-4;y<=4;y++)if(!G.onLine({x,y}))return [x,y]}")
                        await click_pt(cd,*lat); await pg.wait_for_timeout(150)
                        print(' off-line click:', (await row.locator('.bu-fb').inner_text()).strip())
                    pts = await cd.evaluate("el=>{const L=el.__bu.G.lattice();return [L[0],L[L.length-1]]}")
                    await click_pt(cd, pts[0]['x'], pts[0]['y']); await pg.wait_for_timeout(120)
                    await click_pt(cd, pts[1]['x'], pts[1]['y']); await pg.wait_for_timeout(200)
                    continue
                ans = await cd.evaluate("""(el,k)=>{const x=el.__bu,s=x.Q.steps[k];if(s.kind==='eq'){const m=s.m,c=s.c;const ms=Number.isInteger(m)?String(m):(Number.isInteger(m*2)?`${m*2}/2`:`${Math.round(m*3)}/3`);return `${ms}x+${c}`}const a=typeof s.ans==='function'?s.ans(x):s.ans;return Number.isInteger(a)?String(a):(Number.isInteger(a*2)?`${a*2}/2`:`${Math.round(a*3)}/3`)}""", k)
                inp = row.locator('input')
                if i in (0,3,5) and k == nsteps-1:
                    wrongv = await cd.evaluate("""(el,k)=>{const x=el.__bu,s=x.Q.steps[k];const a=typeof s.ans==='function'?s.ans(x):s.ans; let w = s.kind==='num'? (s.pre==='c ='? -x.Q.line.c/x.Q.line.m: -a) : 0; if (Math.abs(w-a)<1e-9) w=a+1; return String(w)}""", k)
                    for _ in range(2):
                        await inp.fill(wrongv); await row.locator('button').click(); await pg.wait_for_timeout(120)
                    print(f' card {i+1} wrong x2 ({wrongv}):', (await row.locator('.bu-fb').inner_text()).replace('\n',' | '))
                    if i==3: await pg.wait_for_timeout(300); await pg.screenshot(path='/tmp/bu/c4.png')
                await inp.fill(ans); await row.locator('button').click(); await pg.wait_for_timeout(150)
            ok = await cd.locator('.bu-end').count()
            print('card', i+1, 'steps', nsteps, 'done' if ok else 'NOT DONE', await cd.locator('.bu-q').inner_text())
            if i in (4,5,7): await pg.screenshot(path=f'/tmp/bu/c{i+1}.png')
            if i < 7: await cd.locator('[data-next]').click()
        print('saved', await pg.evaluate("JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>k.includes('state'))||'null'))?.bu0"))
        await pg.reload(); await pg.wait_for_timeout(900); await pg.click('#student .tabs button[data-sec="p1"]'); await pg.wait_for_timeout(500)
        print('dots after reload', await pg.locator('#student .bu-dot').evaluate_all("ds=>ds.map(d=>d.textContent).join(' ')"))
        await pg.click('#student .tabs button[data-sec="handin"]'); await pg.wait_for_timeout(400)
        print('handin', await pg.locator('#handinSheet tr', has_text='Build it up').inner_text())
        print(errs); await b.close()
asyncio.run(main())
