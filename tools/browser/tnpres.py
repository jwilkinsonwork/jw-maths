import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page()
        await pg.goto("file:///home/claude/web/out_u5-l5.html#student"); await pg.wait_for_timeout(1200)
        r = await pg.evaluate("""() => { const pts = []; for (let i = 0; i < 18; i++) { const s = []; const x0 = 100 + (i % 6) * 110, y0 = 100 + Math.floor(i / 6) * 90; for (let t = 0; t < 40; t++) s.push(x0 + t * 2 + Math.sin(t / 3) * 8, y0 + Math.cos(t / 2.5) * 18); pts.push({ p: s, c: "#1F2A44", w: 3 }); }
          state.np = state.np || {}; state.np.dn0 = { s: pts, t: "", h: 1000 };
          const o = {}; [[0.5, "image/jpeg"], [1, "image/jpeg"], [1.5, "image/jpeg"], [1, "image/png"], [1.5, "image/png"]].forEach(([k, t]) => { o[k + " " + t] = Math.round((NP.image("dn0", k, t, true) || "").length / 1024) + " KB"; }); return o; }""")
        print(r); await b.close()
asyncio.run(main())
