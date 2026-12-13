# Builds u12-l8.json: Year 8 Unit 12 Lesson 8, Bearings and loci
# L.O.1 a distance and a bearing: a circle (locus) and a straight line meet 0, 1 or 2 times; deduce the possible positions
# L.O.2 two distances: two circles meet 0, 1 or 2 times; extra conditions pick out one position
import sys; sys.path.insert(0, "/home/claude/web/u12lib")
from common import *
from draw7 import locus, hits, lab
from kw import KW

def item(lo, q, a, ms, twin, graph=None):
    x = {"ms": ms, "twin": twin}
    if graph: x["graph"] = graph
    return [lo, q, a, x]
def tw(q, a, ms, graph=None):
    t = {"q": q, "a": a, "ms": ms}
    if graph: t["graph"] = graph
    return t

def ship(Pp, b, r=5, show=False, Pn="P"):
    """The circle of radius r round L (0, 0) and the line from P on bearing b (0, 90, 180, 270)."""
    x0, x1 = min(-r - 1, Pp[0] - 1), max(r + 1, Pp[0] + 1); y0, y1 = min(-r - 1, Pp[1] - 1), max(r + 1, Pp[1] + 1)
    Ln = {0: y1 - Pp[1], 90: x1 - Pp[0], 180: Pp[1] - y0, 270: Pp[0] - x0}[b]
    return locus(circles=[("L", [0, 0], r)], rays=[(Pn, Pp, b, Ln)], dots=hits([0, 0], r, Pp, b) if show else (), box=(x0, x1, y0, y1), lp={Pn: (b + 180) % 360, "L": 225 if b != 270 else 315})
def from_L(r, b, show=True):
    """The circle round L and the line from L itself on bearing b."""
    return locus(circles=[("L", [0, 0], r)], rays=[("L", [0, 0], b, r + 1)], dots=hits([0, 0], r, [0, 0], b) if show else (), box=(-r - 1, r + 1, -r - 1, r + 1), lp={"L": (b + 135) % 360})
def two_pts(B, r):
    d = (B[0] ** 2 + B[1] ** 2) ** 0.5
    if d > 2 * r + 1e-9: return []
    m = [B[0] / 2, B[1] / 2]
    if abs(d - 2 * r) < 1e-9: return [m]
    h = (r * r - d * d / 4) ** 0.5; u = [-B[1] / d, B[0] / d]
    return [[round(m[0] + u[0] * h, 4), round(m[1] + u[1] * h, 4)], [round(m[0] - u[0] * h, 4), round(m[1] - u[1] * h, 4)]]
def two(B, r, show=False, rb=None):
    rb = rb or r; vert = B[0] == 0
    return locus(circles=[("A", [0, 0], r), ("B", B, rb)], dots=two_pts(B, r) if show else (), lp={"A": 270 if vert else 180, "B": 90 if vert else 0})
def region(pts_, b0, b1, r=5):
    """Within r of L and on a bearing between b0 and b1 from L: the circle, the two bearing lines and the points."""
    spec = locus(circles=[("L", [0, 0], r)], pts_=pts_, box=(-r - 1, r + 1, -r - 1, r + 1), lp={"L": (b0 + 180 + (b1 - b0) / 2) % 360})
    spec["bear"]["rays"] = [{"at": "L", "b": b0, "len": r, "c": "#E5484D", "arrow": False}, {"at": "L", "b": b1, "len": r, "c": "#E5484D", "arrow": False}]
    return spec

ACT1 = ship([-8, 3], 90)
ACT2 = two([6, 0], 5)

