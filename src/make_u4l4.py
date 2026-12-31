# Builds u4-l4.json: Year 8 Unit 4 Lesson 4, Lattice points (lattice points in a region; writing inequalities for rectangles and given lattice points)
import sys; sys.path.insert(0, "/home/claude/web/u4lib")
from common import *
from kw import KW

def item(lo, q, a, ms, twin, graph=None):
    x = {"ms": ms, "twin": twin}
    if graph: x["graph"] = graph
    return [lo, q, a, x]
def tw(q, a, ms, graph=None):
    t = {"q": q, "a": a, "ms": ms}
    if graph: t["graph"] = graph
    return t

# ---------- checks ----------
def ints(a, sa, sb, b):
    """the integers v with a sa v sb b, e.g. ints(1, "≤", "<", 4) = [1, 2, 3]"""
    return [v for v in range(-30, 31) if (a <= v if sa == "≤" else a < v) and (v <= b if sb == "≤" else v < b)]
def lat(xs, ys): return [(x, y) for x in xs for y in ys]
def box(pts):
    """the smallest rectangle, edges included, round some points: (x from, x to, y from, y to)"""
    return min(p[0] for p in pts), max(p[0] for p in pts), min(p[1] for p in pts), max(p[1] for p in pts)
I = ints
assert (2 < 3 and not 3 < 3) and min(v for v in range(-9, 20) if 2 * v - 3 > 7) == 6 and 2 * 5 + 2 * (5 + 3) == 26                                  # Do Now
# cycle 1
assert 3 in I(1, "≤", "<", 4) and 2 in I(0, "<", "≤", 2) and 4 not in I(1, "≤", "<", 4)
assert lat(I(1, "≤", "<", 3), I(-1, "<", "≤", 1)) == [(1, 0), (1, 1), (2, 0), (2, 1)] and lat(I(-2, "<", "≤", 0), I(2, "≤", "<", 4)) == [(-1, 2), (-1, 3), (0, 2), (0, 3)]
assert len(I(-2, "≤", "≤", 2)) * len(I(0, "<", "<", 4)) == 15 and len(I(-3, "<", "<", 3)) * len(I(-1, "≤", "≤", 2)) == 20
assert len(I(1, "≤", "≤", 4)) * len(I(2, "≤", "≤", 3)) == 8 and len(I(0, "≤", "≤", 3)) * len(I(0, "≤", "≤", 2)) == 12
assert 3 not in I(0, "<", "<", 2) and len(I(-1, "<", "≤", 2)) == 3 and lat(I(0, "≤", "≤", 1), I(1, "≤", "≤", 2)) == [(0, 1), (0, 2), (1, 1), (1, 2)] and 3 * 2 == 6
assert lat(I(2, "<", "<", 5), I(-1, "<", "<", 1)) == [(3, 0), (4, 0)] and len(I(-2, "≤", "<", 2)) * len(I(0, "≤", "≤", 3)) == 16 and len(I(0, "<", "<", 5)) * len(I(-3, "<", "≤", 0)) == 12
assert [p for p in [(2, 3), (3, 0), (1, 1), (0, 2)] if p[0] in I(0, "<", "≤", 3) and p[1] in I(0, "<", "<", 3)] == [(1, 1)] and 4 * 3 - 2 * 1 == 10
assert len(I(-3, "<", "≤", 3)) * len(I(-2, "≤", "<", 2)) == 24 and [k for k in range(0, 9) if 5 * len(I(0, "≤", "≤", k)) == 15] == [2] and 5 * 3 == 15
assert [a for a in range(1, 12) if len(I(0, "<", "<", a)) * 2 == 8] == [5] and len(I(2, "≤", "≤", 4)) ** 2 == 9
assert len(I(0, "<", "≤", 3)) * len(I(1, "≤", "<", 3)) == 6                                                                                               # hinge 1
# cycle 2
assert len(I(1, "≤", "≤", 4)) * len(I(-1, "≤", "≤", 2)) == 16 and I(1, "≤", "≤", 4) == I(0, "<", "<", 5) and I(-1, "≤", "≤", 2) == I(-2, "<", "<", 3)   # concept note
assert box([(1, 2), (4, -1), (3, 0)]) == (1, 4, -1, 2) and box([(-2, 3), (0, 1), (2, 4)]) == (-2, 2, 1, 4)
assert I(1, "≤", "≤", 3) == I(0, "<", "<", 4) and I(-3, "<", "<", 2) == I(-2, "≤", "≤", 1) and I(2, "≤", "≤", 5) == I(1, "<", "<", 6) and I(0, "<", "<", 4) == I(1, "≤", "≤", 3)
assert box([(0, 1), (3, 4), (2, 2)]) == (0, 3, 1, 4) and box([(-3, 2), (1, -2), (4, 0)]) == (-3, 4, -2, 2)
assert lat(I(-1, "≤", "≤", 0), I(2, "≤", "≤", 3)) == sorted([(-1, 2), (0, 2), (-1, 3), (0, 3)]) and I(-1, "≤", "≤", 2) == I(-2, "<", "<", 3) and I(0, "≤", "≤", 3) == I(-1, "<", "<", 4)
assert lat(I(1, "<", "<", 4), I(0, "<", "<", 3)) == [(2, 1), (2, 2), (3, 1), (3, 2)] and 4 - 3 == 1 and len(I(0, "≤", "≤", 2)) ** 2 == 9
assert lat(I(1, "<", "<", 4), I(1, "<", "<", 4)) == [(2, 2), (2, 3), (3, 2), (3, 3)]                                                                           # misconception
assert lat(I(0, "<", "<", 3), I(0, "<", "<", 3)) == [(1, 1), (1, 2), (2, 1), (2, 2)] and len(I(1, "≤", "≤", 3)) ** 2 == 9 and len(I(0, "≤", "≤", 2)) ** 2 == 9  # mcq
# problem: the orchard
assert len(I(0, "≤", "≤", 6)) * len(I(0, "≤", "≤", 4)) == 35 and 35 - len(I(0, "<", "<", 6)) * len(I(0, "<", "<", 4)) == 20 and I(0, "<", "<", 6) == I(1, "≤", "≤", 5) and I(0, "<", "<", 4) == I(1, "≤", "≤", 3)
# practice
assert len(I(1, "≤", "<", 5)) == 4 and len(I(-2, "<", "≤", 2)) == 4 and lat(I(1, "≤", "≤", 2), I(0, "<", "<", 2)) == [(1, 1), (2, 1)] and lat(I(-1, "≤", "<", 1), I(1, "≤", "≤", 2)) == [(-1, 1), (-1, 2), (0, 1), (0, 2)]
assert len(I(0, "≤", "≤", 2)) * len(I(0, "≤", "≤", 3)) == 12 and len(I(1, "≤", "≤", 4)) * len(I(-1, "≤", "≤", 0)) == 8
assert lat(I(0, "<", "<", 3), I(-2, "<", "<", 0)) == [(1, -1), (2, -1)] and lat(I(-3, "<", "≤", -1), I(1, "≤", "<", 3)) == [(-2, 1), (-2, 2), (-1, 1), (-1, 2)]
assert len(I(-2, "<", "≤", 3)) * len(I(-1, "≤", "<", 2)) == 15 and len(I(-4, "≤", "<", 0)) * len(I(0, "<", "≤", 5)) == 20
assert box([(-1, 3), (2, 0), (4, 2)]) == (-1, 4, 0, 3) and box([(0, -2), (3, 1), (-2, 0)]) == (-2, 3, -2, 1) and I(-2, "≤", "≤", 1) == I(-3, "<", "<", 2) and I(0, "<", "<", 5) == I(1, "≤", "≤", 4)
assert 5 * 3 - 3 * 1 == 12 and 5 * 4 - 3 * 2 == 14
assert [k for k in range(0, 12) if len(I(1, "≤", "≤", 6)) * len(I(0, "<", "≤", k)) == 24] == [4] and [k for k in range(0, 12) if len(I(-2, "<", "<", 3)) * len(I(0, "≤", "≤", k)) == 20] == [4]
assert len(I(-1, "≤", "≤", 2)) ** 2 == 16 and len(I(2, "≤", "≤", 6)) * len(I(0, "≤", "≤", 4)) == 25
assert len(I(3, "≤", "≤", 5)) * len(I(2, "≤", "≤", 4)) == 9 and len(I(0, "≤", "≤", 2)) * len(I(-1, "≤", "≤", 2)) == 12 and (5 - 1) ** 2 == 16 and 4 * 5 == 20
# exit tickets
assert len(I(0, "<", "≤", 2)) * len(I(-1, "≤", "≤", 1)) == 6 and lat(I(1, "≤", "<", 3), I(0, "<", "≤", 2)) == [(1, 1), (1, 2), (2, 1), (2, 2)] and box([(0, 3), (2, -1), (4, 1)]) == (0, 4, -1, 3)

