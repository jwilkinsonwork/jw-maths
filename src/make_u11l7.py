# Builds u11-l7.json: Year 8 Unit 11 Lesson 7, Generalising the sum of interior angles of polygons
import sys, math; sys.path.insert(0, "/home/claude/web/u11lib")
from common import *
from kw import KW

BLUE = "#3E7BFA"
def base(n, r=1):
    """Regular n-gon with side 0 (P0 → P1) flat along the bottom."""
    return reg(n, r, rot=270 - 180 / n)
def split(P, how, **o):
    """Polygon split into triangles: 'vertex' (diagonals from P0), 'inside' (from the centre), 'side' (from the middle of side 0)."""
    n = len(P)
    if how == "vertex":
        return pp(P, diags=[[0, k] for k in range(2, n - 1)], hlv=[0], **o)
    if how == "inside":
        c = [round(sum(p[0] for p in P) / n, 4), round(sum(p[1] for p in P) / n, 4)]
        return pp(P, extra=[{"a": c, "b": p, "c": BLUE, "dash": True} for p in P], texts=[{"at": c, "t": "●", "c": "#F2B33D"}], dots=True, **o)
    m = [round((P[0][0] + P[1][0]) / 2, 4), round((P[0][1] + P[1][1]) / 2, 4)]
    return pp(P, extra=[{"a": m, "b": P[k], "c": BLUE, "dash": True} for k in range(2, n)], texts=[{"at": m, "t": "●", "c": "#F2B33D"}], dots=True, **o)
def one(panel):
    d = dict(panel); pts = d.pop("pts"); d.pop("cap", None); return poly(pts, **d)

def star(k, r=0.5, R=1):
    """k-pointed star: outer points (radius R) and inner corners (radius r), first point at the top."""
    P = []
    for i in range(2 * k):
        a = math.radians(90 + 180 * i / k); rr = R if i % 2 == 0 else r
        P.append([round(rr * math.cos(a), 4), round(rr * math.sin(a), 4)])
    return P
def tip(k, r):
    P = star(k, r); o, a, b = P[0], P[-1], P[1]
    u = math.atan2(a[1] - o[1], a[0] - o[0]); v = math.atan2(b[1] - o[1], b[0] - o[0])
    return abs(math.degrees(u - v)) % 360
def star_tip(k, t):
    lo, hi = 0.01, 0.99
    for _ in range(60):
        mid = (lo + hi) / 2
        if tip(k, mid) < t: lo = mid
        else: hi = mid
    return star(k, (lo + hi) / 2)
def crown(k, h=2.4, d=1.2):
    """Crown with k points: base, then tips and dips across the top. 2k + 1 sides."""
    w = 2 * (k - 1); P = [[0, 0], [w, 0]]
    for i in range(2 * k - 1):
        x = w - i; P.append([x, h if i % 2 == 0 else d])
    return P
def stairs(s):
    """Staircase with s steps: 2s + 2 sides."""
    P = [[0, 0], [s, 0]]
    for i in range(1, s + 1): P += [[s - i + 1, i], [s - i, i]]
    return P[:-1] + [[0, s]] if P[-1] != [0, s] else P
PLUS = [[1, 0], [2, 0], [2, 1], [3, 1], [3, 2], [2, 2], [2, 3], [1, 3], [1, 2], [0, 2], [0, 1], [1, 1]]
EEE = [[0, 0], [3, 0], [3, 1], [1, 1], [1, 2], [2, 2], [2, 3], [1, 3], [1, 4], [3, 4], [3, 5], [0, 5]]
assert len(stairs(3)) == 8 and len(stairs(4)) == 10 and len(crown(3)) == 7 and len(crown(4)) == 9

HEPT = base(7)
ACT1 = one(split(HEPT, "inside"))
ACT2 = polys([pp(star(5, 0.45)), pp(crown(3)), pp(stairs(3)), pp(PLUS)], cols=2, pa=1.2)
HEX = base(6)
THREE = polys([split(HEX, "vertex", cap="4 × 180 = 720°"), split(HEX, "inside", cap="6 × 180 − 360 = 720°"), split(HEX, "side", cap="5 × 180 − 180 = 720°")], cols=3, pa=1.1)
IRR7 = [[0, 0], [3, -0.4], [4.4, 1.2], [3.8, 3], [2, 3.8], [0.2, 3.2], [-0.8, 1.5]]
IRR6 = [[0, 0], [3.4, 0], [4.2, 1.8], [3, 3.4], [0.6, 3.6], [-0.6, 1.8]]
STAR8 = star_tip(8, 45)