Ld = {
 "id": "U12-L8", "unit": "Year 8 · Bearings", "title": "Bearings and loci",
 "objectives": [
  {"n": "1", "short": "Line and circle", "head": "A distance and a bearing",
   "text": "I can find where a ship could be when I know its distance from one point and its bearing from another.",
   "pos": "Be able to deduce possible locations involving loci and bearings", "cycle": "Part 1"},
  {"n": "2", "short": "Two circles", "head": "Two distances",
   "text": "I can reason about where two circles cross, and use extra facts to pick out one position.",
   "pos": "Experience reasoning about the intersection(s) of straight lines and curved lines", "cycle": "Part 2"}],
 "timing": TIMING("a distance and a bearing", "two distances (with problem solving)"), "pace": PACE,
 "resources": "Squared paper, compasses, rulers. Exit ticket B slips.",
 "prereq": [
  {"title": "Circles", "remind": "Every point on a circle is the same distance (the radius) from the centre.", "eg": "radius 5: (5, 0), (0, 5), (3, 4)"},
  {"title": "Due north, east, south, west", "remind": "Due east or west: y stays the same. Due north or south: x stays the same.", "eg": "due east of (−8, 3): y = 3"},
  {"title": "Coordinates", "remind": "Across first, then up: (x, y).", "eg": "(−4, 3) is 4 left and 3 up"}],
 "explore": {"title": "a line and a circle",
  "intro": "The circle shows every point a fixed distance from L. Move P, change its direction and change the radius. The panel shows where the line from P crosses the circle.",
  "prompts": ["How many times can the line cross the circle?", "Find a place for P where the line just touches the circle.", "Put P inside the circle. How many crossings now?", "When does the line miss the circle completely?"]},
 "keywords": [KW["locus"], KW["distance"], KW["intersection"]],
 "doNow": [
  {"tag": "YESTERDAY · U12 L7 Bearing intersections", "q": "B is due east of A. C is on a bearing of 040° from A and 320° from B. Find angle ACB.", "a": "80°"},
  {"tag": "LAST WEEK · U12 L4 Finding your bearings", "q": "A ship sails 5 km on a bearing of 060°. On what bearing must it sail to get straight back?", "a": "240°"},
  {"tag": "LAST MONTH · U11 L4 Compounding triangles", "q": "What is the angle sum of an octagon?", "a": "1080°"},
  {"tag": "LAST YEAR · Y7 U14 L4 Equivalence", "q": "Write 3/4 as an equivalent fraction with a denominator of 20. What is the numerator?", "a": "15"}],
 "cycles": [
  {"short": "Line and circle", "title": "A distance and a bearing", "los": "Objective 1", "sectionAnim": "circle",
   "concept": {"title": "A circle and a line",
    "points": ["All the points 5 km from L make a circle, centre L, radius 5 km. This is a locus.",
               "A bearing from P makes a straight line out of P.",
               "A straight line can cross a circle twice, touch it once, or miss it. Only the part of the line going the right way from P counts."],
    "key": "A line and a circle meet 0, 1 or 2 times.",
    "graph": ship([-8, 3], 90, show=True),
    "notes": "The line y = 3 crosses the circle at (−4, 3) and (4, 3): both are east of P."},
   "pairs": [
    {"change": "a bearing from the centre.",
     "method": {"title": "A bearing from L", "steps": [["All the points 5 km from L.", "a circle, radius 5"], ["The line from L on 090°: due east.", "y = 0, going right"], ["Where it meets the circle: once.", "(5, 0)"]]},
     "ido": {"q": "L is at (0, 0). A ship is 5 km from L, on a bearing of 090° from L. Where is the ship?", "steps": ["a circle, radius 5", "y = 0, going right", "(5, 0)"], "graph": from_L(5, 90)},
     "wedo": {"q": "L is at (0, 0). A ship is 4 km from L, on a bearing of 180° from L. Where is the ship?", "steps": ["a circle, radius 4", "x = 0, going down", "(0, −4)"], "graph": from_L(4, 180)}},
    {"change": "a bearing from another point.",
     "method": {"title": "A bearing from P", "steps": [["The circle, radius 5, round L.", "through (±4, 3) and (±3, 4)"], ["The line due east from P (−8, 3).", "y = 3, going right"], ["Where they cross, east of P.", "(−4, 3) and (4, 3)"]]},
     "ido": {"q": "L is at (0, 0). A ship is 5 km from L and due east of P (−8, 3). Find the possible positions.", "steps": ["through (±4, 3) and (±3, 4)", "y = 3, going right", "(−4, 3) and (4, 3)"], "graph": ship([-8, 3], 90, show=True)},
     "wedo": {"q": "L is at (0, 0). A ship is 5 km from L and due north of Q (3, −8). Find the possible positions.", "steps": ["through (3, ±4) and (4, ±3)", "x = 3, going up", "(3, −4) and (3, 4)"], "graph": ship([3, -8], 0, show=True, Pn="Q")}},
    {"change": "how many positions?",
     "method": {"title": "Which way does the line go?", "steps": [["Where the whole line y = 4 crosses the circle.", "(−3, 4) and (3, 4)"], ["Due east of P (0, 4): only points to the right of P.", "x > 0"], ["Count them.", "1: (3, 4)"]]},
     "ido": {"q": "L is at (0, 0). A ship is 5 km from L and due east of P (0, 4). How many positions are possible?", "steps": ["(−3, 4) and (3, 4)", "x > 0", "1: (3, 4)"], "graph": ship([0, 4], 90, show=True)},
     "wedo": {"q": "L is at (0, 0). A ship is 5 km from L and due east of P (6, 3). How many positions are possible?", "steps": ["(−4, 3) and (4, 3)", "x > 6", "0"], "graph": ship([6, 3], 90)}}],
   "cloze": {"text": "All the points 5 km from L make a {circle}. A bearing from P makes a straight {line}. A line can cross a circle at most {twice}. Only the part of the line going the right way from {P} counts.",
             "extra": ["square", "once", "L"]},
   "mcqs": [
    {"q": "What shape do all the points 4 km from A make?", "opts": ["A circle, centre A, radius 4 km", "A square round A", "A straight line through A", "A circle, centre A, radius 8 km"], "ans": "A",
     "why": ["✓ The same distance in every direction", "The corners of a square are further away", "A line goes off to any distance", "8 km is the diameter, not the radius"], "notes": ""},
    {"q": "At most how many times can a straight line cross a circle?", "opts": ["2", "1", "3", "4"], "ans": "A",
     "why": ["✓ In one side and out of the other", "That's when it just touches", "A straight line can't turn back in", "A straight line can't turn back in"], "notes": "In, then out."}],
   "miscons": [
    {"who": "Oli", "task": "L is at (0, 0). A ship is 5 km from L and due east of P (0, 4). How many positions are possible?",
     "lines": ["the line y = 4 crosses the circle at (−3, 4) and (3, 4)", "so there are 2 positions"], "wrong": 1,
     "why": "Due east of P only goes right from P, so x must be more than 0. (−3, 4) is west of P.",
     "fix": ["the line y = 4 crosses the circle at (−3, 4) and (3, 4)", "only (3, 4) is east of P, so there is 1 position"],
     "graph": ship([0, 4], 90, show=True), "notes": "A bearing is a line going one way from the point, not both ways."}],
   "activity": {"title": "A distance and a bearing", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. How many points are 5 km from L and due east of P?", "a": "2"},
       {"q": "Use the diagram. Write the coordinates of the crossing nearer to P.", "a": "(−4, 3)"},
       {"q": "Use the diagram. Write the coordinates of the other crossing.", "a": "(4, 3)"}],
     "yellow": [
       {"q": "L is at (0, 0). A ship is 5 km from L, on a bearing of 270° from L. Where is the ship?", "a": "(−5, 0)"},
       {"q": "L is at (0, 0). A ship is 5 km from L and due north of Q (4, −8). How many positions are possible?", "a": "2"},
       {"q": "L is at (0, 0). A ship is 5 km from L and due west of P (−2, 4). How many positions are possible?", "a": "1"}],
     "red": [
       {"q": "L is at (0, 0). A ship is 5 km from L and due south of P (3, 2). Find the ship.", "a": "(3, −4)"},
       {"q": "L is at (0, 0). A ship is 5 km from L and due east of P (−1, 6). How many positions are possible?", "a": "0"},
       {"q": "L is at (0, 0). A ship is 5 km from L and due north of P (5, −7). Find the ship.", "a": "(5, 0)"}]},
    "graph": {"tier": "green", **ACT1}},
   "hinge": {"q": "L is at (0, 0). How many points are 5 km from L and due east of P (0, 7)?", "opts": ["0", "1", "2", "As many as you like"], "ans": "A", "fs": "26",
    "why": ["✓ y = 7 is above the circle (the top is y = 5)", "That's y = 5: it would just touch", "That needs y between −5 and 5", "The circle is only 5 km round L"], "notes": "Sketch the circle first."}},
  {"short": "Two circles", "title": "Two distances", "los": "Objective 2", "sectionAnim": "two",
   "concept": {"title": "Where two circles meet",
    "points": ["Points 5 km from A make a circle round A. Points 5 km from B make a circle round B.",
               "Points 5 km from both are where the circles cross: two circles meet 0, 1 or 2 times.",
               "The two radii add up to more than AB: they cross twice. Exactly AB: they touch once, halfway. Less: they never meet."],
    "key": "Two circles meet 0, 1 or 2 times.",
    "graph": two([6, 0], 5, show=True),
    "notes": "5 + 5 = 10 is more than 6, so they cross twice: (3, 4) and (3, −4)."},
   "pairs": [
    {"change": "two crossings.",
     "method": {"title": "Two circles", "steps": [["Add the two distances. Compare with AB.", "5 + 5 = 10, more than 6"], ["So the circles cross twice, either side of AB.", "2 points"], ["Read them off the grid.", "(3, 4) and (3, −4)"]]},
     "ido": {"q": "A is at (0, 0) and B is at (6, 0). Find the points that are 5 km from A and 5 km from B.", "steps": ["5 + 5 = 10, more than 6", "2 points", "(3, 4) and (3, −4)"], "graph": two([6, 0], 5, show=True)},
     "wedo": {"q": "A is at (0, 0) and B is at (8, 0). Find the points that are 5 km from A and 5 km from B.", "steps": ["5 + 5 = 10, more than 8", "2 points", "(4, 3) and (4, −3)"], "graph": two([8, 0], 5, show=True)}},
    {"change": "touch or miss.",
     "method": {"title": "Touch or miss?", "steps": [["Add the two distances.", "4 + 4 = 8"], ["Compare with AB.", "the same as AB"], ["Equal: they touch once, halfway. Less: never.", "1 point: (4, 0)"]]},
     "ido": {"q": "A is at (0, 0) and B is at (8, 0). How many points are 4 km from A and 4 km from B?", "steps": ["4 + 4 = 8", "the same as AB", "1 point: (4, 0)"], "graph": two([8, 0], 4, show=True)},
     "wedo": {"q": "A is at (0, 0) and B is at (10, 0). How many points are 4 km from A and 4 km from B?", "steps": ["4 + 4 = 8", "less than AB (10)", "0 points"], "graph": two([10, 0], 4)}},
    {"change": "an extra fact.",
     "method": {"title": "Pick one with an extra fact", "steps": [["Where the two circles cross.", "(4, 3) and (−4, 3)"], ["The extra fact: east of A, so x > 0.", "x > 0"], ["The one point left.", "C (4, 3)"]]},
     "ido": {"q": "A is at (0, 0) and B is at (0, 6). C is 5 km from A and 5 km from B, and east of A. Find C.", "steps": ["(4, 3) and (−4, 3)", "x > 0", "C (4, 3)"], "graph": two([0, 6], 5, show=True)},
     "wedo": {"q": "A is at (0, 0) and B is at (6, 0). C is 5 km from A and 5 km from B, and south of AB. Find C.", "steps": ["(3, 4) and (3, −4)", "y < 0", "C (3, −4)"], "graph": two([6, 0], 5, show=True)}}],
   "cloze": {"text": "Two circles can cross {twice}, touch {once}, or never meet. If the two distances add up to less than AB, the circles {never} meet. An extra fact, like a bearing, can pick out {one} position.",
             "extra": ["three", "always", "every"]},
   "mcqs": [
    {"q": "A and B are 6 km apart. Circles of radius 5 km round A and round B…", "opts": ["cross twice", "touch once", "never meet", "cross three times"], "ans": "A",
     "why": ["✓ 5 + 5 = 10, more than 6", "That needs 5 + 5 = 6", "That needs 5 + 5 less than 6", "Two circles meet at most twice"], "notes": ""},
    {"q": "A and B are 8 km apart. Circles of radius 4 km round A and round B…", "opts": ["touch once, halfway between A and B", "cross twice", "never meet", "are the same circle"], "ans": "A",
     "why": ["✓ 4 + 4 = 8, exactly AB", "That needs more than 8", "That needs less than 8", "They have different centres"], "notes": "Equal: they just touch."}],
   "miscons": [
    {"who": "Ava", "task": "A and B are 10 km apart. How many points are 4 km from A and 4 km from B?",
     "lines": ["4 + 4 = 8", "two circles always cross twice", "so there are 2 points"], "wrong": 1,
     "why": "8 is less than 10: the circles don't reach each other, so they never meet.",
     "fix": ["4 + 4 = 8, less than 10", "the circles don't reach each other", "so there are no points"],
     "graph": two([10, 0], 4), "notes": "Sketch it: there's a gap in the middle."}],
   "activity": {"title": "Two distances", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. How many points are 5 km from A and 5 km from B?", "a": "2"},
       {"q": "Use the diagram. Write the coordinates of the point north of AB.", "a": "(3, 4)"},
       {"q": "Use the diagram. Write the coordinates of the point south of AB.", "a": "(3, −4)"}],
     "yellow": [
       {"q": "A is at (0, 0) and B is at (8, 0). How many points are 4 km from A and 4 km from B?", "a": "1"},
       {"q": "A is at (0, 0) and B is at (12, 0). How many points are 5 km from A and 5 km from B?", "a": "0"},
       {"q": "A is at (0, 0) and B is at (0, 6). C is 5 km from A and 5 km from B, and west of A. Find C.", "a": "(−4, 3)"}],
     "red": [
       {"q": "A is at (0, 0) and B is at (6, 0). C is 5 km from A, 5 km from B, and on a bearing between 090° and 180° from A. Find C.", "a": "(3, −4)"},
       {"q": "A and B are 10 km apart. C is the same distance from A and from B, and there is only one possible point. How far is C from A?", "a": "5 km"},
       {"q": "A is at (2, 1) and B is at (8, 1). C is 5 km from A and 5 km from B, and north of AB. Find C.", "a": "(5, 5)"}]},
    "graph": {"tier": "green", **ACT2}},
   "problem": {"title": "The treasure",
    "context": "Each square is 1 m. The treasure is 5 m from the oak tree O (0, 0) and 5 m from the well W (0, 6). It is also due east of the gate G (−2, 3).",
    "question": "(a) How many points are 5 m from both O and W? (b) Find the x-coordinate of the treasure. (c) Find its y-coordinate.",
    "think": ["Draw both circles: where do they cross?", "Due east of G: the line y = 3, going right from G.", "Which crossing is east of G?"],
    "graph": locus(circles=[("O", [0, 0], 5), ("W", [0, 6], 5)], pts_=[("G", [-2, 3])], lp={"O": 270, "W": 90, "G": 90}),
    "answer": ["(a) 5 + 5 = 10, more than 6: the circles cross twice, at (−4, 3) and (4, 3).", "(b) Only (4, 3) is east of G (x > −2): x = 4.", "(c) y = 3."],
    "notes": "Check: (4, 3) is 5 m from O (a 3-4-5 triangle) and 5 m from W."},
   "hinge": {"q": "A and B are 10 km apart. How many points are 3 km from A and 3 km from B?", "opts": ["0", "1", "2", "4"], "ans": "A", "fs": "26",
    "why": ["✓ 3 + 3 = 6, less than 10: they never meet", "That needs 3 + 3 = 10", "That needs 3 + 3 more than 10", "Two circles meet at most twice"], "notes": "Add the distances, compare with AB."}}],
 "tiered": {
  "bronze": [
   item("LO1", "Describe all the points that are 3 km from A.", "A circle, centre A, radius 3 km.",
        ["A circle", "Centre A", "Radius 3 km"],
        tw("Describe all the points that are 6 km from B.", "A circle, centre B, radius 6 km.", ["A circle", "Centre B", "Radius 6 km"])),
   item("LO1", "L is at (0, 0). A ship is 5 km from L, on a bearing of 000° from L. Where is the ship?", "(0, 5)",
        ["The circle, radius 5, round L", "Due north from L: x = 0", "(0, 5)"],
        tw("L is at (0, 0). A ship is 3 km from L, on a bearing of 270° from L. Where is the ship?", "(−3, 0)", ["The circle, radius 3, round L", "Due west from L: y = 0", "(−3, 0)"])),
   item("LO1", "Use the diagram. How many points are 5 km from L and due east of P?", "2",
        ["The line due east from P: y = 4", "It crosses the circle twice: (−3, 4) and (3, 4)", "Both are east of P: 2"],
        tw("Use the diagram. How many points are 5 km from L and due east of P?", "1", ["The line due east from P: y = 5", "It just touches the circle at (0, 5)", "1"], ship([-7, 5], 90)),
        ship([-7, 4], 90)),
   item("LO2", "A and B are 6 km apart. How many points are 5 km from A and 5 km from B?", "2",
        ["5 + 5 = 10", "More than 6, so the circles cross", "2 points"],
        tw("A and B are 12 km apart. How many points are 5 km from A and 5 km from B?", "0", ["5 + 5 = 10", "Less than 12, so the circles never meet", "0 points"])),
   item("LO2", "A is at (0, 0) and B is at (6, 0). Find the points that are 5 km from A and 5 km from B.", "(3, 4) and (3, −4)",
        ["Draws both circles, radius 5", "They cross twice", "(3, 4) and (3, −4)"],
        tw("A is at (0, 0) and B is at (0, 6). Find the points that are 5 km from A and 5 km from B.", "(4, 3) and (−4, 3)", ["Draws both circles, radius 5", "They cross twice", "(4, 3) and (−4, 3)"]))],
  "silver": [
   item("LO1", "L is at (0, 0). A ship is 5 km from L and due north of Q (3, −8). Find the possible positions.", "(3, −4) and (3, 4)",
        ["The circle, radius 5, round L", "The line x = 3, going up from Q", "(3, −4) and (3, 4): both are north of Q"],
        tw("L is at (0, 0). A ship is 5 km from L and due north of Q (−4, −9). Find the possible positions.", "(−4, −3) and (−4, 3)", ["The circle, radius 5, round L", "The line x = −4, going up from Q", "(−4, −3) and (−4, 3): both are north of Q"])),
   item("LO1", "L is at (0, 0). A ship is 5 km from L and due east of P (0, 3). How many positions are possible? Explain.", "1: (4, 3). (−4, 3) is west of P.",
        ["y = 3 crosses the circle at (−4, 3) and (4, 3)", "Only points east of P (x > 0) count", "1 position: (4, 3)"],
        tw("L is at (0, 0). A ship is 5 km from L and due east of P (5, 4). How many positions are possible? Explain.", "0: the crossings (−3, 4) and (3, 4) are both west of P.", ["y = 4 crosses the circle at (−3, 4) and (3, 4)", "Only points east of P (x > 5) count", "0 positions"])),
   item("LO1", "Construct it. On squared paper, use 1 cm for 1 km. Mark L at (0, 0) and P at (−7, 2). With compasses, draw all the points 5 km from L. With a ruler, draw the line due east from P. Mark where the ship could be, and estimate the coordinates.", "Two positions: about (−4.6, 2) and (4.6, 2).",
        ["Circle drawn with compasses: centre L, radius 5 cm", "Line drawn from P going right, along y = 2", "Both crossings marked: about (−4.6, 2) and (4.6, 2), within 0.2"],
        tw("Construct it. On squared paper, use 1 cm for 1 km. Mark L at (0, 0) and Q at (2, −8). With compasses, draw all the points 5 km from L. With a ruler, draw the line due north from Q. Mark where the ship could be, and estimate the coordinates.", "Two positions: about (2, −4.6) and (2, 4.6).",
           ["Circle drawn with compasses: centre L, radius 5 cm", "Line drawn from Q going up, along x = 2", "Both crossings marked: about (2, −4.6) and (2, 4.6), within 0.2"])),
   item("LO2", "A is at (0, 0) and B is at (6, 0). C is 5 km from A and 5 km from B, and south of AB. Find C.", "(3, −4)",
        ["The circles cross at (3, 4) and (3, −4)", "South of AB: y < 0", "C (3, −4)"],
        tw("A is at (0, 0) and B is at (0, 6). C is 5 km from A and 5 km from B, and west of AB. Find C.", "(−4, 3)", ["The circles cross at (4, 3) and (−4, 3)", "West of AB: x < 0", "C (−4, 3)"])),
   item("LO1", "Use the diagram. Which of the points P, Q, R and S are within 5 km of L and on a bearing between 000° and 090° from L?", "P and S",
        ["The region: inside the circle, between the 000° and 090° lines (north-east)", "P and S are inside it", "Q is north-west of L; R is outside the circle"],
        tw("Use the diagram. Which of the points P, Q, R and S are within 5 km of L and on a bearing between 090° and 180° from L?", "P only",
           ["The region: inside the circle, between the 090° and 180° lines (south-east)", "P is inside it", "Q is outside the circle; R and S are on the wrong side"],
           region([("P", [2, -2]), ("Q", [4, -4]), ("R", [-1, -3]), ("S", [-2, 2])], 90, 180)),
        region([("P", [2, 2]), ("Q", [-2, 3]), ("R", [4, 4]), ("S", [1, 4])], 0, 90))],
  "gold": [
   item("LO2", "A and B are 10 km apart. C is the same distance, d km, from A and from B, and there is only one possible point C. Find d.", "5",
        ["Only one point: the circles just touch", "d + d = 10", "d = 5"],
        tw("A and B are 14 km apart. C is the same distance, d km, from A and from B, and there is only one possible point C. Find d.", "7", ["Only one point: the circles just touch", "d + d = 14", "d = 7"])),
   item("LO1", "L is at (0, 0). A ship is 5 km from L, due east of P (−6, 3), and on a bearing between 000° and 090° from L. Find the ship.", "(4, 3)",
        ["y = 3 crosses the circle at (−4, 3) and (4, 3): both east of P", "Between 000° and 090° from L: north-east, so x > 0", "(4, 3)"],
        tw("L is at (0, 0). A ship is 5 km from L, due north of Q (−3, −7), and on a bearing between 270° and 360° from L. Find the ship.", "(−3, 4)",
           ["x = −3 crosses the circle at (−3, −4) and (−3, 4): both north of Q", "Between 270° and 360° from L: north-west, so y > 0", "(−3, 4)"])),
   item("LO2", "A is at (0, 0) and B is at (6, 0). Tom says there are 4 points 5 km from A and 5 km from B, because each circle gives 2. Is he right? Explain.", "No: two circles meet at most twice. The points are (3, 4) and (3, −4).",
        ["Says no", "Two circles meet at most twice", "2 points: (3, 4) and (3, −4)"],
        tw("A is at (0, 0) and B is at (6, 0). Jess says circles of radius 3 km round A and B cross twice. Is she right? Explain.", "No: 3 + 3 = 6 = AB, so they just touch once, at (3, 0).", ["Says no", "3 + 3 = 6, the same as AB", "They touch once, at (3, 0)"])),
   item("LO1", "L is at (0, 0). P is at (−8, k). Find the two values of k for which exactly one point is 5 km from L and due east of P.", "k = 5 or k = −5",
        ["One point: the line y = k just touches the circle", "The top and bottom of the circle are (0, 5) and (0, −5)", "k = 5 or k = −5"],
        tw("L is at (0, 0). Q is at (k, −9). Find the two values of k for which exactly one point is 4 km from L and due north of Q.", "k = 4 or k = −4",
           ["One point: the line x = k just touches the circle", "The sides of the circle are (4, 0) and (−4, 0)", "k = 4 or k = −4"])),
   item("LO2", "A is at (0, 0) and B is at (0, 6). Find the distance between the two points that are 5 km from A and 5 km from B.", "8 km",
        ["The points are (4, 3) and (−4, 3)", "The same y, so subtract the x's", "4 − (−4) = 8 km"],
        tw("A is at (0, 0) and B is at (8, 0). Find the distance between the two points that are 5 km from A and 5 km from B.", "6 km", ["The points are (4, 3) and (4, −3)", "The same x, so subtract the y's", "3 − (−3) = 6 km"]))]},
 "exitWritten": True,
 "exitA": [{"q": "L is at (0, 0). A ship is 5 km from L and due north of Q (4, −7). Find the possible positions.", "a": "(4, −3) and (4, 3)"},
           {"q": "A and B are 9 km apart. How many points are 4 km from A and 4 km from B?", "a": "0"}],
 "exitB": [{"q": "L is at (0, 0). A ship is 5 km from L, on a bearing of 270° from L. Where is the ship?", "a": "(−5, 0)"},
           {"q": "A is at (0, 0) and B is at (6, 0). How many points are 5 km from A and 5 km from B?", "a": "2"}],
 "plenary": {"q": "Why can a straight line and a circle meet at most twice, but two straight lines at most once?",
   "follow": "End of the unit: bearings. Next: the unit test.",
   "graph": ship([-8, 3], 90, show=True),
   "notes": "A line goes in one side of a circle and out of the other. Two straight lines cross once and then move apart."},
}
save(Ld, "u12-l8")
