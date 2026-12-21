# Builds u2-l7.json: Year 8 Unit 2 Lesson 7, Solving geometric problems using linear equations
import sys; sys.path.insert(0, "/home/claude/web/u2lib")
from common import *
from kw import KW
import kw7  # adds the angle key words to KW
import math as _m7

def item(lo, q, a, ms, twin, graph=None):
    x = {"ms": ms, "twin": twin}
    if graph: x["graph"] = graph
    return [lo, q, a, x]
def tw(q, a, ms, graph=None):
    t = {"q": q, "a": a, "ms": ms}
    if graph: t["graph"] = graph
    return t

# ---------- angle diagrams (circ specs, drawn to scale from the solution) ----------
O = [0, 0]
COLS = ["#0F9D8A", "#C26A12", "#4A6CF7", "#B5478C"]
def R(d, r=3.4): return [round(r * _m7.cos(_m7.radians(d)), 4), round(r * _m7.sin(_m7.radians(d)), 4)]
def an(c, a, b, t, i, r=None):
    d = {"at": c, "a": a, "b": b, "t": t, "c": COLS[i % 4]}
    if t == "90°": d["right"] = True
    if r: d["r"] = r
    return d
DOT = [{"n": "O", "at": O, "lab": ""}]
def sline(cuts, labs):
    """A straight line through O with rays at the angles in cuts (degrees, 0 = right). labs name the angles from the right."""
    ds = [0] + list(cuts) + [180]
    segs = [{"a": R(180, 4.2), "b": R(0, 4.2)}] + [{"a": O, "b": R(d)} for d in cuts]
    return circ(segs=segs, angs=[an(O, R(ds[i]), R(ds[i + 1]), labs[i], i, 2.6) for i in range(len(ds) - 1) if labs[i]], pts=DOT, aspect=1.35)
def apoint(dirs, labs):
    """Rays from O in the directions dirs (anticlockwise order); labs name the angles between neighbours."""
    n = len(dirs)
    return circ(segs=[{"a": O, "b": R(d)} for d in dirs], angs=[an(O, R(dirs[i]), R(dirs[(i + 1) % n]), labs[i], i, 2.4) for i in range(n) if labs[i]], pts=DOT, aspect=1.3)
def cross(th, labs):
    """Two lines crossing at O: one flat, one at th degrees. labs: [0→th, th→180, 180→180+th, 180+th→360]; opposite angles share a colour."""
    ds = [0, th, 180, 180 + th, 360]
    segs = [{"a": R(180, 4), "b": R(0, 4)}, {"a": R(th + 180, 4), "b": R(th, 4)}]
    return circ(segs=segs, angs=[an(O, R(ds[i]), R(ds[i + 1]), labs[i], i % 2, 2.4) for i in range(4) if labs[i]], pts=DOT, aspect=1.4)
def trid(A, B, labs, eqs=()):
    """Triangle with angle A bottom left and B bottom right. labs: [A, B, C]. eqs: sides with a tick (0 = AB, 1 = BC, 2 = CA)."""
    P3 = tri(A, B, 6)
    segs = [{"a": P3[i], "b": P3[(i + 1) % 3], **({"ticks": 1} if i in eqs else {})} for i in range(3)]
    return circ(segs=segs, angs=[an(P3[i], P3[(i + 1) % 3], P3[(i + 2) % 3], labs[i], i, 2.3) for i in range(3) if labs[i]], aspect=1.4)
def extd(A, B, labs, ext):
    """Triangle ABC with BC carried on to D. labs: [A, B, C]; ext labels angle ACD."""
    a, b, c = tri(A, B, 6); v = [c[0] - b[0], c[1] - b[1]]; L = _m7.hypot(*v); d = [round(c[0] + v[0] / L * 2.8, 4), round(c[1] + v[1] / L * 2.8, 4)]
    P3 = [a, b, c]
    segs = [{"a": a, "b": b}, {"a": b, "b": d}, {"a": c, "b": a}]
    angs = [an(P3[i], P3[(i + 1) % 3], P3[(i + 2) % 3], labs[i], i, 2.3) for i in range(3) if labs[i]] + [an(c, a, d, ext, 3, 2.0)]
    pts = [{"n": "A", "at": a, "lp": 200}, {"n": "B", "at": b, "lp": 340}, {"n": "C", "at": c, "lp": 0}, {"n": "D", "at": d, "lp": 60}]
    return circ(segs=segs, angs=angs, pts=pts, aspect=1.4)

