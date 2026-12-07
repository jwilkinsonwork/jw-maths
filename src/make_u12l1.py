# Builds u12-l1.json: Year 8 Unit 12 Lesson 1, Introduction to bearings
import sys; sys.path.insert(0, "/home/claude/web/u12lib")
from common import *
from kw import KW

O = [0, 0]
def one(b, t=None, d=2, extra=None, lp=None):
    """A with a north line, B on bearing b, the bearing marked."""
    B = go(O, b, d)
    o = dict(pts=[P("A", O, north=True, lp=lp if lp is not None else (b + 180) % 360), P("B", B, lp=b)], lines=[{"a": "A", "b": "B"}], bears=[{"at": "A", "to": "B", "t": t if t is not None else b3(b)}])
    if extra: o.update(extra)
    return bear(**o)
def past(b, ref, t):
    """B on bearing b, with the angle marked from compass direction ref (clockwise) instead of from north."""
    B = go(O, b, 2)
    return bear(pts=[P("A", O, north=True, lp=(b + 180) % 360), P("B", B, lp=b)], lines=[{"a": "A", "b": "B"}, {"a": "A", "b": go(O, ref, 1.4), "dash": True, "c": "#8A93B0"}],
                angs=[{"at": "A", "from": ref, "to": "B", "t": t}], texts=[{"at": go(O, ref, 1.65), "t": {0: "N", 90: "E", 180: "S", 270: "W"}[ref], "c": "#4A4F75"}])
ROSE = bear(compass={"at": O, "r": 1, "eight": True}, pts=[])
def rose_with(b, t):
    return bear(compass={"at": O, "r": 1, "eight": True}, pts=[], rays=[{"at": O, "b": b, "len": 1.0, "c": "#E5484D"}], bears=[{"at": O, "to": b, "t": t, "r": 1.4}])
def walk(n, start, show=2, lab=True, cw=True):
    """Walking a regular polygon clockwise: side i on bearing start + i × 360/n. North lines and bearings at the first `show` corners."""
    V = [O]
    for i in range(n - 1): V.append(go(V[-1], (start + i * 360 / n) % 360, 1))
    names = [chr(65 + i) for i in range(n)]
    pts = [P(names[i], V[i], north=i < show, lab=names[i] if lab else "", lp=None) for i in range(n)]
    for i, p in enumerate(pts):  # label outside the shape
        c = [sum(v[0] for v in V) / n, sum(v[1] for v in V) / n]; p["lp"] = round(brgof(c, V[i]))
    lines = [{"a": names[i], "b": names[(i + 1) % n], "arrow": True} for i in range(n)]
    bears = [{"at": names[i], "to": names[(i + 1) % n], "t": b3((start + i * 360 / n) % 360)} for i in range(show)]
    return bear(pts=pts, lines=lines, bears=bears, nl=0.55)

