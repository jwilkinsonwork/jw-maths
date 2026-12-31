# Builds u4-l3.json: Year 8 Unit 4 Lesson 3, Coordinate grid inequalities (regions from one inequality; regions from two inequalities)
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
OPS = {"<": lambda a, b: a < b, "≤": lambda a, b: a <= b, ">": lambda a, b: a > b, "≥": lambda a, b: a >= b}
def inr(p, conds):
    """is point p in every condition (var, symbol, number)?"""
    return all(OPS[s](p[0] if v == "x" else p[1], k) for v, s, k in conds)
assert -3 == -3 and len([x for x in range(-10, 10) if -2 < x <= 3]) == 5 and 3 * (7 - 2) == 7 + 8 and ((-4 + 6) / 2, 2) == (1, 2)    # Do Now
# cycle 1
assert inr((4, 1), [("x", ">", 2)]) and not inr((0, 1), [("y", ">", 1)]) and inr((3, 5), [("x", "≤", 3)]) and not inr((4, 0), [("x", "≤", 3)])
assert inr((1, 5), [("y", ">", 3)]) and inr((-2, 0), [("x", "≥", -2)]) and inr((4, -3), [("y", "≤", -3)])
assert [inr(p, [("y", "≥", 2)]) for p in [(0, 2), (3, 3), (-1, 5), (2, -4)]].count(True) == 3
assert [a for a in range(-10, 10) if inr((5, 0), [("x", ">", a)]) and not inr((2, 0), [("x", ">", a)])] == [2, 3, 4]
assert [k for k in range(-10, 20) if inr((1, 3), [("y", "<", k)]) and not inr((1, 7), [("y", "<", k)])] == [4, 5, 6, 7] and max(a for a in range(-10, 10) if 2 * a <= 6) == 3 and -1 - 3 == -4
# cycle 2
R1 = [("x", "≥", 1), ("x", "≤", 4), ("y", ">", -2), ("y", "<", 2)]
assert inr((2, 0), R1) and not inr((2, 2), R1) and inr((4, -1), R1)
assert inr((3, 1), [("x", "≥", 1), ("y", "<", 2)]) and not inr((0, 1), [("x", "≥", 1), ("y", "<", 2)]) and not inr((2, 2), [("x", "≥", 1), ("y", "<", 2)])
assert [p for p in [(1, 3), (2, -1), (4, 0), (0, 5)] if inr(p, [("y", "≥", 0), ("y", "<", 3)])] == [(4, 0)]
assert [inr(p, R1) for p in [(1, 1), (4, 0), (2, -2), (5, 3)]].count(True) == 2 and not inr((4, -2), [("x", ">", 3), ("y", "<", -2)])
assert len([(x, y) for x in range(-10, 10) for y in range(-10, 10) if 0 < x < 4 and 0 < y < 3]) == 6 and 6 - 1 == 5 - 0
assert [a for a in range(-10, 10) if inr((0, 0), [("x", ">", a)]) and not inr((-2, 0), [("x", ">", a)])] == [-2, -1] and (6 - 1) * (2 - -2) == 20
assert inr((3, 1), [("x", ">", 1), ("y", "≤", 2)]) and not inr((1, 0), [("x", ">", 1)]) and not inr((4, 3), [("y", "≤", 2)])
assert not inr((3, -2), [("x", "≤", 3), ("y", ">", -2)]) and inr((-1, 1), [("x", "≥", -1), ("x", "<", 2), ("y", ">", 0)]) and not inr((2, 1), [("x", "<", 2)])
Z = [("x", "≥", -3), ("x", "≤", 5), ("y", ">", -1), ("y", "≤", 4)]
assert inr((5, 4), Z) and not inr((-3, -1), Z) and not inr((0, 4.5), Z) and 5 - (-5) == 10                                                        # problem
# practice
assert [inr(p, [("x", "≥", 0), ("x", "≤", 3), ("y", ">", -1), ("y", "≤", 2)]) for p in [(0, 0), (2, 2), (3, -1), (-1, 1)]].count(True) == 2
assert [inr(p, [("x", ">", 0), ("x", "<", 4), ("y", "≥", -2), ("y", "<", 3)]) for p in [(1, 1), (4, 0), (2, -2), (0, 3)]].count(True) == 2
assert 6 * 4 == 24 and 7 * 3 == 21 and 2 + 5 - 1 == 6 and -1 + 30 / 6 == 4 and 2 - 20 / 4 == -3
assert [a for a in range(-10, 10) if inr((2, 0), [("x", ">", a)]) and not inr((-1, 0), [("x", ">", a)])] == [-1, 0, 1]
assert [k for k in range(-10, 10) if inr((0, -3), [("y", "≤", k)]) and not inr((0, 1), [("y", "≤", k)])] == [-3, -2, -1, 0]
assert len([(x, y) for x in range(-10, 10) for y in range(-10, 10) if -1 < x <= 2 and 0 <= y < 3]) == 9 and len([(x, y) for x in range(-10, 10) for y in range(-10, 10) if 0 <= x < 4 and -2 < y <= 0]) == 8
assert not inr((3, 1), [("x", "≤", 3), ("y", ">", 1)]) and inr((0, 2), [("x", ">", -1), ("y", "≤", 2)])                                        # exit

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
def RG(**k):
    r = rg(**k); return cg(G5, G5, polys=r["polys"], segs=r["segs"])

