import asyncio
from playwright.async_api import async_playwright
HTML = """<!doctype html><html><body style="margin:0;font-family:sans-serif"><div id=a style="width:420px;display:inline-block;margin:6px"></div><div id=b style="width:420px;display:inline-block;margin:6px"></div><div id=c style="width:420px;display:inline-block;margin:6px"></div><div id=d style="width:420px;display:inline-block;margin:6px"></div><div id=e></div>
<script>""" + open("/home/claude/web/pad.js").read() + """
const s1 = PAD.fromStats({ np: { paper: 'blue', style: 'squared', gap: 40, pen: '#7A2BB5', size: 5 } });
const p1 = PAD.mount(document.getElementById('a'), { set: s1 });
PAD.mount(document.getElementById('b'), { set: { paper: 'yellow', style: 'lined', gap: 64 } });
PAD.mount(document.getElementById('c'), { set: { paper: 'pink', style: 'iso', gap: 40 } });
const stud = JSON.stringify({ w: 800, h: 300, s: [{ c: '#7A2BB5', w: 5, p: [100,100,300,150] }], set: s1 });
PAD.mount(document.getElementById('d'), { base: stud, pens: [['#1E8E3E','Green']] });
window.out = JSON.stringify({ got: JSON.parse(p1.get()).set, sizes: [...document.querySelectorAll('#a [data-size]')].map(b => b.textContent + (b.classList.contains('on') ? '*' : '')), pens: [...document.querySelectorAll('#a .pad-pen')].map(b => b.title), teacherSizes: [...document.querySelectorAll('#d [data-size]')].map(b => b.textContent + (b.classList.contains('on') ? '*' : '')) });
</script></body></html>"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1760, "height": 820}); errs = []
        pg.on("pageerror", lambda x: errs.append(str(x)))
        await pg.set_content(HTML); await pg.wait_for_timeout(500)
        print(await pg.evaluate("out")); await pg.screenshot(path="/tmp/bu/pads.png"); print("errors", errs); await b.close()
asyncio.run(main())
