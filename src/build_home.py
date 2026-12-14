# The SucceedEd home page: students sign in once, see their lessons and open their work. Its own Google Sites page.
import json, os, base64
from brand import ICON_LINKS
W = '/home/claude/web/'

def keywords():  # every lesson's key words, for the students' "My key words" page
    import re as _re
    out = {}
    for lid in json.loads(_re.search(r"^PAGES = (\[.*?\])", open(W + 'publish.py').read(), _re.M).group(1).replace("'", '"')):
        try: d = json.load(open(W + lid + '.json'))
        except Exception: continue
        out[lid] = {'words': [{'word': k['word'], 'meaning': k.get('meaning', ''), 'eg': k.get('eg', ''), 'tr': k.get('tr', {})} for k in d.get('keywords', [])]}
    return json.dumps(out, ensure_ascii=False).replace('</', '<\\/')

def gapnames():  # Mind the Gap: each subtopic's name and its question types (gap/names.json, from tools/gap_bank.py), for the staff area
    try: return open(W + 'gap/names.json').read()
    except FileNotFoundError: return '{}'
def catalogue():  # the lessons on the one engine (publish.py's PAGES), so the home page can list them even if the script can't say
    import re as _re, json as _j
    ids = _re.search(r"^PAGES = (\[.*?\])", open(W + 'publish.py').read(), _re.M).group(1)
    out = []
    for i in _j.loads(ids.replace("'", '"')):
        L = _j.load(open(W + i + '.json')); out.append({'id': L.get('id', i.upper()), 'title': L.get('title', ''), 'unit': L.get('unit', '')})
    return _j.dumps(out)

