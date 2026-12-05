import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page()
        await pg.goto("file:///home/claude/web/out_u5-l7.html#teacher"); await pg.wait_for_timeout(1200)
        for s in ["A garden is 18.7 m by 6.2 m.", "Area 116 m² and 24 cm².", "0.6 m long", "18.7 metres", "½ × 6 × 4 = 12", "1 tin covers 12 m²"]:
            h = await pg.evaluate("(s)=>tex(s)", s); print(s, "=>", "KATEX" if "katex" in h else "plain", "|", h[:160].replace("\n"," "))
        await b.close()
asyncio.run(main())
