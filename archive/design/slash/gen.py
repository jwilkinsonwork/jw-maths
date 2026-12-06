import re, base64, glob, math
kd = '/tmp/kx/package/dist/'
css = open(kd + 'katex.min.css').read()
def font(m):
    w2 = re.search(r'url\((fonts/[^)]+\.woff2)\)', m.group(1)).group(1)
    return 'src:url(data:font/woff2;base64,' + base64.b64encode(open(kd + w2, 'rb').read()).decode() + ') format("woff2")'
css = re.sub(r'src:([^;}]+)', font, css)
def ff(name, f, w):
    p = glob.glob(f"/tmp/fs/*/package/files/{f}.woff2")[0]
    return f'@font-face{{font-family:"{name}";font-weight:{w};src:url(data:font/woff2;base64,{base64.b64encode(open(p,"rb").read()).decode()}) format("woff2")}}'
FONTS = ff("Kalam","kalam-latin-700-normal",700)+ff("Lexend","lexend-latin-400-normal",400)+ff("Lexend","lexend-latin-500-normal",500)+ff("Lexend","lexend-latin-700-normal",700)

def T(s):  # maths placeholder rendered by KaTeX in the page
    return f'<span class="tx" data-t="{s}"></span>'
def slash(x1, y1, x2, y2, w=14, col="#1F2A44"):
    # a tapered ink stroke as a polygon
    n = 24; dx, dy = x2-x1, y2-y1; L = math.hypot(dx, dy); nx, ny = -dy/L, dx/L
    a, b = [], []
    for i in range(n+1):
        t = i/n; px, py = x1+dx*t, y1+dy*t; hw = w/2*(math.sin(math.pi*t)**0.7)*(0.35+0.65*t)
        a.append(f"{px+nx*hw:.1f},{py+ny*hw:.1f}"); b.append(f"{px-nx*hw:.1f},{py-ny*hw:.1f}")
    return f'<polygon points="{" ".join(a+b[::-1])}" fill="{col}" opacity=".92"/>'
def tile(x, y, eq, rot=0, cls=""):
    return f'<div class="tile {cls}" style="left:{x}px;top:{y}px;transform:rotate({rot}deg)">{T(eq)}</div>'
def cut(x, y, eq, rot, ok, badge, sub):
    st = "ok" if ok else "bad"
    return (f'<div class="tile half h1 {st}" style="left:{x}px;top:{y}px;transform:translate(-26px,-30px) rotate({rot-12}deg)">{T(eq)}</div>'
            f'<div class="tile half h2 {st}" style="left:{x}px;top:{y}px;transform:translate(24px,30px) rotate({rot+10}deg)">{T(eq)}</div>'
            f'<div class="badge {st}" style="left:{x+10}px;top:{y-86}px"><b>{badge}</b><span>{sub}</span></div>')
def hud(time, score, streak, acc, strikes, stage, stagefrac):
    s = "".join(f'<i class="{"used" if k < strikes else ""}"></i>' for k in range(3))
    return f'''<div class="hud"><div class="brand">Gradient Slash</div>
      <div class="stat"><small>Time</small><b>{time}</b></div><div class="stat"><small>Score</small><b>{score}</b></div>
      <div class="stat"><small>Streak</small><b>{streak}</b></div><div class="stat"><small>Accuracy</small><b>{acc}</b></div>
      <div class="stat"><small>Strikes</small><span class="strikes">{s}</span></div></div>
      <div class="stage"><span>{stage}</span><div class="bar"><div style="width:{stagefrac}%"></div></div></div>'''
def rule(kind, eq, hint=None, dim=False):
    h = f'<div class="hint">Hint: you want gradient {T(hint)}</div>' if hint else ""
    return f'<div class="rule {"dim" if dim else ""}"><small>Slash lines</small><div><b class="{kind.lower()}">{kind}</b> to {T(eq)}</div>{h}</div>'