LO_, HI_ = -5, 5
def rg(xa=None, xb=None, ya=None, yb=None, solid="", color="accent3"):
    """a shaded region inside the -5..5 grid: xa < x < xb, ya < y < yb (None: no limit); solid lists which edges are solid, e.g. "xa yb" """
    x1, x2, y1, y2 = xa if xa is not None else LO_, xb if xb is not None else HI_, ya if ya is not None else LO_, yb if yb is not None else HI_
    sg = []
    for name, v in (("xa", xa), ("xb", xb)):
        if v is not None: s = {"x1": v, "y1": LO_, "x2": v, "y2": HI_, "color": color}; sg.append(s if name in solid else {**s, "dash": True})
    for name, v in (("ya", ya), ("yb", yb)):
        if v is not None: s = {"x1": LO_, "y1": v, "x2": HI_, "y2": v, "color": color}; sg.append(s if name in solid else {**s, "dash": True})
    return {"polys": [{"pts": [[x1, y1], [x2, y1], [x2, y2], [x1, y2]], "color": "accent4", "fill": 0.28, "width": 0.01}], "segs": sg}
G5 = (-5, 5, 1)
def dots(xa, xb, ya, yb, solid=""):
    """the lattice points of the region, as plotted points"""
    xs = I(xa, "≤" if "xa" in solid else "<", "≤" if "xb" in solid else "<", xb); ys = I(ya, "≤" if "ya" in solid else "<", "≤" if "yb" in solid else "<", yb)
    return [P(x, y, color="accent2") for x, y in lat(xs, ys)]
def RG(xa=None, xb=None, ya=None, yb=None, solid="", dot=False, pts=()):
    r = rg(xa, xb, ya, yb, solid); p = list(pts) + (dots(xa, xb, ya, yb, solid) if dot else [])
    return cg(G5, G5, pts=p, polys=r["polys"], segs=r["segs"])
