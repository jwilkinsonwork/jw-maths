import re
# Build one lesson into a single self-contained HTML file.
#   python3 build.py L9      -> out_l9.html (and the style C preview for L9)
#   python3 build.py L10     -> out_l10.html
import sys, json, re, base64, glob
LID = (sys.argv[1] if len(sys.argv) > 1 else "L9").lower()
W = '/home/claude/web/'
sys.path.insert(0, W)
from brand import ICON_LINKS, SC_SHIM
data = open(W + f'{LID}.json').read()
L = json.loads(data)
if LID.startswith('u'):  # multiple-choice answers in balanced, unpredictable places (lessons are written with the right answer first)
    import mcq_order
    if mcq_order.order(L, LID) is not None: data = json.dumps(L, ensure_ascii=False)
    import sys as _sys; _sys.path.insert(0, W); import ms_merge  # written practice: each tiered question's mark scheme
    if ms_merge.attach(L, LID): data = json.dumps(L, ensure_ascii=False)
    try:  # written practice: which of the lesson's question generators gives the similar questions for each practice question
        _pm = json.load(open(W + 'pmap.json')).get(LID)
        if _pm: L['pmap'] = _pm; data = json.dumps(L, ensure_ascii=False)
    except FileNotFoundError: pass
    try:  # Mind the Gap: the subtopic and type of the lesson's own Do Now and exit ticket questions (gap/<unit>_map.json)
        _gm = json.load(open(W + f"gap/{re.match(r'(y\d+-)?u\d+', LID).group(0)}_map.json")).get(LID.upper())  # u5-l1 → u5; y7-u1-l1 → y7-u1
        if _gm: L['gapMap'] = _gm; data = json.dumps(L, ensure_ascii=False)
    except FileNotFoundError: pass
checks = open(W + ('checks.js' if LID == 'l9' else f'{LID}.checks.js')).read()
s = open(W + 'lesson.html').read()
mf = open(W + 'u11lib/mathfmt_u11.js').read()  # one maths formatter for every lesson (30 Dec 2026)
s = s.replace('/*TOTEX*/', re.sub(r'(?m)^export ', '', open(W + 'shared/totex.js').read()))
s = s.replace('/*MATHPIECES*/', 'const MF = (function () { const module = { exports: {} };\n' + mf + '\nreturn module.exports; })();')
s = s.replace('/*CORE_JS*/', open('/home/claude/web/shared/core.js').read())
s = s.replace('/*CHECKS*/', checks)
s = s.replace('/*DATA*/null', data)
# the game: engine source + the ninja drawing + its styles
game = open(W + 'game_src.js').read().replace('/*ROBOT_SVG*/', open(W + 'robot_inline.txt').read().replace('`', ''))
# the robot footage only goes into lessons that have a game
lesson_js = open(W + f'{LID}.lesson.js').read()
has_game = 'const GAME' in lesson_js and 'mountLaser' not in lesson_js and 'mountTemple' not in lesson_js  # only Gradient Slash needs the robot sheet
game = game.replace('/*ROBOT_SHEET*/', base64.b64encode(open(W + 'robot_sheet.webp', 'rb').read()).decode() if has_game else '').replace('/*ROBOT_META*/null', open(W + 'robot_sheet.json').read())
game += '\n(() => { const st = document.createElement("style"); st.textContent = ' + json.dumps(open(W + 'game.css').read()) + '; document.head.appendChild(st); })();\n'
if 'mountLaser' in lesson_js:
    game += '\n' + open(W + 'laser_src.js').read()
if 'mountTemple' in lesson_js:
    game += '\n' + open(W + 'temple_src.js').read()
s = s.replace('/*GAME_JS*/', game)
import os as _os, json as _json
_live = _os.environ.get('LIVE_URL') or (_json.load(open(W + 'live.json')).get('url', '') if _os.path.exists(W + 'live.json') else '')
s = s.replace('/*LIVE*/{ url: "" }', _json.dumps({'url': _live}))
# the live database: Firebase settings from live.json (RT_TEST=url for the test stand-in); its libraries go in only when it's used
_fb = {'test': _os.environ['RT_TEST']} if _os.environ.get('RT_TEST') else (_json.load(open(W + 'live.json')).get('firebase') if _os.path.exists(W + 'live.json') else None)
if _os.environ.get('NO_FIREBASE'): _fb = None
s = s.replace('/*FIREBASE*/null', _json.dumps(_fb))
_fbjs = ''
if _fb and not _fb.get('test'):
    for _n in ('firebase-app-compat', 'firebase-auth-compat', 'firebase-database-compat'):
        _src = open('/home/claude/web/fb_lib/' + _n + '.js').read().replace('</script', '<\\/script').replace('//# sourceMappingURL=', '//# sourceMap=')
        _fbjs += '<script data-fb>' + _src + '</script>\n'