screens = []
# 1 start
screens.append(("Start screen", "Students read the rules, see how the game gets harder, and see their personal best. Practice mode has no timer and no strikes.", f'''
<div class="field center">
  <div class="startcard">
    <div class="kick">Year 8 · Parallel and perpendicular</div>
    <h1>Gradient Slash</h1>
    <p class="lead">Lines fly up the screen. Slash only the ones that follow the rule. The rule keeps changing, so keep reading the gradient.</p>
    <div class="how">
      <div><b>1</b><span>Read the rule at the top: <em>parallel</em> or <em>perpendicular</em> to a line.</span></div>
      <div><b>2</b><span>Drag across a line to slash it. Let wrong lines fall.</span></div>
      <div><b>3</b><span>Accuracy beats speed. A wrong slash costs 20 points and a strike. Three strikes ends the round.</span></div>
    </div>
    <div class="ladder">
      <div><i style="height:22%">20%</i><b>Stage 1 · Warm up</b><span>Parallel only. Gradient hint shown. Few wrong lines.</span></div>
      <div><i style="height:40%">35%</i><b>Stage 2 · Perpendicular</b><span>Perpendicular joins. Sign traps start to appear.</span></div>
      <div><i style="height:58%">50%</i><b>Stage 3 · Switches</b><span>The rule switches often. Reordered equations like {T("y = 5 - 2x")}.</span></div>
      <div><i style="height:72%">65%</i><b>Stage 4 · Expert</b><span>Fractions and forms like {T("2y = 6x + 1")}. Most lines are traps.</span></div>
    </div>
    <div class="ladcap">Bars show the share of wrong lines in each stage.</div>
    <div class="go"><button class="primary">Start · 2 minutes</button><button>Practice mode</button><div class="pb">Personal best <b>460</b></div></div>
  </div>
</div>'''))
# 2 stage 1
w = '<svg class="ink" viewBox="0 0 1280 720">' + slash(520, 470, 760, 330) + '</svg>'
screens.append(("Stage 1 · Warm up", "Early on there are only one or two lines at a time, and most are correct. The hint under the rule gives the gradient to look for. The trap here is easy to spot: gradient 5, not 2.", f'''
<div class="field">{hud("1:48","40","×1","100%",0,"Stage 1 · Warm up",30)}{rule("PARALLEL","y = 2x + 1","2")}
{tile(250,420,"y = 2x - 3",-5)}{cut(560,360,"y = 2x + 5",4,True,"+10","Parallel ✓")}{tile(930,520,"y = 5x + 2",6)}{w}</div>'''))
# 3 stage 3
w = ('<svg class="ink" viewBox="0 0 1280 720">' + slash(330, 300, 520, 450) + slash(800, 260, 1010, 380, 12, "#1F2A44") + '</svg>')
screens.append(("Stage 3 · Switches", "Later there are more lines and more traps. A correct slash splits the tile and shows why it's right. A wrong slash turns red, names the mistake, costs a strike and resets the streak. No hint now, and reordered equations appear.", f'''
<div class="field">{hud("0:52","290","×3 · 11 in a row","92%",1,"Stage 3 · Switches",65)}{rule("PERPENDICULAR","y = 3x - 2")}
{cut(360,340,"y = -\\tfrac{1}{3}x + 4",-6,True,"+30","Gradient −⅓ ✓")}{cut(840,290,"y = \\tfrac{1}{3}x + 1",5,False,"−20 · Strike","Sign not changed: you need −⅓")}
{tile(140,560,"y = 4 - \\tfrac{1}{3}x",7)}{tile(600,580,"y = -3x + 2",-4)}{tile(1020,540,"y = 5 - 3x",3)}{w}</div>'''))
# 4 rule change
screens.append(("Rule change warning", "Every rule change gets a 3-second warning. Lines freeze and fade, so nobody loses a strike in the changeover. Then the new rule takes over.", f'''
<div class="field">{hud("1:21","180","×2","95%",0,"Stage 2 · Perpendicular",45)}{rule("PARALLEL","y = -\\tfrac{1}{2}x + 3",dim=True)}
<div class="frozen">{tile(230,430,"y = -\\tfrac{1}{2}x - 4",-5)}{tile(700,520,"y = 2x + 1",4)}{tile(1000,400,"y = \\tfrac{1}{2}x + 3",-3)}</div>
<div class="switch"><div class="count">3</div><div><small>Rule change</small><div class="next">Next: <b class="perpendicular">PERPENDICULAR</b> to {T("y = -\\tfrac{1}{2}x + 3")}</div></div></div></div>'''))
# 5 results
rows = [("y = \\tfrac{1}{3}x + 1","Perpendicular to "+T("y = 3x - 2"),"You flipped the fraction but kept the sign. Perpendicular to 3 needs −⅓."),
        ("y = 2 - x","Parallel to "+T("y = x + 4"),"y = 2 − x has gradient −1, not 1. Find the x-term first."),
        ("2y = 6x + 1","Parallel to "+T("y = 6x - 2"),"Divide by 2 first: y = 3x + ½, so the gradient is 3, not 6.")]