# ---------- arithmetic checks ----------
def sol(a, b, total):  # a x + b = total
    x = (total - b) / a; assert x == int(x), (a, b, total); return int(x)
assert sol(3, 60, 180) == 40 and sol(4, 20, 180) == 40 and sol(6, 0, 360) == 60 and sol(9, 90, 360) == 30 and sol(2, -40, 0) == 20
assert 18 - 2 * 5 == 5 + 3 and 2 * (7 + 3) + 10 == 30 and 1.5 * 40 == 60 and 36 / 4 == 9
# activity 1
assert sol(2, 80, 180) == 50 and sol(2, 80, 180) == 50 and sol(2, 160, 360) == 100 and 75 / 3 == 25 and 3 * 36 == 108
assert sol(5, 30, 180) == 30 and sol(10, 0, 360) == 36 and sol(2, -50, 0) == 25 and sol(9, 0, 360) == 40 and 4 * 40 - 10 == 150 and sol(5, 0, 180) == 36
assert sol(2, -30, 0) == 15 and 3 * 15 + 18 == 63 and sol(5, 15, 180) == 33 and sol(5, 30, 180) == 30 and sol(10, -20, 360) == 38 and 4 * 38 - 20 == 132 and sol(3, -45, 0) == 15 and 180 - (4 * 15 + 10) == 110
# activity 2
assert sol(2, 80, 180) == 50 and sol(6, 0, 180) == 30 and sol(2, 120, 180) == 30 and sol(2, 200, 360) == 80 and 70 / 2 == 35
assert sol(6, 30, 180) == 25 and sol(2, -40, 0) == 20 and sol(8, 0, 360) == 45 and sol(3, 15, 90) == 25 and sol(5, 40, 180) == 28 and 3 * 28 == 84
assert sol(2, -20, 0) == 10 and 180 - 2 * 42 == 96 and sol(10, 60, 360) == 30 and sol(4, 20, 180) == 40 and sol(12, 0, 360) == 30 and sol(4, 60, 180) == 30 and 2 * 30 + 10 == 70
# problem: 165 − 3x = 195 − 4x
assert 165 - 3 * 30 == 195 - 4 * 30 == 75 and 45 + 60 + 75 == 180 and 4 * 30 - 15 == 105
# tiered
assert sol(5, 30, 180) == 30 and sol(12, 0, 360) == 30 and sol(9, 0, 360) == 40 and 2 * 30 + 10 == 3 * 30 - 20 == 70 and 5 * 20 - 10 == 3 * 20 + 30
assert sol(6, 30, 180) == 25 and sol(4, 40, 180) == 35 and 30 + 35 == 2 * 30 + 5 == 65 and 3 * 20 == 20 + 40
assert sol(5, 25, 180) == 31 and 3 * 41 == 123 and 2 * 31 - 5 == 57 and sol(5, 0, 180) == 36 and 2 * 41 == 82 and 3 * 36 - 10 == 98
assert sol(6, 0, 360) == 60 and sol(7, 10, 360) == 50 and 3 * 50 - 20 == 130 and sol(8, -20, 180) == 25 and 5 * 25 - 25 == 100 and sol(6, 30, 180) == 25 and 4 * 25 + 10 == 110
assert sol(8, 40, 360) == 40 and sol(8, 0, 360) == 45 and 4 * 15 - 5 == 2 * 15 + 25 == 55 and 3 * 15 + 5 == 15 + 35 == 50
assert sol(5, 30, 180) == 30 and sol(5, 20, 180) == 32 and 2 * 32 + 10 == 74 and 2 * 30 + 30 + 20 == 4 * 30 - 10 and 30 + 30 + 60 == 4 * 30
assert 35 + 30 + 70 == 4 * 35 - 5 and sol(5, 120, 360) == 48 and sol(10, 30, 360) == 33 and 2 * 33 + 10 == 76 and 4 * 33 == 132 and 3 * 76 + 132 == 360
assert sol(12, 0, 360) == 30 and sol(15, 0, 360) == 24 and 3 * 8 + 4 == 8 + 20 == 28 and 180 - 56 == 124 and 4 * 8 - 6 == 2 * 8 + 10 == 26
# exit tickets
assert sol(4, 20, 180) == 40 and sol(4, 40, 180) == 35 and sol(9, 0, 360) == 40 and 3 * 20 - 10 == 20 + 30