Ld = {
 "id": "U4-L3", "unit": "Year 8 · Linear graphs", "title": "Coordinate grid inequalities",
 "objectives": [
  {"n": "1", "short": "One inequality", "head": "Regions from one inequality",
   "text": "I can show an inequality like x > 2 or y ≤ −1 as a region on a grid, with a dashed or solid boundary.",
   "pos": "Be able to represent inequalities on the cartesian plane", "cycle": "Part 1"},
  {"n": "2", "short": "Two inequalities", "head": "Regions from two inequalities",
   "text": "I can find the region where two inequalities are both true, and say whether a point is in it.",
   "pos": "Be able to use inequalities to identify regions; experience how varying the limits of an inequality affects the region", "cycle": "Part 2"}],
 "timing": TIMING("regions from one inequality", "regions from two inequalities"), "pace": PACE,
 "resources": "Mini whiteboards. Squared paper or printed grids, and coloured pencils. Exit ticket B slips.",
 "prereq": [
  {"title": "Inequalities on a number line", "remind": "Open circle for < and >; closed circle for ≤ and ≥.", "eg": "x > 2: open circle at 2, arrow to the right"},
  {"title": "Horizontal and vertical lines", "remind": "x = a number is vertical; y = a number is horizontal.", "eg": "x = 2 is vertical"},
  {"title": "Testing a value", "remind": "Put the number in: is the statement true?", "eg": "x = 3: 3 > 2 ✓"}],
 "explore": {"title": "the region reader",
  "intro": "A guided investigation, then free play. A region is shaded on the grid. Choose the inequality it shows, or the point that is inside it, then see why.",
  "prompts": ["How can you tell from the line whether < or ≤ is meant?", "Which side of x = 2 is x > 2?", "What happens to the region if the 2 changes to 4?", "Why is a point on a dashed line not in the region?"]},
 "keywords": [KW["region"], KW["boundary"], KW["inequality"], KW["dashed line"], KW["solid line"]],
 "doNow": [
  {"tag": "YESTERDAY · Y8 U4 L2 Coordinate grid geometry", "q": "Write the equation of the horizontal line through (5, −3).", "a": "y = −3"},
  {"tag": "LAST WEEK · Y8 U3 L3 Further inequalities", "q": "How many integers satisfy −2 < x ≤ 3?", "a": "5: −1, 0, 1, 2, 3"},
  {"tag": "LAST MONTH · Y8 U2 L6 Solving further linear equations", "q": "Solve 3(x − 2) = x + 8.", "a": "x = 7"},
  {"tag": "LAST YEAR · Y7 U10 L3 Finding midpoints", "q": "Find the midpoint of (−4, 2) and (6, 2).", "a": "(1, 2)"}],
 "cycles": [
  {"short": "One inequality", "title": "Regions from one inequality", "los": "Objective 1", "sectionAnim": "one",
   "concept": {"title": "An inequality is a region",
    "points": ["x > 2 means every point with an x-coordinate more than 2: everything to the right of the line x = 2.",
               "For < and >, draw the boundary dashed: points on it don't count. For ≤ and ≥, draw it solid.",
               "y ≤ −1 is everything on or below the solid line y = −1."],
    "key": "Dashed for < and >, solid for ≤ and ≥",
    "graph": RG(xa=2),
    "notes": "Test a point: (4, 1) has x = 4, and 4 > 2, so it is in the region. (2, 1) is on the dashed line: 2 > 2 is false."},
   "pairs": [
    {"change": "a vertical boundary.",
     "method": {"title": "Show x > a number", "steps": [["Draw the line x = 2.", "dashed for >"], ["Test a point on one side.", "(4, 0): 4 > 2 ✓"], ["Shade the side that works.", "to the right"]]},
     "ido": {"q": "Show x > 2 on a grid.", "steps": ["Boundary x = 2, dashed", "(4, 0): 4 > 2 is true", "Shade to the right of the line"], "graph": RG(xa=2)},
     "wedo": {"q": "Show x ≤ −1 on a grid.", "steps": ["Boundary x = −1, solid", "(−3, 0): −3 ≤ −1 is true", "Shade to the left of the line"], "graph": RG(xb=-1, solid="xb")}},
    {"change": "a horizontal boundary.",
     "method": {"title": "Show y ≥ a number", "steps": [["Draw the line y = 1.", "solid for ≥"], ["Test a point on one side.", "(0, 3): 3 ≥ 1 ✓"], ["Shade the side that works.", "above"]]},
     "ido": {"q": "Show y ≥ 1 on a grid.", "steps": ["Boundary y = 1, solid", "(0, 3): 3 ≥ 1 is true", "Shade above the line"], "graph": RG(ya=1, solid="ya")},
     "wedo": {"q": "Show y < −2 on a grid.", "steps": ["Boundary y = −2, dashed", "(0, −4): −4 < −2 is true", "Shade below the line"], "graph": RG(yb=-2)}},
    {"change": "reading a region.",
     "method": {"title": "Name a shaded region", "steps": [["Find the boundary line.", "y = 3"], ["Solid or dashed?", "dashed: < or >"], ["Which side is shaded?", "below: y < 3"]]},
     "ido": {"q": "Write the inequality for the shaded region.", "steps": ["The boundary is y = 3", "It is dashed: < or >", "Shaded below: y < 3"], "graph": RG(yb=3)},
     "wedo": {"q": "Write the inequality for the shaded region.", "steps": ["The boundary is x = −2", "It is solid: ≤ or ≥", "Shaded to the right: x ≥ −2"], "graph": RG(xa=-2, solid="xa")}}],
   "cloze": {"text": "The region x < 4 is to the {left} of the line x = 4. The line is {dashed} because points on it are not included. For y ≥ 1, the line y = 1 is {solid}.",
             "extra": ["right", "above", "curved"]},
   "mcqs": [
    {"q": "Which inequality is the region above the dashed line y = −2?", "opts": ["y > −2", "y ≥ −2", "y < −2", "x > −2"], "ans": "A",
     "why": ["✓ above, and a dashed line: >", "≥ would need a solid line", "< is below the line, not above", "y = −2 is horizontal, so the inequality is about y"], "notes": ""},
    {"q": "Which point is in the region x ≤ 3?", "opts": ["(3, 5)", "(4, 0)", "(5, 3)", "(3.5, −1)"], "ans": "A",
     "why": ["✓ x = 3, and 3 ≤ 3 is true: the line counts", "4 ≤ 3 is false", "Its x-coordinate is 5, not 3", "3.5 ≤ 3 is false"], "notes": ""}],
   "miscons": [
    {"who": "Maya", "task": "Show the region y > 1 on a grid.",
     "lines": ["Draw y = 1 as a solid line", "Shade above it"], "wrong": 0,
     "why": "> means points on the line don't count, so the line y = 1 should be dashed.",
     "fix": ["Draw y = 1 as a dashed line", "Shade above it"], "notes": "Test a point on the line: (0, 1) has y = 1, and 1 > 1 is false."}],
   "activity": {"title": "One inequality", "mins": 7,
    "tiers": {"green": [
       {"q": "Write the inequality for the shaded region.", "a": "x ≥ −2"},
       {"q": "Is the boundary of y < 4 solid or dashed?", "a": "dashed"},
       {"q": "Is (1, 5) in the region y > 3?", "a": "Yes"},
       {"q": "Is (−2, 0) in the region x ≥ −2?", "a": "Yes: it is on the solid line"},
       {"q": "Is the region x < 1 to the left or the right of x = 1?", "a": "left"}],
     "yellow": [
       {"q": "Is (4, −3) in the region y ≤ −3?", "a": "Yes"},
       {"q": "Write the inequality for the region to the right of the dashed line x = −4.", "a": "x > −4"},
       {"q": "Write the inequality for the region on or below the line y = 2.", "a": "y ≤ 2"},
       {"q": "How many of (0, 2), (3, 3), (−1, 5) and (2, −4) are in the region y ≥ 2?", "a": "3"},
       {"q": "The region x > a contains (5, 0) but not (2, 0). Give a whole-number value of a.", "a": "2, 3 or 4"}],
     "red": [
       {"q": "The region y < k contains (1, 3) but not (1, 7). How many whole-number values could k be?", "a": "4: k = 4, 5, 6 or 7"},
       {"q": "Write the inequality for the region to the left of the y-axis, not including the axis.", "a": "x < 0"},
       {"q": "Write the inequality for the region on or above the x-axis.", "a": "y ≥ 0"},
       {"q": "(2a, 5) is in the region x ≤ 6. What is the largest value a can take?", "a": "3"},
       {"q": "The region x ≥ −1 has its boundary moved 3 to the left. Write the new inequality.", "a": "x ≥ −4"}]},
    "graph": {"tier": "green", **RG(xa=-2, solid="xa")}},
   "hinge": {"q": "Which inequality has a solid boundary on x = 4 and the shading on the left?", "opts": ["x ≤ 4", "x < 4", "x ≥ 4", "y ≤ 4"], "ans": "A", "fs": "30",
    "why": ["✓ solid: ≤; left: smaller x", "< needs a dashed line", "≥ is shaded on the right", "x = 4 is vertical, so the inequality is about x"], "notes": ""}},
  {"short": "Two inequalities", "title": "Regions from two inequalities", "los": "Objective 2", "sectionAnim": "two",
   "concept": {"title": "Where two regions overlap",
    "points": ["x ≥ −1 and y < 3: the region where both are true is where the two shaded regions overlap.",
               "−2 < x ≤ 3 is a strip between two vertical lines.",
               "1 ≤ x ≤ 4 and −2 < y < 2 make a rectangle-shaped region."],
    "key": "Both true: where the regions overlap",
    "graph": RG(xa=1, xb=4, ya=-2, yb=2, solid="xa xb"),
    "notes": "Test (2, 0): 1 ≤ 2 ≤ 4 ✓ and −2 < 0 < 2 ✓, so it is inside. (2, 2) is on a dashed edge, so it is outside."},
   "pairs": [
    {"change": "a strip.",
     "method": {"title": "Show a strip", "steps": [["Draw both boundaries.", "x = −2 dashed, x = 3 solid"], ["The region is between them.", "a strip"], ["Test a point.", "(0, 0): −2 < 0 ≤ 3 ✓"]]},
     "ido": {"q": "Show −2 < x ≤ 3 on a grid.", "steps": ["x = −2 dashed, x = 3 solid", "Shade between them", "(0, 0): −2 < 0 ≤ 3 ✓"], "graph": RG(xa=-2, xb=3, solid="xb")},
     "wedo": {"q": "Show −1 ≤ y < 2 on a grid.", "steps": ["y = −1 solid, y = 2 dashed", "Shade between them", "(0, 0): −1 ≤ 0 < 2 ✓"], "graph": RG(ya=-1, yb=2, solid="ya")}},
    {"change": "two inequalities.",
     "method": {"title": "Two inequalities", "steps": [["Show the first region.", "x ≥ −1: right of x = −1"], ["Show the second region.", "y < 3: below y = 3"], ["The answer is the overlap.", "both true"]]},
     "ido": {"q": "Show the region where x ≥ −1 and y < 3.", "steps": ["x ≥ −1: right of the solid line x = −1", "y < 3: below the dashed line y = 3", "Shade the overlap"], "graph": RG(xa=-1, yb=3, solid="xa")},
     "wedo": {"q": "Show the region where x < 2 and y ≥ −1.", "steps": ["x < 2: left of the dashed line x = 2", "y ≥ −1: above the solid line y = −1", "Shade the overlap"], "graph": RG(xb=2, ya=-1, solid="ya")}},
    {"change": "a point in a region.",
     "method": {"title": "Is a point in the region?", "steps": [["Check the x inequality.", "(2, 2): 1 ≤ 2 ≤ 4 ✓"], ["Check the y inequality.", "2 < 2 is false"], ["Both true: in. Either false: out.", "out"]]},
     "ido": {"q": "Is (2, 2) in the region 1 ≤ x ≤ 4, −2 < y < 2?", "steps": ["x: 1 ≤ 2 ≤ 4 ✓", "y: 2 < 2 is false", "Not in the region: it is on a dashed edge"]},
     "wedo": {"q": "Is (4, −1) in the region 1 ≤ x ≤ 4, −2 < y < 2?", "steps": ["x: 1 ≤ 4 ≤ 4 ✓", "y: −2 < −1 < 2 ✓", "In the region: it is on a solid edge"]}}],
   "cloze": {"text": "For a point to be in the region, {both} inequalities must be true. The region −2 < x < 3 is a {strip} between two lines. Changing the 3 to a 5 makes the region {wider}.",
             "extra": ["either", "narrower", "corner"]},
   "mcqs": [
    {"q": "Which point is in the region x > 1 and y ≤ 2?", "opts": ["(3, 2)", "(1, 0)", "(4, 3)", "(0, −2)"], "ans": "A",
     "why": ["✓ 3 > 1 and 2 ≤ 2", "(1, 0) is on the dashed line: 1 > 1 is false", "3 ≤ 2 is false", "0 > 1 is false"], "notes": ""},
    {"q": "Which inequality describes the strip between the solid lines y = −1 and y = 4?", "opts": ["−1 ≤ y ≤ 4", "−1 < y < 4", "−1 ≤ x ≤ 4", "y ≤ −1 or y ≥ 4"], "ans": "A",
     "why": ["✓ solid lines: ≤ at both ends", "< needs dashed lines", "The lines are horizontal, so it is about y", "That is outside the strip"], "notes": ""}],
   "miscons": [
    {"who": "Theo", "task": "Is (3, −2) in the region x ≤ 3 and y > −2?",
     "lines": ["3 ≤ 3 ✓", "−2 > −2 ✓", "So yes"], "wrong": 1,
     "why": "−2 > −2 is false: −2 equals −2, it isn't greater. The point is on the dashed boundary.",
     "fix": ["3 ≤ 3 ✓", "−2 > −2 ✗", "So no"], "notes": "A point on a dashed boundary is never in the region."}],
   "activity": {"title": "Two inequalities", "mins": 7,
    "tiers": {"green": [
       {"q": "Is (3, 1) in the region x ≥ 1 and y < 2?", "a": "Yes"},
       {"q": "Is (0, 1) in the region x ≥ 1 and y < 2?", "a": "No"},
       {"q": "Is (2, 2) in the region x ≥ 1 and y < 2?", "a": "No"},
       {"q": "Write the inequality for the strip between the dashed lines x = −1 and x = 4.", "a": "−1 < x < 4"},
       {"q": "Which point is in the strip 0 ≤ y < 3: (1, 3), (2, −1), (4, 0) or (0, 5)?", "a": "(4, 0)"}],
     "yellow": [
       {"q": "How many of (1, 1), (4, 0), (2, −2) and (5, 3) are in the region 1 ≤ x ≤ 4 and −2 < y < 2?", "a": "2"},
       {"q": "Write the inequality for the strip between the solid lines y = −3 and y = 1.", "a": "−3 ≤ y ≤ 1"},
       {"q": "Is (4, −2) in the region x > 3 and y < −2?", "a": "No"},
       {"q": "The strip −1 < x < 5 has its right boundary moved 2 to the right. Write the new inequality.", "a": "−1 < x < 7"},
       {"q": "Find the area of the region 1 ≤ x ≤ 6 and −2 ≤ y ≤ 2.", "a": "20"}],
     "red": [
       {"q": "How many points with whole-number coordinates are in the region 0 < x < 4 and 0 < y < 3?", "a": "6"},
       {"q": "The region 1 ≤ x ≤ 6 and 0 ≤ y ≤ k is a square. Find k.", "a": "5"},
       {"q": "The region a < x < 5 contains (0, 0) but not (−2, 0). Give a whole-number value of a.", "a": "−2 or −1"},
       {"q": "Write two inequalities for the rectangle with corners (−2, −1) and (3, 4), including its edges.", "a": "−2 ≤ x ≤ 3 and −1 ≤ y ≤ 4"},
       {"q": "The region −3 ≤ x ≤ 3 and 0 ≤ y ≤ 2 is made 2 units taller. Find its new area.", "a": "24"}]}},
   "problem": {"title": "The safe zone",
    "context": "In a game, a drone is safe inside the zone −3 ≤ x ≤ 5 and −1 < y ≤ 4.",
    "question": "(a) Shade the safe zone on a grid. (b) Is the drone safe at (5, 4)? At (−3, −1)? At (0, 4.5)? (c) The zone's left edge moves 2 units to the left. Write the new inequality for x, and find the new width of the zone.",
    "think": ["Which edges are solid and which are dashed?", "A point is safe only if both inequalities are true.", "Moving the left edge changes only the lower limit for x."],
    "graph": cg((-6, 6, 1), (-6, 6, 1)),
    "answer": ["(a) Shade between x = −3 and x = 5 (both solid), and between y = −1 (dashed) and y = 4 (solid).", "(b) (5, 4): safe, because 5 ≤ 5 and 4 ≤ 4. (−3, −1): not safe, because −1 > −1 is false. (0, 4.5): not safe, because 4.5 ≤ 4 is false.", "(c) The new inequality is −5 ≤ x ≤ 5, and the zone is now 10 units wide."],
    "notes": "Points on a solid edge are safe; points on the dashed edge are not."},
   "hinge": {"q": "Which point is in the region −1 ≤ x < 2 and y > 0?", "opts": ["(−1, 1)", "(2, 1)", "(0, 0)", "(1, −1)"], "ans": "A", "fs": "30",
    "why": ["✓ −1 ≤ −1 < 2 and 1 > 0", "x = 2 is on the dashed edge", "y = 0 is on the dashed edge", "−1 > 0 is false"], "notes": ""}}],
 "tiered": {
  "bronze": [
   item("LO1", "Is the boundary of x ≥ 5 solid or dashed?", "solid: ≥ includes the line", ["≥ means 5 counts", "Points on x = 5 are in", "solid"],
        tw("Is the boundary of y < −1 solid or dashed?", "dashed", ["< means −1 doesn't count", "Points on the line are out", "dashed"])),
   item("LO1", "Is (−3, 2) in the region x < −2?", "Yes: −3 < −2", ["x = −3", "−3 < −2 is true", "Yes"],
        tw("Is (1, 4) in the region y ≥ 5?", "No: 4 ≥ 5 is false", ["y = 4", "4 ≥ 5 is false", "No"])),
   item("LO1", "Write the inequality for the shaded region.", "y > −1", ["Boundary y = −1", "Dashed: > or <", "Shaded above: y > −1"],
        tw("Write the inequality for the shaded region.", "x ≤ 2", ["Boundary x = 2", "Solid: ≤ or ≥", "Shaded left: x ≤ 2"], graph=RG(xb=2, solid="xb")),
        graph=RG(ya=-1)),
   item("LO2", "Write the inequality for the strip between the dashed lines x = 1 and x = 5.", "1 < x < 5", ["Vertical lines: about x", "Dashed: <", "1 < x < 5"],
        tw("Write the inequality for the strip between the solid lines y = −2 and y = 3.", "−2 ≤ y ≤ 3", ["About y", "Solid: ≤", "−2 ≤ y ≤ 3"])),
   item("LO2", "Is (2, 3) in the region x > 1 and y < 3? Explain.", "No: 3 < 3 is false, so it is on the dashed edge", ["2 > 1 ✓", "3 < 3 ✗", "No"],
        tw("Is (0, −1) in the region x ≤ 0 and y ≥ −1? Explain.", "Yes: 0 ≤ 0 and −1 ≥ −1", ["0 ≤ 0 ✓", "−1 ≥ −1 ✓", "Yes"]))],
  "silver": [
   item("LO1", "Write the inequality for the region on or to the left of the line x = −3.", "x ≤ −3", ["Left: smaller x", "On the line too: ≤", "x ≤ −3"],
        tw("Write the inequality for the region above the dashed line y = 4.", "y > 4", ["Above: bigger y", "Dashed: >", "y > 4"])),
   item("LO1", "The region y < 2 has its boundary moved 3 down. Write the new inequality.", "y < −1", ["2 − 3 = −1", "The symbol stays", "y < −1"],
        tw("The region x ≥ −4 has its boundary moved 5 to the right. Write the new inequality.", "x ≥ 1", ["−4 + 5 = 1", "The symbol stays", "x ≥ 1"])),
   item("LO2", "How many of (0, 0), (2, 2), (3, −1) and (−1, 1) are in the region 0 ≤ x ≤ 3 and −1 < y ≤ 2?", "2: (0, 0) and (2, 2)", ["(0, 0) ✓, (2, 2) ✓", "(3, −1): −1 > −1 ✗", "(−1, 1): 0 ≤ −1 ✗"],
        tw("How many of (1, 1), (4, 0), (2, −2) and (0, 3) are in the region 0 < x < 4 and −2 ≤ y < 3?", "2: (1, 1) and (2, −2)", ["(1, 1) ✓, (2, −2) ✓", "(4, 0): 4 < 4 ✗", "(0, 3): 0 > 0 ✗"])),
   item("LO2", "Write two inequalities for the rectangle with corners (1, −2) and (5, 3), not including its edges.", "1 < x < 5 and −2 < y < 3", ["x from 1 to 5", "y from −2 to 3", "Edges not included: <"],
        tw("Write two inequalities for the rectangle with corners (−4, 0) and (2, 6), including its edges.", "−4 ≤ x ≤ 2 and 0 ≤ y ≤ 6", ["x from −4 to 2", "y from 0 to 6", "Edges included: ≤"])),
   item("LO2", "Find the area of the region −2 ≤ x ≤ 4 and 1 ≤ y ≤ 5.", "24", ["Width 6", "Height 4", "6 × 4 = 24"],
        tw("Find the area of the region 0 ≤ x ≤ 7 and −3 ≤ y ≤ 0.", "21", ["Width 7", "Height 3", "21"]))],
  "gold": [
   item("LO2", "The region 2 ≤ x ≤ 8 and −1 ≤ y ≤ k has area 30. Find k.", "4", ["Width 6", "Height 30 ÷ 6 = 5", "−1 + 5 = 4"],
        tw("The region −3 ≤ x ≤ 1 and k ≤ y ≤ 2 has area 20. Find k.", "−3", ["Width 4", "Height 5", "2 − 5 = −3"])),
   item("LO2", "Write inequalities for the square with opposite corners (−1, 2) and (3, 6), including its edges.", "−1 ≤ x ≤ 3 and 2 ≤ y ≤ 6", ["x from −1 to 3", "y from 2 to 6", "≤ for the edges"],
        tw("Write inequalities for the square with opposite corners (0, −5) and (4, −1), not including its edges.", "0 < x < 4 and −5 < y < −1", ["x from 0 to 4", "y from −5 to −1", "<"])),
   item("LO1", "The region x > a contains (2, 0) but not (−1, 0). List the whole-number values a could be.", "−1, 0 and 1", ["2 > a, so a < 2", "−1 > a is false, so a ≥ −1", "−1, 0, 1"],
        tw("The region y ≤ k contains (0, −3) but not (0, 1). List the whole-number values k could be.", "−3, −2, −1 and 0", ["k ≥ −3", "k < 1", "−3, −2, −1, 0"])),
   item("LO2", "How many points with whole-number coordinates are in the region −1 < x ≤ 2 and 0 ≤ y < 3?", "9", ["x: 0, 1, 2", "y: 0, 1, 2", "3 × 3 = 9"],
        tw("How many points with whole-number coordinates are in the region 0 ≤ x < 4 and −2 < y ≤ 0?", "8", ["x: 0 to 3", "y: −1, 0", "4 × 2 = 8"])),
   item("LO2", "Explain why no point is in both x < 1 and x > 4.", "No number is less than 1 and more than 4 at once, so the regions don't overlap", ["x < 1: left of x = 1", "x > 4: right of x = 4", "No overlap"],
        tw("Explain why no point is in both y ≥ 3 and y ≤ −2.", "No number is at least 3 and at most −2, so the regions don't overlap", ["Above y = 3", "Below y = −2", "No overlap"]))]},
 "exitWritten": True,
 "exitA": [{"q": "Write the inequality for the region on or above the line y = −2.", "a": "y ≥ −2"},
           {"q": "Is (3, 1) in the region x ≤ 3 and y > 1? Explain.", "a": "No: 3 ≤ 3 is true, but 1 > 1 is false"}],
 "exitB": [{"q": "Write the inequality for the region to the left of the dashed line x = 4.", "a": "x < 4"},
           {"q": "Is (0, 2) in the region x > −1 and y ≤ 2? Explain.", "a": "Yes: 0 > −1 and 2 ≤ 2"}],
 "plenary": {"q": "How do you decide whether a boundary is solid or dashed, and which side to shade?",
   "follow": "Next lesson: lattice points, the points with whole-number coordinates inside a region.",
   "graph": RG(xa=1, xb=4, ya=-2, yb=2, solid="xa xb"),
   "notes": "Solid for ≤ and ≥, dashed for < and >; test a point to choose the side."},
}
save(Ld, "u4-l3")