ALL = "xa xb ya yb"
def PTS(*ps, color="accent1"): return [P(x, y, label=f"({x}, {y})".replace("-", "−"), color=color, left=x > 2) for x, y in ps]

Ld = {
 "id": "U4-L4", "unit": "Year 8 · Linear graphs", "title": "Lattice points",
 "objectives": [
  {"n": "1", "short": "Lattice points", "head": "Lattice points in a region",
   "text": "I can find, list and count the lattice points (points with integer coordinates) in a region given by two inequalities.",
   "pos": "Be able to identify lattice points from inequality pairs", "cycle": "Part 1"},
  {"n": "2", "short": "Writing inequalities", "head": "Writing inequalities for a region",
   "text": "I can write inequalities to describe a rectangle or a square, or a region that includes given lattice points.",
   "pos": "Be able to write inequalities to describe rectangles and squares, or to include given lattice points", "cycle": "Part 2"}],
 "timing": TIMING("lattice points in a region", "writing inequalities for a region"), "pace": PACE,
 "resources": "Mini whiteboards. Squared paper or printed grids, and coloured pencils. Exit ticket B slips.",
 "prereq": [
  {"title": "Integers", "remind": "Integers are whole numbers: positive, negative or zero.", "eg": "−2, 0 and 5 are integers; 1.5 is not"},
  {"title": "Solid and dashed edges", "remind": "Solid for ≤ and ≥: the edge is in. Dashed for < and >: the edge is out.", "eg": "0 < x ≤ 3: x = 0 is out, x = 3 is in"},
  {"title": "A point in a region", "remind": "A point is in the region when it satisfies every inequality.", "eg": "(2, 1) in x > 1 and y ≤ 2: 2 > 1 ✓ and 1 ≤ 2 ✓"}],
 "explore": {"title": "the lattice point finder",
  "intro": "A guided investigation, then free play. Click every lattice point in a shaded region, or choose the inequalities for a set of lattice points, then see why.",
  "prompts": ["Why don't points on a dashed edge count?", "How can you count the lattice points without clicking them all?", "Why do 1 ≤ x ≤ 3 and 0 < x < 4 give the same lattice points?", "What happens to the count if the region is one unit wider?"]},
 "keywords": [KW["lattice point"], KW["integer"], KW["satisfy"], KW["vertex"], KW["rectangle"]],
 "doNow": [
  {"tag": "YESTERDAY · Y8 U4 L3 Coordinate grid inequalities", "q": "Is (2, 3) in the region x ≥ 2 and y < 3?", "a": "No: 3 < 3 is false"},
  {"tag": "LAST WEEK · Y8 U3 L4 Solving inequalities", "q": "What is the smallest integer that satisfies 2x − 3 > 7?", "a": "6, because x > 5"},
  {"tag": "LAST MONTH · Y8 U2 L3 Perimeter equations", "q": "A rectangle is x wide and x + 3 long. Its perimeter is 26. Find x.", "a": "x = 5"},
  {"tag": "LAST YEAR · Y7 U10 L4 Solving geometric problems", "q": "A rectangle has vertices (1, 2), (5, 2) and (5, 6). Write the coordinates of the fourth vertex.", "a": "(1, 6)"}],
 "cycles": [
  {"short": "Lattice points", "title": "Lattice points in a region", "los": "Objective 1", "sectionAnim": "find",
   "concept": {"title": "Points with integer coordinates",
    "points": ["A lattice point is a point whose coordinates are both integers: (2, −1) is a lattice point, (1.5, 3) is not.",
               "The lattice points in a region are the ones that satisfy every inequality. A point on a solid edge counts; a point on a dashed edge doesn't.",
               "To count them, count the integers x can be and the integers y can be, then multiply."],
    "key": "Count the x values, count the y values, multiply",
    "graph": RG(1, 3, -1, 1, "xa xb yb", dot=True),
    "notes": "1 ≤ x ≤ 3 and −1 < y ≤ 1: x can be 1, 2 or 3, and y can be 0 or 1, so there are 3 × 2 = 6 lattice points. The dashed edge y = −1 has none."},
   "pairs": [
    {"change": "one lattice point.",
     "method": {"title": "Is it a lattice point in the region?", "steps": [["Are both coordinates integers?", "(3, 2): yes"], ["Check the x inequality.", "1 ≤ 3 < 4 ✓"], ["Check the y inequality.", "0 < 2 ≤ 2 ✓: in the region"]]},
     "ido": {"q": "Is (3, 2) a lattice point in the region 1 ≤ x < 4 and 0 < y ≤ 2?", "steps": ["3 and 2 are integers", "x: 1 ≤ 3 < 4 ✓", "y: 0 < 2 ≤ 2 ✓, so yes"], "graph": RG(1, 4, 0, 2, "xa yb", pts=PTS((3, 2), color="accent2"))},
     "wedo": {"q": "Is (4, 1) a lattice point in the region 1 ≤ x < 4 and 0 < y ≤ 2?", "steps": ["4 and 1 are integers", "x: 4 < 4 is false", "No: it is on the dashed edge x = 4"], "graph": RG(1, 4, 0, 2, "xa yb", pts=PTS((4, 1)))}},
    {"change": "listing them.",
     "method": {"title": "List the lattice points", "steps": [["List the integers x can be.", "1 ≤ x < 3: 1, 2"], ["List the integers y can be.", "−1 < y ≤ 1: 0, 1"], ["Pair every x with every y.", "(1, 0), (1, 1), (2, 0), (2, 1)"]]},
     "ido": {"q": "List the lattice points in the region 1 ≤ x < 3 and −1 < y ≤ 1.", "steps": ["x can be 1 or 2", "y can be 0 or 1", "(1, 0), (1, 1), (2, 0), (2, 1)"], "graph": RG(1, 3, -1, 1, "xa yb", dot=True)},
     "wedo": {"q": "List the lattice points in the region −2 < x ≤ 0 and 2 ≤ y < 4.", "steps": ["x can be −1 or 0", "y can be 2 or 3", "(−1, 2), (−1, 3), (0, 2), (0, 3)"], "graph": RG(-2, 0, 2, 4, "xb ya")}},
    {"change": "counting them.",
     "method": {"title": "Count the lattice points", "steps": [["Count the integers x can be.", "−2 ≤ x ≤ 2: 5"], ["Count the integers y can be.", "0 < y < 4: 3"], ["Multiply.", "5 × 3 = 15"]]},
     "ido": {"q": "How many lattice points are in the region −2 ≤ x ≤ 2 and 0 < y < 4?", "steps": ["x: −2, −1, 0, 1, 2: 5 values", "y: 1, 2, 3: 3 values", "5 × 3 = 15"], "graph": RG(-2, 2, 0, 4, "xa xb", dot=True)},
     "wedo": {"q": "How many lattice points are in the region −3 < x < 3 and −1 ≤ y ≤ 2?", "steps": ["x: −2 to 2: 5 values", "y: −1, 0, 1, 2: 4 values", "5 × 4 = 20"], "graph": RG(-3, 3, -1, 2, "ya yb")}}],
   "cloze": {"text": "A lattice point has {integer} coordinates. A lattice point on a {dashed} edge is not in the region. In the region 1 ≤ x ≤ 3, x can be 1, 2 or {3}.",
             "extra": ["decimal", "solid", "4"]},
   "mcqs": [
    {"q": "Which is a lattice point in the region 0 < x < 3 and 0 < y < 3?", "opts": ["(1, 2)", "(1.5, 1)", "(3, 1)", "(0, 2)"], "ans": "A",
     "why": ["✓ 1 and 2 are integers, and 0 < 1 < 3 and 0 < 2 < 3", "1.5 is not an integer, so it is not a lattice point", "3 < 3 is false: it is on a dashed edge", "0 < 0 is false: it is on a dashed edge"], "notes": ""},
    {"q": "How many lattice points are in the region 1 ≤ x ≤ 4 and 2 ≤ y ≤ 3?", "opts": ["8", "3", "6", "12"], "ans": "A",
     "why": ["✓ x: 1, 2, 3, 4 (4 values); y: 2, 3 (2 values); 4 × 2 = 8", "3 is the area: it counts squares, not points", "x has 4 values, not 3: 1, 2, 3 and 4", "y has 2 values, not 3: 2 and 3"], "notes": ""}],
   "miscons": [
    {"who": "Jonah", "task": "How many lattice points are in the region 0 ≤ x ≤ 3 and 0 ≤ y ≤ 2?",
     "lines": ["x goes from 0 to 3: 3 values", "y goes from 0 to 2: 2 values", "3 × 2 = 6"], "wrong": 0,
     "why": "From 0 to 3 there are 4 integers: 0, 1, 2 and 3. Subtracting counts the gaps between them, not the values.",
     "fix": ["x: 0, 1, 2, 3: 4 values", "y: 0, 1, 2: 3 values", "4 × 3 = 12"], "notes": "Check on a grid: count the dots."}],
   "activity": {"title": "Lattice points", "mins": 7,
    "tiers": {"green": [
       {"q": "Is (2.5, 1) a lattice point?", "a": "No: 2.5 is not an integer"},
       {"q": "Is (3, 2) in the region 1 ≤ x ≤ 3 and 0 < y < 2?", "a": "No: 2 < 2 is false"},
       {"q": "How many integers x satisfy −1 < x ≤ 2?", "a": "3: 0, 1 and 2"},
       {"q": "List the lattice points in the shaded region.", "a": "(0, 1), (0, 2), (1, 1), (1, 2)"},
       {"q": "How many lattice points are in the region 1 ≤ x ≤ 3 and 1 ≤ y ≤ 2?", "a": "6"}],
     "yellow": [
       {"q": "List the lattice points in the region 2 < x < 5 and −1 < y < 1.", "a": "(3, 0), (4, 0)"},
       {"q": "How many lattice points are in the region −2 ≤ x < 2 and 0 ≤ y ≤ 3?", "a": "16"},
       {"q": "How many lattice points are in the region 0 < x < 5 and −3 < y ≤ 0?", "a": "12"},
       {"q": "Which of (2, 3), (3, 0), (1, 1) and (0, 2) is a lattice point in the region 0 < x ≤ 3 and 0 < y < 3?", "a": "(1, 1)"},
       {"q": "How many lattice points are on the edges of the region 1 ≤ x ≤ 4 and 1 ≤ y ≤ 3?", "a": "10"}],
     "red": [
       {"q": "How many lattice points are in the region −3 < x ≤ 3 and −2 ≤ y < 2?", "a": "24"},
       {"q": "The region 1 ≤ x ≤ 5 and 0 ≤ y ≤ k contains 15 lattice points, and k is an integer. Find k.", "a": "2"},
       {"q": "How many lattice points are inside the region 0 ≤ x ≤ 6 and 0 ≤ y ≤ 4, not on its edges?", "a": "15"},
       {"q": "The region 0 < x < a and 0 < y < 3 contains 8 lattice points, and a is an integer. Find a.", "a": "5"},
       {"q": "How many lattice points are in both 0 ≤ x ≤ 4, 0 ≤ y ≤ 4 and 2 ≤ x ≤ 6, 2 ≤ y ≤ 6?", "a": "9"}]},
    "graph": {"tier": "green", **RG(0, 1, 1, 2, ALL)}},
   "hinge": {"q": "How many lattice points are in the region 0 < x ≤ 3 and 1 ≤ y < 3?", "opts": ["6", "9", "4", "12"], "ans": "A", "fs": "30",
    "why": ["✓ x: 1, 2, 3; y: 1, 2; 3 × 2 = 6", "y < 3 leaves out 3, so y has 2 values, not 3", "x ≤ 3 includes 3, so x has 3 values, not 2", "0 < x leaves out 0, and y < 3 leaves out 3"], "notes": ""}},
  {"short": "Writing inequalities", "title": "Writing inequalities for a region", "los": "Objective 2", "sectionAnim": "name",
   "concept": {"title": "Inequalities for a rectangle",
    "points": ["The rectangle with sides on x = 1, x = 4, y = −1 and y = 2, edges included, is 1 ≤ x ≤ 4 and −1 ≤ y ≤ 2.",
               "Read the x limits from the left and right sides, and the y limits from the bottom and top.",
               "To include given lattice points, go from the smallest x to the largest x, and from the smallest y to the largest y."],
    "key": "x from left to right, y from bottom to top",
    "graph": RG(1, 4, -1, 2, ALL, dot=True),
    "notes": "With < the limits move one further out: 0 < x < 5 and −2 < y < 3 give the same 16 lattice points."},
   "pairs": [
    {"change": "a rectangle.",
     "method": {"title": "Inequalities for a rectangle", "steps": [["Read the left and right sides.", "x = −1 and x = 3"], ["Read the bottom and top.", "y = 0 and y = 2"], ["Edges included: use ≤.", "−1 ≤ x ≤ 3 and 0 ≤ y ≤ 2"]]},
     "ido": {"q": "Write inequalities for the rectangle, including its edges.", "steps": ["Left and right: x = −1 and x = 3", "Bottom and top: y = 0 and y = 2", "−1 ≤ x ≤ 3 and 0 ≤ y ≤ 2"], "graph": RG(-1, 3, 0, 2, ALL, pts=PTS((-1, 0), (3, 2)))},
     "wedo": {"q": "Write inequalities for the square with vertices (−2, −3), (1, −3), (1, 0) and (−2, 0), not including its edges.", "steps": ["x from −2 to 1", "y from −3 to 0", "Edges not included: −2 < x < 1 and −3 < y < 0"], "graph": RG(-2, 1, -3, 0)}},
    {"change": "including given points.",
     "method": {"title": "Include given lattice points", "steps": [["Find the smallest and largest x.", "1 and 4"], ["Find the smallest and largest y.", "−1 and 2"], ["Use them as the limits, with ≤.", "1 ≤ x ≤ 4 and −1 ≤ y ≤ 2"]]},
     "ido": {"q": "Write inequalities for the smallest rectangle, edges included, that contains (1, 2), (4, −1) and (3, 0).", "steps": ["x: smallest 1, largest 4", "y: smallest −1, largest 2", "1 ≤ x ≤ 4 and −1 ≤ y ≤ 2"], "graph": RG(1, 4, -1, 2, ALL, pts=PTS((1, 2), (4, -1), (3, 0)))},
     "wedo": {"q": "Write inequalities for the smallest rectangle, edges included, that contains (−2, 3), (0, 1) and (2, 4).", "steps": ["x: smallest −2, largest 2", "y: smallest 1, largest 4", "−2 ≤ x ≤ 2 and 1 ≤ y ≤ 4"], "graph": cg(G5, G5, pts=PTS((-2, 3), (0, 1), (2, 4)))}},
    {"change": "< or ≤.",
     "method": {"title": "The same lattice points with <", "steps": [["≤ includes the end values.", "1 ≤ x ≤ 3: 1, 2, 3"], ["< leaves them out, so move each limit one further out.", "0 < x < 4"], ["Check: the same integers.", "1, 2, 3"]]},
     "ido": {"q": "Using < at both ends, write an inequality for x with the same integers as 1 ≤ x ≤ 3.", "steps": ["1 ≤ x ≤ 3 allows 1, 2 and 3", "With <, each limit is one further out", "0 < x < 4"]},
     "wedo": {"q": "Using ≤ at both ends, write an inequality for y with the same integers as −3 < y < 2.", "steps": ["−3 < y < 2 allows −2, −1, 0 and 1", "With ≤, use the end values themselves", "−2 ≤ y ≤ 1"]}}],
   "cloze": {"text": "For a rectangle that {includes} its edges, use ≤ at both ends. The limits for x come from the {left} and right sides. 1 ≤ x ≤ 3 and 0 < x < {4} give the same integers.",
             "extra": ["excludes", "top", "3"]},
   "mcqs": [
    {"q": "Which inequalities describe the rectangle with vertices (0, 1), (5, 1), (5, 3) and (0, 3), including its edges?", "opts": ["0 ≤ x ≤ 5 and 1 ≤ y ≤ 3", "1 ≤ x ≤ 3 and 0 ≤ y ≤ 5", "0 < x < 5 and 1 < y < 3", "0 ≤ x ≤ 3 and 1 ≤ y ≤ 5"], "ans": "A",
     "why": ["✓ x from 0 to 5, y from 1 to 3, with ≤ for the edges", "x and y are swapped: x goes from 0 to 5", "< leaves the edges out", "The x limits are 0 and 5, not 0 and 3"], "notes": ""},
    {"q": "Which region contains exactly the lattice points (1, 1), (2, 1), (1, 2) and (2, 2)?", "opts": ["0 < x < 3 and 0 < y < 3", "1 < x < 2 and 1 < y < 2", "1 ≤ x ≤ 3 and 1 ≤ y ≤ 3", "0 ≤ x ≤ 2 and 0 ≤ y ≤ 2"], "ans": "A",
     "why": ["✓ x can be 1 or 2, and y can be 1 or 2", "There is no integer between 1 and 2, so it has no lattice points", "It also has x = 3 and y = 3: 9 lattice points", "It also has x = 0 and y = 0: 9 lattice points"], "notes": ""}],
   "miscons": [
    {"who": "Leila", "task": "Write inequalities for the square with vertices (1, 1), (4, 1), (4, 4) and (1, 4), not including its edges.",
     "lines": ["x from 1 to 4", "y from 1 to 4", "1 ≤ x ≤ 4 and 1 ≤ y ≤ 4"], "wrong": 2,
     "why": "Not including the edges means < at both ends. ≤ includes the edges.",
     "fix": ["x from 1 to 4", "y from 1 to 4", "1 < x < 4 and 1 < y < 4"], "notes": "Its lattice points are only (2, 2), (2, 3), (3, 2) and (3, 3)."}],
   "activity": {"title": "Writing inequalities", "mins": 7,
    "tiers": {"green": [
       {"q": "Write inequalities for the rectangle with vertices (1, 0), (4, 0), (4, 2) and (1, 2), edges included.", "a": "1 ≤ x ≤ 4 and 0 ≤ y ≤ 2"},
       {"q": "Write inequalities for the square with vertices (−3, −1), (0, −1), (0, 2) and (−3, 2), edges not included.", "a": "−3 < x < 0 and −1 < y < 2"},
       {"q": "Using ≤, write inequalities for the smallest rectangle containing (0, 1), (3, 4) and (2, 2).", "a": "0 ≤ x ≤ 3 and 1 ≤ y ≤ 4"},
       {"q": "Using <, write an inequality with the same integers as 2 ≤ x ≤ 5.", "a": "1 < x < 6"},
       {"q": "Using ≤, write an inequality with the same integers as 0 < y < 4.", "a": "1 ≤ y ≤ 3"}],
     "yellow": [
       {"q": "Write inequalities for the square with vertices (−2, −1), (2, −1), (2, 3) and (−2, 3), edges not included.", "a": "−2 < x < 2 and −1 < y < 3"},
       {"q": "Using ≤, write inequalities whose only lattice points are (−1, 2), (0, 2), (−1, 3) and (0, 3).", "a": "−1 ≤ x ≤ 0 and 2 ≤ y ≤ 3"},
       {"q": "Using ≤, write inequalities for the smallest rectangle containing (−3, 2), (1, −2) and (4, 0).", "a": "−3 ≤ x ≤ 4 and −2 ≤ y ≤ 2"},
       {"q": "Write inequalities for the square, edges included, whose bottom edge goes from (1, 1) to (5, 1).", "a": "1 ≤ x ≤ 5 and 1 ≤ y ≤ 5"},
       {"q": "Using <, write inequalities with the same lattice points as −1 ≤ x ≤ 2 and 0 ≤ y ≤ 3.", "a": "−2 < x < 3 and −1 < y < 4"}],
     "red": [
       {"q": "Using <, write inequalities whose only lattice points are (2, 1), (3, 1), (2, 2) and (3, 2).", "a": "1 < x < 4 and 0 < y < 3"},
       {"q": "The region a ≤ x ≤ 4 and 0 ≤ y ≤ 3 is a square. Find a.", "a": "1"},
       {"q": "A square has lattice-point vertices, bottom-left (0, 0), and exactly 9 lattice points. Write its inequalities using ≤.", "a": "0 ≤ x ≤ 2 and 0 ≤ y ≤ 2"},
       {"q": "Stretch −2 ≤ x ≤ 3 and 1 ≤ y ≤ 4 by 2 units to the right. Write the new inequalities.", "a": "−2 ≤ x ≤ 5 and 1 ≤ y ≤ 4"},
       {"q": "Using ≤, write inequalities for the overlap of 0 ≤ x ≤ 4, 0 ≤ y ≤ 3 and 2 ≤ x ≤ 6, 1 ≤ y ≤ 5.", "a": "2 ≤ x ≤ 4 and 1 ≤ y ≤ 3"}]}},
   "problem": {"title": "The orchard",
    "context": "A farmer plants one tree at every lattice point in the field 0 ≤ x ≤ 6 and 0 ≤ y ≤ 4.",
    "question": "(a) How many trees are there? (b) How many of the trees are on the edge of the field? (c) The farmer takes out the trees on the edge. Write inequalities, using ≤, for the smallest region that contains exactly the trees that are left.",
    "think": ["Count the x values and the y values, then multiply.", "The trees not on the edge have 0 < x < 6 and 0 < y < 4.", "With ≤, use the smallest and largest x and y of the trees that are left."],
    "graph": cg((-1, 7, 1), (-1, 5, 1), polys=[{"pts": [[0, 0], [6, 0], [6, 4], [0, 4]], "color": "accent4", "fill": 0.28, "width": 0.01}],
                segs=[{"x1": a, "y1": b, "x2": c, "y2": d, "color": "accent3"} for a, b, c, d in ((0, 0, 6, 0), (6, 0, 6, 4), (6, 4, 0, 4), (0, 4, 0, 0))]),
    "answer": ["(a) There are 7 values of x (0 to 6) and 5 values of y (0 to 4): 7 × 5 = 35 trees.", "(b) The trees inside have x = 1 to 5 and y = 1 to 3: 5 × 3 = 15. So 35 − 15 = 20 are on the edge.", "(c) The trees left fill the region 1 ≤ x ≤ 5 and 1 ≤ y ≤ 3."],
    "notes": "The edge is solid, so the trees on it are in the field: they count in (a) and in (b)."},
   "hinge": {"q": "Which region has the same lattice points as 1 ≤ x ≤ 3 and 2 ≤ y ≤ 4?", "opts": ["0 < x < 4 and 1 < y < 5", "1 < x < 3 and 2 < y < 4", "0 ≤ x ≤ 4 and 1 ≤ y ≤ 5", "0 < x < 3 and 1 < y < 4"], "ans": "A", "fs": "26",
    "why": ["✓ with <, each limit is one further out", "That leaves out the edges: only (2, 3) is left", "That adds the points with x = 0 or 4, and y = 1 or 5", "0 < x < 3 leaves out x = 3, and 1 < y < 4 leaves out y = 4"], "notes": ""}}],
 "tiered": {
  "bronze": [
   item("LO1", "Is (−1, 2.5) a lattice point? Explain.", "No: 2.5 is not an integer", ["Both coordinates must be integers", "2.5 is not", "No"],
        tw("Is (0, −4) a lattice point? Explain.", "Yes: 0 and −4 are both integers", ["0 is an integer", "−4 is an integer", "Yes"])),
   item("LO1", "How many integers x satisfy 1 ≤ x < 5?", "4: 1, 2, 3 and 4", ["1 is in", "5 is out", "1, 2, 3, 4"],
        tw("How many integers x satisfy −2 < x ≤ 2?", "4: −1, 0, 1 and 2", ["−2 is out", "2 is in", "−1, 0, 1, 2"])),
   item("LO1", "List the lattice points in the shaded region.", "(1, 1), (2, 1)", ["x: 1, 2 (solid edges)", "y: 1 (dashed edges)", "(1, 1), (2, 1)"],
        tw("List the lattice points in the shaded region.", "(−1, 1), (−1, 2), (0, 1), (0, 2)", ["x: −1, 0", "y: 1, 2", "Pair them up"], graph=RG(-1, 1, 1, 2, "xa ya yb")),
        graph=RG(1, 2, 0, 2, "xa xb")),
   item("LO1", "How many lattice points are in the region 0 ≤ x ≤ 2 and 0 ≤ y ≤ 3?", "12", ["x: 0, 1, 2: 3 values", "y: 0 to 3: 4 values", "3 × 4 = 12"],
        tw("How many lattice points are in the region 1 ≤ x ≤ 4 and −1 ≤ y ≤ 0?", "8", ["x: 4 values", "y: 2 values", "4 × 2 = 8"])),
   item("LO2", "Write inequalities for the rectangle with vertices (0, 0), (3, 0), (3, 2) and (0, 2), including its edges.", "0 ≤ x ≤ 3 and 0 ≤ y ≤ 2", ["x from 0 to 3", "y from 0 to 2", "Edges included: ≤"],
        tw("Write inequalities for the rectangle with vertices (−1, 1), (2, 1), (2, 4) and (−1, 4), not including its edges.", "−1 < x < 2 and 1 < y < 4", ["x from −1 to 2", "y from 1 to 4", "Edges not included: <"]))],
  "silver": [
   item("LO1", "List the lattice points in the region 0 < x < 3 and −2 < y < 0.", "(1, −1), (2, −1)", ["x: 1, 2", "y: −1", "(1, −1), (2, −1)"],
        tw("List the lattice points in the region −3 < x ≤ −1 and 1 ≤ y < 3.", "(−2, 1), (−2, 2), (−1, 1), (−1, 2)", ["x: −2, −1", "y: 1, 2", "Pair them up"])),
   item("LO1", "How many lattice points are in the region −2 < x ≤ 3 and −1 ≤ y < 2?", "15", ["x: −1 to 3: 5 values", "y: −1, 0, 1: 3 values", "5 × 3 = 15"],
        tw("How many lattice points are in the region −4 ≤ x < 0 and 0 < y ≤ 5?", "20", ["x: −4 to −1: 4 values", "y: 1 to 5: 5 values", "4 × 5 = 20"])),
   item("LO2", "Write inequalities for the smallest rectangle, edges included, that contains (−1, 3), (2, 0) and (4, 2).", "−1 ≤ x ≤ 4 and 0 ≤ y ≤ 3", ["x: −1 to 4", "y: 0 to 3", "≤ for the edges"],
        tw("Write inequalities for the smallest rectangle, edges included, that contains (0, −2), (3, 1) and (−2, 0).", "−2 ≤ x ≤ 3 and −2 ≤ y ≤ 1", ["x: −2 to 3", "y: −2 to 1", "≤ for the edges"])),
   item("LO2", "Using < at both ends, write an inequality for x with the same integers as −2 ≤ x ≤ 1.", "−3 < x < 2", ["−2 ≤ x ≤ 1: −2, −1, 0, 1", "Move each limit one out", "−3 < x < 2"],
        tw("Using ≤ at both ends, write an inequality for y with the same integers as 0 < y < 5.", "1 ≤ y ≤ 4", ["0 < y < 5: 1, 2, 3, 4", "Use the end values", "1 ≤ y ≤ 4"])),
   item("LO1", "How many lattice points are on the edges of the rectangle 0 ≤ x ≤ 4 and 0 ≤ y ≤ 2?", "12", ["All: 5 × 3 = 15", "Inside: 3 × 1 = 3", "15 − 3 = 12"],
        tw("How many lattice points are on the edges of the rectangle 1 ≤ x ≤ 5 and 1 ≤ y ≤ 4?", "14", ["All: 5 × 4 = 20", "Inside: 3 × 2 = 6", "20 − 6 = 14"]))],
  "gold": [
   item("LO1", "The region 1 ≤ x ≤ 6 and 0 < y ≤ k contains 24 lattice points, and k is an integer. Find k.", "4", ["x: 6 values", "y: 24 ÷ 6 = 4 values", "y is 1 to 4, so k = 4"],
        tw("The region −2 < x < 3 and 0 ≤ y ≤ k contains 20 lattice points, and k is an integer. Find k.", "4", ["x: 4 values", "y: 5 values", "0 to 4, so k = 4"])),
   item("LO2", "A square has its vertices at lattice points, (−1, −1) as its bottom-left vertex, and exactly 16 lattice points. Write inequalities for it, using ≤.", "−1 ≤ x ≤ 2 and −1 ≤ y ≤ 2", ["16 = 4 × 4", "4 values from −1: −1 to 2", "−1 ≤ x ≤ 2 and −1 ≤ y ≤ 2"],
        tw("A square has its vertices at lattice points, (2, 0) as its bottom-left vertex, and exactly 25 lattice points. Write inequalities for it, using ≤.", "2 ≤ x ≤ 6 and 0 ≤ y ≤ 4", ["25 = 5 × 5", "5 values each way", "2 ≤ x ≤ 6 and 0 ≤ y ≤ 4"])),
   item("LO2", "Explain why 1 < x < 2 has no integers, but 1 ≤ x ≤ 2 has two.", "There is no integer between 1 and 2; ≤ includes 1 and 2 themselves", ["Between 1 and 2: no integers", "≤ includes the ends", "1 and 2"],
        tw("Explain why 0 < x < 4 and 1 ≤ x ≤ 3 have the same integers.", "Both allow exactly 1, 2 and 3", ["0 < x < 4: 1, 2, 3", "1 ≤ x ≤ 3: 1, 2, 3", "The same"])),
   item("LO1", "How many lattice points are in both 0 ≤ x ≤ 5, 0 ≤ y ≤ 4 and 3 ≤ x ≤ 8, 2 ≤ y ≤ 6?", "9", ["Both: 3 ≤ x ≤ 5 and 2 ≤ y ≤ 4", "3 values each", "3 × 3 = 9"],
        tw("How many lattice points are in both −2 ≤ x ≤ 2, −2 ≤ y ≤ 2 and 0 ≤ x ≤ 4, −1 ≤ y ≤ 3?", "12", ["Both: 0 ≤ x ≤ 2 and −1 ≤ y ≤ 2", "3 and 4 values", "3 × 4 = 12"])),
   item("LO1", "How many lattice points are inside the square with vertices (0, 0), (5, 0), (5, 5) and (0, 5), not on its edges? Find a rule for the square with sides n units long.", "16; (n − 1)²", ["Inside: x and y are 1 to 4", "4 × 4 = 16", "(n − 1) × (n − 1)"],
        tw("How many lattice points are on the edges of the square with vertices (0, 0), (5, 0), (5, 5) and (0, 5)? Find a rule for the square with sides n units long.", "20; 4n", ["All: 6 × 6 = 36", "Inside: 16", "36 − 16 = 20 = 4 × 5"]))]},
 "exitWritten": True,
 "exitA": [{"q": "How many lattice points are in the region 0 < x ≤ 2 and −1 ≤ y ≤ 1?", "a": "6: x is 1 or 2, and y is −1, 0 or 1"},
           {"q": "Write inequalities for the rectangle with vertices (−2, 1), (3, 1), (3, 4) and (−2, 4), not including its edges.", "a": "−2 < x < 3 and 1 < y < 4"}],
 "exitB": [{"q": "List the lattice points in the region 1 ≤ x < 3 and 0 < y ≤ 2.", "a": "(1, 1), (1, 2), (2, 1), (2, 2)"},
           {"q": "Write inequalities for the smallest rectangle, edges included, that contains (0, 3), (2, −1) and (4, 1).", "a": "0 ≤ x ≤ 4 and −1 ≤ y ≤ 3"}],
 "plenary": {"q": "How do you count the lattice points in a rectangle, and why do 1 ≤ x ≤ 3 and 0 < x < 4 give the same ones?",
   "follow": "Next lesson: relating ordinates, how the x- and y-coordinates of the points on a line are connected.",
   "graph": RG(1, 3, 2, 4, ALL, dot=True),
   "notes": "Count the integers for x and for y, then multiply. With < each limit is one further out, so the same integers are allowed."},
}
save(Ld, "u4-l4")