Ld = {
 "id": "U11-L7", "unit": "Year 8 · Angles in polygons", "title": "Generalising the sum of interior angles of polygons",
 "objectives": [
  {"n": "1", "short": "Other methods", "head": "Different ways to split",
   "text": "I can find the angle sum of a polygon by splitting it from a point inside or from a point on a side, and show with algebra that every method agrees.",
   "pos": "Be able to find the sum of interior angles of polygons from alternate methods; understand how algebra can be used to generalise the sum of interior angles of polygons", "cycle": "Part 1"},
  {"n": "2", "short": "Unusual shapes", "head": "Unconventional polygons",
   "text": "I can find the angle sum of unusual polygons, such as stars and crowns, and write a rule for a pattern of shapes.",
   "pos": "Be able to find the sum of interior angles of unconventional polygons", "cycle": "Part 2"}],
 "timing": TIMING("split polygons in different ways", "find angle sums of unusual polygons"), "pace": PACE,
 "resources": "Exit ticket B slips.",
 "prereq": [
  {"title": "Angle sum", "remind": "(n − 2) × 180°, from n − 2 internal triangles.", "eg": "a hexagon: 720°"},
  {"title": "Angles round a point", "remind": "They add up to 360°.", "eg": "six angles of 60° round a point"},
  {"title": "Angles on a straight line", "remind": "They add up to 180°.", "eg": "70° and 110°"}],
 "explore": {"title": "split three ways",
  "intro": "Choose a polygon and a way to split it into triangles. The panel adds up the triangles' angles and shows what to take off.",
  "prompts": ["Do all three methods give the same angle sum?", "Why take off 360° when the point is inside?", "Why take off 180° when the point is on a side?", "Can you write each method using n?"]},
 "keywords": [KW["angle sum"], KW["concave"], KW["reflex angle"]],
 "doNow": [
  {"tag": "YESTERDAY · U11 L6 Sides, internal triangles and interior angles", "q": "A polygon's angle sum is 1800°. How many sides does it have?", "a": "12"},
  {"tag": "LAST WEEK · U11 L3 Interior angles 2", "q": "A diagonal splits a 110° interior angle of a quadrilateral into 45° and x. Find x.", "a": "65°"},
  {"tag": "LAST MONTH · U9 L11 Averages from charts and tables", "q": "A table shows 0 goals: 2 matches, 1 goal: 4 matches, 2 goals: 3 matches, 3 goals: 1 match. Find the mean number of goals per match.", "a": "1.3"},
  {"tag": "LAST YEAR · Y7 U12 L7 Enlargements", "q": "A 3 cm by 5 cm rectangle is enlarged by scale factor 2. What is the perimeter of the new rectangle?", "a": "32 cm"}],
 "work": {"dn0": True, "dn2": True},
 "cycles": [
  {"short": "Other methods", "title": "Different ways to split", "los": "Objective 1", "sectionAnim": "split",
   "concept": {"title": "Three ways to split",
    "points": ["From one vertex: n − 2 triangles, and all their angles are interior angles: (n − 2) × 180.",
               "From a point inside: n triangles. The 360° round the point isn't part of the polygon's angles, so take it off: 180n − 360.",
               "From a point on a side: n − 1 triangles. The 180° on the straight line isn't a corner, so take it off: 180(n − 1) − 180 = 180n − 360."],
    "key": "Every method gives 180n − 360, which is the same as (n − 2) × 180.",
    "graph": THREE,
    "notes": "Same hexagon, three splits, one answer."},
   "pairs": [
    {"change": "a point inside.",
     "method": {"title": "Split from a point inside", "steps": [["Join the point to every vertex. Count the triangles.", "6 triangles"], ["Add up all their angles.", "6 × 180 = 1080"], ["Take off the 360° round the point.", "1080 − 360 = 720°"]]},
     "ido": {"q": "A hexagon is split into triangles from a point inside. Use this to find its angle sum.", "steps": ["6", "1080", "720°"], "graph": one(split(HEX, "inside"))},
     "wedo": {"q": "An octagon is split into triangles from a point inside. Use this to find its angle sum.", "steps": ["8", "1440", "1080°"], "graph": one(split(base(8), "inside"))}},
    {"change": "a point on a side.",
     "method": {"title": "Split from a point on a side", "steps": [["Join the point to every vertex it isn't next to. Count the triangles.", "4 triangles"], ["Add up all their angles.", "4 × 180 = 720"], ["Take off the 180° on the straight line.", "720 − 180 = 540°"]]},
     "ido": {"q": "A pentagon is split into triangles from a point on one side. Use this to find its angle sum.", "steps": ["4", "720", "540°"], "graph": one(split(base(5), "side"))},
     "wedo": {"q": "A heptagon is split into triangles from a point on one side. Use this to find its angle sum.", "steps": ["6", "1080", "900°"], "graph": one(split(HEPT, "side"))}},
    {"change": "algebra.",
     "method": {"title": "Generalise with algebra", "steps": [["Write the number of triangles using n.", "n triangles"], ["Write their total.", "180n"], ["Take off what isn't an interior angle. Compare with (n − 2) × 180.", "180n − 360 ✓"]]},
     "ido": {"q": "Use the point-inside method to write the angle sum of a polygon with n sides. Show it matches (n − 2) × 180.", "steps": ["n", "180n", "180n − 360 = 180(n − 2)"], "graph": one(split(IRR7, "inside"))},
     "wedo": {"q": "Use the point-on-a-side method to write the angle sum of a polygon with n sides. Show it matches (n − 2) × 180.", "steps": ["n − 1", "180(n − 1) = 180n − 180", "180n − 180 − 180 = 180n − 360 ✓"], "graph": one(split(IRR6, "side"))}}],
   "cloze": {"text": "From a point inside, a polygon with n sides splits into {n} triangles: take off {360}° for the angles round the point. From a point on a side, it splits into n − {1} triangles: take off {180}°. Every method gives 180n − 360.",
             "extra": ["90", "2", "720"]},
   "mcqs": [
    {"q": "A polygon is split from a point inside into 9 triangles. What is its angle sum?", "opts": ["1260°", "1620°", "1440°", "1080°"], "ans": "A",
     "why": ["✓ 1620 − 360", "Forgot to take off the 360°", "Took off 180", "Took off 540"], "notes": "B is Ella's mistake."},
    {"q": "Which expression is the same as (n − 2) × 180?", "opts": ["180n − 360", "180n − 2", "180n − 180", "n − 360"], "ans": "A",
     "why": ["✓ 180 × n − 180 × 2", "Only multiplied the n", "180 × 1, not 180 × 2", "Didn't multiply the n"], "notes": ""}],
   "miscons": [
    {"who": "Ella", "task": "A hexagon is split from a point inside. Find its angle sum.",
     "lines": ["6 triangles meet at the point", "6 × 180 = 1080", "so the hexagon's angle sum is 1080°"], "wrong": 2,
     "why": "The angles round the point in the middle are part of the triangles but not interior angles of the hexagon. They add up to 360°, so take them off.",
     "fix": ["6 triangles meet at the point", "6 × 180 = 1080", "1080 − 360 = 720°"],
     "graph": one(split(HEX, "inside")), "notes": "Check: from one vertex, 4 × 180 = 720°."}],
   "activity": {"title": "Different ways to split", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. The heptagon is split from a point inside. How many triangles are there?", "a": "7"},
       {"q": "Use the diagram. What do the angles of all the triangles add up to?", "a": "1260°"},
       {"q": "Use the diagram. What do the angles round the point in the middle add up to?", "a": "360°"}],
     "yellow": [
       {"q": "Use the diagram. Use this method to find the heptagon's angle sum.", "a": "900°"},
       {"q": "A nonagon is split from a point on one side. How many triangles are made?", "a": "8"},
       {"q": "A decagon is split from a point on one side. What do the angles of all the triangles add up to?", "a": "1620°"}],
     "red": [
       {"q": "A polygon is split from a point inside into 15 triangles. What is its angle sum?", "a": "2340°"},
       {"q": "A polygon is split from a point on a side into 11 triangles. How many sides does it have?", "a": "12"},
       {"q": "Which expression gives the angle sum of a polygon with n sides, using the point-inside method?", "a": "180n − 360"}]},
    "graph": {"tier": "green", **ACT1}},
   "hinge": {"q": "An octagon is split from a point inside into 8 triangles. What is its angle sum?", "opts": ["1080°", "1440°", "1260°", "720°"], "ans": "A", "fs": "26",
    "why": ["✓ 1440 − 360", "Ella's mistake: forgot the 360°", "Took off 180", "a guess"], "notes": "B: didn't take off the angles round the point."}},
  {"short": "Unusual shapes", "title": "Unconventional polygons", "los": "Objective 2", "sectionAnim": "stars",
   "concept": {"title": "The rule works for every polygon",
    "points": ["(n − 2) × 180 works for any polygon: regular or irregular, convex or concave.",
               "In a concave shape, count every corner, including the ones that point inwards (the reflex angles).",
               "A star with 5 points has 10 corners: 5 points and 5 inner corners. So its angle sum is 8 × 180 = 1440°."],
    "key": "Count every corner, then (n − 2) × 180.",
    "graph": polys([pp(star(5, 0.45), cap="10 sides: 1440°"), pp(crown(3), cap="7 sides: 900°"), pp(stairs(3), cap="8 sides: 1080°")], cols=3, pa=1.1),
    "notes": "The inner corners of the star are reflex angles: they still count."},
   "pairs": [
    {"change": "a star.",
     "method": {"title": "Count every corner", "steps": [["Count the points and the inner corners.", "5 + 5 = 10"], ["Internal triangles: n − 2.", "8"], ["Angle sum.", "8 × 180 = 1440°"]]},
     "ido": {"q": "Find the angle sum of a star with 5 points.", "steps": ["10", "8", "1440°"], "graph": poly(star(5, 0.45), dots=True)},
     "wedo": {"q": "Find the angle sum of a star with 6 points.", "steps": ["12", "10", "1800°"], "graph": poly(star(6, 0.55), dots=True)}},
    {"change": "a concave shape.",
     "method": {"title": "Concave shapes", "steps": [["Trace the outline and count the corners.", "7"], ["The rule still works for concave shapes.", "(7 − 2) × 180"], ["Angle sum.", "900°"]]},
     "ido": {"q": "Find the angle sum of the crown shape.", "steps": ["7", "5 × 180", "900°"], "graph": poly(crown(3), dots=True)},
     "wedo": {"q": "Find the angle sum of the staircase shape.", "steps": ["8", "6 × 180", "1080°"], "graph": poly(stairs(3), dots=True)}},
    {"change": "a pattern of shapes.",
     "method": {"title": "Generalise a pattern", "steps": [["Count the sides for a few cases.", "3 points: 7, 4 points: 9"], ["Write the sides using k.", "2k + 1"], ["Angle sum: (sides − 2) × 180.", "(2k − 1) × 180"]]},
     "ido": {"q": "A crown has k points. Write its angle sum using k.", "steps": ["7, 9, 11", "2k + 1", "(2k − 1) × 180"], "graph": polys([pp(crown(3), cap="3 points"), pp(crown(4), cap="4 points"), pp(crown(5), cap="5 points")], cols=1, pa=3.2)},
     "wedo": {"q": "A star has k points. Write its angle sum using k.", "steps": ["8, 10, 12", "2k", "(2k − 2) × 180 = 360k − 360"], "graph": polys([pp(star(4, 0.4), cap="4 points"), pp(star(5, 0.45), cap="5 points"), pp(star(6, 0.55), cap="6 points")], cols=3, pa=0.85)}}],
   "cloze": {"text": "The rule (n − 2) × 180 works for {every} polygon, even {concave} ones. Count every {corner}, including the inner ones. A star with k points has {2k} sides.",
             "extra": ["regular", "k + 2", "diagonal"]},
   "mcqs": [
    {"q": "How many sides does a star with 6 points have?", "opts": ["12", "6", "10", "18"], "ans": "A",
     "why": ["✓ 6 points + 6 inner corners", "Only the points", "a guess", "Three per point"], "notes": ""},
    {"q": "A crown shape has 9 sides. What is its angle sum?", "opts": ["1260°", "1620°", "1440°", "900°"], "ans": "A",
     "why": ["✓ 7 × 180", "9 × 180: forgot − 2", "8 × 180", "a guess"], "notes": ""}],
   "miscons": [
    {"who": "Max", "task": "Find the angle sum of a star with 5 points.",
     "lines": ["a star with 5 points has 5 corners", "(5 − 2) × 180", "so its angle sum is 540°"], "wrong": 0,
     "why": "The inner corners count too. They point inwards (reflex angles), but they are still vertices. The star has 10 corners.",
     "fix": ["5 points + 5 inner corners = 10 corners", "(10 − 2) × 180", "so its angle sum is 1440°"],
     "graph": poly(star(5, 0.45), dots=True), "notes": "Put a dot on every corner before counting."}],
   "activity": {"title": "Unconventional polygons", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. How many sides does shape B, the crown, have?", "a": "7"},
       {"q": "Use the diagram. What is the angle sum of shape B?", "a": "900°"},
       {"q": "Use the diagram. How many sides does shape A, the star, have?", "a": "10"}],
     "yellow": [
       {"q": "Use the diagram. What is the angle sum of shape C, the staircase?", "a": "1080°"},
       {"q": "Use the diagram. What is the angle sum of shape D, the plus sign?", "a": "1800°"},
       {"q": "A star has 7 points. What is its angle sum?", "a": "2160°"}],
     "red": [
       {"q": "A staircase shape like C has 10 steps. What is its angle sum?", "a": "3600°"},
       {"q": "A star has an angle sum of 3240°. How many points does it have?", "a": "10"},
       {"q": "Which expression gives the angle sum of a star with k points?", "a": "360k − 360"}]},
    "graph": {"tier": "green", **ACT2}},
   "problem": {"title": "The star badge",
    "context": "A badge is a star with 8 points. Every point has an angle of 45°, and all the inner corners are equal.",
    "question": "(a) How many sides does the star have? (b) What is its angle sum? (c) Find the size of one inner corner.",
    "think": ["Points and inner corners.", "(n − 2) × 180.", "Take off the 8 points, then share what's left between the 8 inner corners."],
    "graph": poly(STAR8, angs=[{"at": 0, "r": 1.0}, {"at": 1, "t": "?"}], texts=[{"at": [0, 1.16], "t": "45°", "c": "#E5484D"}], extra=[{"a": [0, 1.3], "b": [0, 1.3], "c": "transparent"}], dots=True),
    "answer": ["(a) 16.", "(b) 14 × 180 = 2520°.", "(c) 2520 − 8 × 45 = 2160; 2160 ÷ 8 = 270°."],
    "notes": "Each inner corner is a reflex angle: 270°."},
   "hinge": {"q": "What is the angle sum of a star with 4 points?", "opts": ["1080°", "360°", "720°", "1440°"], "ans": "A", "fs": "26",
    "why": ["✓ 8 sides", "Max's mistake: only 4 corners", "a guess", "10 sides"], "notes": "B: counted only the points."}}],
 "tiered": {
  "bronze": [["LO1", "Shapes 1: each polygon is split from a point inside. Find each angle sum.", "A 540°, B 720°, C 900°, D 1080°"],
             ["LO1", "A decagon is split from a point inside. How many triangles are there? What is its angle sum?", "10; 1440°"],
             ["LO2", "Shapes 2: how many sides does each shape have?", "A 12, B 12, C 9, D 10"],
             ["LO2", "Shapes 2: find each angle sum.", "A 1800°, B 1800°, C 1260°, D 1440°"],
             ["LO1", "A hexagon is split from a point on one side. How many triangles are made?", "5"]],
  "silver": [["LO1", "Use the point-on-a-side method to find the angle sum of a 12-sided polygon.", "11 × 180 − 180 = 1800°"],
             ["LO1", "Explain why you take off 360° in the point-inside method.", "The angles round the point aren't interior angles"],
             ["LO2", "A star has 8 points. Find its angle sum.", "2520°"],
             ["LO2", "A staircase shape has 5 steps. Find its angle sum.", "12 sides: 1800°"],
             ["LO1", "Show that 180(n − 1) − 180 = 180(n − 2).", "Both are 180n − 360"]],
  "gold": [["LO2", "A staircase has s steps. Show its angle sum is 360s.", "2s + 2 sides; 2s × 180"],
           ["LO2", "A star's angle sum is 3960°. How many points does it have?", "12"],
           ["LO1", "A polygon is split from a point inside. The triangles' angles add up to 3600°. What is its angle sum?", "3240°"],
           ["LO2", "A star with 6 points has tips of 60°, and all its inner corners are equal. Find one inner corner.", "240°"],
           ["LO1", "Write the angle sum of a polygon with n + 3 sides using n.", "180n + 180"]]},
 "exitA": [{"q": "A nonagon is split into triangles from a point inside. Use this method to find its angle sum.", "a": "1260°"},
           {"q": "A star has 7 points. What is its angle sum?", "a": "2160°"}],
 "exitB": [{"q": "An 11-sided polygon is split into triangles from a point inside. Use this method to find its angle sum.", "a": "1620°"},
           {"q": "A star has 9 points. What is its angle sum?", "a": "2880°"}],
 "plenary": {"q": "Which way of splitting a polygon do you prefer? Why do all three give the same answer?",
   "follow": "Next lesson: finding missing angles in polygons.",
   "graph": THREE,
   "notes": "Each method adds up some triangles, then takes off any angles that aren't corners of the polygon."},
}
save(Ld, "u11-l7")
print(len(STAR8), round(tip(8, math.hypot(*STAR8[1])), 2), len(PLUS), len(EEE))
