import json, re, datetime
def M(t):
    # maths: italic x/y in a maths font
    t = re.sub(r'(?<![A-Za-z])([xy])(?![A-Za-z])', r'<i>\1</i>', t)
    return f'<span style="font-family: \'STIX Two Text\', serif; font-size: 1.08em; white-space: nowrap">{t}</span>'
G = [ "Line A has gradient 3. Line B has gradient 3. Are they parallel?",
      "Line A has gradient 2. Line B goes up 6 for every 3 across. Are they parallel?",
      f"{M('y = 4x + 1')} has gradient 4. What is the gradient of {M('y = 4x − 6')}? Are the lines parallel?" ]
Y = [ f"Which two are parallel: {M('y = 2x + 7')}, {M('y = 7x + 2')}, {M('y = 2x − 1')}?",
      f"Line A is {M('y = 4x + 1')}. Line B goes through {M('(−1, 2)')} and {M('(2, 11)')}. Are A and B parallel?",
      "Lines P and Q on the graph: find both gradients. Are they parallel?" ]
R = [ f"Write the equation of a line parallel to {M('y = −3x + 4')} that crosses the {M('y')}-axis at 1.",
      f"Line A goes through {M('(0, 1)')} and {M('(2, 7)')}. Line B goes through {M('(1, 0)')} and {M('(3, 6)')}. Are they parallel?",
      f"Are {M('y = 3x + 2')} and {M('y = 2 + 3x')} parallel? Explain." ]
