import asyncio, json, collections
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        ctx = await b.new_context(viewport={"width": 1366, "height": 768}); pg = await ctx.new_page()
        cdp = await ctx.new_cdp_session(pg); await cdp.send("Emulation.setCPUThrottlingRate", {"rate": 4})
        await cdp.send("Profiler.enable"); await cdp.send("Profiler.setSamplingInterval", {"interval": 500}); await cdp.send("Profiler.start")
        await pg.goto("file:///tmp/bu/l58.html#student-relearn=exB1", wait_until="load")
        t = await pg.evaluate("() => { const n = performance.getEntriesByType('navigation')[0]; return [Math.round(n.domContentLoadedEventEnd), Math.round(n.loadEventEnd)]; }")
        prof = (await cdp.send("Profiler.stop"))["profile"]
        print("DOMContentLoaded, load (ms, 4x slower CPU):", t)
        nodes = {n["id"]: n for n in prof["nodes"]}; dt = collections.Counter()
        for sid, d in zip(prof["samples"], prof["timeDeltas"]): dt[sid] += d
        # inclusive time per function name: walk parents
        parent = {}
        for n in prof["nodes"]:
            for c in n.get("children", []): parent[c] = n["id"]
        inc = collections.Counter()
        for sid, d in dt.items():
            seen = set(); x = sid
            while x is not None:
                f = nodes[x]["callFrame"]; key = (f["functionName"] or "(anon)") + ":" + str(f["lineNumber"])
                if key not in seen: inc[key] += d; seen.add(key)
                x = parent.get(x)
        for k, v in inc.most_common(30): print(f"{v/1000:8.0f} ms  {k}")
        await b.close()
asyncio.run(main())
