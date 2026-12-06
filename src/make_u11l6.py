# Builds u11-l6.json: Year 8 Unit 11 Lesson 6, Sides, internal triangles and interior angles
import sys, math; sys.path.insert(0, "/home/claude/web/u11lib")
from common import *
from kw import KW

def regedge(n, p0, p1):
    """Regular n-gon on the edge p0 → p1, turning left (anticlockwise)."""
    P = [list(p0), list(p1)]; a = math.atan2(p1[1] - p0[1], p1[0] - p0[0])
    for _ in range(n - 2):
        a += 2 * math.pi / n; q = P[-1]; P.append([round(q[0] + math.cos(a), 4), round(q[1] + math.sin(a), 4)])
    return P
def join(n, m):
    """Regular n-gon below and regular m-gon above the shared edge (0,0)-(1,0). Returns (outline, shared edge, straight-angle count)."""
    A = regedge(n, (1, 0), (0, 0)); B = regedge(m, (0, 0), (1, 0))
    out = [A[1]] + A[2:] + [A[0]] + B[2:]
    def ang(P, i):
        p, a, b = P[i], P[i - 1], P[(i + 1) % len(P)]
        t = math.degrees(math.atan2(a[1] - p[1], a[0] - p[0]) - math.atan2(b[1] - p[1], b[0] - p[0])) % 360
        return t
    keep = [p for i, p in enumerate(out) if abs(ang(out, i) - 180) > 0.5]
    return keep, len(out) - len(keep)
SQPENT, _ = join(4, 5)
ACT2 = poly(SQPENT, extra=[{"a": [0, 0], "b": [1, 0], "dash": True}], dots=True)
SQ = [[0, 0], [1, 0], [1, 1], [0, 1]]
def rects(cells):
    """Outline of a polyomino from unit cells (simple cases), plus the inner dashed edges."""
    edges = {}
    for (x, y) in cells:
        for e in [((x, y), (x + 1, y)), ((x + 1, y), (x + 1, y + 1)), ((x + 1, y + 1), (x, y + 1)), ((x, y + 1), (x, y))]:
            k = tuple(sorted(e)); edges[k] = edges.get(k, 0) + 1
    bnd = [e for e in [((x, y), (x + 1, y)) for (x, y) in cells] + [((x + 1, y), (x + 1, y + 1)) for (x, y) in cells] + [((x + 1, y + 1), (x, y + 1)) for (x, y) in cells] + [((x, y + 1), (x, y)) for (x, y) in cells] if edges[tuple(sorted(e))] == 1]
    nxt = {a: b for a, b in bnd}; start = bnd[0][0]; pts = [start]; cur = nxt[start]
    while cur != start: pts.append(cur); cur = nxt[cur]
    # drop straight vertices
    def straight(i):
        a, p, b = pts[i - 1], pts[i], pts[(i + 1) % len(pts)]
        return (p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0]) == 0
    outl = [list(p) for i, p in enumerate(pts) if not straight(i)]
    inner = [{"a": list(k[0]), "b": list(k[1]), "dash": True} for k, v in edges.items() if v == 2]
    return outl, inner
L3, L3i = rects([(0, 0), (1, 0), (0, 1)])
T4, T4i = rects([(0, 1), (1, 1), (2, 1), (1, 0)])
R2, R2i = rects([(0, 0), (1, 0)])
HOUSE = [[0, 0], [1, 0], [1, 1], [0.5, 1 + 3 ** 0.5 / 2], [0, 1]]
ARROW = [[0, 1], [5, 1], [5, 0], [7, 2], [5, 4], [5, 3], [0, 3]]
TRAP3 = [[0, 0], [2, 0], [1.5, 3 ** 0.5 / 2], [0.5, 3 ** 0.5 / 2]]
TRAP3i = [{"a": [0.5, 3 ** 0.5 / 2], "b": [1, 0], "dash": True}, {"a": [1, 0], "b": [1.5, 3 ** 0.5 / 2], "dash": True}]
def rel_tab(rows, wide=2.6):
    return tbl(["Sides", "Diagonals from one vertex", "Internal triangles", "Angle sum (°)"], rows, widths=[1.3, 2.4, 2.1, 1.9], wide=wide)
ACT1 = rel_tab([[5, 2, 3, 540], [8, "?", "?", "?"], ["?", "?", 9, "?"], ["?", 10, "?", "?"]])
SP, _ = join(4, 5)
HEXTRI, _ = join(6, 3)

