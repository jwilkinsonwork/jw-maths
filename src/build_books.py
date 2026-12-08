# Standalone "Student books" page: the bookshelf (teacher) and My book (students), for its own Google Sites page.
import json, os, base64
from brand import ICON_LINKS
W = '/home/claude/web/'
live = os.environ.get('LIVE_URL') or json.load(open(W + 'live.json')).get('url', '')
font = lambda w: base64.b64encode(open(W + f'fonts_src/ibm-plex-sans-latin-{w}-normal.woff2', 'rb').read()).decode()
faces = ''.join(f'@font-face{{font-family:"IBM Plex Sans";font-weight:{w};src:url(data:font/woff2;base64,{font(w)}) format("woff2")}}' for w in (400, 600, 700))
html = f'''<!DOCTYPE html>
<html lang="en-GB"><head><meta charset="utf-8">{ICON_LINKS}<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Student books · SucceedEd</title><meta name="author" content="J. Wilkinson"><meta name="copyright" content="© 2026 J. Wilkinson. All rights reserved.">
<style>{faces}
html,body{{margin:0;height:100%;font-family:"IBM Plex Sans",system-ui,sans-serif;background:#F4F7F8;color:#0B1F24}}
.home{{max-width:560px;margin:0 auto;padding:60px 20px;text-align:center}}
.home h1{{font-size:34px;margin:0 0 6px}} .home .line{{width:64px;height:6px;border-radius:3px;background:#F2B33D;margin:14px auto 22px}}
.home p{{color:#5B6E73;line-height:1.5}} .home button{{font:600 17px inherit;font-family:inherit;height:52px;padding:0 24px;border-radius:10px;cursor:pointer;margin:8px}}
.home .t{{background:#0F3D45;color:#fff;border:1px solid #0F3D45}} .home .s{{background:#fff;color:#0B1F24;border:1px solid #C9D3D6}}
.foot{{color:#5B6E73;font-size:12px;margin-top:40px}}
</style></head><body>
<div class="home"><h1>📚 My maths work</h1><div class="line"></div><p>Every lesson you hand in is kept here, unit by unit: the questions, your answers, your working, your teacher's marking, and what to work on next.</p>
<button type="button" class="t" id="me">Open my work</button><button type="button" class="s" id="tc">Teacher: bookshelf</button><div class="foot">© J. Wilkinson 2026 · All rights reserved</div></div>
<script>window.BOOKS_URL = {json.dumps(live)};
{open(W + 'books.js').read()}
document.getElementById("me").onclick = function () {{ BOOKS.mine(); }};
document.getElementById("tc").onclick = function () {{ BOOKS.shelf(); }};
if (/[?&]teacher\\b/.test(location.search)) BOOKS.shelf();
</script></body></html>'''
open(W + 'out_books.html', 'w').write(html); print('books', len(html))