rr = "".join(f'<tr><td>{T(e)}</td><td>{r}</td><td>{w}</td></tr>' for e, r, w in rows)
screens.append(("Results and debrief", "Every round ends with the score and, more importantly, each wrong slash and why it was wrong. Practise my mistakes makes new questions of the same kinds. The score saves as a personal best and can go to the class sheet.", f'''
<div class="field center"><div class="results">
  <div class="rtop"><div><div class="kick">Round over · reached Stage 4</div><h2>430 points</h2></div>
    <div class="nums"><div><b>91%</b><small>accuracy<br>(21 of 23 slashes)</small></div><div><b>11</b><small>best streak</small></div><div><b>460</b><small>personal best</small></div></div></div>
  <h3>Your wrong slashes</h3><table>{rr}</table>
  <p class="missed"><b>3 correct lines fell.</b> Two were reordered, like {T("y = 4 - \\tfrac{1}{3}x")}. Read the whole equation, not just the first number.</p>
  <div class="go"><button class="primary">Play again</button><button>Practise my mistakes</button><button>Send score to class sheet</button></div>
</div></div>'''))

body = "".join(f'<section><div class="cap"><span class="num">{i+1}</span><div><h2>{t}</h2><p>{d}</p></div></div><div class="frame"><div class="scaler">{h}</div></div></section>' for i,(t,d,h) in enumerate(screens))
html = f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Gradient Slash · mock-ups</title><style>{css}{FONTS}
:root{{--ink:#1F2A44;--ink2:#4A5578;--page:#FEFEFC;--grid:#EFF2F7;--coral:#E8505B;--hl:#FFE66D;--teal:#12A188;--blue:#3A6FE0;--red:#D64545}}
*{{box-sizing:border-box}} .katex{{white-space:nowrap}} body{{margin:0;background:#E9E6DC;color:var(--ink);font:400 17px/1.5 Lexend,system-ui,sans-serif}}
header{{max-width:1180px;margin:0 auto;padding:36px 24px 8px}} header h1{{font:700 44px Kalam,cursive;margin:0}} header p{{max-width:780px;color:var(--ink2)}}
section{{max-width:1180px;margin:0 auto 40px;padding:0 24px}}
.cap{{display:flex;gap:14px;align-items:flex-start;margin:18px 0 12px}} .cap .num{{flex:none;width:38px;height:38px;border-radius:50%;background:var(--ink);color:#fff;display:grid;place-items:center;font:700 18px Lexend}}
.cap h2{{font:700 28px Kalam,cursive;margin:0}} .cap p{{margin:2px 0 0;color:var(--ink2);max-width:900px}}
.frame{{width:100%;aspect-ratio:16/9;border:3px solid var(--ink);border-radius:16px;overflow:hidden;box-shadow:6px 6px 0 var(--ink);background:var(--page);position:relative}}
.scaler{{width:1280px;height:720px;transform-origin:0 0;position:absolute;left:0;top:0}}
.field{{position:relative;width:1280px;height:720px;background-color:var(--page);background-image:linear-gradient(var(--grid) 1px,transparent 1px),linear-gradient(90deg,var(--grid) 1px,transparent 1px);background-size:24px 24px;overflow:hidden}}
.field.center{{display:grid;place-items:center}}
.hud{{position:absolute;inset:0 0 auto 0;height:64px;background:var(--ink);color:#fff;display:flex;align-items:center;gap:30px;padding:0 26px}}
.brand{{font:700 26px Kalam,cursive;flex:1}} .stat{{display:flex;flex-direction:column;line-height:1.1}} .stat small{{font-size:12px;opacity:.7;text-transform:uppercase;letter-spacing:.06em}} .stat b{{font:700 21px Lexend}}
.strikes{{display:flex;gap:6px;margin-top:3px}} .strikes i{{width:16px;height:16px;border-radius:50%;border:2px solid #fff}} .strikes i.used{{background:var(--coral);border-color:var(--coral)}}
.stage{{position:absolute;left:24px;bottom:18px;display:flex;align-items:center;gap:12px;font:700 15px Lexend;color:var(--ink2)}} .stage .bar{{width:200px;height:10px;border-radius:6px;background:#fff;border:2px solid var(--ink)}} .stage .bar div{{height:100%;background:var(--ink);border-radius:4px}}
.rule{{position:absolute;left:50%;top:86px;transform:translateX(-50%) rotate(-1deg);background:var(--hl);border:3px solid var(--ink);border-radius:14px;box-shadow:5px 5px 0 var(--ink);padding:10px 26px 12px;text-align:center;font:500 28px Lexend;min-width:520px}}
.rule small{{display:block;font:700 13px Lexend;letter-spacing:.12em;text-transform:uppercase;color:var(--ink2)}} .rule .katex{{font-size:1.15em}}
.rule b.parallel{{color:var(--blue)}} .rule b.perpendicular,.next b.perpendicular{{color:var(--coral)}} .rule .hint{{font-size:17px;color:var(--ink2);margin-top:2px}}
.rule.dim{{opacity:.35}}
.tile{{position:absolute;background:#fff;border:3px solid var(--ink);border-radius:14px;box-shadow:4px 4px 0 var(--ink);padding:14px 22px;font-size:34px;white-space:nowrap}}
.tile.half.h1{{clip-path:polygon(0 0,100% 0,100% 28%,0 72%)}} .tile.half.h2{{clip-path:polygon(0 72%,100% 28%,100% 100%,0 100%)}}
.tile.half.ok{{background:#E3F6F1;border-color:var(--teal);box-shadow:4px 4px 0 var(--teal)}} .tile.half.bad{{background:#FCE5E5;border-color:var(--red);box-shadow:4px 4px 0 var(--red)}}
.badge{{position:absolute;padding:6px 12px;border-radius:10px;color:#fff;font:500 15px Lexend;display:flex;flex-direction:column;line-height:1.2;transform:rotate(-2deg)}} .badge b{{font:700 22px Lexend}}
.badge.ok{{background:var(--teal)}} .badge.bad{{background:var(--red)}}
svg.ink{{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}}
.frozen{{filter:grayscale(1);opacity:.35}}
.switch{{position:absolute;left:0;right:0;top:300px;background:var(--ink);color:#fff;display:flex;align-items:center;justify-content:center;gap:28px;padding:22px}}
.switch .count{{width:92px;height:92px;border-radius:50%;background:var(--hl);color:var(--ink);display:grid;place-items:center;font:700 56px Lexend}}
.switch small{{font:700 14px Lexend;letter-spacing:.14em;text-transform:uppercase;opacity:.75}} .switch .next{{font:500 34px Lexend}} .switch .next b.perpendicular{{color:#FF8A73}}
.startcard,.results{{background:#fff;border:3px solid var(--ink);border-radius:20px;box-shadow:7px 7px 0 var(--ink);padding:30px 38px;width:1080px}}
.kick{{font:700 14px Lexend;letter-spacing:.12em;text-transform:uppercase;color:var(--coral)}}
.startcard h1{{font:700 64px Kalam,cursive;margin:0;line-height:1}} .lead{{font-size:20px;margin:8px 0 16px;max-width:820px}}
.how{{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-bottom:18px}} .how div{{display:flex;gap:12px;align-items:flex-start;background:#F4F6FB;border-radius:12px;padding:12px}} .how b{{flex:none;width:32px;height:32px;border-radius:50%;background:var(--ink);color:#fff;display:grid;place-items:center}} .how span{{font-size:16px}}
.ladder{{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;align-items:end}} .ladder div{{display:flex;flex-direction:column;gap:3px;font-size:14px;color:var(--ink2)}}
.ladder i{{display:block;color:#fff;font:700 13px Lexend;font-style:normal;padding:2px 8px;background:var(--coral);border-radius:6px 6px 0 0;margin-bottom:6px;max-height:70px;min-height:12px}} .ladder div:nth-child(1) i{{height:16px!important}} .ladder div:nth-child(2) i{{height:30px!important}} .ladder div:nth-child(3) i{{height:46px!important}} .ladder div:nth-child(4) i{{height:62px!important}}
.ladder b{{color:var(--ink);font-size:16px}} .ladcap{{font-size:13px;color:var(--ink2);margin-top:6px}}
.go{{display:flex;gap:12px;align-items:center;margin-top:18px}} .go button{{font:700 18px Lexend;border:3px solid var(--ink);border-radius:12px;background:#fff;padding:12px 22px;box-shadow:4px 4px 0 var(--ink)}} .go button.primary{{background:var(--ink);color:#fff}} .pb{{margin-left:auto;font-size:18px}} .pb b{{font-size:26px}}
.rtop{{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid #E1E6F0;padding-bottom:14px}} .results h2{{font:700 56px Kalam,cursive;margin:0;line-height:1}}
.nums{{display:flex;gap:30px}} .nums div{{display:flex;flex-direction:column}} .nums b{{font:700 36px Lexend}} .nums small{{color:var(--ink2);font-size:14px;line-height:1.3}}
.results h3{{font:700 22px Lexend;margin:16px 0 8px}} table{{width:100%;border-collapse:collapse;font-size:16px}} td{{padding:9px 10px;border-top:1px solid #E1E6F0;vertical-align:middle}} td:first-child{{font-size:22px;white-space:nowrap;color:var(--red)}} td:nth-child(2){{color:var(--ink2);width:250px}}
.missed{{background:#F4F6FB;border-radius:12px;padding:10px 14px;margin:12px 0 0}}
</style></head><body>
<header><h1>Gradient Slash · mock-ups</h1><p>A slicing game for L9. Lines fly up and students slash the ones that are parallel or perpendicular to the current rule. It starts gentle: one or two lines at a time, mostly correct, with a gradient hint. Traps get more frequent and more subtle as the round goes on.</p></header>
{body}
<script>{open(kd+'katex.min.js').read()}</script>
<script>
document.querySelectorAll('.tx').forEach(e=>katex.render(e.dataset.t,e,{{throwOnError:false}}));
const fit=()=>document.querySelectorAll('.frame').forEach(f=>f.querySelector('.scaler').style.transform=`scale(${{f.clientWidth/1280}})`);
addEventListener('resize',fit);fit();
</script></body></html>'''
open('/home/claude/design/slash/Gradient_Slash_Mockups.html','w').write(html)
print(len(html))