Ld = {
 "id": "U11-L6", "unit": "Year 8 · Angles in polygons", "title": "Sides, internal triangles and interior angles",
 "objectives": [
  {"n": "1", "short": "Connect", "head": "Sides, triangles and angle sums",
   "text": "I can move between the number of sides, the number of internal triangles and the angle sum, in either direction.",
   "pos": "Understand that the number of sides of a polygon, the number of 'internal triangles' and the sum of the interior angles are all related", "cycle": "Part 1"},
  {"n": "2", "short": "Compound shapes", "head": "Compound polygons",
   "text": "I can find the angle sum of a polygon made by joining shapes, and spot when straight angles change the answer.",
   "pos": "Be able to find the sum of different compound polygons; experience making conjectures and generalising", "cycle": "Part 2"}],
 "timing": TIMING("connect sides, triangles and angle sums", "find angle sums of compound polygons"), "pace": PACE,
 "resources": "Exit ticket B slips. Squares and triangles cut-outs (optional).",
 "prereq": [
  {"title": "Internal triangles", "remind": "n sides → n − 2 triangles.", "eg": "a heptagon: 5"},
  {"title": "Angle sum", "remind": "(n − 2) × 180°.", "eg": "a heptagon: 900°"},
  {"title": "Angles on a straight line", "remind": "They add up to 180°.", "eg": "a 'corner' of 180° is just a straight side"}],
 "explore": {"title": "join two shapes",
  "intro": "Choose two regular shapes to join along a side. The panel counts the sides of the new shape, and compares its angle sum with the two angle sums added together.",
  "prompts": ["When does adding the two angle sums give the right answer?", "Join two squares. Why is the answer 360° less?", "Which pairs make a straight angle where they meet?", "Can you predict the number of sides before you join them?"]},
 "keywords": [KW["angle sum"], KW["polygon"], KW["interior angle"]],
 "doNow": [
  {"tag": "YESTERDAY · U11 L5 Sum of interior angles of a polygon", "q": "An arrowhead has angles of 30°, 50° and 30°. Find its reflex angle.", "a": "250°"},
  {"tag": "LAST WEEK · U11 L2 Interior angles 1", "q": "A triangle's angles are in the ratio 2 : 3 : 4. Find the largest angle.", "a": "80°"},
  {"tag": "LAST MONTH · U9 L10 Changing mean, median, mode and range", "q": "Some data has a range of 6. Every value has 10 added to it. What is the new range?", "a": "6"},
  {"tag": "LAST YEAR · Y7 U12 L6 Combining translations and reflections", "q": "The point (1, 4) is translated 3 right, then reflected in the x-axis. Where does it end up?", "a": "(4, −4)"}],
 "work": {"dn1": True, "dn2": True},
 "cycles": [
  {"short": "Connect", "title": "Sides, triangles and angle sums", "los": "Objective 1", "sectionAnim": "chain",
   "concept": {"title": "One chain, both directions",
    "points": ["Sides → internal triangles: take away 2. Triangles → angle sum: multiply by 180. Diagonals from one vertex: sides − 3.",
               "Going backwards: angle sum ÷ 180 gives the triangles; add 2 to get the sides.",
               "An angle sum must be a multiple of 180°. If dividing by 180 doesn't give a whole number, no polygon has that angle sum."],
    "key": "sides −2→ triangles ×180→ angle sum; and back again.",
    "graph": rel_tab([[5, 2, 3, 540], [6, 3, 4, 720], [7, 4, 5, 900], [8, 5, 6, 1080], ["n", "n − 3", "n − 2", "(n − 2) × 180"]]),
    "notes": "Go along the rows both ways."},
   "pairs": [
    {"change": "a bigger angle sum.",
     "method": {"title": "From angle sum to sides", "steps": [["Divide the angle sum by 180.", "1260 ÷ 180 = 7"], ["That's the number of triangles.", "7 triangles"], ["Add 2 for the sides.", "9 sides"]]},
     "ido": {"q": "A polygon's angle sum is 1260°. How many sides does it have?", "steps": ["7", "7 triangles", "9"], "graph": rel_tab([["?", "?", "?", 1260]])},
     "wedo": {"q": "A polygon's angle sum is 1980°. How many sides does it have?", "steps": ["11", "11 triangles", "13"], "graph": rel_tab([["?", "?", "?", 1980]])}},
    {"change": "one that isn't possible.",
     "method": {"title": "Is it possible?", "steps": [["Divide by 180.", "2340 ÷ 180 = 13"], ["Is it a whole number?", "yes"], ["If so, add 2 for the sides.", "15 sides"]]},
     "ido": {"q": "Could a polygon have an angle sum of 2340°? If so, how many sides?", "steps": ["13", "yes", "15 sides"], "graph": rel_tab([["?", "?", "?", 2340]])},
     "wedo": {"q": "Could a polygon have an angle sum of 1500°? If so, how many sides?", "steps": ["8.33…", "no", "not possible"], "graph": rel_tab([["?", "?", "?", 1500]])}},
    {"change": "a bigger polygon.",
     "method": {"title": "The whole chain", "steps": [["Diagonals from one vertex: n − 3.", "10 − 3 = 7"], ["Internal triangles: n − 2.", "10 − 2 = 8"], ["Angle sum: triangles × 180.", "1440°"]]},
     "ido": {"q": "A decagon: find its diagonals from one vertex, its internal triangles and its angle sum.", "steps": ["7", "8", "1440°"], "graph": poly(reg(10), diags=[[0, k] for k in range(2, 9)], hlv=[0])},
     "wedo": {"q": "A 15-sided polygon: find its diagonals from one vertex, its internal triangles and its angle sum.", "steps": ["12", "13", "2340°"]}}],
   "cloze": {"text": "A polygon with n sides has n − {3} diagonals from one vertex, n − {2} internal triangles and an angle sum of (n − 2) × {180}°. An angle sum must be a {multiple} of 180.",
             "extra": ["360", "1", "factor"]},
   "mcqs": [
    {"q": "Which of these could be the angle sum of a polygon?", "opts": ["1260°", "1000°", "1100°", "1300°"], "ans": "A",
     "why": ["✓ 7 × 180", "5.55… × 180", "6.11… × 180", "7.22… × 180"], "notes": ""},
    {"q": "How many internal triangles does a 20-sided polygon have?", "opts": ["18", "20", "17", "22"], "ans": "A",
     "why": ["✓ 20 − 2", "One per side", "20 − 3: the diagonals", "Added 2"], "notes": "C: diagonals, not triangles."}],
   "miscons": [
    {"who": "Sam", "task": "A polygon's angle sum is 1260°. How many sides does it have?",
     "lines": ["1260 ÷ 180 = 7", "so it has 7 sides", "it's a heptagon"], "wrong": 1,
     "why": "1260 ÷ 180 gives the number of internal triangles, not sides. A polygon has 2 more sides than triangles.",
     "fix": ["1260 ÷ 180 = 7 triangles", "sides = 7 + 2 = 9", "it's a nonagon"],
     "graph": rel_tab([[5, 2, 3, 540], [6, 3, 4, 720], [7, 4, 5, 900]]), "notes": "Check: a heptagon has 900°, not 1260°."}],
   "activity": {"title": "Sides, triangles and angle sums", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the table. How many internal triangles does a polygon with 8 sides have?", "a": "6"},
       {"q": "Use the table. What is the angle sum of a polygon with 8 sides?", "a": "1080°"},
       {"q": "How many diagonals can be drawn from one vertex of an octagon?", "a": "5"}],
     "yellow": [
       {"q": "Use the table. A polygon has 9 internal triangles. How many sides does it have?", "a": "11"},
       {"q": "A polygon's angle sum is 1440°. How many sides does it have?", "a": "10"},
       {"q": "Use the table. A polygon has 10 diagonals from one vertex. What is its angle sum?", "a": "1980°"}],
     "red": [
       {"q": "Could a polygon have an angle sum of 1000°?", "a": "No: 1000 isn't a multiple of 180"},
       {"q": "A polygon's angle sum is 3240°. How many diagonals can be drawn from one vertex?", "a": "17"},
       {"q": "A polygon's angle sum is 1800° more than a triangle's. How many sides does it have?", "a": "13"}]},
    "graph": {"tier": "green", **ACT1}},
   "hinge": {"q": "A polygon's angle sum is 1440°. How many sides does it have?", "opts": ["10", "8", "12", "9"], "ans": "A", "fs": "26",
    "why": ["✓ 8 triangles + 2", "Stopped at the triangles", "Added 4", "Added 1"], "notes": "B is Sam's mistake."}},
  {"short": "Compound shapes", "title": "Compound polygons", "los": "Objective 2", "sectionAnim": "compound",
   "concept": {"title": "Joining shapes",
    "points": ["Join two polygons along a whole side and you get a new polygon. Count its sides to find its angle sum.",
               "If no straight angles are made where they join, the new angle sum is the two angle sums added: square + pentagon = 360 + 540 = 900°.",
               "If a join makes a straight line, that point isn't a corner any more: take off 180° for each one."],
    "key": "Count the sides of the new shape. Watch for straight lines.",
    "graph": polys([pp(SP, cap="7 sides: 900°"), pp(R2, cap="4 sides: 360°", extra=R2i)], cols=2, pa=1.2),
    "notes": "Square + pentagon: 360 + 540 = 900 ✓. Square + square: 360 + 360 = 720 ✗, the rectangle is 360°."},
   "pairs": [
    {"change": "different shapes.",
     "method": {"title": "Join along a side", "steps": [["Count the sides of the new shape.", "4 + 5 − 2 = 7"], ["Find its angle sum.", "5 × 180 = 900°"], ["Check: add the two angle sums.", "360 + 540 = 900 ✓"]]},
     "ido": {"q": "A square and a regular pentagon are joined along a side. Find the angle sum of the new shape.", "steps": ["7", "900°", "✓"], "graph": poly(SQPENT, extra=[{"a": [0, 0], "b": [1, 0], "dash": True}], dots=True)},
     "wedo": {"q": "An equilateral triangle and a square are joined along a side to make a house shape. Find the angle sum of the new shape.", "steps": ["5", "540°", "180 + 360 = 540 ✓"], "graph": poly(HOUSE, extra=[{"a": [0, 1], "b": [1, 1], "dash": True}], dots=True)}},
    {"change": "triangles in a row.",
     "method": {"title": "Watch for straight lines", "steps": [["Count the corners of the new shape.", "4: a rectangle"], ["Its angle sum.", "360°"], ["Why not 360 + 360? Two straight angles of 180°.", "720 − 360 = 360"]]},
     "ido": {"q": "Two squares are joined side by side. Find the angle sum of the new shape.", "steps": ["4", "360°", "two 180°s gone"], "graph": poly(R2, extra=R2i, dots=True)},
     "wedo": {"q": "Three equilateral triangles are joined in a row. Find the angle sum of the new shape.", "steps": ["4: a trapezium", "360°", "540 − 180"], "graph": poly(TRAP3, extra=TRAP3i, dots=True)}},
    {"change": "four squares.",
     "method": {"title": "Compound shapes", "steps": [["Trace the outline and count the corners.", "6"], ["Angle sum from the number of sides.", "4 × 180"], ["That's the answer.", "720°"]]},
     "ido": {"q": "Three squares make an L shape. Find its angle sum.", "steps": ["6", "4 × 180", "720°"], "graph": poly(L3, extra=L3i, dots=True)},
     "wedo": {"q": "Four squares make a T shape. Find its angle sum.", "steps": ["8", "6 × 180", "1080°"], "graph": poly(T4, extra=T4i, dots=True)}}],
   "cloze": {"text": "To find the angle sum of a compound shape, count the {sides} of the new shape. If joining makes a {straight} line, that point isn't a {corner}, so take off 180°.",
             "extra": ["triangles", "reflex", "360"]},
   "mcqs": [
    {"q": "A square and an equilateral triangle are joined to make a house shape. What is its angle sum?", "opts": ["540°", "360°", "720°", "450°"], "ans": "A",
     "why": ["✓ 5 sides", "Just the square", "4 × 180", "a guess"], "notes": ""},
    {"q": "When does adding the two angle sums give the angle sum of the joined shape?", "opts": ["When no straight angles are made where they join", "Always", "Never", "Only for triangles"], "ans": "A",
     "why": ["✓", "Two squares: no", "Square + pentagon: yes", "Not only"], "notes": ""}],
   "miscons": [
    {"who": "Leo", "task": "Two squares are joined side by side. Find the angle sum.",
     "lines": ["each square's angles add to 360°", "360 + 360 = 720", "so the new shape's angles add to 720°"], "wrong": 2,
     "why": "Where the squares meet, two 90° angles make a straight line: those points aren't corners any more. The new shape is a rectangle, with 4 corners and 360°.",
     "fix": ["each square's angles add to 360°", "360 + 360 = 720", "but two straight angles of 180° aren't corners: 720 − 360 = 360°"],
     "graph": poly(R2, extra=R2i, dots=True), "notes": "Count the corners of the outline."}],
   "activity": {"title": "Compound polygons", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. A square and a regular pentagon are joined. How many sides does the new shape have?", "a": "7"},
       {"q": "Use the diagram. What is the angle sum of the new shape?", "a": "900°"},
       {"q": "What do a square's angles and a pentagon's angles add up to altogether?", "a": "900°"}],
     "yellow": [
       {"q": "Use the diagram. Find the interior angle of the new shape where the square and the pentagon meet (90° + 108°).", "a": "198°"},
       {"q": "Two squares are joined side by side to make a rectangle. What is its angle sum?", "a": "360°"},
       {"q": "A triangle and a hexagon are joined along a side, with no straight angles made. What is the angle sum of the new shape?", "a": "900°"}],
     "red": [
       {"q": "Three squares make an L shape. What is its angle sum?", "a": "720°"},
       {"q": "Four squares make a T shape. What is its angle sum?", "a": "1080°"},
       {"q": "Mo says joining two shapes always gives an angle sum equal to their two angle sums added. Is he right?", "a": "No: straight angles where they meet don't count"}]},
    "graph": {"tier": "green", **ACT2}},
   "problem": {"title": "The arrow sign",
    "context": "An arrow sign is a rectangle joined to a triangle.",
    "question": "(a) How many sides does the arrow have? (b) What is its angle sum? (c) Find one of the reflex angles where the rectangle meets the triangle.",
    "think": ["Trace the outline.", "(n − 2) × 180.", "A right angle inside the rectangle plus a straight line."],
    "graph": poly(ARROW, angs=[{"at": 1, "t": "?"}], dots=True),
    "answer": ["(a) 7.", "(b) 5 × 180 = 900°.", "(c) 270°."],
    "notes": "Check: the two triangle base angles + tip + two 270° + two 90° = 900."},
   "hinge": {"q": "Two squares are joined side by side. What is the angle sum of the new shape?", "opts": ["360°", "720°", "540°", "180°"], "ans": "A", "fs": "26",
    "why": ["✓ a rectangle", "Leo's mistake", "a guess", "One triangle"], "notes": "B: added the two angle sums."}}],
 "tiered": {
  "bronze": [["LO1", "Table 1: fill in the gaps.", "See the completed table"],
             ["LO1", "A polygon's angle sum is 900°. How many sides does it have?", "7"],
             ["LO2", "Shapes 2: how many sides does each shape have?", "A 6, B 8, C 5, D 7"],
             ["LO2", "Shapes 2: find each angle sum.", "A 720°, B 1080°, C 540°, D 900°"],
             ["LO1", "How many internal triangles does a 15-sided polygon have?", "13"]],
  "silver": [["LO1", "Could a polygon have an angle sum of 2000°? Explain.", "No: 2000 ÷ 180 isn't whole"],
             ["LO1", "A polygon's angle sum is 2520°. How many sides does it have?", "16"],
             ["LO2", "Two regular hexagons are joined along a side. Find the angle sum of the new shape.", "1440°"],
             ["LO2", "Explain why two squares joined side by side give 360°, not 720°.", "Two corners become straight lines"],
             ["LO1", "Write the angle sum of a polygon with d diagonals from one vertex.", "(d + 1) × 180"]],
  "gold": [["LO2", "Five squares are joined in a row. What is the angle sum of the new shape?", "360°"],
           ["LO1", "A polygon has an angle sum of S°. Write its number of sides in terms of S.", "S ÷ 180 + 2"],
           ["LO2", "Polygons with a and b sides are joined along a side with no straight angles. Show the angle sum is (a + b − 4) × 180.", "a + b − 2 sides"],
           ["LO1", "Two polygons' angle sums differ by 900°. How many more sides does one have?", "5"],
           ["LO2", "A regular hexagon and an equilateral triangle are joined along a side. Find the angle sum of the new shape.", "540°: two straight angles"]]},
 "exitA": [{"q": "A polygon's angle sum is 1620°. How many sides does it have?", "a": "11"},
           {"q": "A square and a regular hexagon are joined along a side, with no straight angles made. What is the angle sum of the new shape?", "a": "1080°"}],
 "exitB": [{"q": "A polygon's angle sum is 2160°. How many sides does it have?", "a": "14"},
           {"q": "An equilateral triangle and a regular octagon are joined along a side, with no straight angles made. What is the angle sum of the new shape?", "a": "1260°"}],
 "plenary": {"q": "How can you find the angle sum of any compound polygon? What do you need to watch out for?",
   "follow": "Next lesson: generalising the angle sum with algebra.",
   "graph": polys([pp(SP, cap="900°"), pp(R2, cap="360°", extra=R2i), pp(T4, cap="1080°", extra=T4i)], cols=3),
   "notes": "Count the sides of the outline; straight lines aren't corners."},
}
save(Ld, "u11-l6")
print(len(SQPENT), len(L3), len(T4), len(R2), len(HEXTRI))