L1D = sline([100], ["2x + 20", "x + 40"])
PT1 = apoint([0, 90, 210], ["x + 30", "2x", "3x − 30"])
VO1 = cross(70, ["3x + 10", "", "5x − 30", ""])
TR1 = trid(40, 60, ["x", "x + 20", "2x"])
IS1 = trid(55, 55, ["3x + 10", "5x − 20", ""], eqs=(1, 2))
EX1 = extd(45, 60, ["x + 15", "2x", ""], "4x − 15")

Ld = {
 "id": "U2-L7", "unit": "Year 8 · Forming and solving equations", "title": "Solving geometric problems",
 "objectives": [
  {"n": "1", "short": "Angle facts", "head": "Angle facts as equations",
   "text": "I can form and solve equations from angles on a straight line, angles at a point and vertically opposite angles.",
   "pos": "Be able to represent geometric relationships algebraically; be able to form and solve linear equations to work out unknown angles", "cycle": "Part 1"},
  {"n": "2", "short": "Shapes", "head": "Angles in triangles and quadrilaterals",
   "text": "I can form and solve equations from the angles in triangles, isosceles triangles and quadrilaterals, then find each angle.",
   "pos": "Understand algebraic relationships within a geometric context; experience generalising geometric relationships algebraically", "cycle": "Part 2"}],
 "timing": TIMING("angle facts as equations", "triangles and quadrilaterals"), "pace": PACE,
 "resources": "Mini whiteboards. Protractors (optional, to check). Exit ticket B slips.",
 "prereq": [
  {"title": "Angle facts", "remind": "Straight line 180°, at a point 360°, triangle 180°.", "eg": "50° + 130° = 180°"},
  {"title": "Collecting like terms", "remind": "Add the x's, then add the numbers.", "eg": "x + 40 + 2x + 20 = 3x + 60"},
  {"title": "x on both sides", "remind": "Take the smaller x term from both sides.", "eg": "3x + 10 = 5x − 30 → 40 = 2x"}],
 "explore": {"title": "fill the turn",
  "intro": "A guided investigation, then free play. Each angle is written with x. Slide x and watch the angles grow. Find the x that makes them fit exactly: along a straight line, all the way round a point, or matching each other.",
  "prompts": ["Why is there only one x that makes the angles fit?", "What equation does the gap or overlap tell you to solve?", "How can three angles of a triangle fill a straight line?", "Why must every angle come out positive?"]},
 "keywords": [KW["angles on a straight line"], KW["angles at a point"], KW["vertically opposite angles"], KW["isosceles triangle"], KW["equation"]],
 "doNow": [
  {"tag": "YESTERDAY · Y8 U2 L6 Solving further linear equations", "q": "Solve 18 − 2x = x + 3.", "a": "x = 5"},
  {"tag": "LAST WEEK · Y8 U2 L3 Perimeter equations", "q": "A rectangle is (x + 3) cm long and 5 cm wide. Its perimeter is 30 cm. Find x.", "a": "x = 7"},
  {"tag": "LAST MONTH · Y7 U17 L7 Percentages greater than 100%", "q": "Find 150% of 40.", "a": "60"},
  {"tag": "LAST YEAR · Y7 U3 L3 ‘Lots of’", "q": "36 is 4 lots of what number?", "a": "9"}],
 "cycles": [
  {"short": "Angle facts", "title": "Angle facts as equations", "los": "Objective 1", "sectionAnim": "line",
   "concept": {"title": "An angle fact is an equation",
    "points": ["Angles on a straight line add up to 180°. If they are x + 40 and 2x + 20, then x + 40 + 2x + 20 = 180.",
               "Simplify and solve: 3x + 60 = 180, so x = 40. Then substitute to find each angle: 80° and 100°.",
               "Angles at a point add up to 360°. Vertically opposite angles are equal, so 3x + 10 = 5x − 30 is an equation too."],
    "key": "Angle fact → equation → solve → substitute",
    "graph": L1D,
    "notes": "Check: 80 + 100 = 180 ✓"},
   "pairs": [
    {"change": "a straight line.",
     "method": {"title": "Angles on a straight line", "steps": [["Add the angles and set the total to 180.", "x + 40 + 2x + 20 = 180"], ["Simplify.", "3x + 60 = 180"], ["Solve, then substitute.", "x = 40: 80° and 100°"]]},
     "ido": {"q": "Two angles on a straight line are x + 40 and 2x + 20. Find x and both angles.", "steps": ["x + 40 + 2x + 20 = 180", "3x + 60 = 180, so x = 40", "80° and 100°"], "graph": L1D},
     "wedo": {"q": "Two angles on a straight line are 3y and y + 20. Find y and both angles.", "steps": ["3y + y + 20 = 180", "4y = 160, so y = 40", "120° and 60°"], "graph": sline([120], ["3y", "y + 20"])}},
    {"change": "angles at a point.",
     "method": {"title": "Angles at a point", "steps": [["Add the angles and set the total to 360.", "x + 30 + 2x + 3x − 30 = 360"], ["Simplify.", "6x = 360"], ["Solve, then substitute.", "x = 60: 90°, 120°, 150°"]]},
     "ido": {"q": "Three angles at a point are x + 30, 2x and 3x − 30. Find x and each angle.", "steps": ["x + 30 + 2x + 3x − 30 = 360", "6x = 360, so x = 60", "90°, 120° and 150°"], "graph": PT1},
     "wedo": {"q": "Four angles at a point are 2t, 3t, 4t and a right angle. Find t and each angle.", "steps": ["2t + 3t + 4t + 90 = 360", "9t = 270, so t = 30", "60°, 90°, 120° and 90°"], "graph": apoint([0, 60, 150, 270], ["2t", "3t", "4t", "90°"])}},
    {"change": "vertically opposite angles.",
     "method": {"title": "Two equal angles", "steps": [["Vertically opposite angles are equal.", "3x + 10 = 5x − 30"], ["Take the smaller x term from both sides.", "10 = 2x − 30"], ["Solve, then substitute.", "x = 20: both are 70°"]]},
     "ido": {"q": "Two lines cross. The opposite angles are 3x + 10 and 5x − 30. Find x and the angle.", "steps": ["3x + 10 = 5x − 30", "40 = 2x, so x = 20", "Both angles are 70°"], "graph": VO1},
     "wedo": {"q": "Two lines cross. The opposite angles are 4n − 15 and 2n + 35. Find n and the angle.", "steps": ["4n − 15 = 2n + 35", "2n = 50, so n = 25", "Both angles are 85°"], "graph": cross(85, ["4n − 15", "", "2n + 35", ""])}}],
   "cloze": {"text": "Angles on a straight line add up to {180}°. Angles at a point add up to {360}°. {Vertically} opposite angles are equal, so their expressions make an equation.",
             "extra": ["90", "540", "Alternate"]},
   "mcqs": [
    {"q": "Angles on a straight line are 2x and x + 30. Find x.", "opts": ["50", "60", "110", "100"], "ans": "A",
     "why": ["✓ 3x + 30 = 180, so 3x = 150", "Ignored the + 30: 180 ÷ 3", "Used 360, not 180", "That's 2x, not x"], "notes": ""},
    {"q": "Opposite angles are 3x and x + 40. Find x.", "opts": ["20", "60", "35", "10"], "ans": "A",
     "why": ["✓ 3x = x + 40, so 2x = 40", "That's the angle, not x", "Added them to make 180", "Divided 40 by 4"], "notes": ""}],
   "miscons": [
    {"who": "Sam", "task": "Two angles on a straight line are 2x + 10 and 3x − 20. Find x.",
     "lines": ["5x − 10 = 360", "5x = 370", "x = 74"], "wrong": 0,
     "why": "Angles on a straight line add up to 180°, not 360°. With x = 74 the angles would be 158° and 202°: far more than a straight line.",
     "fix": ["5x − 10 = 180", "5x = 190", "x = 38: 86° and 94°"],
     "graph": sline([86], ["2x + 10", "3x − 20"]), "notes": "Check: 86 + 94 = 180 ✓. Ask: which fact did I use, and what does it add up to?"}],
   "activity": {"title": "Angle facts", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. Angles on a straight line are 2x and 80°. Find x.", "a": "50"},
       {"q": "Angles on a straight line are x + 30 and x + 50. Find x.", "a": "50"},
       {"q": "Three angles at a point are x, x and 160°. Find x.", "a": "100"},
       {"q": "Vertically opposite angles are 3x and 75°. Find x.", "a": "25"},
       {"q": "Angles on a straight line are 3x and 2x. Find the larger angle.", "a": "108°"}],
     "yellow": [
       {"q": "Angles on a straight line are 2x + 15 and 3x + 15. Find x.", "a": "30"},
       {"q": "Four angles at a point are 2x, 3x, 4x and x. Find x.", "a": "36"},
       {"q": "Vertically opposite angles are 4x − 20 and 2x + 30. Find x.", "a": "25"},
       {"q": "Three angles at a point are 2x, 3x + 10 and 4x − 10. Find the largest angle.", "a": "150°"},
       {"q": "Two angles on a straight line: one is 4 times the other. Find the smaller angle.", "a": "36°"}],
     "red": [
       {"q": "Vertically opposite angles are 5x − 12 and 3x + 18. Find the angle.", "a": "63°"},
       {"q": "Angles on a straight line are 2(x + 10) and 3x − 5. Find x.", "a": "33"},
       {"q": "Two lines cross. One angle is 3x + 20 and the angle next to it is 2x + 10. Find x.", "a": "30"},
       {"q": "Four angles at a point are x, 2x, 3x and 4x − 20. Find the largest angle.", "a": "132°"},
       {"q": "Two lines cross. Opposite angles are 4x + 10 and 7x − 35. Find the angle next to them.", "a": "110°"}]},
    "graph": {"tier": "green", **sline([100], ["2x", "80°"])}},
   "hinge": {"q": "Angles at a point are 2x, 3x and 4x. Find x.", "opts": ["40", "20", "120", "80"], "ans": "A", "fs": "30",
    "why": ["✓ 9x = 360", "Used 180, not 360", "That's the angle 3x", "That's the angle 2x"], "notes": ""}},
  {"short": "Shapes", "title": "Triangles and quadrilaterals", "los": "Objective 2", "sectionAnim": "tri",
   "concept": {"title": "Shapes make equations too",
    "points": ["The angles in a triangle add up to 180°: x + (x + 20) + 2x = 180, so 4x + 20 = 180 and x = 40.",
               "An isosceles triangle has two equal base angles. If they are 3x + 10 and 5x − 20, set them equal: x = 15, so each is 55°.",
               "The angles in a quadrilateral add up to 360°. Always substitute back and check the total."],
    "key": "Triangle 180°, quadrilateral 360°, isosceles base angles equal",
    "graph": TR1,
    "notes": "Check: 40 + 60 + 80 = 180 ✓"},
   "pairs": [
    {"change": "a triangle.",
     "method": {"title": "Angles in a triangle", "steps": [["Add the angles and set the total to 180.", "x + x + 20 + 2x = 180"], ["Simplify.", "4x + 20 = 180"], ["Solve, then substitute.", "x = 40: 40°, 60°, 80°"]]},
     "ido": {"q": "The angles in a triangle are x, x + 20 and 2x. Find each angle.", "steps": ["x + x + 20 + 2x = 180", "4x = 160, so x = 40", "40°, 60° and 80°"], "graph": TR1},
     "wedo": {"q": "The angles in a triangle are 2y, 3y and y + 30. Find each angle.", "steps": ["6y + 30 = 180", "6y = 150, so y = 25", "50°, 75° and 55°"], "graph": trid(50, 75, ["2y", "3y", "y + 30"])}},
    {"change": "an isosceles triangle.",
     "method": {"title": "Equal base angles", "steps": [["The base angles are equal.", "3x + 10 = 5x − 20"], ["Solve.", "30 = 2x, so x = 15"], ["Find the third angle.", "180 − 55 − 55 = 70"]]},
     "ido": {"q": "An isosceles triangle has base angles 3x + 10 and 5x − 20. Find x, then the third angle.", "steps": ["3x + 10 = 5x − 20", "x = 15: each base angle is 55°", "Third angle: 180 − 110 = 70°"], "graph": IS1},
     "wedo": {"q": "An isosceles triangle has base angles 2n + 25 and 4n − 15. Find n, then the third angle.", "steps": ["2n + 25 = 4n − 15", "n = 20: each base angle is 65°", "Third angle: 180 − 130 = 50°"], "graph": trid(65, 65, ["2n + 25", "4n − 15", ""], eqs=(1, 2))}},
    {"change": "a quadrilateral.",
     "method": {"title": "Angles in a quadrilateral", "steps": [["Add the angles and set the total to 360.", "x + 2x + 3x + 90 = 360"], ["Simplify.", "6x + 90 = 360"], ["Solve, then substitute.", "x = 45: 45°, 90°, 135°, 90°"]]},
     "ido": {"q": "A quadrilateral has angles x, 2x, 3x and 90°. Find x and each angle.", "steps": ["6x + 90 = 360", "6x = 270, so x = 45", "45°, 90°, 135° and 90°"]},
     "wedo": {"q": "A quadrilateral has angles 2k, 2k, 3k + 10 and 3k − 10. Find k and each angle.", "steps": ["10k = 360", "k = 36", "72°, 72°, 118° and 98°"]}}],
   "cloze": {"text": "The angles in a triangle add up to {180}°. The base angles of an {isosceles} triangle are equal. The angles in a quadrilateral add up to {360}°.",
             "extra": ["90", "equilateral", "540"]},
   "mcqs": [
    {"q": "A triangle's angles are x, 2x and 3x. Find x.", "opts": ["30", "60", "90", "45"], "ans": "A",
     "why": ["✓ 6x = 180", "That's 2x, not x", "That's 3x, not x", "Counted 4x, not 6x"], "notes": ""},
    {"q": "Isosceles base angles are 2x + 10 and 3x − 5. Find x.", "opts": ["15", "40", "35", "5"], "ans": "A",
     "why": ["✓ 2x + 10 = 3x − 5, so x = 15", "That's the angle, not x", "Added them and used 180", "Combined 10 and − 5"], "notes": ""}],
   "miscons": [
    {"who": "Kai", "task": "The angles in a triangle are x, x and x + 30. Find x.",
     "lines": ["x + x + x + 30 = 180", "x + 30 = 180", "x = 150"], "wrong": 1,
     "why": "x + x + x is 3x, not x. With x = 150 the angles would add up to 480°.",
     "fix": ["3x + 30 = 180", "3x = 150", "x = 50: 50°, 50°, 80°"],
     "graph": trid(50, 50, ["x", "x", "x + 30"], eqs=(1, 2)), "notes": "Check: 50 + 50 + 80 = 180 ✓"}],
   "activity": {"title": "Triangles and quadrilaterals", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. A triangle has angles x, x and 80°. Find x.", "a": "50"},
       {"q": "A triangle has angles x, 2x and 3x. Find x.", "a": "30"},
       {"q": "A triangle has angles x + 10, x + 20 and 90°. Find x.", "a": "30"},
       {"q": "A quadrilateral has angles x, x, 100° and 100°. Find x.", "a": "80"},
       {"q": "An isosceles triangle has base angles 2x and 70°. Find x.", "a": "35"}],
     "yellow": [
       {"q": "A triangle has angles 2x + 10, 3x and x + 20. Find x.", "a": "25"},
       {"q": "An isosceles triangle has base angles 4x − 10 and 2x + 30. Find x.", "a": "20"},
       {"q": "A quadrilateral has angles x, 2x, 2x and 3x. Find the largest angle.", "a": "135°"},
       {"q": "A right-angled triangle has angles 90°, 2x and x + 15. Find x.", "a": "25"},
       {"q": "An isosceles triangle has base angles of x + 20 each and a third angle of 3x. Find the third angle.", "a": "84°"}],
     "red": [
       {"q": "An isosceles triangle has base angles 5x − 8 and 3x + 12. Find the third angle.", "a": "96°"},
       {"q": "A quadrilateral has angles 3x, 2(x + 15), 4x − 10 and x + 40. Find x.", "a": "30"},
       {"q": "In a triangle, one angle is twice the smallest, and the third angle is 20° more than the smallest. Find the smallest angle.", "a": "40°"},
       {"q": "A quadrilateral has angles 2x, 3x, 3x and 4x. Find the largest angle.", "a": "120°"},
       {"q": "An isosceles triangle has a top angle of 2x + 10. Each base angle is x + 25. Find the top angle.", "a": "70°"}]},
    "graph": {"tier": "green", **trid(50, 50, ["x", "x", "80°"], eqs=(1, 2))}},
   "problem": {"title": "Two ways to angle C",
    "context": "Triangle ABC has angle A = x + 15 and angle B = 2x. Side BC is carried on in a straight line to D. The outside angle ACD is 4x − 15.",
    "question": "(a) The triangle gives angle ACB = 165 − 3x. The straight line BCD gives angle ACB = □ − 4x. What goes in the box? (b) Set the two expressions equal and find x. (c) Find angle ACB.",
    "think": ["Angles on the straight line BCD add up to 180°: 180 − (4x − 15).", "Take 3x from both sides, then solve.", "Substitute x into 165 − 3x."],
    "graph": EX1,
    "answer": ["(a) 195, because 180 − (4x − 15) = 180 − 4x + 15.", "(b) 165 − 3x = 195 − 4x, so x = 30.", "(c) 165 − 90 = 75°. Check: 45 + 60 + 75 = 180 ✓ and 75 + 105 = 180 ✓"],
    "notes": "The outside angle (105°) equals the two inside angles at A and B added together (45° + 60°). That is always true."},
   "hinge": {"q": "A triangle's angles are x + 10, x + 20 and x + 30. Find x.", "opts": ["40", "60", "50", "30"], "ans": "A", "fs": "30",
    "why": ["✓ 3x + 60 = 180, so 3x = 120", "180 ÷ 3: ignored the numbers", "That's the angle x + 10, not x", "Took 90 from 180"], "notes": ""}}],
 "tiered": {
  "bronze": [
   item("LO1", "Two angles on a straight line are 2x + 10 and 3x + 20. Find x.", "x = 30",
        ["2x + 10 + 3x + 20 = 180", "5x + 30 = 180", "x = 30"],
        tw("Two angles on a straight line are x + 20 and 4x + 10. Find x.", "x = 30", ["5x + 30 = 180", "5x = 150", "x = 30"])),
   item("LO1", "Three angles at a point are 3x, 4x and 5x. Find x.", "x = 30",
        ["3x + 4x + 5x = 360", "12x = 360", "x = 30"],
        tw("Three angles at a point are 2x, 3x and 4x. Find x.", "x = 40", ["9x = 360", "x = 40", "80°, 120°, 160°"])),
   item("LO1", "Use the diagram. Find x and the angle.", "x = 30: 70°",
        ["Opposite angles are equal: 2x + 10 = 3x − 20", "30 = x", "2 × 30 + 10 = 70°"],
        tw("Vertically opposite angles are 5x − 10 and 3x + 30. Find x.", "x = 20", ["5x − 10 = 3x + 30", "2x = 40", "x = 20"]), graph=cross(70, ["2x + 10", "", "3x − 20", ""])),
   item("LO2", "A triangle has angles x, 3x and 2x + 30. Find x.", "x = 25",
        ["x + 3x + 2x + 30 = 180", "6x + 30 = 180", "x = 25"],
        tw("A triangle has angles x, 2x and x + 40. Find x.", "x = 35", ["4x + 40 = 180", "4x = 140", "x = 35"])),
   item("LO2", "An isosceles triangle has base angles x + 35 and 2x + 5. Find each base angle.", "65°",
        ["x + 35 = 2x + 5", "x = 30", "30 + 35 = 65°"],
        tw("An isosceles triangle has base angles 3x and x + 40. Find each base angle.", "60°", ["3x = x + 40", "x = 20", "60°"]))],
  "silver": [
   item("LO1", "Angles on a straight line are 3(x + 10) and 2x − 5. Find both angles.", "123° and 57°",
        ["3x + 30 + 2x − 5 = 180", "5x + 25 = 180, so x = 31", "123° and 57°"],
        tw("Angles on a straight line are 2(x + 5) and 3x − 10. Find both angles.", "82° and 98°", ["2x + 10 + 3x − 10 = 180", "5x = 180, x = 36", "82° and 98°"])),
   item("LO1", "Four angles at a point are x, 2x, x + 60 and 2x − 60. Find the largest angle.", "120°",
        ["x + 2x + x + 60 + 2x − 60 = 360", "6x = 360, so x = 60", "60°, 120°, 120°, 60°: largest 120°"],
        tw("Four angles at a point are x + 20, 2x, 3x − 20 and x + 10. Find the largest angle.", "130°", ["7x + 10 = 360", "x = 50", "70°, 100°, 130°, 60°"])),
   item("LO1", "Use the diagram. Two lines cross. Find all four angles.", "100°, 80°, 100°, 80°",
        ["Next to each other on a straight line: 5x − 25 + 3x + 5 = 180", "8x − 20 = 180, so x = 25", "100° and 80°, and their opposites"],
        tw("Two lines cross. Angles next to each other are 4x + 10 and 2x + 20. Find all four angles.", "110°, 70°, 110°, 70°", ["6x + 30 = 180", "x = 25", "110° and 70°"]), graph=cross(100, ["5x − 25", "3x + 5", "", ""])),
   item("LO2", "A quadrilateral has angles x + 10, 2x, 3x − 20 and 2x + 50. Find x.", "x = 40",
        ["8x + 40 = 360", "8x = 320", "x = 40"],
        tw("A quadrilateral has angles x, 2x + 10, 2x − 10 and 3x. Find x.", "x = 45", ["8x = 360", "x = 45", "45°, 100°, 80°, 135°"])),
   item("LO2", "An isosceles triangle has base angles 4x − 5 and 2x + 25. Find the third angle.", "70°",
        ["4x − 5 = 2x + 25, so x = 15", "Each base angle is 55°", "180 − 110 = 70°"],
        tw("An isosceles triangle has base angles 3x + 5 and x + 35. Find the third angle.", "80°", ["2x = 30, x = 15", "Each base angle is 50°", "180 − 100 = 80°"]))],
  "gold": [
   item("LO2", "In triangle ABC, angle A = x, angle B = 3x and angle C is 30° more than angle A. Find angle B.", "90°",
        ["x + 3x + x + 30 = 180", "5x = 150, so x = 30", "B = 3 × 30 = 90°"],
        tw("In triangle ABC, angle A = x, angle B = 2x + 10 and angle C = angle B. Find angle C.", "74°", ["x + 4x + 20 = 180", "5x = 160, x = 32", "C = 74°"])),
   item("LO2", "Use the diagram. BC is carried on to D. Angle A = 2x, angle B = x + 20 and angle ACD = 4x − 10. Find x.", "x = 30",
        ["The inside angle at C is 180 − (4x − 10) = 190 − 4x", "2x + x + 20 + 190 − 4x = 180", "210 − x = 180, so x = 30"],
        tw("BC is carried on to D. Angle A = x + 30, angle B = 2x and angle ACD = 4x − 5. Find x.", "x = 35", ["Outside angle = A + B: 3x + 30 = 4x − 5", "x = 35", "Check: 65 + 70 = 135 = 4 × 35 − 5 ✓"]), graph=extd(60, 50, ["2x", "x + 20", ""], "4x − 10")),
   item("LO1", "Four angles at a point: three are each x + 40 and the fourth is 2x. Find x.", "x = 48",
        ["3(x + 40) + 2x = 360", "5x + 120 = 360", "x = 48"],
        tw("Four angles at a point: three are each 2x + 10 and the fourth is 4x. Find x.", "x = 33", ["3(2x + 10) + 4x = 360", "10x + 30 = 360", "x = 33"])),
   item("LO2", "A kite has two equal angles of 3x each. Its other two angles are 2x and 4x. Find the equal angles.", "90°",
        ["3x + 3x + 2x + 4x = 360", "12x = 360, so x = 30", "3 × 30 = 90°"],
        tw("A kite has two equal angles of 5x each. Its other two angles are 2x and 3x. Find the equal angles.", "120°", ["15x = 360", "x = 24", "5 × 24 = 120°"])),
   item("LO2", "Leo says an isosceles triangle with base angles 3x + 4 and x + 20 has x = 12. Is he right? Find the third angle.", "No: x = 8, the base angles are 28° and the third angle is 124°",
        ["3x + 4 = x + 20", "2x = 16, so x = 8", "180 − 28 − 28 = 124°"],
        tw("Mia says an isosceles triangle with base angles 4x − 6 and 2x + 10 has x = 2. Is she right?", "No: x = 8, each base angle is 26°", ["4x − 6 = 2x + 10", "2x = 16, x = 8", "4 × 8 − 6 = 26°"]))]},
 "exitWritten": True,
 "exitA": [{"q": "Two angles on a straight line are 3x + 15 and x + 5. Find x.", "a": "x = 40"},
           {"q": "A triangle has angles x, 2x and x + 40. Find x.", "a": "x = 35"}],
 "exitB": [{"q": "Three angles at a point are 2x, 3x and 4x. Find x.", "a": "x = 40"},
           {"q": "An isosceles triangle has base angles 3x − 10 and x + 30. Find x.", "a": "x = 20"}],
 "plenary": {"q": "How do you know what to set the equation equal to?",
   "follow": "Next lesson: further forming and solving equations.",
   "graph": tbl(["you see", "equation"], [["straight line", "total = 180"], ["angles at a point", "total = 360"], ["vertically opposite", "one = the other"], ["triangle", "total = 180"], ["isosceles base angles", "one = the other"], ["quadrilateral", "total = 360"]]),
   "notes": "Every angle fact is an equation waiting to be written. Solve it, then substitute to answer the question asked: x, or an angle?"},
}
save(Ld, "u2-l7")