assert s.count('<script>window.__BODY0') == 1
s = s.replace('<script>window.__BODY0', _fbjs + '<script>window.__BODY0', 1)
_common = W + ('-'.join(LID.split('-')[:2]) if re.match(r'y\d+-u\d+', LID) else LID.split('-')[0]) + '.common.js'  # each unit's shared helpers (u5.common.js, ...; Year 7 and 9: y7-u1.common.js)
s = s.replace('/*LESSON_JS*/', (open(_common).read() + '\n' if '-' in LID and _os.path.exists(_common) else '') + open(W + f'{LID}.lesson.js').read() + ('\n' + open(W + f'psim/{LID}.js').read() if _os.path.exists(W + f'psim/{LID}.js') else ''))
s = s.replace('/*TITLE*/', f"{L['id']} · {L['title']}")
kd = '/tmp/kx/package/dist/'
css = open(kd + 'katex.min.css').read()
def font(m):
    w2 = re.search(r'url\((fonts/[^)]+\.woff2)\)', m.group(1)).group(1)
    return 'src:url(data:font/woff2;base64,' + base64.b64encode(open(kd + w2, 'rb').read()).decode() + ') format("woff2")'
css = re.sub(r'src:([^;}]+)', font, css)
s = s.replace('<head>\n<meta charset="utf-8">', '<head>\n<meta charset="utf-8">' + ICON_LINKS, 1)
_h = s.index('<head', s.index('<html')); _h = s.index('>', _h) + 1; s = s[:_h] + SC_SHIM + s[_h:]  # which school this lesson is for (see brand.py)
s = s.replace('<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.css">', '<style>' + css + '</style>')
s = s.replace('<script src="https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.js"></script>', '<script>' + open(kd + 'katex.min.js').read().replace('</script', '<\\/script') + '</script>')
FONTS = {"FONT_KALAM_400": "kalam-latin-400-normal", "FONT_KALAM_700": "kalam-latin-700-normal", "FONT_LEXEND_400": "lexend-latin-400-normal",
         "FONT_LEXEND_500": "lexend-latin-500-normal", "FONT_LEXEND_700": "lexend-latin-700-normal", "FONT_PATRICK_400": "patrick-hand-latin-400-normal",
         "FONT_ATK_400": "atkinson-hyperlegible-latin-400-normal", "FONT_ATK_700": "atkinson-hyperlegible-latin-700-normal",
         "FONT_PLEX_400": "ibm-plex-sans-latin-400-normal", "FONT_PLEX_500": "ibm-plex-sans-latin-500-normal", "FONT_PLEX_600": "ibm-plex-sans-latin-600-normal", "FONT_PLEX_700": "ibm-plex-sans-latin-700-normal",
         "FONT_LEXEND_600": "lexend-latin-600-normal", "FONT_NUNITO_LATIN": "nunito-latin-wght-normal", "FONT_NUNITO_LATINEXT": "nunito-latin-ext-wght-normal", "FONT_NUNITO_CYRILLIC": "nunito-cyrillic-wght-normal",
         "FONT_STIX_LATIN": "stix-two-text-latin-wght-normal", "FONT_STIX_LATIN_I": "stix-two-text-latin-wght-italic", "FONT_STIX_GREEK": "stix-two-text-greek-wght-normal", "FONT_STIX_GREEK_I": "stix-two-text-greek-wght-italic"}  # Atkinson: easy-read font for reading help
for k, f in FONTS.items():
    if f"url({k})" not in s: continue
    path = W + f"fonts_src/{f}.woff2"  # every font is kept in src/fonts_src (licences in fonts_src/licences)
    s = s.replace(f"url({k})", "url(data:font/woff2;base64," + base64.b64encode(open(path, "rb").read()).decode() + ")")
s = s.replace('/*BOOKS_JS*/', open(W + 'books.js').read())
s = s.replace('/*SAFESCROLL*/', open(W + 'safescroll.js').read())
assert '/*GAME_JS*/' not in s and 'cdnjs' not in s and 'fonts.googleapis' not in s and 'fonts.gstatic' not in s and 'url(FONT_' not in s and '/*LESSON_JS*/' not in s and '/*DATA*/' not in s
import datetime as _dt
s = s.replace('__BUILD__', _dt.datetime.utcnow().strftime('%Y-%m-%d %H:%M'), 1)  # which build a report came from
# MathLive (maths keyboard for the notepads), kept as inert text in the page; the notepad starts it the first time a pupil writes maths
assert s.count('/*MATHLIVE*/') == 1
s = s.replace('/*MATHLIVE*/', open(W + 'ml_lib/mathlive.min.js').read().replace('</script', '<\\/script').replace('//# sourceMappingURL=', '//# sourceMap='), 1)
open(W + f'out_{LID}.html', 'w').write(s)
print(LID, len(s))