live = os.environ.get('LIVE_URL') or json.load(open(W + 'live.json')).get('url', '')
gh = os.environ['PAGES_URL'] if 'PAGES_URL' in os.environ else json.load(open(W + 'live.json')).get('pages', '')  # Firebase Hosting: where the lesson pages are fetched from first
font = lambda w: base64.b64encode(open(W + f'fonts_src/ibm-plex-sans-latin-{w}-normal.woff2', 'rb').read()).decode()
faces = ''.join(f'@font-face{{font-family:"IBM Plex Sans";font-weight:{w};src:url(data:font/woff2;base64,{font(w)}) format("woff2")}}' for w in (400, 600, 700))
lex = lambda w: base64.b64encode(open(W + f'fonts_src/lexend-latin-{w}-normal.woff2', 'rb').read()).decode()
faces += ''.join(f'@font-face{{font-family:"Lexend";font-weight:{w};font-display:swap;src:url(data:font/woff2;base64,{lex(w)}) format("woff2")}}' for w in (400, 600, 700))
css = '''
/* dark mode: the page inverted (hue kept); pictures, the top bar and the lesson frame turned back */
html.jw-dark { filter: invert(1) hue-rotate(180deg); background: #fff; }
html.jw-dark img, html.jw-dark video, html.jw-dark iframe, html.jw-dark .bar, html.jw-dark .jw-keep { filter: invert(1) hue-rotate(180deg); }
.bar .dk { min-width: 40px; padding: 6px 10px; font-size: 18px; line-height: 1; margin-right: 8px; }
@media print { html.jw-dark, html.jw-dark img, html.jw-dark video, html.jw-dark iframe, html.jw-dark .bar, html.jw-dark .jw-keep { filter: none; } }

:root{--pet:#0F3D45;--gold:#F2B33D;--bg:#F4F7F8;--ink:#0B1F24;--muted:#5B6E73;--rule:#DCE3E5;--ok:#1F6B45;--okbg:#E6F4EC;--mid:#8A5A00;--midbg:#FDF3DC;--red:#B0362A}
*{box-sizing:border-box} html,body{margin:0;min-height:100%;font-family:"IBM Plex Sans",system-ui,sans-serif;background:var(--bg);color:var(--ink)}
button,input,select{font:inherit;color:inherit}
:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
.bar{background:var(--pet);color:#fff;height:56px;display:flex;align-items:center;gap:14px;padding:0 22px}
.brand{display:inline-flex;align-items:center;gap:10px;font-weight:700;font-size:20px;letter-spacing:-.02em}.brand .sxmk{flex:none;display:block}
.sp{flex:1} .who{font-weight:600;font-size:15px;opacity:.92}
.ghost{background:transparent;border:1px solid rgba(255,255,255,.55);color:#fff;border-radius:8px;height:36px;padding:0 14px;font-weight:600;cursor:pointer}
.ghost.dark{border-color:var(--rule);color:var(--ink);background:#fff}
main{max-width:980px;margin:0 auto;padding:40px 22px 30px;min-height:calc(100vh / var(--pz, 1) - 120px)}
footer{text-align:center;color:var(--muted);font-size:12px;padding:0 0 22px}
h1{font-size:34px;line-height:1.15;margin:0 0 6px} h1::after{content:"";display:block;width:56px;height:5px;border-radius:3px;background:var(--gold);margin-top:12px}
h2{font-size:21px;margin:0 0 12px}
p{color:var(--muted);line-height:1.5;margin:10px 0 0;font-size:16px}
.card{background:#fff;border:1px solid var(--rule);border-radius:14px;padding:22px 24px}
.wait{color:var(--muted);text-align:center;padding:80px 0;font-size:17px}section.wait:not(.wbar)::before,p.wait::before,.ldg::before{content:"";display:block;width:38px;height:38px;margin:0 auto 14px;border-radius:50%;border:4px solid #D5DEE2;border-top-color:#0E3B43;animation:lwsp 0.9s linear infinite}.ldg{display:block;text-align:center;color:var(--muted);padding:18px 0}.ldg::before{width:28px;height:28px;border-width:3px;margin-bottom:8px}.bar-reload{font:inherit}.wbar p{margin:0 0 14px}.wbar .pbar{width:300px;max-width:80vw;height:10px;border-radius:5px;background:#DCE3E5;margin:0 auto;overflow:hidden}.wbar .pbar i{display:block;height:100%;width:0;background:#0F3D45;border-radius:5px}.wbar .pc{margin-top:8px;font-weight:700;color:var(--ink);font-size:15px}
.msg{line-height:1.5}
.access{display:grid;grid-template-columns:1fr 400px;gap:48px;align-items:start;padding-top:20px}
.access .intro{padding-top:30px} .access .intro p{font-size:18px;max-width:420px}
.signin{display:flex;flex-direction:column;gap:6px}
.signin label{font-weight:600;font-size:14px;margin-top:8px}
.signin select,.signin input{height:46px;border:1.5px solid var(--rule);border-radius:9px;padding:0 12px;background:#fff;font-size:16px}
.signin select:disabled{color:var(--muted);background:#F7F9FA}
.go{margin-top:16px;height:50px;border:0;border-radius:10px;background:var(--pet);color:#fff;font-weight:700;font-size:17px;cursor:pointer;padding:0 22px}
.go:hover{background:#0B2F35}
.err{color:var(--red);font-weight:600;font-size:14px;margin-top:6px} .err:empty{display:none}
.note{font-size:14px;color:var(--muted);min-height:0} .note:empty{display:none} .note.bad{color:var(--red);font-weight:600}
.link{background:none;border:0;color:var(--pet);text-decoration:underline;font-weight:600;cursor:pointer;padding:4px 0;font-size:14px}
.kb-ov{position:fixed;inset:0;background:rgba(11,31,36,.55);display:flex;align-items:center;justify-content:center;z-index:9000;padding:16px}.kb-ov .card{max-width:420px;width:100%;margin:0}
.kb-warn{background:#FFF4D6;border-bottom:1px solid #F2B33D;padding:8px 20px;font-size:15px}
.access>.link{grid-column:2;justify-self:start;margin-top:-34px}
.narrow{max-width:420px;margin:30px auto}
.hello{display:flex;align-items:flex-end;justify-content:space-between;gap:24px;margin-bottom:34px}
.work{height:50px;border-radius:10px;border:0;background:var(--gold);color:var(--ink);font-weight:700;font-size:17px;padding:0 22px;cursor:pointer;white-space:nowrap}
.unit{margin-bottom:30px}
.lessons{list-style:none;margin:0;padding:0;background:#fff;border:1px solid var(--rule);border-radius:14px;overflow:hidden}
.lessons li{display:grid;grid-template-columns:44px 1fr auto auto;gap:16px;align-items:center;padding:14px 18px;border-top:1px solid var(--rule)}
.lessons li:first-child{border-top:0}
.lessons li.next{box-shadow:inset 4px 0 0 var(--gold)}
.num{width:38px;height:38px;border-radius:50%;display:grid;place-items:center;font-weight:700;background:#EEF3F4;color:var(--pet)}
.done .num{background:var(--okbg);color:var(--ok)}
.tt b{display:block;font-size:17px} .tt small{color:var(--muted);font-size:13px}
.st{font-size:13px;font-weight:600;padding:3px 10px;border-radius:999px;white-space:nowrap}
.st.done{background:var(--okbg);color:var(--ok)} .st.going{background:var(--midbg);color:var(--mid)} .st.new{background:#EEF3F4;color:var(--muted)}
.opn{display:inline-grid;place-items:center;height:40px;padding:0 18px;border-radius:9px;background:var(--pet);color:#fff;text-decoration:none;font-weight:700;min-width:118px}
.done .opn{background:#fff;color:var(--pet);border:1.5px solid var(--pet)}
.teach .thead{display:flex;justify-content:space-between;gap:20px;align-items:flex-end;margin-bottom:20px} .tbtn{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end}
.teach .thead p{max-width:520px}
.links{width:100%;border-collapse:collapse;table-layout:fixed} .links th:nth-child(1){width:92px} .links th:nth-child(2){width:27%} .links th:nth-child(3){width:19%} .links th:nth-child(5){width:36px} .links th{text-align:left;font-size:13px;color:var(--muted);padding:0 6px 8px}
.links td{padding:4px 6px} .links input{width:100%;height:38px;border:1.5px solid var(--rule);border-radius:7px;padding:0 9px;font-size:14px}
.links input.badurl{border-color:var(--red)} .links .x{border:0;background:none;color:var(--muted);font-size:16px;cursor:pointer;padding:6px}
.lrow{display:flex;align-items:center;gap:12px;margin-top:14px} .lrow .go{margin:0}
/* staff: outstanding work */
.du-f{flex-wrap:wrap}.du-chips button[aria-pressed="true"]{background:var(--pet,#0F4C5C);color:#fff;border-color:var(--pet,#0F4C5C)}
.du-note{margin:0 0 12px;background:#E6F4EC;color:#1E6B43;border-radius:9px;padding:9px 14px;font-weight:600}.du-class select,.du-class input,.du-t select{height:36px;border:1.5px solid var(--rule);border-radius:8px;padding:0 8px;background:#fff;font:inherit;font-size:14px}.du-rules{margin-bottom:6px}.du-hint{margin-bottom:14px;color:var(--muted)}
.du-class{margin-bottom:14px}.du-class h2{margin:0 0 8px;font-size:20px}.du-class h3{margin:16px 0 6px;font-size:15px}
.du-auto{margin:14px 0 4px;padding:12px 14px;border:1.5px solid var(--rule);border-radius:10px;background:#FAFCFC}.du-auto h3{margin:0 0 4px}.du-auto .lrow{display:flex;flex-wrap:wrap;gap:10px 14px;align-items:center}.du-auto label{display:flex;gap:8px;align-items:center;font-weight:600}.du-rules{display:flex;flex-wrap:wrap;gap:10px 22px;align-items:center}.du-rules label{display:flex;gap:8px;align-items:center;font-weight:600}
.du-sets,.du-t,.du-levels table,.du-hol table{width:100%;border-collapse:collapse}.du-sets td,.du-sets th,.du-t td,.du-t th,.du-levels td,.du-hol td{padding:7px 8px;border-top:1px solid var(--rule);text-align:left;vertical-align:top}
.du-t th,.du-sets th{font-size:13px;color:var(--muted);font-weight:600;border-top:0}.du-setrow{margin-top:10px;gap:10px;align-items:center}
.du-levels{margin-top:12px}.du-levels summary,.du-hol summary{cursor:pointer;padding:4px 0}.du-hol{margin-top:14px}
.du-t .tag{display:inline-block;font-size:12px;font-weight:700;padding:2px 9px;border-radius:999px;background:#EEF3F4;color:var(--ink,#1d2b30)}
.du-t .tag.notstarted{background:#FBE9E5;color:#A3321D}.du-t .tag.incomplete{background:#FDF3DC;color:#8A5A00}.du-t .tag.wrong{background:#FBE9E5;color:#A3321D}.du-t .tag.complete{background:#E6F4EC;color:#1E6B43}.du-t .tag.excused{background:#EEF0F2;color:#5A6670}.du-t .tag.check{background:#E8EEF8;color:#2A4A7A}
.du-t .tag.late{background:#A3321D;color:#fff}.du-t tr.late td:first-child{box-shadow:inset 3px 0 0 #A3321D}.du-miss{min-width:220px;max-width:340px}.du-miss>.du-ml{white-space:nowrap}.du-act{width:170px}.du-act>*{display:block;width:100%;margin:0 0 6px;text-align:center;box-sizing:border-box}.du-t td:nth-child(2){min-width:150px}
.du-due{min-width:96px}.du-t td:nth-child(4){min-width:120px}.du-asked{color:#0F4C5C;font-weight:600;margin-top:3px}.du-bulk{margin-bottom:10px;align-items:center}.du-t .du-ask{padding:6px 12px;font-size:14px}
.du-t a.btn{display:inline-flex;align-items:center;text-decoration:none;padding:6px 12px;border-radius:8px;font-weight:600;font-size:14px}
@media (max-width:900px){.du-t thead{display:none}.du-t tr{display:block;border-top:1px solid var(--rule);padding:6px 0}.du-t td{display:block;border:0;padding:3px 6px}}
/* home: notes, book questions, parents */
.who-pick{display:flex;background:#EEF3F4;border-radius:10px;padding:4px;margin-bottom:8px}.who-pick button{flex:1;height:38px;border:0;border-radius:8px;background:transparent;font-weight:600;cursor:pointer;color:var(--muted)}.who-pick button[aria-selected=true]{background:#fff;color:var(--ink);box-shadow:0 1px 3px rgba(11,31,36,.12)}
.redo{margin-bottom:30px;background:#fff;border:1px solid var(--rule);border-radius:14px;padding:18px 20px}.redo.has{background:#FFF8E6;border:1.5px solid var(--gold)}.redo .rh{display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap}.redo .none{margin:10px 0 0;color:var(--muted)}.redo .rb{display:flex;flex-direction:column;gap:6px}.redo .opn.alt{background:#fff;color:var(--pet);border:1.5px solid var(--pet)}.redo h2{margin:0 0 4px}.redo h2 .ask{font-size:13px;font-weight:700;padding:3px 9px;border-radius:99px;background:var(--gold);color:var(--ink);vertical-align:3px}.redo ol{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:10px}.redo li{display:flex;gap:14px;align-items:center;justify-content:space-between;background:#fff;border:1px solid var(--rule);border-radius:12px;padding:12px 14px}.redo li.done{opacity:.75}.redo li p{margin:4px 0}.redo .parts{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.redo .parts span{font-size:13px;font-weight:700;background:var(--midbg);color:var(--mid);border-radius:99px;padding:2px 10px}.redo small{color:var(--muted)}
.progress{margin-bottom:30px;background:#fff;border:1px solid var(--rule);border-radius:14px;padding:18px 20px}.progress .ph{display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap}.progress h2{margin:0}.progress .pf{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.progress select{height:38px;border-radius:8px;border:1.5px solid var(--rule);padding:0 10px;font:inherit}.progress .pchart{overflow-x:auto;margin-top:6px}
.notes{margin-bottom:30px}.notes h2 .new,.notes h2 .ask{font-size:13px;font-weight:700;padding:3px 9px;border-radius:999px;vertical-align:3px;margin-left:6px}.notes h2 .new{background:var(--gold);color:var(--ink)}.notes h2 .ask{background:#FBE9E5;color:var(--red)}
.note-card{background:#fff;border:1px solid var(--rule);border-left:5px solid var(--pet);border-radius:12px;padding:14px 18px;margin-bottom:10px}.note-card.unseen{border-left-color:var(--gold);box-shadow:0 2px 10px rgba(242,179,61,.25)}
.nh{display:flex;justify-content:space-between;gap:10px;color:var(--muted);font-size:13px}.nh .tag{background:#FBE9E5;color:var(--red);font-size:12px;padding:2px 8px;border-radius:999px}
.nt{color:var(--ink);font-size:17px;line-height:1.5;margin:8px 0 0;white-space:pre-wrap}
.reply{margin-top:10px;background:#F4F7F8;border-radius:9px;padding:10px 12px}.reply span{color:var(--muted);font-size:13px}.reply p{color:var(--ink);margin:4px 0 0;white-space:pre-wrap}
.answer{margin-top:10px;display:flex;flex-direction:column;gap:8px}.answer textarea,.compose textarea,.mone textarea{font:inherit;font-size:16px;border:1.5px solid var(--rule);border-radius:9px;padding:10px 12px;resize:vertical;width:100%}.go.small{height:40px;margin:0;align-self:flex-start;font-size:15px}
.sr{position:absolute;left:-9999px}
.tt .bq{display:inline-block;margin-top:8px;font:600 13px inherit;font-family:inherit;border-radius:999px;padding:5px 12px;border:1.5px solid var(--rule);background:#fff;color:var(--ink);cursor:pointer}
.tt .bq.open,.tt .bq.again{border-color:var(--gold);background:#FFF7E6;color:#6B4600}.tt .bq.again{border-color:var(--red);background:#FBE9E5;color:var(--red)}.tt .bq.ok{border-color:#B9DEC8;background:var(--okbg);color:var(--ok)}.tt .bq.wait{background:var(--midbg);border-color:#F0DDB0;color:var(--mid)}.tt .bq:disabled{cursor:default;color:var(--muted)}
.bq-ov{position:fixed;inset:0;z-index:50;background:rgba(11,31,36,.55);display:flex;align-items:flex-start;justify-content:center;padding:24px 14px;overflow:auto}
.bq-win{background:var(--bg);border-radius:16px;width:min(880px,100%);box-shadow:0 20px 60px rgba(0,0,0,.3);overflow:hidden}.bq-win.wide{width:min(1000px,100%)}
.bq-head{display:flex;align-items:center;gap:10px;background:var(--pet);color:#fff;padding:14px 18px}.bq-head>div{flex:1;display:flex;flex-direction:column}.bq-head b{font-size:18px}.bq-head span{opacity:.85;font-size:14px}
.bq-body{padding:18px 20px 24px;display:flex;flex-direction:column;gap:14px}
.bq-try{background:#fff;border:1px solid var(--rule);border-radius:12px;padding:14px 16px}.bq-th{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.bq-th span{color:var(--muted);font-size:13px}
.bq-q{font-size:17px;line-height:1.5;color:var(--ink)}.bq-q.big{font-size:22px;font-weight:600}.bq-how{font-size:15px}
.bq-fb{border-left:4px solid #1E8E3E;background:#F3FAF5;border-radius:8px;padding:8px 12px;margin:8px 0}.bq-fb b{color:#1E6B34}.bq-fb p{color:#1E5E2E;margin:4px 0 0}
.bq-ink{margin-top:8px;color:var(--muted)}.bq-ink canvas{border:1px solid var(--rule);border-radius:8px}
.bq-now{background:#fff;border:1px solid var(--rule);border-radius:12px;padding:16px 18px}.bq-now h2{margin:0}
.bq-final{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:14px}.bq-final label{font-weight:700}.bq-final input{height:46px;border:1.5px solid var(--rule);border-radius:9px;padding:0 12px;font-size:18px;width:220px}.bq-final .go{margin:0}
.st.bad{background:#FBE9E5;color:var(--red)}
/* the student's tools */
.donext{background:#fff;border:1px solid var(--rule);border-radius:14px;padding:20px 22px;margin-bottom:30px}
.dn-list{list-style:none;margin:0;padding:0}.dn-list li{display:grid;grid-template-columns:40px 1fr auto;gap:14px;align-items:center;padding:12px 0;border-top:1px solid var(--rule)}.dn-list li:first-child{border-top:0;padding-top:2px}
.dn-i{width:36px;height:36px;border-radius:50%;display:grid;place-items:center;background:#EEF3F4;color:var(--pet);font-weight:700}.dn-warn .dn-i{background:var(--midbg);color:var(--mid)}
.dn-t b{display:block;font-size:17px}.dn-t small{color:var(--muted);font-size:13px}.dn-done{margin:0 0 4px;color:var(--ok);font-weight:600}
.tools{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:16px}
.tool{display:flex;flex-direction:column;align-items:flex-start;gap:3px;text-align:left;background:#F4F7F8;border:1.5px solid var(--rule);border-radius:12px;padding:12px 14px;cursor:pointer}
.tool b{font-size:15px;color:var(--pet)}.tool small{color:var(--muted);font-size:13px}.tool:hover,.tool.on{border-color:var(--pet);background:#fff}
.xview>.link{margin-bottom:10px}.xview h1{margin-top:6px}.xbody{margin-top:24px;display:flex;flex-direction:column;gap:12px}
.fix,.fbi{background:#fff;border:1px solid var(--rule);border-left:5px solid var(--gold);border-radius:12px;padding:14px 18px}.fix.fixed{border-left-color:var(--ok);opacity:.75}
.fx-h{display:flex;justify-content:space-between;gap:10px;color:var(--muted);font-size:13px;flex-wrap:wrap}
.fx-q,.px-q{color:var(--ink);font-size:18px;line-height:1.5;margin:8px 0 0}.fx-gave{margin-top:6px}.fx-a,.px-how{color:var(--ink);background:#F4F7F8;border-radius:8px;padding:8px 12px;margin:6px 0 0;line-height:1.5}
.fix details{margin-top:8px}.fix summary{cursor:pointer;font-weight:600;color:var(--pet)}
.fx-btns{display:flex;gap:14px;align-items:center;margin-top:12px}.go.small{height:40px;margin:0;font-size:15px;padding:0 16px}
.px{margin-top:12px;border-top:1px dashed var(--rule);padding-top:10px}.px-row{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:8px}.px-row input{height:42px;width:180px;border:1.5px solid var(--rule);border-radius:9px;padding:0 12px;font-size:17px}
.px-fb{font-weight:700;margin-top:6px}.px-fb.ok{color:var(--ok)}.px-fb.no{color:var(--red)}.px-fb:empty{display:none}
.px-h{margin-top:18px}.px-lessons{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px}
.fbi{border-left-color:var(--pet)}.fbi.ok{border-left-color:var(--ok)}.fbi.again{border-left-color:var(--red)}.fbi.fresh{box-shadow:0 0 0 2px var(--gold)}
details.fbd>summary{list-style:none;cursor:pointer;position:relative;padding-right:34px}details.fbd>summary::-webkit-details-marker{display:none}.fb-more::after{content:"▾";position:absolute;right:4px;top:2px;font-size:18px;color:var(--pet)}details.fbd[open] .fb-more::after{content:"▴"}details.fbd>summary:focus-visible{outline:3px solid var(--gold);outline-offset:4px;border-radius:6px}.fb-body{margin-top:12px;padding-top:12px;border-top:1px solid var(--rule)}.fb-acts{display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center;margin-top:12px}.fb-write{flex:1 1 100%}.fix.hl{box-shadow:0 0 0 3px var(--gold)}.fbi .new{background:var(--gold);color:var(--ink);font-size:12px;font-weight:700;padding:2px 8px;border-radius:999px}.fbt{color:var(--ink);font-size:17px;white-space:pre-wrap}.fbx{font-size:14px}
.kw-bar{display:flex;gap:14px;align-items:center;flex-wrap:wrap}.kw-bar input,.kw-bar select{height:42px;border:1.5px solid var(--rule);border-radius:9px;padding:0 12px;font-size:16px;background:#fff}.kw-bar input{flex:1;min-width:200px}.kw-bar label{font-weight:600;display:flex;gap:8px;align-items:center}
.kw-l{background:#fff;border:1px solid var(--rule);border-radius:12px;padding:14px 18px}.kw-l h3{margin:0 0 6px;font-size:16px;color:var(--pet)}.kw-l dl{margin:0}
.kw{display:grid;grid-template-columns:minmax(160px,30%) 1fr;gap:14px;padding:9px 0;border-top:1px solid var(--rule)}.kw:first-child{border-top:0}.kw dt{font-weight:700}.kw dd{margin:0;line-height:1.45}.kw dd small{display:block;color:var(--muted);margin-top:2px}
.kw-tr{display:block;font-weight:600;color:var(--mid);font-size:17px;margin-top:2px}
.lv-key{display:flex;gap:8px}.how{background:#fff;border:1px solid var(--rule);border-radius:12px;padding:14px 18px}.how h3{margin:0 0 8px;font-size:16px;color:var(--pet)}.how ul{list-style:none;margin:0;padding:0}
.how li{display:grid;grid-template-columns:90px 1fr auto;gap:12px;align-items:center;padding:8px 0;border-top:1px solid var(--rule)}.how li:first-child{border-top:0}.how .st{text-align:center}.how-t small{display:block;color:var(--muted);font-size:13px}
@media (max-width:760px){.tools{grid-template-columns:1fr 1fr}.dn-list li{grid-template-columns:32px 1fr}.dn-list .opn{grid-column:2;justify-self:start}.kw{grid-template-columns:1fr}.how li{grid-template-columns:1fr}}
/* unit tests */
.ut{display:flex;justify-content:space-between;align-items:center;gap:16px;background:#fff;border:1px solid var(--rule);border-radius:12px;padding:14px 18px}.ut h3{margin:0;font-size:17px}.ut p{margin:4px 0 0;font-size:14px}
.ut-start ul{margin:0 0 14px;padding-left:20px;line-height:1.6}.ut-warn{border:2px solid #C0392B;background:#FDF1EF;border-radius:12px;padding:12px 16px;margin:0 0 14px;line-height:1.55}.ut-warn.rest{border-color:var(--pet);background:#EEF5F6}.ut-leave{position:sticky;top:52px;z-index:5;margin:8px 0;background:#FDF1EF;border:2px solid #C0392B;border-radius:10px;padding:10px 14px;font-weight:600}.ut-void h2{margin-top:0}.ut-void.rest h2{color:var(--pet)}.ut-void p{line-height:1.6}.ut-calc{display:flex;gap:18px;margin:6px 0 4px;font-weight:600}
.ut-bar{position:sticky;top:0;z-index:5;display:flex;gap:10px;align-items:baseline;background:var(--pet);color:#fff;border-radius:10px;padding:10px 16px;font-weight:700}.ut-bar [data-clock]{font-size:22px;font-variant-numeric:tabular-nums}.ut-of{opacity:.75}.ut-bar.over{background:#8A5A00}
.ut-qs{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:12px}.ut-q{background:#fff;border:1px solid var(--rule);border-left:5px solid #9BC5CC;border-radius:12px;padding:14px 18px}
.ut-q.medium{border-left-color:var(--gold)}.ut-q.hard{border-left-color:#C0504D}.ut-qs.done .ut-q.ok{border-left-color:var(--ok)}.ut-qs.done .ut-q.part{border-left-color:var(--gold)}.ut-qs.done .ut-q.no{border-left-color:var(--red)}
.ut-qh{display:grid;grid-template-columns:34px 1fr auto;gap:12px;align-items:start}.ut-qh p{margin:4px 0 0;color:var(--ink);font-size:17px;line-height:1.5}.ut-n{width:30px;height:30px;border-radius:50%;background:#EEF3F4;display:grid;place-items:center;font-weight:700;color:var(--pet)}.ut-m{color:var(--muted);font-size:14px;font-weight:600;white-space:nowrap;padding-top:6px}
.ut-svg{margin:8px 0 0 46px;max-width:340px}.ut-svg svg{width:100%;height:auto}
.ut-parts{margin:10px 0 0 46px;display:flex;flex-direction:column;gap:8px}.ut-p{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.ut-p label{font-weight:600;min-width:120px}.ut-p input{height:42px;width:170px;border:1.5px solid var(--rule);border-radius:9px;padding:0 12px;font-size:17px}
.ut-pick{display:flex;gap:8px;flex-wrap:wrap}.ut-pick button{height:40px;padding:0 16px;border:1.5px solid var(--rule);border-radius:9px;background:#fff;font-weight:600;cursor:pointer}.ut-pick button[aria-pressed="true"]{background:var(--pet);border-color:var(--pet);color:#fff}
.ut-end{display:flex;gap:16px;align-items:center;margin-top:14px}.ut-end .go{margin:0}
.ut-score{display:flex;gap:28px;align-items:center;flex-wrap:wrap;background:#fff;border:1px solid var(--rule);border-radius:14px;padding:18px 22px}.ut-score>div{display:flex;flex-direction:column}.ut-score b{font-size:44px;line-height:1;color:var(--pet)}.ut-score b span{font-size:22px;color:var(--muted)}.ut-score small{color:var(--muted)}.ut-score p{flex:1;min-width:240px;margin:0}
.ut-by{background:#fff;border:1px solid var(--rule);border-radius:14px;padding:16px 20px}.ut-by>div{display:grid;grid-template-columns:70px 1fr auto;gap:12px;align-items:center;padding:7px 0;border-top:1px solid var(--rule)}.ut-by>div:first-of-type{border-top:0}.ut-by .st{text-align:center}
.ut-res{margin:10px 0 0 46px;display:flex;flex-direction:column;gap:4px;font-size:15px}.okt{color:var(--ok);font-weight:700}.muted{color:var(--muted)}
.ut-how{margin:10px 0 0 46px;background:#F4F7F8;border-radius:9px;padding:10px 14px}.ut-how p{margin:4px 0 0;color:var(--ink);font-size:15px}
.tools{grid-template-columns:repeat(auto-fit,minmax(170px,1fr))}
.trev-all{color:var(--ok)}.ttab{width:100%;border-collapse:collapse;background:#fff;border:1px solid var(--rule);border-radius:12px;overflow:hidden;margin-top:10px}.ttab th,.ttab td{text-align:left;padding:9px 12px;border-top:1px solid var(--rule);font-size:15px}.ttab th{background:#F4F7F8;border-top:0}
.lv-f{display:flex;gap:18px;flex-wrap:wrap;align-items:center;margin:0 0 14px}.lv-f input[type=number]{width:60px}.lv-t tr.lv-flag td{background:#FDF6F5}.lv-g{border-collapse:collapse;font-size:13px}.lv-g th,.lv-g td{padding:6px 8px;text-align:center;border:1px solid var(--rule)}.lv-g td{min-width:38px;font-weight:700}.lv-off{border-left:5px solid #C0392B}.lv-g td.vs-in{outline:2px solid var(--pet);outline-offset:-2px}.hrs th{text-align:left;padding:4px 12px 4px 0}.hrs td{padding:4px 12px 4px 0}.tatt{padding:8px 0;border-top:1px dashed var(--rule)}.tatt.tvoid{color:#9B2C1F}.tstop{color:#C0392B}.tatt:first-child{border-top:0}.tq{list-style:none;margin:8px 0 0;padding:0}.tq li{display:grid;grid-template-columns:46px 1fr minmax(160px,30%);gap:10px;padding:5px 8px;border-left:4px solid var(--ok);margin:3px 0;background:#FAFCFC;font-size:14px}.tq li.part{border-left-color:var(--gold)}.tq li.no{border-left-color:var(--red)}
.exg{margin:0 0 18px}.exg-h{display:flex;gap:12px;flex-wrap:wrap;align-items:center}.exg-h h2{margin:0;flex:none}.exg-h label{display:flex;gap:6px;align-items:center;font-weight:600}.exg-h select{max-width:300px}.exg-sp{flex:1}.exg-los{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}.exg-los span{padding:3px 10px;border-radius:999px;font-size:13px;font-weight:600;background:#E7F4EC;color:#1F6B45}.exg-los span.mid{background:#FFF3D6;color:#7A5300}.exg-los span.bad{background:#FDECEA;color:#A0302A}.exg-cols{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.exg-col{border:1.5px solid #D5DEE0;border-top-width:5px;border-radius:10px;padding:10px 12px;background:#fff}.exg-col h3{margin:0;font-size:16px;display:flex;justify-content:space-between}.exg-col h3 span{font-size:20px}.exg-col>p.muted{margin:2px 0 8px;font-size:12px}.exg-ready{border-top-color:#1F8A5B}.exg-check{border-top-color:#E3A82B}.exg-reteach{border-top-color:#C0392B}.exg-col ul{margin:0;padding:0;list-style:none}.exg-col li{padding:5px 0;border-top:1px solid #EEF2F3}.exg-col li small{display:block;color:#5B6E73;font-size:12px}.exg-none{color:#9AA9AD;margin:6px 0}.exg-nt{margin:10px 0 0}@media(max-width:800px){.exg-cols{grid-template-columns:1fr}}
.exg-h .exg-wcf{background:var(--pet,#0F3D45);color:#fff;border-color:var(--pet,#0F3D45)}.wcf-ov{position:fixed;inset:0;z-index:900;background:#F3F6F7;display:flex;flex-direction:column}.wcf-h{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:10px 18px;background:var(--pet,#0F3D45);color:#fff}.wcf-h b{font-size:17px}.wcf-sp{flex:1}.wcf-h button{font:600 14px var(--body,inherit);padding:7px 12px;border-radius:8px;border:1px solid rgba(255,255,255,.55);background:transparent;color:#fff;cursor:pointer}.wcf-h .wcf-go{background:#fff;color:var(--pet,#0F3D45)}.wcf-h .wcf-x{background:#F2B33D;border-color:#F2B33D;color:#0B1F24}.wcf-body{flex:1;overflow:auto;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:18px;padding:16px 18px}.wcf-ed .card{margin:0 0 14px}.wcf-ed label{display:block;font-weight:600;margin:8px 0}.wcf-ed label input,.wcf-ed label select,.wcf-ed textarea{display:block;width:100%;margin-top:4px;font:inherit;font-weight:400;padding:7px 9px;border:1.5px solid #C9D3D6;border-radius:8px;box-sizing:border-box}.wcf-ed label.check{display:flex;gap:8px;align-items:center;font-weight:500}.wcf-ed label.check input{width:auto;display:inline;margin:0}.wcf-ee{border-top:1px solid #E1E6EA;padding-top:8px;margin-top:8px}.wcf-qq{background:#F3F6F7;border-radius:8px;padding:8px 10px;font-size:14px}.wcf-chips{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0}.wcf-chip{background:#E7F4EC;color:#1F6B45;border-radius:999px;padding:3px 6px 3px 12px;font-weight:600}.wcf-chip button{border:0;background:none;color:#1F6B45;font-size:16px;cursor:pointer;padding:0 4px}.wcf-chips select{width:auto}.wcf-prev h2{font-size:14px;margin:4px 0 8px}.wcf-pc{white-space:pre-wrap;background:#fff;border:1.5px solid #C9D3D6;border-radius:10px;padding:12px 14px;font:14px/1.5 var(--body,inherit)}.wcf-sheet{background:#fff;border:1.5px solid #C9D3D6;border-radius:12px;padding:18px 22px;margin-bottom:16px}.wcf-sheet h1{margin:0;font-size:22px}.wcf-sub{color:#5B6E73;margin-bottom:6px}.wcf-s h2{font-size:17px;margin:14px 0 6px}.wcf-s p{margin:4px 0;white-space:pre-wrap}.wcf-err{margin:8px 0 10px;padding-left:4px}.wcf-q{font-weight:600}.wcf-a{font-weight:500;color:#1F6B45;margin-left:8px}.wcf-t{padding-left:20px;margin:6px 0}.wcf-t li{margin:4px 0}.wcf-names{font-weight:600;color:#1F6B45}.wcf-board{position:fixed;inset:0;z-index:950;background:#F7F9FA;overflow:auto;padding:24px 5vw}.wcf-board .wcf-sheet.big{font-size:22px;max-width:1300px;margin:0 auto}.wcf-board .wcf-sheet.big h1{font-size:36px}.wcf-board .wcf-sheet.big h2{font-size:28px}.wcf-bx{position:fixed;top:12px;right:16px;font:600 15px var(--body,inherit);padding:8px 14px;border-radius:8px;border:0;background:#F2B33D;cursor:pointer;z-index:1}@media(max-width:1000px){.wcf-body{grid-template-columns:1fr}}
/* unit tests 2: groups, steps, practice */
.ut-grp{background:#fff;border:1px solid var(--rule);border-left:6px solid #9BC5CC;border-radius:14px;padding:14px 20px}.ut-grp b{font-size:18px}.ut-grp p{margin:6px 0;color:var(--ink)}.ut-grp small{display:block;color:var(--muted)}.ut-grp .go{display:block;margin-top:12px}
.ut-grp.g-planning{border-left-color:var(--gold)}.ut-grp.g-secure{border-left-color:var(--ok)}.ut-grp.g-content,.ut-grp.g-step{border-left-color:var(--red)}
.ut-btns{display:flex;gap:10px;align-items:center}.ut-btns{flex-wrap:wrap;justify-content:flex-end}.ut-revb{color:var(--mid)!important;font-weight:700}
.ut-rev{background:var(--midbg);border:1px solid #EBD29A;border-radius:12px;padding:12px 16px;margin:12px 0}.ut-rev p{margin:0 0 10px}.ut-anyway{display:block;margin-top:6px}
.rv-top{display:flex;align-items:center;gap:12px;margin:0 0 14px;color:var(--muted)}.rv-bar{flex:1;height:10px;background:#E6ECEE;border-radius:6px;overflow:hidden}.rv-bar i{display:block;height:100%;background:var(--ok);border-radius:6px;transition:width .4s}
.rv-card{background:#fff;border:1px solid var(--rule);border-radius:14px;padding:18px 20px;max-width:760px}.rv-h{display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center;color:var(--muted);font-size:13px}.rv-where{flex:1}
.rv-tag{font-weight:700;border-radius:20px;padding:2px 10px;font-size:12.5px}.rv-tag.red{background:#FDF0EE;color:var(--red)}.rv-tag.amb{background:var(--midbg);color:var(--mid)}
.rv-tag.chk{background:#E6F4F1;color:#0F5C52}.rv-obj{display:inline-block;margin:8px 0 0;font-size:13px;font-weight:600;border-radius:8px;padding:3px 10px;background:#F2F5F6;color:#3A4650}.rv-obj.st-needs{background:#FDF0EE;color:#A8321F}.rv-obj.st-improving{background:#FFF6E3;color:#8A5A00}.rv-obj.st-developing{background:#EEF2FB;color:#2E4C8F}.rv-obj.st-secure{background:#E3F6EC;color:#1F6E46}
.rv-check .ut-qs{margin:12px 0 0;padding:0;list-style:none}.rv-check .ut-q{border:1px solid var(--rule);border-radius:12px;padding:12px 14px;margin:0 0 10px}.rv-check .ut-q.ok{border-color:#1F8A5B;background:#F4FBF7}.rv-check .ut-q.part{border-color:#C98A00;background:#FFFAF0}.rv-check .ut-q.no{border-color:#C2412D;background:#FFF7F5}.rv-res{margin-top:8px;font-size:14px}
.rv-q{font-size:20px;line-height:1.5;margin:16px 0 4px;color:var(--ink);white-space:pre-wrap}.rv-tip{color:var(--muted);font-size:14px;margin:0 0 12px}
.rv-a{background:var(--okbg);color:var(--ok);border-radius:10px;padding:10px 14px;font-size:18px;margin:0 0 12px}.rv-work{margin:0 0 12px;border:1px dashed var(--rule);border-radius:10px;padding:6px}
.rv-wq{position:absolute;left:-10000px;top:0;width:700px;height:1px;overflow:hidden}
.rv-acts{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:6px}.rv-acts[hidden]{display:none}.rv-mark span{font-weight:700;margin-right:4px}.rv-acts .go,.ut-rev .go{margin:0;height:44px;font-size:16px}.rv-done{max-width:760px}.rv-done h2{margin-top:0}.ut-p.fin{border-top:1px dashed var(--rule);padding-top:8px}.ut-p.fin label{font-weight:700}
.pv{margin-top:12px}.pv h3{margin:0 0 6px;font-size:16px;color:var(--pet)}.pv-q{font-size:17px;margin:0 0 10px}.pv .ut-parts,.pv .ut-res{margin-left:0}.pv-steps{background:#F4F7F8;border-radius:9px;padding:10px 14px}.pv-ok{color:var(--ok)}.pv-help{background:#FFF7E0;border-radius:9px;padding:10px 14px}.pv-help p{margin:4px 0}
.tgrp{display:flex;gap:14px;flex-wrap:wrap}.tgrp span{background:#F4F7F8;border-radius:20px;padding:3px 12px;font-size:14px}.tg{border-radius:20px;padding:2px 10px;font-size:13px;background:#EEF3F4;white-space:nowrap}.tg.g-planning{background:#FFF1C9}.tg.g-secure{background:#E2F3E7}.tg.g-content,.tg.g-step{background:#FBE3E1}
/* staff area */
.bar-sub{background:rgba(255,255,255,.14);border-radius:6px;padding:3px 9px;font-size:13px;font-weight:600}
.stabs{background:#fff;border-bottom:1px solid var(--rule);display:flex;gap:2px;padding:0 16px;overflow-x:auto}.stabs button{border:0;background:none;padding:14px 14px 12px;font-weight:600;color:var(--muted);cursor:pointer;border-bottom:3px solid transparent;white-space:nowrap}.stabs button[aria-current=true]{color:var(--ink);border-bottom-color:var(--gold)}
main.wide{max-width:1180px}
.shead{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;margin-bottom:16px}.shead p{max-width:760px}.shead h1{font-size:30px}
.filters{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:0 0 16px}.filters select,.filters input{height:40px;border:1.5px solid var(--rule);border-radius:8px;padding:0 10px;background:#fff;font-size:15px}.filters label{font-size:14px;font-weight:600;display:flex;gap:6px;align-items:center}.filters .count{color:var(--muted);font-size:14px}
.seg{display:flex;border:1.5px solid var(--rule);border-radius:9px;overflow:hidden;background:#fff}.seg button{border:0;background:none;height:37px;padding:0 13px;font-weight:600;cursor:pointer;color:var(--muted)}.seg button[aria-pressed=true]{background:var(--pet);color:#fff}
.empty{color:var(--muted);padding:30px;text-align:center;background:#fff;border:1px dashed var(--rule);border-radius:12px}
.mlist{display:flex;flex-direction:column;background:#fff;border:1px solid var(--rule);border-radius:12px;overflow:hidden}
.mrow{display:grid;grid-template-columns:200px 1fr auto auto;gap:14px;align-items:center;text-align:left;border:0;border-top:1px solid var(--rule);background:#fff;padding:12px 16px;cursor:pointer;font-size:15px}.mrow:first-child{border-top:0}.mrow:hover{background:#F7FAFA}.mrow small{display:block;color:var(--muted);font-size:13px}
.card.stuck{border-left:5px solid #E7B23C;margin-bottom:16px}.card.stuck .mrow{cursor:default;grid-template-columns:200px 1fr auto}.card.stuck .mlist{margin-top:8px}
.auto{font-size:12px;font-weight:700;padding:3px 8px;border-radius:6px;background:#EEF3F4;color:var(--muted)}.auto.y{background:var(--okbg);color:var(--ok)}.auto.n{background:#FBE9E5;color:var(--red)}
.mtop{display:flex;gap:8px;margin-bottom:12px}.mgrid{display:grid;grid-template-columns:340px 1fr;gap:16px;align-items:start}.mgrid h2{font-size:19px;margin:0 0 4px}.mgrid h3{font-size:14px;margin:18px 0 2px;color:var(--muted)}.mgrid aside p{margin-top:2px}.mgrid .q{font-size:17px;color:var(--ink);margin:0}.mgrid .fa{font-size:20px;font-weight:700;color:var(--ink);margin:0}
.muted{color:var(--muted)}.tiny{font-size:12px;color:var(--muted)}
.chips{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}.chips button{border:1.5px solid var(--rule);background:#fff;border-radius:999px;padding:5px 10px;font-size:13px;cursor:pointer;text-align:left}
.mbtn{display:flex;flex-direction:column;gap:8px;margin-top:10px}.mbtn .go{margin:0;height:46px}.go.ok{background:var(--ok)}.go.no{background:#fff;color:var(--red);border:2px solid var(--red)}
.compose .row{display:flex;gap:14px;flex-wrap:wrap}.compose .row.end{justify-content:flex-end;align-items:center;margin-top:8px}.compose label{font-weight:600;font-size:14px;display:flex;flex-direction:column;gap:4px;margin-top:10px}.compose select{height:40px;border:1.5px solid var(--rule);border-radius:8px;padding:0 10px}
.compose fieldset{border:1px solid var(--rule);border-radius:10px;margin:12px 0 0;padding:8px 12px}.compose legend{font-weight:600;font-size:14px}.compose .radio,.compose .check{flex-direction:row!important;align-items:center;gap:8px!important;font-weight:500!important}
.picks{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:4px;margin-top:8px;max-height:220px;overflow:auto}.pick{display:flex;gap:6px;align-items:center;font-size:14px}
.okmsg{color:var(--ok);font-weight:700}
.xc{display:inline-block;font-size:12px;font-weight:700;border-radius:6px;padding:2px 6px;margin:1px 2px 1px 0;white-space:nowrap}.xc.g{background:#DFF1E6;color:#17603A}.xc.a{background:#FCEFCF;color:#7A5200}.xc.r{background:#F8DCD6;color:#9B2C1F}.xc.n{background:#EEF3F4;color:var(--muted)}.stud tbody th{font-weight:600}.stud tbody th small{display:block;color:var(--muted);font-weight:500}.st.new{background:#EEF3F4;color:var(--muted)}.shead .link{margin-bottom:6px}
.lesson-wait{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:30px;text-align:center;font-size:18px;color:var(--ink)}.lesson-wait p{max-width:440px;line-height:1.5;margin:0}.lesson-wait button{font:700 16px var(--body);padding:10px 22px;border-radius:9px;border:0;background:#0E3B43;color:#fff;cursor:pointer}.lw-spin{width:38px;height:38px;border-radius:50%;border:4px solid #D5DEE2;border-top-color:#0E3B43;animation:lwsp 0.9s linear infinite}@keyframes lwsp{to{transform:rotate(360deg)}}@media (prefers-reduced-motion: reduce){.lw-spin{animation:none}}.lesson-ov{position:fixed;inset:0;z-index:60;background:var(--bg);display:flex;flex-direction:column}.lesson-bar{display:flex;align-items:center;gap:12px;height:40px;padding:0 12px;background:#0B2F35;color:#fff;font-size:14px;flex:none}.lesson-bar button{background:transparent;border:1px solid rgba(255,255,255,.45);color:#fff;border-radius:7px;height:30px;padding:0 12px;font-weight:600;cursor:pointer}.lesson-bar .lmsg{opacity:.85}.lesson-host{flex:1;min-height:0;display:flex;flex-direction:column}.lesson-host iframe{width:100%;height:100%;border:0;display:block}
button.opn{border:0;cursor:pointer;font:inherit;font-weight:700}
.det{white-space:pre-wrap;font-size:12px;background:#F4F7F8;border-radius:8px;padding:8px 10px;max-height:220px;overflow:auto}.okline{background:var(--okbg);color:var(--ok);border-radius:9px;padding:8px 12px;font-weight:600}.lt{margin-top:12px}.lt td.warn{background:#F8DCD6;color:#9B2C1F;font-weight:700}
.ltab{min-width:1040px}.links.ltab th:nth-child(1){width:60px}.links.ltab th:nth-child(2){width:88px}.links.ltab th:nth-child(3){width:21%}.links.ltab th:nth-child(4){width:15%}.links.ltab th:nth-child(5){width:11%}.links.ltab th:nth-child(7){width:150px}.links.ltab th:nth-child(8){width:36px}
/* the student's lessons: latest first, missed lessons, then everything, searchable */
.latest{background:var(--pet);color:#fff;border-radius:16px;padding:20px 24px;margin-bottom:22px}.latest .eyebrow{display:inline-block;background:var(--gold);color:var(--ink);font-weight:700;font-size:13px;border-radius:999px;padding:3px 11px}
.latest .lt{display:flex;justify-content:space-between;align-items:center;gap:18px;flex-wrap:wrap;margin-top:10px}.latest h2{font-size:26px;margin:0;color:#fff}.latest p{color:rgba(255,255,255,.8);margin:4px 0 0}
.latest .lr{display:flex;align-items:center;gap:12px}.latest .opn{background:var(--gold);color:var(--ink);height:48px;font-size:17px;min-width:150px}.latest .st{background:rgba(255,255,255,.16);color:#fff}.latest .tt,.latest .bq{margin-top:10px}
.missed{background:#fff;border:1px solid var(--rule);border-left:5px solid var(--red);border-radius:14px;padding:16px 20px;margin-bottom:22px}.missed h2{margin:0}.missed p{margin:4px 0 12px}.missed .lessons{border:0}.missed .lessons li{padding:12px 4px}
.all .allh{display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:12px}.all .allh h2{margin:0}
.lfil{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.lfil input,.lfil select{height:40px;border:1.5px solid var(--rule);border-radius:8px;padding:0 10px;background:#fff;font-size:15px}.lfil input{width:200px}
details.unit{margin-bottom:14px}details.unit summary{display:flex;align-items:baseline;gap:10px;cursor:pointer;padding:6px 2px;list-style:none}details.unit summary::-webkit-details-marker{display:none}details.unit summary::before{content:"▸";color:var(--muted);transition:transform .15s}details.unit[open] summary::before{transform:rotate(90deg)}details.unit summary h3{margin:0;font-size:19px}details.unit .lessons{margin-top:8px}
.owners{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px}.owners label{display:flex;gap:8px;align-items:center;font-weight:700}.owners select{flex:1;height:38px;border:1.5px solid var(--rule);border-radius:7px;padding:0 8px}.links td small{display:block;margin-top:3px}.links input[readonly]{background:#F4F7F8;color:var(--muted)}
h2.sec{margin:26px 0 10px}
.sent{margin-bottom:10px;padding:12px 18px}.sent summary{display:flex;gap:10px;align-items:center;cursor:pointer;flex-wrap:wrap}.sent .when{color:var(--muted);font-size:13px}
.pill{font-size:12px;font-weight:700;padding:3px 9px;border-radius:999px;background:#EEF3F4;color:var(--muted)}.pill.y{background:var(--okbg);color:var(--ok)}
.ans{border-top:1px solid var(--rule);padding:8px 0}.ans p{margin:4px 0 0;color:var(--ink)}
.danger{color:var(--red)}
.links select{height:38px;border:1.5px solid var(--rule);border-radius:7px;font-size:14px;width:100%}.links small{display:block}
.groups{width:100%;border-collapse:collapse}.groups th,.groups td{padding:8px;border-bottom:1px solid var(--rule);text-align:left;font-size:14px}.groups td input{width:18px;height:18px}
.set{margin-bottom:14px}.set h2{margin:0 0 6px}.set label{display:flex;gap:10px;align-items:center;font-weight:600;margin-top:12px}.switch input{width:20px;height:20px}
/* department view */
.dv .dvbtn{display:flex;gap:8px}
.kpis{display:grid;grid-template-columns:repeat(6,1fr);gap:12px;margin-bottom:16px}.kpis.small{grid-template-columns:repeat(4,1fr)}
.kpi{background:#fff;border:1px solid var(--rule);border-radius:12px;padding:14px 16px;border-top:5px solid #C9D3D6}.kpi b{display:block;font-size:30px;line-height:1.1}.kpi span{display:block;font-weight:600;font-size:14px;margin-top:4px}.kpi small{display:block;color:var(--muted);font-size:12px;margin-top:4px;line-height:1.35}
.kpi.g{border-top-color:#2F8F5B}.kpi.a{border-top-color:var(--gold)}.kpi.r{border-top-color:#C0392B}
main.wide .card{margin-bottom:16px}main.wide .card h2{margin:0 0 8px;font-size:20px}main.wide .card h3{margin:0 0 8px;font-size:17px;display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.lines{margin:0;padding-left:20px;line-height:1.6}.lines i{font-style:normal;font-weight:600}
.tscroll{overflow-x:auto}
.hgap.hflag{border-left:5px solid #C0392B}.hg2{display:flex;gap:14px;flex-wrap:wrap;margin:10px 0}.hg2>div{flex:1 1 140px;border:1px solid var(--rule);border-radius:12px;padding:10px 14px}.hg2 b{display:block;font-size:26px}.hg2 span{display:block;font-weight:600}.hg2 small{color:var(--muted)}.hgflag{background:#FDF1EF;border-radius:10px;padding:10px 14px;margin:6px 0 0}.bkt-nm small.bkt-home{display:table;margin-top:4px;font-size:12px;font-weight:700;color:#9B2C1F;background:#FDF1EF;border-radius:999px;padding:2px 8px}.hmt,.cmp,.mis,.sts,.conf{width:100%;border-collapse:collapse;font-size:14px}.hmt th,.hmt td,.cmp th,.cmp td,.mis th,.mis td,.sts th,.sts td,.conf th,.conf td{padding:8px 10px;border-bottom:1px solid var(--rule);text-align:left;vertical-align:top}
.hmt thead th,.cmp thead th,.mis thead th,.sts thead th{font-size:13px;color:var(--muted);white-space:nowrap}.hmt tbody th{font-weight:600;min-width:240px}.hmt tbody th small{display:block;color:var(--muted);font-weight:500}
td.hm{text-align:center;font-weight:700;min-width:64px}td.hm.g{background:#DFF1E6;color:#17603A}td.hm.a{background:#FCEFCF;color:#7A5200}td.hm.r{background:#F8DCD6;color:#9B2C1F}td.hm.none{color:#A0AEB2}
.conf{max-width:360px;margin-top:10px}.conf td{text-align:center}.conf td.warn{background:#F8DCD6;color:#9B2C1F;font-weight:700}
.two{display:grid;grid-template-columns:1fr 1fr;gap:16px}.two .card{margin-bottom:0}.two{margin-bottom:16px}
.chart{width:100%;height:auto;display:block;margin-top:12px}.chart .b.n{fill:#6E8F96}.chart .cl{font-size:13px;fill:var(--ink);font-weight:600}.chart .cv,.chart .ax{font-size:12px;fill:var(--muted)}.chart .cv.b2{font-size:13px;font-weight:700;fill:var(--ink)}.chart .track{fill:#EEF3F4}.chart .b.g{fill:#2F8F5B}.chart .b.a{fill:#E0A52A}.chart .b.r{fill:#C0392B}.chart .b.none{fill:#C9D3D6}.chart .grid{stroke:#E6ECEE}
.facts{margin:0;padding-left:18px;line-height:1.9}
.gap{font-size:13px}.gap.neg{color:var(--red)}
.sts thead th[data-sort]{cursor:pointer}.sts tbody tr{cursor:pointer}.sts tbody tr:hover{background:#F7FAFA}.flag{color:var(--red);margin-right:6px}.star{color:#C98A0B;margin-right:6px}
.objrow{display:flex;gap:10px;align-items:baseline;flex-wrap:wrap;padding:6px 0;border-top:1px solid var(--rule)}.objrow small{color:var(--muted)}
.warnline{background:#FBE9E5;color:var(--red);border-radius:9px;padding:8px 12px;font-weight:600;margin:0}
/* Lessons tab: the lesson library */
.lib-bar{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:10px;flex-wrap:wrap;background:var(--bg);padding:10px 0 12px;margin-bottom:6px;border-bottom:1px solid var(--rule)}.lib-bar .go{margin:0;height:44px}.lib-bar .go:disabled{opacity:.45;cursor:default}.lib-bar .ghost{height:38px}.lib-bar .note.bad{color:var(--mid)}
.lib{display:flex;flex-direction:column;gap:12px}
.lib-unit{background:#fff;border:1px solid var(--rule);border-radius:14px;overflow:hidden}.lib-unit.dragging{box-shadow:0 10px 30px rgba(11,31,36,.22);border-color:var(--pet);position:relative;z-index:3}
.lu-head{display:flex;align-items:center;gap:8px;padding:10px 14px}.lu-tog{flex:1;display:flex;align-items:center;gap:10px;flex-wrap:wrap;border:0;background:none;text-align:left;cursor:pointer;padding:6px 4px;font:inherit;color:var(--ink)}.lu-tog b{font-size:19px}
.lu-tog .chev{display:inline-block;transition:transform .15s;color:var(--muted)}.lib-unit.is-open .chev{transform:rotate(90deg)}
.lu-acts{display:flex;gap:6px;align-items:center}.ghost.sm{height:34px;padding:0 10px;font-size:14px}
.grip{border:0;background:none;cursor:grab;font-size:22px;line-height:1;color:var(--muted);padding:6px 8px;border-radius:8px;touch-action:none}.grip:hover,.grip:focus-visible{background:#EEF3F4;color:var(--ink)}.grip:active{cursor:grabbing}
.mv{border:1px solid var(--rule);background:#fff;border-radius:7px;width:32px;height:32px;cursor:pointer;color:var(--muted);font-size:12px}.mv:disabled{opacity:.3;cursor:default}
.pill.part{background:var(--midbg);color:var(--mid)}.pill.new{background:#E3EEFB;color:#1D4E89}i.newtag{font-style:normal;font-weight:700;color:#1D4E89}
.lu-body{display:none;border-top:1px solid var(--rule)}.lib-unit.is-open .lu-body{display:block}.lib.sorting .lu-body,.lib-unit.dragging .lu-body{display:none}
.lu-set{display:flex;gap:24px;flex-wrap:wrap;align-items:flex-start;padding:12px 18px;background:#F8FAFB;border-bottom:1px solid var(--rule)}.lu-set>div{flex:1;min-width:260px}.lu-set b{display:block;font-size:13px;color:var(--muted);margin-bottom:6px}
.lu-set select,.li-more select{height:38px;border:1.5px solid var(--rule);border-radius:8px;font-size:14px;padding:0 8px;background:#fff}
.chips{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:4px}.chip{border:1.5px solid var(--rule);background:#fff;border-radius:999px;padding:5px 12px;font-weight:600;font-size:14px;cursor:pointer;color:var(--ink)}.chip[aria-pressed="true"]{background:var(--pet);border-color:var(--pet);color:#fff}
.lu-list{list-style:none;margin:0;padding:6px 10px}
.li-row{display:grid;grid-template-columns:auto 34px 1fr auto auto auto;align-items:center;gap:8px;padding:8px 6px;border-radius:10px}.li-row+.li-row{border-top:1px solid #EEF2F3}
.li-row .num{width:30px;height:30px;border-radius:50%;background:#EEF3F4;display:grid;place-items:center;font-weight:700;color:var(--muted);font-size:14px}.li-row.on .num{background:var(--okbg);color:var(--ok)}
.li-row .tt b{display:block}.li-row .tt small{color:var(--muted)}.li-row:not(.on) .tt b{color:var(--muted)}
.li-row.dragging{background:#fff;box-shadow:0 8px 24px rgba(11,31,36,.2);position:relative;z-index:3}
.sw{display:flex;align-items:center;gap:8px;cursor:pointer;font-weight:600;font-size:14px;min-width:112px}.sw input{position:absolute;opacity:0;width:1px;height:1px}
.sw .track{width:42px;height:24px;border-radius:12px;background:#C9D3D6;position:relative;transition:background .15s;flex:none}.sw .track::after{content:"";position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:#fff;transition:transform .15s;box-shadow:0 1px 2px rgba(0,0,0,.25)}
.sw input:checked+.track{background:var(--ok)}.sw input:checked+.track::after{transform:translateX(18px)}.sw input:focus-visible+.track{outline:3px solid var(--gold);outline-offset:2px}.sw .lab{color:var(--muted)}.sw input:checked~.lab{color:var(--ok)}
.more{border:1px solid var(--rule);background:#fff;border-radius:8px;width:36px;height:34px;cursor:pointer;font-size:18px;color:var(--muted)}.more[aria-expanded="true"]{background:var(--pet);color:#fff;border-color:var(--pet)}
.mvs{display:flex;gap:4px}
.li-more{grid-column:3/-1;display:flex;gap:24px;flex-wrap:wrap;padding:10px 12px;background:#F8FAFB;border-radius:10px;margin-top:4px}.li-more>div{flex:1;min-width:240px}.li-more b{display:block;font-size:13px;color:var(--muted);margin-bottom:6px}.li-more[hidden]{display:none}
.lib-other{margin-top:16px}.lib-other ul{list-style:none;margin:0;padding:0}.lib-other li{display:flex;align-items:center;gap:12px;padding:8px 0;border-top:1px solid var(--rule)}.lib-other .tt{flex:1}.lib-other .tt small{display:block;color:var(--muted)}.lib-other .x{border:0;background:none;color:var(--muted);font-size:16px;cursor:pointer;padding:6px}
@media (max-width:820px){.lu-head{flex-wrap:wrap}.lu-acts{width:100%;justify-content:flex-end}.li-row{grid-template-columns:auto 30px 1fr auto}.li-row .more,.li-row .mvs{grid-column:3}.li-row .sw{grid-column:4;grid-row:1}.li-more{grid-column:1/-1}}
@media print{.bar,.stabs,footer,.filters,.dvbtn,.bq-ov{display:none!important}main{padding:0;max-width:none}body{background:#fff}.card,.kpi{break-inside:avoid;border-color:#ccc}.kpis{grid-template-columns:repeat(3,1fr)}.two{grid-template-columns:1fr 1fr}}
@media (max-width:1000px){.kpis{grid-template-columns:repeat(3,1fr)}.two,.mgrid{grid-template-columns:1fr}.mrow{grid-template-columns:1fr 1fr}}
@media (max-width:820px){.access{grid-template-columns:1fr;gap:20px}.access .intro{padding-top:0}.access>.link{grid-column:1;margin:0}.hello{flex-direction:column;align-items:flex-start}
.lessons li{grid-template-columns:38px 1fr;gap:10px}.lessons .st{grid-column:2;justify-self:start}.lessons .opn{grid-column:2;justify-self:start}.who{display:none}
.links thead{display:none}.links tr{display:grid;grid-template-columns:1fr 1fr;gap:4px;border-bottom:1px solid var(--rule);padding:8px 0}.links td:nth-child(4){grid-column:1/-1}.teach .thead{flex-direction:column;align-items:flex-start}}
@media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}

.wm{white-space:nowrap;line-height:1}.wm sup{font-size:.5em;font-weight:600;color:#F2B33D;vertical-align:.95em;margin-left:.06em;line-height:0}

/* ---- signed out (design A): teal squared-paper panel beside the form ---- */
.split{position:relative;display:flex;flex-wrap:wrap;min-height:calc(100vh / var(--pz, 1));background:#fff}
.sp-brand{flex:1.15 1 520px;min-height:340px;box-sizing:border-box;padding:64px;display:flex;flex-direction:column;justify-content:center;color:#fff;background-color:#0F3D45;background-image:linear-gradient(rgba(255,255,255,.07) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.07) 1px,transparent 1px);background-size:32px 32px}
.sp-in{width:100%;max-width:34rem;display:flex;flex-direction:column;gap:56px}
.sp-logo{display:flex;align-items:center;gap:28px;font-weight:700;font-size:58px;letter-spacing:-.025em}.sp-logo .sxmk{flex:none;display:block}
.sp-brand h2{margin:0;font-size:46px;line-height:1.1;font-weight:700;letter-spacing:-.03em;white-space:pre-line;color:#fff}
.sp-f{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:18px}
.sp-f li{display:flex;align-items:center;gap:16px;font-size:18px;line-height:1.4;color:rgba(255,255,255,.9)}
.sp-i{flex:none;display:flex;align-items:center;justify-content:center;width:48px;height:48px;border-radius:14px;background:rgba(255,255,255,.1);box-shadow:inset 0 0 0 1px rgba(255,255,255,.14)}
.sp-i svg{width:24px;height:24px;fill:none;stroke:#F2B33D;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.sp-form{flex:1 1 480px;min-width:0;box-sizing:border-box;padding:24px 32px;display:flex;flex-direction:column;align-items:center;background:#fff}
.sp-top{align-self:flex-end;min-height:40px}.sp-top .ghost{border-color:var(--rule);color:var(--ink);background:#fff;margin:0}
.sp-box{flex:1;width:100%;max-width:25rem;display:flex;flex-direction:column;justify-content:center;padding:24px 0}
.sp-form footer{padding:12px 0 0}
.split .access{display:flex;flex-direction:column;align-items:stretch;gap:14px;padding:0}.split .access>.link{grid-column:auto;margin:0}
.split h1{font-size:32px;margin:6px 0 0;letter-spacing:-.02em}.split h1::after{display:none}
.sp-sub{margin:-6px 0 0;font-size:16px;line-height:1.5;color:var(--muted)}
.split .note:empty{display:none}
.split .signin{gap:6px}
.split .signin label{font-size:14px;margin-top:10px;color:var(--ink)}
.split .signin select,.split .signin input{width:100%;box-sizing:border-box;height:48px;border:1.5px solid #C9D5D8;border-radius:10px;padding:0 14px;font:inherit;font-size:16px;color:var(--ink);background:#fff}
.split .signin select:disabled{color:var(--muted);background:#F7F9FA}
.selw{position:relative}.selw select{appearance:none;-webkit-appearance:none;padding-right:40px!important}
.selw svg{position:absolute;right:14px;top:15px;width:18px;height:18px;pointer-events:none;fill:none;stroke:var(--muted);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.pw{position:relative}.pw input{padding-right:72px!important}
.pw-show{position:absolute;right:6px;top:6px;height:36px;padding:0 12px;border:0;border-radius:8px;background:transparent;color:var(--pet);font:inherit;font-size:14px;font-weight:600;cursor:pointer}
.pw-show:hover{background:#EEF3F4}
.split .go{width:100%;height:52px;border-radius:12px;margin-top:18px}
.sp-forgot{align-self:center;font-size:15px!important;margin-top:6px}
.split .link{font-size:15px}
.sp-back{align-self:flex-start;font-size:14px!important;padding:0!important}
.sp-small{margin:8px 0 0;font-size:14px;line-height:1.5;color:var(--muted);text-align:center}
.sp-staff{border-top:1px solid #E2E9EA;padding-top:16px;margin-top:6px;font-size:15px;color:var(--muted)}.sp-staff .link{padding:0}
.split .who-pick{margin:0 0 6px;border-radius:11px}.split .who-pick button{height:40px;font-size:15px;font-family:inherit}
.fld-err{margin:8px 0 0;font-size:14px;line-height:1.45;color:var(--red);font-weight:600}
.split .signin input.bad{border-color:var(--red)}
.otp{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px}
.split .signin .otp input{height:58px;padding:0;text-align:center;font-size:24px;font-weight:700}
.split .signin .otp input:focus{border-color:var(--pet);box-shadow:0 0 0 3px rgba(242,179,61,.45);outline:none}
.sp-who{display:flex;align-items:center;gap:12px;font-size:16px;font-weight:600}.sp-who span{display:flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:50%;background:var(--pet);color:#fff;font-weight:700}
.newcode{font:700 34px ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.06em;color:var(--pet);background:#F3F6F6;border:1.5px dashed #9DB3B7;border-radius:12px;padding:18px;text-align:center;word-break:break-all}
html.jw-dark .sp-brand{filter:invert(1) hue-rotate(180deg)}
@media print{html.jw-dark .sp-brand{filter:none}}
@media (max-width:820px){.sp-brand{flex-basis:100%;min-height:0;padding:24px}.sp-in{gap:18px}.sp-logo{font-size:38px;gap:18px}.sp-logo .sxmk{width:54px;height:54px}
.sp-brand h2{font-size:26px;line-height:1.12;white-space:normal}.sp-top{position:absolute;top:14px;right:14px;min-height:0}.sp-top .ghost{background:transparent;border-color:rgba(255,255,255,.55);color:#fff}.sp-f{display:none}.sp-form{padding:12px 20px 20px}.sp-box{justify-content:flex-start;padding:4px 0 16px}}
/* ---- design D: side menu, this week's ring, the set-work card ---- */
body{font-family:"Lexend","IBM Plex Sans",system-ui,sans-serif;background:#F3F6F6}
.shell{display:grid;grid-template-columns:236px 1fr;min-height:calc(100vh / var(--pz, 1))}
.side{background:#0F3D45;color:#fff;position:sticky;top:0;height:calc(100vh / var(--pz, 1));display:flex;flex-direction:column;padding:22px 14px 18px;gap:18px;overflow-y:auto}
.logo{display:flex;align-items:center;gap:11px;font-weight:700;font-size:23px;letter-spacing:-.025em;padding:0 8px}.logo .sxmk{flex:none;display:block}
.side nav{display:flex;flex-direction:column;gap:2px}
.side nav button{display:flex;align-items:center;gap:12px;width:100%;background:transparent;border:0;color:rgba(255,255,255,.82);font:500 15px/1.2 inherit;font-family:inherit;text-align:left;padding:10px 12px;border-radius:10px;cursor:pointer}
.side nav button:hover{background:rgba(255,255,255,.08);color:#fff}
.side nav button[aria-current]{background:#fff;color:#0F3D45;font-weight:700}
.side .sni{width:20px;height:20px;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.side .snl{flex:1}
.side .snc{background:#F2B33D;color:#10292E;font-weight:700;font-size:12px;border-radius:999px;padding:2px 8px;min-width:22px;text-align:center}
.sfoot{margin-top:auto;border-top:1px solid rgba(255,255,255,.18);padding:14px 10px 0;display:flex;flex-direction:column;gap:2px}
.sfoot b{font-size:15px}.sfoot small{opacity:.75;font-size:13px;margin-bottom:10px}
.sbtns{display:flex;gap:8px;margin-bottom:8px}.sbtns .ghost{height:34px;padding:0 10px;font-size:13px}.sbtns .dk{margin:0}
.sfoot .out{width:100%}
.mainw{min-width:0;display:flex;flex-direction:column}.mainw main{max-width:1060px;width:100%;padding:34px 32px 30px;flex:1}
.hello2{display:flex;align-items:center;justify-content:space-between;gap:22px;margin-bottom:24px;flex-wrap:wrap}
.hello2 h1{font-size:34px}.hello2 p{margin:0;color:#4A5F64;max-width:52ch}
.ring{display:flex;align-items:center;gap:16px;background:#fff;border:1px solid var(--rule);border-radius:16px;padding:14px 20px 14px 14px}
.ring .rg{--p:0;width:78px;height:78px;border-radius:50%;background:conic-gradient(#F2B33D calc(var(--p)*1%),#E3EAEB 0);display:grid;place-items:center;flex:none}
.ring .rg b{width:58px;height:58px;border-radius:50%;background:#fff;display:grid;place-items:center;font-size:17px;color:#10292E}
.ring>div>b{display:block;font-size:16px;color:#10292E;max-width:17ch}.ring small{color:#4A5F64;font-size:13px}
.duecard{background:#0F3D45;color:#fff;border-radius:18px;padding:22px 26px;margin-bottom:24px}
.duecard.late{background:#5A2620}.duecard.soft{background:#0F4C5C}
.dc-top{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-bottom:10px}
.dc-chip{background:#F2B33D;color:#10292E;font-weight:700;font-size:13px;border-radius:999px;padding:4px 12px}
.dc-tgt{font-size:14px;opacity:.85}
.duecard h2{color:#fff;font-size:24px;margin:0 0 14px;line-height:1.25}
.dc-bar{height:12px;background:rgba(255,255,255,.16);border-radius:999px;overflow:hidden}.dc-bar i{display:block;height:100%;background:#F2B33D;border-radius:999px;min-width:6px}
.dc-row{display:flex;align-items:center;justify-content:space-between;gap:18px;margin-top:14px;flex-wrap:wrap}.duecard p{color:rgba(255,255,255,.88);margin:0;font-size:15px;max-width:60ch}
.dc-go{background:#F2B33D;color:#10292E;border:0;border-radius:12px;font:700 17px inherit;font-family:inherit;padding:12px 28px;cursor:pointer;text-decoration:none;white-space:nowrap}
.dc-go:hover{background:#F5C25F}
.dc-also{margin-top:16px;padding-top:14px;border-top:1px solid rgba(255,255,255,.16);display:flex;flex-wrap:wrap;gap:8px 18px;font-size:14px;align-items:center}
.dc-also>span:first-child{opacity:.75}.dc-item .link{color:#fff;font:inherit;text-decoration:underline;padding:0}
.dc-item i{font-style:normal;font-size:12px;font-weight:700;border-radius:999px;padding:2px 9px;margin-left:4px;background:rgba(255,255,255,.16)}
.dc-item i.done{background:#CDEBD8;color:#1F6B45}.dc-item i.late{background:#F6CFC9;color:#8A2418}.dc-item i.check{background:#FDF3DC;color:#8A5A00}
.donext.compact{padding:16px 20px}.donext.compact h2{font-size:18px}
.cols{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:24px;align-items:start}
.cols .redo,.cols .progress,.cols .notes{margin-bottom:24px}
.mainw .xview>.link{margin-bottom:8px}
/* ---- signing in: faded page, large spinner, lines fading in and out (ld-*) ---- */
.ld-ov{position:fixed;inset:0;z-index:9000;background:rgba(241,245,245,.78);backdrop-filter:blur(2px);display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .25s}
.ld-ov.on{opacity:1}.ld-box{display:flex;flex-direction:column;align-items:center;gap:22px;padding:24px;text-align:center}
.ld-spin{width:88px;height:88px;border-radius:50%;border:8px solid rgba(15,61,69,.14);border-top-color:#0F3D45;border-right-color:#F2B33D;animation:ld-turn .9s linear infinite}
.ld-msg{margin:0;font-family:"Lexend",sans-serif;font-weight:600;font-size:24px;color:#10292E;min-height:1.3em;transition:opacity .35s}.ld-msg.out{opacity:0}
@keyframes ld-turn{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){.ld-spin{animation-duration:2.4s}.ld-msg{transition:none}}
html.jw-dark .ld-ov{background:rgba(16,22,24,.78)}html.jw-dark .ld-msg{color:#EAF2F3}
.fx-skip{margin:8px 0 0;padding:6px 10px;border-radius:8px;background:#EEF4F5;color:#21454C;font-size:14px}.fx-skip.no{background:#FDF0EE;color:#8E2A20}.fx-teach{margin-bottom:22px}.fx-tfb{margin:6px 0;padding:6px 10px;border-left:4px solid #1E8E3E;background:#F3FAF5;color:#1E5E2E}.fx-sent{color:#1F6B45;font-weight:600;margin:8px 0 0}
.fx-l{display:flex;flex-direction:column;gap:4px;font-weight:600;margin:10px 0 6px}.fx-l input{font:inherit;font-size:17px;padding:8px 10px;border:1.5px solid #C9D3D6;border-radius:10px;max-width:360px}.fx-n{color:#A3261C;font-size:14px;margin-right:auto}
/* ---- the staff home (sh-*): side menu in groups, what needs you, classes, set work. Only sh- names here: the student pages share this document ---- */
.sh-staff .side .sgrp{font-size:12.5px;color:#B8D0D3;padding:14px 12px 4px;font-weight:500}
.sh-staff .side nav{gap:1px}.sh-wm{display:flex;flex-direction:column;gap:3px;min-width:0}.sh-tag{font-size:12px;font-weight:500;color:#B8D0D3;letter-spacing:.01em;line-height:1}
.sh-staff .sfoot .sh-key{margin-bottom:6px}
.mainw main.wide{max-width:1240px}
.sh-head{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:18px;margin-bottom:26px}
.sh-head h1{font-size:38px;line-height:1.1;margin:0}.sh-rule{width:60px;height:5px;background:#F2B33D;border-radius:3px;margin:12px 0 10px}.sh-head p{margin:0;color:#4A5F64;font-size:16px}
.sh-acts{display:flex;gap:12px;flex-wrap:wrap}
.sh-find{display:flex;align-items:center;gap:8px;background:#fff;border:1px solid #D3DEE0;border-radius:12px;padding:0 14px;height:48px;min-width:230px}
.sh-find svg{width:18px;height:18px;fill:none;stroke:#4A5F64;stroke-width:2;flex:none}.sh-find input{border:0;outline:0;font:inherit;font-size:16px;background:transparent;width:100%;padding:0;margin:0;box-shadow:none}
.sh-find:focus-within{border-color:#0F4C5C;box-shadow:0 0 0 3px rgba(15,76,92,.18)}
.sh-teach{height:48px;background:#F2B33D;color:#10292E;border:0;border-radius:12px;padding:0 24px;font:700 17px inherit;font-family:inherit;cursor:pointer}.sh-teach:hover{background:#F5C25F}
.sh-sec{margin-bottom:26px}.sh-sec>h2,.sh-ch h2{font-size:21px;margin:0}
.sh-ch{display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin-bottom:12px}.sh-ch h3{margin:0;font-size:19px}.sh-ch .link{font-weight:600;font-size:15px}
.sh-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px;margin-top:12px}
.sh-tile{background:#fff;border:1px solid #D3DEE0;color:#10292E;border-radius:18px;padding:18px 20px;display:flex;flex-direction:column;gap:5px;text-align:left;font:inherit;cursor:pointer}
.sh-tile b{font-size:38px;line-height:1;font-weight:700}.sh-tile span{font-weight:700;font-size:16.5px}.sh-tile small{color:#4A5F64;font-size:13.5px}
.sh-tile:hover{border-color:#0F4C5C}.sh-tile.dark{background:#0F3D45;border-color:#0F3D45;color:#fff}.sh-tile.dark small{color:#C9DDE0}
.sh-tile.red b{color:#A3261C}.sh-tile.red{border-color:#F0C9C4}.sh-tile.amber b{color:#8A4B00}
.sh-two{display:grid;grid-template-columns:repeat(auto-fit,minmax(360px,1fr));gap:22px;align-items:start;margin-bottom:26px}
.sh-card{background:#fff;border:1px solid #DCE5E6;border-radius:18px;padding:20px 22px}
.sh-row{display:flex;align-items:center;gap:14px;padding:12px 0;border-top:1px solid #E6EEEF;width:100%}.sh-row>div{flex:1;min-width:0}.sh-row small{display:block;color:#4A5F64;font-size:13.5px;margin-top:2px}
.sh-rowb{background:none;border-left:0;border-right:0;border-bottom:0;font:inherit;color:inherit;text-align:left;cursor:pointer;border-radius:0}.sh-rowb:hover b{text-decoration:underline}
.sh-none{margin:4px 0 0}
.sh-btn{background:#F1F5F5;border:1px solid #C7D5D7;border-radius:10px;padding:9px 14px;font:600 14px inherit;font-family:inherit;color:#10292E;cursor:pointer;white-space:nowrap}.sh-btn:hover{border-color:#0F4C5C}
.sh-pill{font-size:12.5px;font-weight:700;border-radius:999px;padding:4px 10px;background:#EEF2F3;color:#4A5F64;white-space:nowrap}.sh-pill.ok{background:#E3F3EA;color:#1F6B45}.sh-pill.bad{background:#FBE9E5;color:#A3261C}
.sh-classes{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:16px}
.sh-class{display:flex;flex-direction:column;gap:12px}.sh-class .sh-ch{margin:0}.sh-latest{margin:0;font-size:15px}
.sh-meter>div{display:flex;justify-content:space-between;font-size:14px;margin-bottom:6px}.sh-meter i,.sh-mini i{display:block;height:10px;background:#E3ECED;border-radius:999px;overflow:hidden}
.sh-meter u,.sh-mini u{display:block;height:100%;background:#0F4C5C;border-radius:999px;text-decoration:none}.sh-meter.gold u{background:#F2B33D}
.sh-two-btn{display:flex;gap:10px;margin-top:auto}.sh-two-btn button{flex:1;height:44px;border-radius:10px;font:700 15px inherit;font-family:inherit;cursor:pointer}
.sh-solid{background:#0F3D45;color:#fff;border:0}.sh-solid:hover{background:#0F4C5C}.sh-line{background:#fff;color:#0F3D45;border:1.5px solid #0F3D45}.sh-line:hover{background:#F1F5F5}
.sh-scroll{overflow-x:auto}.sh-table{width:100%;border-collapse:collapse;font-size:15px;min-width:600px}.sh-table th{text-align:left;color:#4A5F64;font-size:13px;font-weight:600;padding:8px 10px}
.sh-table td{padding:12px 10px;border-top:1px solid #E6EEEF}.sh-table th:first-child,.sh-table td:first-child{padding-left:0}.sh-wcol{width:32%}
.sh-mini{display:flex;align-items:center;gap:10px}.sh-mini i{flex:1;height:8px}.sh-od{color:#8A4B00;font-weight:700}
html.jw-dark .sh-tile.dark{filter:invert(1) hue-rotate(180deg)}
@media (max-width:820px){.sh-tiles{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.sh-tile{padding:14px}.sh-tile b{font-size:30px}.sh-tile span{font-size:15px}.sh-head h1{font-size:30px}.sh-find{min-width:0;flex:1}.sh-acts{width:100%}.sh-two{grid-template-columns:1fr}.sh-staff .side .sgrp{display:none}.sh-tag{display:none}}
html.jw-dark .side,html.jw-dark .duecard{filter:invert(1) hue-rotate(180deg)}
@media print{html.jw-dark .side,html.jw-dark .duecard{filter:none}.side{display:none}.shell{display:block}}
@media (max-width:1000px){.cols{grid-template-columns:1fr}}
@media (max-width:820px){.shell{grid-template-columns:1fr}.side{position:sticky;top:0;z-index:20;height:auto;flex-direction:row;flex-wrap:wrap;align-items:center;padding:10px 12px;gap:8px}
.logo{font-size:20px;padding:0 4px}.logo .sxmk{width:30px;height:30px}.side nav{order:3;flex-direction:row;overflow-x:auto;width:100%;gap:4px;scrollbar-width:none}.side nav button{width:auto;white-space:nowrap;padding:8px 10px;font-size:14px}.side .sni{display:none}
.sfoot{margin:0 0 0 auto;border:0;padding:0;flex-direction:row;align-items:center;gap:8px}.sfoot b,.sfoot small{display:none}.sbtns{margin:0}.sbtns .bar-reload{display:none}.sfoot .out{width:auto;height:34px}
.mainw main{padding:22px 16px}.hello2 h1{font-size:28px}.ring{width:100%}.duecard{padding:18px}.dc-go{width:100%;text-align:center}}
'''
html = f'''<!DOCTYPE html>
<html lang="en-GB"><head><meta charset="utf-8">{ICON_LINKS}<meta name="viewport" content="width=device-width, initial-scale=1"><script>(function () {{ // big screens (a 4K classroom screen, a large monitor): the whole page grows in proportion, as the slides do. A laptop or Chromebook is unchanged.
  var R = document.documentElement;
  function fit() {{ var f = Math.min(innerWidth / 1920, innerHeight / 1080); f = f >= 1.15 ? Math.min(2.5, Math.round(f * 20) / 20) : 1; R.style.zoom = f === 1 ? "" : String(f); R.style.setProperty("--pz", String(f)); }}
  fit(); addEventListener("resize", fit); window.pageZoom = function () {{ return parseFloat(R.style.zoom) || 1; }};
}})();</script>
<title>SucceedEd</title><meta name="author" content="J. Wilkinson"><meta name="copyright" content="© 2026 J. Wilkinson. All rights reserved.">
<style>{faces}{css}</style></head><body>
<div id="app"></div>
<script>window.BOOKS_URL = {json.dumps(live)}; window.JW_PAGES = {json.dumps(gh)};
(() => {{ // error reports from the home page and the staff area go to the live class script too
  const seen = {{}}; let n = 0, built = {json.dumps(__import__('datetime').datetime.utcnow().strftime('%Y-%m-%d %H:%M'))};
  const send = (msg, detail) => {{ try {{ if (n >= 15 || seen[msg]) return; seen[msg] = 1; n++; fetch(window.BOOKS_URL, {{ method: "POST", headers: {{ "Content-Type": "text/plain" }}, body: JSON.stringify({{ t: "err", where: document.querySelector(".sh-staff") ? "staff area" : "home page", v: built, msg: String(msg).slice(0, 300), detail: String(detail || "").slice(0, 1200), who: (document.querySelector(".who") || {{}}).textContent || "not signed in", ua: navigator.userAgent }}) }}).catch(() => {{}}); }} catch (e) {{ /* never a problem itself */ }} }};
  window.JWREPORT = send; window.JWBUILT = built;
  addEventListener("error", (e) => {{ if (e.message) send(e.message, `${{(e.filename || "").slice(-40)}}:${{e.lineno}}:${{e.colno}} ${{(e.error && e.error.stack) || ""}}`); }});
  addEventListener("unhandledrejection", (e) => {{ const r = e.reason || {{}}; send("Unhandled: " + String(r.message || r).slice(0, 200), r.stack || ""); }});
}})();
window.BQBANK = {open(W + 'bq_bank.json').read()}; window.JW_KW = {keywords()};
window.JW_CATALOGUE = {catalogue()};
window.GAPNAMES = {gapnames()};
{open(W + 'safescroll.js').read()}
{open(W + 'books.js').read()}
{open(W + 'pad.js').read()}
{open(W + 'home.js').read()}
{open(W + 'analysis.js').read()}
{open(W + 'outstanding.js').read()}
{open(W + 'staff.js').read()}
// a newer version downloaded in the background (by the page's loader): say so, so a fix doesn't go unnoticed
function newerVersionCheck(id, mine, pattern) {{
  if (location.protocol === "blob:" || !window.indexedDB) return; // opened inside the home page: that always opens the newest
  const look = () => {{ try {{ const r = indexedDB.open("jw-pages", 1); r.onupgradeneeded = () => r.result.createObjectStore("p"); r.onsuccess = () => {{ try {{ const q = r.result.transaction("p").objectStore("p").get(id); q.onsuccess = () => {{ const c = q.result, m = c && c.html && c.html.match(pattern);
    if (!m || !(m[1] > mine) || document.querySelector(".jw-newer")) return;
    const b = document.createElement("div"); b.className = "jw-newer"; b.setAttribute("role", "status");
    b.innerHTML = `<span>✨ A newer version of this page is ready.</span><button type="button" data-r>Reload</button><button type="button" data-x aria-label="Not now">✕</button>`;
    b.style.cssText = "position:fixed;left:16px;bottom:16px;z-index:99999;display:flex;gap:10px;align-items:center;background:#0F3D45;color:#fff;padding:10px 12px 10px 16px;border-radius:12px;font:600 14px system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.25)";
    b.querySelectorAll("button").forEach((x) => (x.style.cssText = "border:0;border-radius:8px;padding:6px 12px;font:700 14px system-ui,sans-serif;cursor:pointer;background:" + (x.dataset.r !== undefined ? "#F2B33D;color:#0B1F24" : "transparent;color:#fff")));
    b.querySelector("[data-r]").onclick = () => (id === "home" && typeof HOME !== "undefined" ? HOME.relaunch() : location.reload()); b.querySelector("[data-x]").onclick = () => b.remove(); document.body.appendChild(b); }}; }} catch (e) {{ /* nothing to compare */ }} }}; }} catch (e) {{ /* storage not available */ }} }};
  setTimeout(look, 15000); setTimeout(look, 90000);
}}
newerVersionCheck("home", window.JWBUILT, /built = "([^"]*)"/);
if (/[?&]teacher(&|$)/.test(location.search)) STAFF.open(); else HOME.start();
</script></body></html>'''
open(W + 'out_home.html', 'w').write(html); print('home', len(html))