TABS = ["Do Now","Explore","Part 1","Part 2","Practice","Exit ticket","Extension","Hand in"]
Q5 = Y[1]
HINT = "A’s gradient is the number multiplying <i>x</i>. For B, work out rise ÷ run between its two points."
def page(title, fonts, body, w, h, extra_css=""):
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?{fonts}&amp;family=STIX+Two+Text:ital@0;1&amp;display=swap">
<style>
body{{margin:0}}
a{{color:#1d4ed8}}a:hover{{color:#1e3a8a}}
{extra_css}
</style>
</helmet>
{body}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":{w},"height":{h}}}}}'>
class Component extends DCLogic {{
renderVals() {{ return {{}}; }}
}}
</script>
</body>
</html>
'''
def qlist(qs, start, style_li):
    return "".join(f'<li value="{start+i}" style="{style_li}">{q}</li>' for i, q in enumerate(qs))

# ---------- A: Squared paper ----------
A_fonts = "family=Kalam:wght@400;700&amp;family=Lexend:wght@400;500;700"
A_css = ".grid-paper{background-color:#FCFBF7;background-image:linear-gradient(#E3E8F2 1px,transparent 1px),linear-gradient(90deg,#E3E8F2 1px,transparent 1px);background-size:24px 24px}"
def A_slide():
    col = lambda name, sub, tab, qs, s: f'''<div style="display: flex; flex-direction: column; background: #FFFFFF; border: 2px solid #1F2A44; border-radius: 6px; box-shadow: 4px 4px 0 #1F2A44">
<div style="background: {tab}; padding: 10px 16px; border-bottom: 2px solid #1F2A44; font-weight: 700; font-size: 18px; color: #1F2A44">{name} <span style="font-weight: 400; font-size: 15px">· {sub}</span></div>
<ol style="margin: 0; padding: 14px 18px 14px 40px; display: flex; flex-direction: column; gap: 14px; font-size: 17px; line-height: 1.45; color: #1F2A44">{qlist(qs, s, "")}</ol></div>'''
    body = f'''<div class="grid-paper" style="width: 1280px; height: 720px; box-sizing: border-box; position: relative; font-family: Lexend, sans-serif; color: #1F2A44; padding: 40px 56px 40px 96px">
<div aria-hidden="true" style="position: absolute; left: 64px; top: 0; bottom: 0; width: 2px; background: #E8505B"></div>
<div style="display: flex; align-items: center; gap: 16px; margin-bottom: 6px">
<span style="font-family: Kalam, cursive; font-weight: 700; font-size: 18px; background: #FFE66D; padding: 2px 12px; transform: rotate(-2deg); display: inline-block">Activity</span>
<h1 style="margin: 0; font-family: Kalam, cursive; font-weight: 700; font-size: 46px">Parallel lines</h1>
<span style="margin-left: auto; font-family: Kalam, cursive; font-size: 30px; border: 2px solid #1F2A44; border-radius: 40px; padding: 2px 18px">6:00</span>
</div>
<p style="margin: 0 0 22px; font-size: 16px; color: #4A5578">Start at your colour. Everyone aims to finish yellow: that is the exam standard.</p>
<div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 22px">
{col("Green","build up","#9BE3B0",G,1)}{col("Yellow","exam standard","#FFE66D",Y,4)}{col("Red","challenge","#FF9C9C",R,7)}
</div></div>'''
    return page("Squared paper: activity slide", A_fonts, body, 1280, 720, A_css)
def A_student():
    tabs = "".join(f'<button style="font: 500 15px Lexend, sans-serif; padding: 8px 14px; border-radius: 6px; border: 2px solid #1F2A44; background: {"#1F2A44" if t=="Part 1" else "#FFFFFF"}; color: {"#FFFFFF" if t=="Part 1" else "#1F2A44"}">{t}</button>' for t in TABS)
    body = f'''<div class="grid-paper" style="width: 1280px; height: 800px; box-sizing: border-box; font-family: Lexend, sans-serif; color: #1F2A44">
<div style="display: flex; align-items: center; gap: 12px; padding: 14px 32px; background: #1F2A44; color: #FFFFFF"><span style="font-family: Kalam, cursive; font-weight: 700; font-size: 24px">L9 · Parallel and perpendicular lines</span></div>
<div style="max-width: 960px; margin: 0 auto; padding: 20px 24px; display: flex; flex-direction: column; gap: 16px">
<nav aria-label="Lesson sections" style="display: flex; flex-wrap: wrap; gap: 8px">{tabs}</nav>
<h1 style="margin: 4px 0 0; font-family: Kalam, cursive; font-size: 40px">Part 1: Parallel lines</h1>
<div style="background: #FFFFFF; border: 2px solid #1F2A44; border-radius: 6px; box-shadow: 4px 4px 0 #1F2A44; padding: 18px 22px">
<div style="display: flex; gap: 12px; align-items: flex-start"><span style="font-family: Kalam, cursive; font-weight: 700; font-size: 22px; background: #FFE66D; border: 2px solid #1F2A44; border-radius: 50%; width: 38px; height: 38px; display: flex; align-items: center; justify-content: center; flex-shrink: 0">4</span>
<p style="margin: 6px 0 0; font-size: 18px; flex: 1">{Y[0]}</p><span style="font-family: Kalam, cursive; font-size: 22px; color: #16A34A">✓ first try</span></div>
</div>
<div style="background: #FFFFFF; border: 2px solid #1F2A44; border-radius: 6px; box-shadow: 4px 4px 0 #1F2A44; padding: 18px 22px; display: flex; flex-direction: column; gap: 14px">
<div style="display: flex; gap: 12px; align-items: flex-start"><span style="font-family: Kalam, cursive; font-weight: 700; font-size: 22px; background: #FFE66D; border: 2px solid #1F2A44; border-radius: 50%; width: 38px; height: 38px; display: flex; align-items: center; justify-content: center; flex-shrink: 0">5</span>
<p style="margin: 6px 0 0; font-size: 18px; flex: 1">{Q5}</p><span style="font-family: Kalam, cursive; font-size: 24px; color: #E8505B; white-space: nowrap">✗ ✗ <span style="font-size: 18px">2 of 3</span></span></div>
<div style="display: flex; align-items: center; gap: 14px; padding-left: 50px"><label for="a5" style="font-size: 16px; width: 130px">Gradient of B</label><input id="a5" value="4" style="font: 18px Lexend, sans-serif; padding: 8px 12px; border: 2px solid #1F2A44; border-radius: 6px; width: 180px"><span style="color: #E8505B; font-size: 20px">✗</span></div>
<div style="display: flex; align-items: center; gap: 10px; padding-left: 50px"><span style="font-size: 16px; width: 134px">Parallel?</span><button style="font: 500 16px Lexend, sans-serif; padding: 8px 18px; border-radius: 6px; border: 2px solid #1F2A44; background: #1F2A44; color: #FFFFFF">Yes</button><button style="font: 500 16px Lexend, sans-serif; padding: 8px 18px; border-radius: 6px; border: 2px solid #1F2A44; background: #FFFFFF; color: #1F2A44">No</button></div>
<div style="margin-left: 50px; background: #FFF6C2; border: 2px dashed #C9A400; border-radius: 6px; padding: 10px 14px; font-size: 16px"><b style="font-family: Kalam, cursive; font-size: 19px">Hint:</b> {HINT}</div>
<div style="display: flex; gap: 10px; padding-left: 50px"><button style="font: 700 16px Lexend, sans-serif; padding: 10px 22px; border-radius: 6px; border: 2px solid #1F2A44; background: #E8505B; color: #FFFFFF; box-shadow: 3px 3px 0 #1F2A44">Check</button><span style="align-self: center; color: #B4232D; font-size: 15px">Not yet. Read the hint: one more try before the answer.</span></div>
</div></div></div>'''
    return page("Squared paper: student view", A_fonts, body, 1280, 800, A_css)

# ---------- B: Arcade bright ----------
B_fonts = "family=Fredoka:wght@500;600;700&amp;family=Nunito:wght@500;700;800"
def B_slide():
    col = lambda lvl, name, bg, ink, qs, s: f'''<div style="display: flex; flex-direction: column; gap: 10px; background: {bg}; border-radius: 22px; padding: 18px 18px 20px">
<div style="display: flex; align-items: center; gap: 10px"><span style="font: 700 14px Fredoka, sans-serif; background: #1B1340; color: #FFFFFF; border-radius: 999px; padding: 4px 12px">LEVEL {lvl}</span><span style="font: 700 22px Fredoka, sans-serif; color: {ink}">{name}</span></div>
{"".join(f'<div style="display: flex; gap: 10px; background: #FFFFFF; border-radius: 14px; padding: 10px 12px; font-size: 16px; line-height: 1.4; color: #1B1340"><b style="font: 700 18px Fredoka, sans-serif; color: {ink}; min-width: 18px">{s+i}</b><span>{q}</span></div>' for i,q in enumerate(qs))}</div>'''
    body = f'''<div style="width: 1280px; height: 720px; box-sizing: border-box; background: #2A1B6E; font-family: Nunito, sans-serif; color: #FFFFFF; padding: 36px 44px; display: flex; flex-direction: column; gap: 18px">
<div style="display: flex; align-items: center; gap: 16px">
<span style="font: 700 15px Fredoka, sans-serif; background: #FFC93C; color: #1B1340; border-radius: 999px; padding: 6px 16px">ACTIVITY</span>
<h1 style="margin: 0; font: 700 44px Fredoka, sans-serif">Parallel lines</h1>
<span style="margin-left: auto; font: 700 28px Fredoka, sans-serif; background: #FFFFFF; color: #2A1B6E; border-radius: 16px; padding: 6px 18px">6:00</span>
</div>
<p style="margin: -6px 0 0; font-size: 17px; color: #D9D2FF">Pick your level. Everyone aims to clear Level 2: that is the exam standard.</p>
<div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px; flex: 1">
{col(1,"Build up","#6EE7A8","#0B6B3A",G,1)}{col(2,"Exam standard","#FFD95A","#8A5A00",Y,4)}{col(3,"Challenge","#FF8FA3","#9B1035",R,7)}
</div></div>'''
    return page("Arcade bright: activity slide", B_fonts, body, 1280, 720)
def B_student():
    tabs = "".join(f'<button style="font: 700 15px Nunito, sans-serif; padding: 9px 16px; border-radius: 999px; border: 0; background: {"#FFC93C" if t=="Part 1" else "#3B2A8C"}; color: {"#1B1340" if t=="Part 1" else "#FFFFFF"}">{t}</button>' for t in TABS)
    dots = '<span style="display: inline-flex; gap: 6px" aria-label="2 of 3 tries used"><span style="width: 16px; height: 16px; border-radius: 50%; background: #FF5D7A"></span><span style="width: 16px; height: 16px; border-radius: 50%; background: #FF5D7A"></span><span style="width: 16px; height: 16px; border-radius: 50%; background: #E3DDFB"></span></span>'
    body = f'''<div style="width: 1280px; height: 800px; box-sizing: border-box; background: #F3F0FF; font-family: Nunito, sans-serif; color: #1B1340">
<div style="background: #2A1B6E; color: #FFFFFF; padding: 16px 32px 18px; display: flex; flex-direction: column; gap: 14px">
<div style="display: flex; align-items: center; gap: 16px"><span style="font: 700 24px Fredoka, sans-serif">L9 · Parallel and perpendicular lines</span>
<div style="margin-left: auto; display: flex; align-items: center; gap: 10px; font-weight: 800"><span>Part 1 progress</span><div style="width: 220px; height: 14px; background: #4B3A9E; border-radius: 999px"><div style="width: 45%; height: 14px; background: #6EE7A8; border-radius: 999px"></div></div><span>4 / 9</span></div></div>
<nav aria-label="Lesson sections" style="display: flex; flex-wrap: wrap; gap: 8px">{tabs}</nav></div>
<div style="max-width: 940px; margin: 0 auto; padding: 22px 24px; display: flex; flex-direction: column; gap: 16px">
<div style="display: flex; gap: 10px"><button style="font: 700 15px Fredoka, sans-serif; padding: 10px 18px; border-radius: 14px; border: 3px solid #6EE7A8; background: #FFFFFF">Level 1 · Build up</button><button style="font: 700 15px Fredoka, sans-serif; padding: 10px 18px; border-radius: 14px; border: 3px solid #1B1340; background: #FFD95A">Level 2 · Exam standard</button><button style="font: 700 15px Fredoka, sans-serif; padding: 10px 18px; border-radius: 14px; border: 3px solid #FF8FA3; background: #FFFFFF">Level 3 · Challenge</button></div>
<div style="background: #FFFFFF; border-radius: 22px; padding: 14px 20px; display: flex; align-items: center; gap: 14px"><b style="font: 700 22px Fredoka, sans-serif; color: #8A5A00">4</b><span style="flex: 1; font-size: 17px">{Y[0]}</span><span style="font: 700 15px Fredoka, sans-serif; background: #D6F8E4; color: #0B6B3A; border-radius: 999px; padding: 6px 14px">Cleared first try</span></div>
<div style="background: #FFFFFF; border-radius: 22px; padding: 20px 22px; display: flex; flex-direction: column; gap: 14px; box-shadow: 0 6px 0 #D9D2FF">
<div style="display: flex; align-items: flex-start; gap: 14px"><b style="font: 700 26px Fredoka, sans-serif; color: #8A5A00">5</b><span style="flex: 1; font-size: 18px; line-height: 1.5">{Q5}</span><span style="display: flex; flex-direction: column; align-items: flex-end; gap: 4px; font-size: 13px; font-weight: 800; color: #9B1035">{dots}2 of 3 wrong</span></div>
<div style="display: flex; align-items: center; gap: 14px; padding-left: 30px"><label for="b5" style="font-weight: 800; width: 130px">Gradient of B</label><input id="b5" value="4" style="font: 700 18px Nunito, sans-serif; padding: 10px 14px; border: 3px solid #D9D2FF; border-radius: 14px; width: 170px"></div>
<div style="display: flex; align-items: center; gap: 10px; padding-left: 30px"><span style="font-weight: 800; width: 134px">Parallel?</span><button style="font: 700 16px Fredoka, sans-serif; padding: 10px 22px; border-radius: 14px; border: 0; background: #2A1B6E; color: #FFFFFF">Yes</button><button style="font: 700 16px Fredoka, sans-serif; padding: 10px 22px; border-radius: 14px; border: 3px solid #D9D2FF; background: #FFFFFF; color: #1B1340">No</button></div>
<div style="margin-left: 30px; background: #FFF4CC; border-radius: 16px; padding: 12px 16px; font-size: 16px; display: flex; gap: 10px"><b style="font: 700 16px Fredoka, sans-serif; color: #8A5A00">Power-up hint</b><span>{HINT}</span></div>
<div style="display: flex; gap: 12px; padding-left: 30px; align-items: center"><button style="font: 700 18px Fredoka, sans-serif; padding: 12px 30px; border-radius: 16px; border: 0; background: #FFC93C; color: #1B1340; box-shadow: 0 5px 0 #C8901A">Check</button><span style="font-weight: 800; color: #9B1035">One more try before the answer.</span></div>
</div></div></div>'''
    return page("Arcade bright: student view", B_fonts, body, 1280, 800)

# ---------- C: Clean exam ----------
C_fonts = "family=Atkinson+Hyperlegible:wght@400;700&amp;family=Source+Serif+4:opsz,wght@8..60,600;8..60,700"
def C_slide():
    sec = lambda name, sub, bar, qs, s: f'''<section style="display: flex; flex-direction: column; gap: 10px"><div style="display: flex; align-items: baseline; gap: 10px; border-bottom: 3px solid {bar}; padding-bottom: 6px"><h2 style="margin: 0; font: 700 22px 'Source Serif 4', serif">{name}</h2><span style="font-size: 15px; color: #4B5563">{sub}</span></div>
<ol style="margin: 0; padding-left: 26px; display: flex; flex-direction: column; gap: 12px; font-size: 17px; line-height: 1.5">{qlist(qs, s, "padding-left: 4px")}</ol></section>'''
    body = f'''<div style="width: 1280px; height: 720px; box-sizing: border-box; background: #FFFFFF; font-family: 'Atkinson Hyperlegible', sans-serif; color: #111827; padding: 44px 64px; display: flex; flex-direction: column; gap: 20px">
<div style="display: flex; align-items: flex-end; gap: 20px; border-bottom: 1px solid #D1D5DB; padding-bottom: 14px">
<div><div style="font-size: 14px; letter-spacing: 1.5px; text-transform: uppercase; color: #0F766E; font-weight: 700">Activity · 6 minutes</div><h1 style="margin: 4px 0 0; font: 700 42px 'Source Serif 4', serif">Parallel lines</h1></div>
<p style="margin: 0 0 6px auto; font-size: 16px; color: #4B5563; max-width: 420px; text-align: right">Start at your level. Everyone aims to finish Yellow: the exam standard.</p></div>
<div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 40px">
{sec("Green","build up","#16A34A",G,1)}{sec("Yellow","exam standard","#CA8A04",Y,4)}{sec("Red","challenge","#DC2626",R,7)}
</div></div>'''
    return page("Clean exam: activity slide", C_fonts, body, 1280, 720)
def C_student():
    tabs = "".join(f'<a href="#" style="font-size: 16px; padding: 12px 4px; text-decoration: none; color: {"#0F766E" if t=="Part 1" else "#374151"}; border-bottom: 3px solid {"#0F766E" if t=="Part 1" else "transparent"}; font-weight: {"700" if t=="Part 1" else "400"}">{t}</a>' for t in TABS)
    body = f'''<div style="width: 1280px; height: 800px; box-sizing: border-box; background: #F9FAFB; font-family: 'Atkinson Hyperlegible', sans-serif; color: #111827">
<div style="background: #FFFFFF; border-bottom: 1px solid #E5E7EB; padding: 0 40px"><div style="display: flex; align-items: center; gap: 28px; height: 64px"><span style="font: 700 20px 'Source Serif 4', serif">L9 Parallel and perpendicular lines</span><nav aria-label="Lesson sections" style="display: flex; gap: 22px; margin-left: auto">{tabs}</nav></div></div>
<div style="max-width: 860px; margin: 0 auto; padding: 28px 24px; display: flex; flex-direction: column; gap: 18px">
<h1 style="margin: 0; font: 700 34px 'Source Serif 4', serif">Part 1: Parallel lines</h1>
<div style="display: flex; justify-content: space-between; align-items: center; background: #FFFFFF; border: 1px solid #E5E7EB; border-radius: 8px; padding: 14px 18px"><span style="font-size: 17px"><b>4.</b> {Y[0]}</span><span style="color: #15803D; font-weight: 700">Correct</span></div>
<div style="background: #FFFFFF; border: 1px solid #E5E7EB; border-radius: 8px; padding: 22px 24px; display: flex; flex-direction: column; gap: 16px">
<div style="display: flex; justify-content: space-between; gap: 18px"><span style="font-size: 18px; line-height: 1.55"><b>5.</b> {Q5}</span><span style="white-space: nowrap; font-size: 15px; color: #B91C1C; font-weight: 700">Wrong: 2 of 3</span></div>
<div style="display: grid; grid-template-columns: 150px 220px; gap: 12px 16px; align-items: center"><label for="c5" style="font-size: 16px">Gradient of B</label><input id="c5" value="4" style="font: 18px 'Atkinson Hyperlegible', sans-serif; padding: 9px 12px; border: 1px solid #9CA3AF; border-radius: 6px"><span style="font-size: 16px">Parallel?</span><div style="display: flex; gap: 8px"><button style="font: 700 16px 'Atkinson Hyperlegible', sans-serif; padding: 8px 18px; border-radius: 6px; border: 1px solid #0F766E; background: #0F766E; color: #FFFFFF">Yes</button><button style="font: 16px 'Atkinson Hyperlegible', sans-serif; padding: 8px 18px; border-radius: 6px; border: 1px solid #9CA3AF; background: #FFFFFF">No</button></div></div>
<div style="background: #F0FDFA; border-radius: 6px; padding: 12px 16px; font-size: 16px; line-height: 1.5"><b>Hint.</b> {HINT}</div>
<div style="display: flex; gap: 14px; align-items: center"><button style="font: 700 17px 'Atkinson Hyperlegible', sans-serif; padding: 11px 26px; border-radius: 6px; border: 0; background: #111827; color: #FFFFFF">Check</button><span style="font-size: 15px; color: #B91C1C">One more try before the answer is shown.</span></div>
</div></div></div>'''
    return page("Clean exam: student view", C_fonts, body, 1280, 800)

# ---------- D: Chalkboard ----------
D_fonts = "family=Patrick+Hand&amp;family=Nunito:wght@500;700"
D_css = ".board{background:#22312B}"
def D_slide():
    col = lambda name, chalk, qs, s: f'''<div style="display: flex; flex-direction: column; gap: 12px"><div style="font: 32px 'Patrick Hand', cursive; color: {chalk}; border-bottom: 3px solid {chalk}; padding-bottom: 2px">{name}</div>
<ol style="margin: 0; padding-left: 28px; display: flex; flex-direction: column; gap: 14px; font-size: 17px; line-height: 1.5; color: #F1F5EE">{qlist(qs, s, "")}</ol></div>'''
    body = f'''<div class="board" style="width: 1280px; height: 720px; box-sizing: border-box; font-family: Nunito, sans-serif; color: #F1F5EE; padding: 18px; background: #6B4A2B">
<div style="height: 100%; box-sizing: border-box; background: #22312B; border-radius: 6px; padding: 30px 40px; display: flex; flex-direction: column; gap: 16px">
<div style="display: flex; align-items: center; gap: 18px"><h1 style="margin: 0; font: 54px 'Patrick Hand', cursive">Parallel lines</h1><span style="font: 26px 'Patrick Hand', cursive; color: #FDE68A">· activity</span><span style="margin-left: auto; font: 34px 'Patrick Hand', cursive; border: 2px solid #F1F5EE; border-radius: 10px; padding: 0 16px">6:00</span></div>
<p style="margin: 0; font-size: 17px; color: #C9D6CF">Start at your colour. Everyone aims to finish yellow: that is the exam standard.</p>
<div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 36px; margin-top: 6px">{col("Green: build up","#86EFAC",G,1)}{col("Yellow: exam standard","#FDE68A",Y,4)}{col("Red: challenge","#FCA5A5",R,7)}</div>
</div></div>'''
    return page("Chalkboard: activity slide", D_fonts, body, 1280, 720, D_css)
def D_student():
    tabs = "".join(f'<button style="font: 20px \'Patrick Hand\', cursive; padding: 4px 14px; border-radius: 8px; border: 2px solid {"#FDE68A" if t=="Part 1" else "#4B5E55"}; background: {"#FDE68A" if t=="Part 1" else "transparent"}; color: {"#22312B" if t=="Part 1" else "#F1F5EE"}">{t}</button>' for t in TABS)
    body = f'''<div style="width: 1280px; height: 800px; box-sizing: border-box; background: #1B2722; font-family: Nunito, sans-serif; color: #F1F5EE">
<div style="padding: 14px 32px; display: flex; align-items: center; gap: 18px; border-bottom: 2px solid #33453C"><span style="font: 30px 'Patrick Hand', cursive">L9 · Parallel and perpendicular lines</span></div>
<div style="max-width: 940px; margin: 0 auto; padding: 18px 24px; display: flex; flex-direction: column; gap: 16px">
<nav aria-label="Lesson sections" style="display: flex; flex-wrap: wrap; gap: 8px">{tabs}</nav>
<h1 style="margin: 4px 0 0; font: 44px 'Patrick Hand', cursive">Part 1: Parallel lines</h1>
<div style="background: #22312B; border: 2px solid #33453C; border-radius: 10px; padding: 14px 18px; display: flex; gap: 14px; align-items: center"><b style="font: 28px 'Patrick Hand', cursive; color: #FDE68A">4</b><span style="flex: 1; font-size: 17px">{Y[0]}</span><span style="font: 24px 'Patrick Hand', cursive; color: #86EFAC">✓</span></div>
<div style="background: #22312B; border: 2px solid #FDE68A; border-radius: 10px; padding: 18px 22px; display: flex; flex-direction: column; gap: 14px">
<div style="display: flex; gap: 14px; align-items: flex-start"><b style="font: 30px 'Patrick Hand', cursive; color: #FDE68A">5</b><span style="flex: 1; font-size: 18px; line-height: 1.5">{Q5}</span><span style="font: 24px 'Patrick Hand', cursive; color: #FCA5A5; white-space: nowrap">✗ ✗ 2 of 3</span></div>
<div style="display: flex; align-items: center; gap: 14px; padding-left: 32px"><label for="d5" style="width: 130px">Gradient of B</label><input id="d5" value="4" style="font: 700 18px Nunito, sans-serif; padding: 8px 12px; border: 2px solid #4B5E55; border-radius: 8px; background: #1B2722; color: #F1F5EE; width: 170px"></div>
<div style="display: flex; align-items: center; gap: 10px; padding-left: 32px"><span style="width: 134px">Parallel?</span><button style="font: 20px 'Patrick Hand', cursive; padding: 4px 20px; border-radius: 8px; border: 2px solid #F1F5EE; background: #F1F5EE; color: #22312B">Yes</button><button style="font: 20px 'Patrick Hand', cursive; padding: 4px 20px; border-radius: 8px; border: 2px solid #4B5E55; background: transparent; color: #F1F5EE">No</button></div>
<div style="margin-left: 32px; border: 2px dashed #FDE68A; border-radius: 10px; padding: 10px 14px; font-size: 16px; color: #FDF3C4"><b style="font: 22px 'Patrick Hand', cursive">Hint:</b> {HINT}</div>
<div style="display: flex; gap: 12px; padding-left: 32px; align-items: center"><button style="font: 24px 'Patrick Hand', cursive; padding: 4px 28px; border-radius: 8px; border: 0; background: #FDE68A; color: #22312B">Check</button><span style="color: #FCA5A5">One more try before the answer.</span></div>
</div></div></div>'''
    return page("Chalkboard: student view", D_fonts, body, 1280, 800)

files = {"Main.dc.html": A_slide(), "A_Student.dc.html": A_student(), "B_Slide.dc.html": B_slide(), "B_Student.dc.html": B_student(),
         "C_Slide.dc.html": C_slide(), "C_Student.dc.html": C_student(), "D_Slide.dc.html": D_slide(), "D_Student.dc.html": D_student()}
for k, v in files.items(): open(f"project/{k}", "w").write(v)
rows = [("Main.dc.html","A_Student.dc.html","A · Squared paper","Activity slide","Student view"),
        ("B_Slide.dc.html","B_Student.dc.html","B · Arcade bright","Activity slide","Student view"),
        ("C_Slide.dc.html","C_Student.dc.html","C · Clean exam paper","Activity slide","Student view"),
        ("D_Slide.dc.html","D_Student.dc.html","D · Chalkboard","Activity slide","Student view")]
boards, order, notes = {}, [], {}
for r, (sl, st, name, t1, t2) in enumerate(rows):
    y = r * 1250
    boards[sl] = {"x": 0, "y": y, "w": 1280, "h": 720, "title": f"{name}: activity slide"}
    boards[st] = {"x": 1360, "y": y, "w": 1280, "h": 800, "title": f"{name}: student view"}
    order += [sl, st]
    notes[f"row{r}"] = {"x": 0, "y": y - 260, "text": name, "kind": "title1", "maxW": 2640}
canvas = {"v": 3, "createdOnFiles": {"v": 1, "at": datetime.datetime.utcnow().strftime("%Y-%m-%dT%H:%M:%SZ")}, "title": "Year 8 lesson design options",
          "launch": {"view": "canvas"}, "pages": [], "boards": boards, "order": order, "notes": notes, "designSystems": []}
json.dump(canvas, open("project/canvas.json", "w"), indent=1)
print({k: len(v) for k, v in files.items()})