Ld = {
 "id": "U12-L1", "unit": "Year 8 · Bearings", "title": "Introduction to bearings",
 "objectives": [
  {"n": "1", "short": "Bearing rules", "head": "Measuring and writing bearings",
   "text": "I can read and write a bearing: measured clockwise from north, with three figures, and link bearings to compass points.",
   "pos": "Understand that bearings are a describer of direction; be able to use correct bearing notation and conventions", "cycle": "Part 1"},
  {"n": "2", "short": "Polygon walks", "head": "Bearings and regular polygons",
   "text": "I can find the bearings of the sides of a regular polygon walked clockwise, and find the polygon from its bearings.",
   "pos": "Experience emerging patterns of bearings and regular polygons", "cycle": "Part 2"}],
 "timing": TIMING("read and write bearings", "walk round regular polygons"), "pace": PACE,
 "resources": "Protractors (optional). Exit ticket B slips.",
 "prereq": [
  {"title": "Compass points", "remind": "N, E, S, W go clockwise; NE is halfway between N and E.", "eg": "turn clockwise from N to E"},
  {"title": "A full turn", "remind": "360°; a half turn is 180°, a quarter turn 90°.", "eg": "N to S is a half turn"},
  {"title": "Exterior angles", "remind": "Each exterior angle of a regular polygon is 360 ÷ n.", "eg": "a regular hexagon: 60°"}],
 "explore": {"title": "bearing dial",
  "intro": "Turn the pointer. The panel shows its bearing as a three-figure bearing and the nearest compass point.",
  "prompts": ["Where is 000°? Where is 090°?", "Why do bearings need three figures?", "What bearing is halfway between E and S?", "Why can't a bearing be 400°?"]},
 "keywords": [KW["bearing"], KW["north"], KW["three-figure bearing"]],
 "doNow": [
  {"tag": "YESTERDAY · U11 L12 Angle notation", "q": "ABCDEF is a regular hexagon with centre O. Find ∠AOB.", "a": "60°"},
  {"tag": "LAST WEEK · U11 L9 Exterior angles", "q": "Four exterior angles of a pentagon are 60°, 80°, 70° and 75°. Find the fifth exterior angle.", "a": "75°"},
  {"tag": "LAST MONTH · U10 L5 Using the line of best fit", "q": "A line of best fit goes through (0, 2) and (10, 22). Estimate y when x = 5.", "a": "12"},
  {"tag": "LAST YEAR · Y7 U13 L5 Highest common factor", "q": "What is the highest common factor of 24 and 36?", "a": "12"}],
 "work": {"dn1": True, "dn2": True},
 "cycles": [
  {"short": "Bearing rules", "title": "Measuring and writing bearings", "los": "Objective 1", "sectionAnim": "dial",
   "concept": {"title": "Clockwise from north, three figures",
    "points": ["A bearing is a direction. It is the angle measured clockwise from north.",
               "Always write a bearing with three figures: 65° becomes 065°, and north is 000°.",
               "The bearing of B from A is measured at A: draw a north line at A, then turn clockwise to the line AB."],
    "key": "Bearing of B from A: start at north at A, turn clockwise to B, write three figures.",
    "graph": one(65),
    "notes": "Compass points: N 000°, NE 045°, E 090°, SE 135°, S 180°, SW 225°, W 270°, NW 315°."},
   "pairs": [
    {"change": "reading a bearing.",
     "method": {"title": "Read a bearing", "steps": [["Start at the north line at A.", "north"], ["Turn clockwise to the line AB.", "65°"], ["Write it with three figures.", "065°"]]},
     "ido": {"q": "Find the bearing of B from A.", "steps": ["north at A", "65°", "065°"], "graph": one(65)},
     "wedo": {"q": "Find the bearing of B from A.", "steps": ["north at A", "140°", "140°"], "graph": one(140)}},
    {"change": "past south.",
     "method": {"title": "Bearings past 180°", "steps": [["Clockwise from north to south is a half turn.", "180°"], ["Then add the angle past south.", "180 + 70"], ["Bearing.", "250°"]]},
     "ido": {"q": "B is 70° clockwise past south from A. Find the bearing of B from A.", "steps": ["180°", "180 + 70", "250°"], "graph": past(250, 180, "70°")},
     "wedo": {"q": "B is 35° clockwise past west from A. Find the bearing of B from A.", "steps": ["270°", "270 + 35", "305°"], "graph": past(305, 270, "35°")}},
    {"change": "compass points.",
     "method": {"title": "Compass points as bearings", "steps": [["Bearings of the two main points either side.", "E 090°, S 180°"], ["SE is halfway between them.", "(90 + 180) ÷ 2"], ["Bearing.", "135°"]]},
     "ido": {"q": "What is the bearing of south-east?", "steps": ["090°, 180°", "halfway", "135°"], "graph": rose_with(135, "135°")},
     "wedo": {"q": "What is the bearing of north-west?", "steps": ["270°, 360°", "halfway", "315°"], "graph": rose_with(315, "315°")}}],
   "cloze": {"text": "A bearing is measured from {north}, turning {clockwise}. It is always written with {three} figures, so east is {090}°.",
             "extra": ["south", "anticlockwise", "two"]},
   "mcqs": [
    {"q": "Which is the correct way to write a bearing of 40°?", "opts": ["040°", "40°", "400°", "0.40°"], "ans": "A",
     "why": ["✓ Three figures", "Needs three figures", "That's more than a full turn", "Not a bearing"], "notes": ""},
    {"q": "What is the bearing of west?", "opts": ["270°", "090°", "180°", "360°"], "ans": "A",
     "why": ["✓ Three quarter turns clockwise", "That's east", "That's south", "That's north (000°)"], "notes": ""}],
   "miscons": [
    {"who": "Tom", "task": "B is 60° anticlockwise from north at A. Find the bearing of B from A.",
     "lines": ["start at north at A", "turn to the line AB: 60°", "so the bearing is 060°"], "wrong": 1,
     "why": "Bearings always turn clockwise from north. Going clockwise from north to the line AB is almost a full turn: 360 − 60.",
     "fix": ["start at north at A", "turn clockwise to AB: 360 − 60 = 300°", "so the bearing is 300°"],
     "graph": bear(pts=[P("A", O, north=True, lp=120), P("B", go(O, 300, 2), lp=300)], lines=[{"a": "A", "b": "B"}], angs=[{"at": "A", "from": "B", "to": "N", "t": "60°"}]),
     "notes": "Clockwise, always."}],
   "activity": {"title": "Measuring and writing bearings", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. What is the bearing of east?", "a": "090°"},
       {"q": "Use the diagram. What is the bearing of the direction opposite north-east?", "a": "225°"},
       {"q": "Use the diagram. What is the bearing of west?", "a": "270°"}],
     "yellow": [
       {"q": "B is 75° clockwise from north at A. Write the bearing of B from A.", "a": "075°"},
       {"q": "What bearing is exactly halfway between east and south-east?", "a": "112.5°"},
       {"q": "A ship sails 30° clockwise past south. What is its bearing?", "a": "210°"}],
     "red": [
       {"q": "A plane flies on a bearing of 300°. How many degrees anticlockwise from north is that?", "a": "60°"},
       {"q": "Which compass point is on a bearing of 225°?", "a": "SW"},
       {"q": "A boat faces a bearing of 250°. It turns 140° clockwise. What is its new bearing?", "a": "030°"}]},
    "graph": {"tier": "green", **ROSE}},
   "hinge": {"q": "What is the bearing of south-west?", "opts": ["225°", "135°", "045°", "315°"], "ans": "A", "fs": "26",
    "why": ["✓ Halfway between 180° and 270°", "That's SE", "That's NE", "That's NW"], "notes": ""}},
  {"short": "Polygon walks", "title": "Bearings and regular polygons", "los": "Objective 2", "sectionAnim": "walk",
   "concept": {"title": "Each corner adds the exterior angle",
    "points": ["Walk round a regular polygon, turning clockwise at each corner.",
               "At each corner you turn through the exterior angle, 360 ÷ n, so each side's bearing is 360 ÷ n more than the last.",
               "If a bearing goes past 360°, take off 360°: 390° is 030°."],
    "key": "Next bearing = last bearing + 360 ÷ n (take off 360 if you need to).",
    "graph": walk(4, 0, show=4),
    "notes": "A square from 000°: 000°, 090°, 180°, 270°."},
   "pairs": [
    {"change": "a square walk.",
     "method": {"title": "Walk a regular polygon", "steps": [["Each turn is the exterior angle.", "360 ÷ 4 = 90°"], ["Add it for each new side.", "+ 90°"], ["List the bearings.", "030°, 120°, 210°, 300°"]]},
     "ido": {"q": "A square is walked clockwise. The first side is on a bearing of 030°. Find the bearings of the other sides.", "steps": ["90°", "+ 90°", "120°, 210°, 300°"], "graph": walk(4, 30, show=2)},
     "wedo": {"q": "An equilateral triangle is walked clockwise. The first side is on a bearing of 000°. Find the bearings of the other sides.", "steps": ["120°", "+ 120°", "120°, 240°"], "graph": walk(3, 0, show=2)}},
    {"change": "past 360°.",
     "method": {"title": "Going past 360°", "steps": [["Each turn.", "360 ÷ 6 = 60°"], ["Keep adding.", "090°, 150°, 210°, 270°, 330°"], ["330 + 60 = 390: take off 360.", "030°"]]},
     "ido": {"q": "A regular hexagon is walked clockwise, starting on a bearing of 090°. Find the bearing of the last side.", "steps": ["60°", "…330°", "030°"], "graph": walk(6, 90, show=2)},
     "wedo": {"q": "A regular pentagon is walked clockwise, starting on a bearing of 300°. Find the bearing of the second side.", "steps": ["72°", "300 + 72 = 372", "012°"], "graph": walk(5, 300, show=2)}},
    {"change": "finding the polygon.",
     "method": {"title": "Which regular polygon?", "steps": [["How much does the bearing go up each time?", "050 − 010 = 40°"], ["That's the exterior angle.", "40°"], ["Number of sides.", "360 ÷ 40 = 9"]]},
     "ido": {"q": "The sides of a regular polygon walked clockwise are on bearings 010°, 050°, 090°, … How many sides does it have?", "steps": ["40°", "40°", "9 sides"], "graph": walk(9, 10, show=2, lab=False)},
     "wedo": {"q": "The sides of a regular polygon walked clockwise are on bearings 020°, 050°, 080°, … How many sides does it have?", "steps": ["30°", "30°", "12 sides"], "graph": walk(12, 20, show=2, lab=False)}}],
   "cloze": {"text": "Walking a regular polygon clockwise, each side's bearing is the last one plus the {exterior} angle, 360 ÷ {n}. If the bearing goes past {360}°, take off 360. The number of sides is 360 ÷ the {change} in bearing.",
             "extra": ["interior", "180", "sum"]},
   "mcqs": [
    {"q": "A regular octagon is walked clockwise starting on 000°. What is the bearing of the third side?", "opts": ["090°", "045°", "135°", "270°"], "ans": "A",
     "why": ["✓ 000, 045, 090", "That's the second side", "That's the fourth side", "a guess"], "notes": ""},
    {"q": "The bearings of a regular polygon's sides go up by 72° each time. How many sides does it have?", "opts": ["5", "72", "6", "3"], "ans": "A",
     "why": ["✓ 360 ÷ 72", "That's the exterior angle", "360 ÷ 60", "a guess"], "notes": ""}],
   "miscons": [
    {"who": "Mia", "task": "A regular hexagon is walked clockwise, starting on 090°. Find the bearing of the last side.",
     "lines": ["each side: add 60°", "090, 150, 210, 270, 330, then 330 + 60 = 390", "so the last side is on 390°"], "wrong": 2,
     "why": "A bearing is between 000° and 359°. 390° is more than a full turn: take off 360°.",
     "fix": ["each side: add 60°", "090, 150, 210, 270, 330, then 330 + 60 = 390", "390 − 360 = 30, so 030°"],
     "graph": walk(6, 90, show=2), "notes": "A full turn brings you back to north."}],
   "activity": {"title": "Bearings and regular polygons", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. A regular hexagon is walked clockwise from A. What is the bearing of the first side, AB?", "a": "090°"},
       {"q": "Use the diagram. What is the bearing of the second side, BC?", "a": "150°"},
       {"q": "Use the diagram. By how many degrees does the bearing go up at each corner?", "a": "60°"}],
     "yellow": [
       {"q": "A regular octagon is walked clockwise, starting on a bearing of 000°. What is the bearing of the second side?", "a": "045°"},
       {"q": "A regular octagon is walked clockwise, starting on a bearing of 000°. What is the bearing of the fourth side?", "a": "135°"},
       {"q": "A square is walked clockwise, starting on a bearing of 120°. What is the bearing of the last side?", "a": "030°"}],
     "red": [
       {"q": "The sides of a regular polygon walked clockwise are on bearings 015°, 051°, 087°, … How many sides does it have?", "a": "10"},
       {"q": "An equilateral triangle is walked clockwise, starting on a bearing of 200°. What is the bearing of the third side?", "a": "080°"},
       {"q": "A regular polygon walked clockwise from 000° has a side on a bearing of 288°. What is the fewest sides it could have?", "a": "5"}]},
    "graph": {"tier": "green", **walk(6, 90, show=2)}},
   "problem": {"title": "The drone's square",
    "context": "A drone flies round a square, turning clockwise at each corner. Its first side is on a bearing of 035°.",
    "question": "(a) What is the bearing of its second side? (b) What is the bearing of its last side? (c) After the last side it turns once more. What bearing is it facing now?",
    "think": ["Each turn is 90°.", "Three turns after the first side.", "Four turns: a full turn."],
    "graph": walk(4, 35, show=1),
    "answer": ["(a) 125°.", "(b) 035 + 270 = 305°.", "(c) 305 + 90 = 395 → 035°: back where it started."],
    "notes": "Four turns of 90° make a full turn."},
   "hinge": {"q": "A regular hexagon is walked clockwise, starting on 000°. What is the bearing of the third side?", "opts": ["120°", "060°", "180°", "240°"], "ans": "A", "fs": "26",
    "why": ["✓ 000, 060, 120", "That's the second side", "That's the fourth side", "Added 120 twice"], "notes": ""}}],
 "tiered": {
  "bronze": [["LO1", "Shapes 1: find the bearing of B from A in each diagram.", "A 040°, B 115°, C 200°, D 330°"],
             ["LO1", "Write the bearings of N, E, S and W.", "000°, 090°, 180°, 270°"],
             ["LO1", "Write 8° as a three-figure bearing.", "008°"],
             ["LO2", "Shapes 2: find the bearing of each polygon's second side.", "A 120°, B 090°, C 072°, D 045°"],
             ["LO1", "What is the bearing of north-east?", "045°"]],
  "silver": [["LO1", "B is 25° clockwise past east from A. Find the bearing of B from A.", "115°"],
             ["LO1", "What bearing is halfway between south and south-west?", "202.5°"],
             ["LO2", "A regular pentagon is walked clockwise from 100°. Find the bearings of all its sides.", "100°, 172°, 244°, 316°, 028°"],
             ["LO2", "A regular polygon's side bearings go up by 24° each time. How many sides?", "15"],
             ["LO1", "A plane flies on 280°, then turns 110° clockwise. What is its new bearing?", "030°"]],
  "gold": [["LO2", "A regular polygon walked clockwise from 000° has a side on 300°. List all the possible numbers of sides up to 20.", "6, 12, 18"],
           ["LO2", "Walking a regular polygon anticlockwise from 000°, the second side is on 315°. How many sides?", "8"],
           ["LO1", "Why is a bearing never more than 359°?", "360° is a full turn: back to 000°"],
           ["LO2", "A regular polygon has a side on 010° and the next on 082°. Find the bearing of the side after that.", "154°"],
           ["LO1", "A ship faces NW and turns 100° clockwise. What compass point is it nearest to now?", "NE (055°)"]]},
 "exitA": [{"q": "What is the bearing of south-east?", "a": "135°"},
           {"q": "A regular octagon is walked clockwise, starting on a bearing of 000°. What is the bearing of the third side?", "a": "090°"}],
 "exitB": [{"q": "What is the bearing of north-west?", "a": "315°"},
           {"q": "A regular hexagon is walked clockwise, starting on a bearing of 000°. What is the bearing of the third side?", "a": "120°"}],
 "plenary": {"q": "Why do we measure bearings clockwise from north and always use three figures?",
   "follow": "Next lesson: estimating bearings on a coordinate grid.",
   "graph": ROSE,
   "notes": "Everyone measures the same way, so a bearing means one direction only."},
}
save(Ld, "u12-l1")
