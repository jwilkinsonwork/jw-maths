# Builds u12-l4.json: Year 8 Unit 12 Lesson 4, Finding your bearings (journeys on isometric grids)
# The first lesson with WRITTEN practice: each tiered question has a mark scheme (method points) and a twin,
# and the exit tickets are written in the notepad and marked by the teacher (exitWritten).
import sys, math; sys.path.insert(0, "/home/claude/web/u12lib")
from common import *
from kw4 import KW

H = math.sqrt(3) / 2
DIRS = [30, 90, 150, 210, 270, 330]
def lat(i, j): return [i + (0.5 if j % 2 else 0), round(j * H, 4)]  # a dot of the isometric grid
def walk(start, legs):
    pts = [start]
    for d, b in legs: pts.append(go(pts[-1], b, d))
    return pts
def cmean(a, b):
    x = math.sin(math.radians(a)) + math.sin(math.radians(b)); y = math.cos(math.radians(a)) + math.cos(math.radians(b))
    return (math.degrees(math.atan2(x, y)) + 360) % 360 if abs(x) + abs(y) > 1e-6 else (a + 90) % 360
def fit(points):
    """A box round the points (so the diagram uses its space), the grid size that covers it, and where the north arrow goes (top left)."""
    xs = [p[0] for p in points]; ys = [p[1] for p in points]
    x0, x1, y0, y1 = min(xs) - 1.2, max(xs) + 1.2, min(ys) - 1.0, max(ys) + 1.0
    if x1 - x0 < 4.6: c = (x0 + x1) / 2; x0, x1 = c - 2.3, c + 2.3
    if y1 - y0 < 3.6: c = (y0 + y1) / 2; y0, y1 = c - 1.8, c + 1.8
    n = math.ceil(max(abs(x0), abs(x1), abs(y0) / H, abs(y1) / H)) + 1
    asp = max(0.9, min(1.6, (x1 - x0) / (y1 - y0)))
    return [[round(x0, 3), round(y0, 3)], [round(x1, 3), round(y1, 3)]], n, asp, P("north", [round(x0 + 0.3, 3), round(y1 - 1.25, 3)], north=True, dot=False, lab="")
def shift(a, b, k=0.16):  # the way back is drawn beside the journey, on its right-hand side, so the two don't sit on top of each other
    dx, dy = b[0] - a[0], b[1] - a[1]; L = math.hypot(dx, dy) or 1; nx, ny = dy / L * k, -dx / L * k
    return [round(a[0] + nx, 4), round(a[1] + ny, 4)], [round(b[0] + nx, 4), round(b[1] + ny, 4)]
def jy(start, legs, names="ABCDEFG", n=5, back=False, extra=(), north=True, labs=True):
    """A journey on an isometric grid: legs [(distance, bearing)], drawn as arrows from point to point."""
    xy = walk(start, legs); pts = []
    for i, p in enumerate(xy):
        bi = legs[i - 1][1] if i else None; bo = legs[i][1] if i < len(legs) else None
        if bi is None: lp = (bo + 180) % 360
        elif bo is None: lp = bi
        else: lp = (cmean((bi + 180) % 360, bo) + 180) % 360
        home = i > 0 and math.hypot(p[0] - xy[0][0], p[1] - xy[0][1]) < 1e-3  # back at the start: no second label on the same dot
        pts.append(P(names[i], p, lp=round(lp), **({"lab": ""} if (home or not labs) else {})))
    lines = [{"a": names[i], "b": names[i + 1], "arrow": True, "c": "#3E7BFA", "w": 1.5} for i in range(len(legs))]
    if back:
        for i in range(len(legs)): a2, b2 = shift(xy[i + 1], xy[i]); lines.append({"a": a2, "b": b2, "arrow": True, "c": "#E5484D", "w": 1.1, "dash": True})
    pts += [P(nm, at, lp=lp) for nm, at, lp in extra]
    box, gn, asp, nmark = fit(xy + [e[1] for e in extra])
    return bear(grid={"kind": "iso", "n": gn}, pts=pts + ([nmark] if north else []), lines=lines, box=box, aspect=asp, pad=1.1, nl=0.9)
def six():
    return bear(grid={"kind": "iso", "n": 3}, pts=[P("O", [0, 0], north=True, lp=200)], rays=[{"at": "O", "b": b, "len": 2.2, "c": "#3E7BFA"} for b in DIRS],
                texts=[{"at": go([0, 0], b, 2.75), "t": b3(b), "s": 0.7} for b in DIRS], box=[[-3, -3 * H], [3, 3 * H]], aspect=1.15, pad=1.1)
def J(legs): return ", then ".join(f"{d} unit{'s' if d != 1 else ''} on {b3(b)}" for d, b in legs)
def back(legs): return [(d, (b + 180) % 360) for d, b in reversed(legs)]

ACT1 = jy(lat(-4, -2), [(3, 90), (2, 30), (2, 330)])            # A→B→C→D
ACT2 = jy(lat(-3, -3), [(4, 30), (3, 90)], back=True)            # A→B→C with the way back
# "which point do you end at?": the journey from A, with other dots named as distractors
def ends(start, legs, decoys, n=5, names="BCDE"):
    end = walk(start, legs)[-1]; pts = [("A", start, 225)]
    allp = sorted([end] + decoys, key=lambda p: (round(-p[1], 2), p[0]))
    lab = {}
    for i, p in enumerate(allp): lab[tuple(p)] = names[i]
    for p in allp: pts.append((lab[tuple(p)], p, 45))
    box, gn, asp, nmark = fit([q[1] for q in pts])
    g = bear(grid={"kind": "iso", "n": gn}, pts=[P(nm, at, lp=lp) for nm, at, lp in pts] + [nmark], box=box, aspect=asp, pad=1.1, nl=0.9)
    return g, lab[tuple(end)]
END1, END1_ANS = ends(lat(0, 0), [(2, 150), (3, 270)], [lat(1, -3), lat(-4, -1), lat(-2, 1)])
END2, END2_ANS = ends(lat(-2, -2), [(3, 30), (1, 150)], [lat(1, 1), lat(1, -1), lat(-2, 0)], names="BCED")
PB5, PB5_ANS = ends(lat(-2, -1), [(2, 30), (2, 90)], [lat(-1, 2), lat(2, -1), lat(-3, 1)])
PB5T, PB5T_ANS = ends(lat(1, -1), [(3, 330), (1, 270)], [lat(1, 2), lat(-3, 0), lat(-2, 3)], names="ECDB")

def item(lo, q, a, ms, twin, graph=None):
    x = {"ms": ms, "twin": twin}
    if graph: x["graph"] = graph
    return [lo, q, a, x]
def tw(q, a, ms, graph=None):
    t = {"q": q, "a": a, "ms": ms}
    if graph: t["graph"] = graph
    return t

Ld = {
 "id": "U12-L4", "unit": "Year 8 · Bearings", "title": "Finding your bearings",
 "objectives": [
  {"n": "1", "short": "Journeys", "head": "Describing journeys",
   "text": "I can describe a journey as legs, each with a distance and a bearing, and follow a journey on an isometric grid.",
   "pos": "Be able to describe journeys with bearings and distance", "cycle": "Part 1"},
  {"n": "2", "short": "Undoing", "head": "Doing and undoing journeys",
   "text": "I can undo a journey: reverse the order of the legs, keep the distances and use back bearings.",
   "pos": "Be able to compare 'doing and undoing' journeys with bearings", "cycle": "Part 2"}],
 "timing": TIMING("describe and follow journeys", "undo journeys"), "pace": PACE,
 "resources": "Isometric dotty paper. Exit ticket B slips.",
 "prereq": [
  {"title": "Bearings", "remind": "Clockwise from north, three figures.", "eg": "south-west is 225°"},
  {"title": "Back bearings", "remind": "Add 180°, or subtract 180° if the bearing is 180° or more.", "eg": "the back bearing of 060° is 240°"},
  {"title": "Equilateral triangles", "remind": "Three equal sides, and every angle is 60°.", "eg": "the dots on isometric paper make equilateral triangles"}],
 "explore": {"title": "build a journey",
  "intro": "Choose a bearing and a distance, then add the leg. Build a journey, then press Undo it to see the way back.",
  "prompts": ["Which bearings can you use on this grid?", "Make a journey that comes back to where it started.", "How does the journey back compare with the journey there?", "Make two different journeys that end at the same place."]},
 "keywords": [KW["journey"], KW["isometric grid"], KW["back bearing"]],
 "doNow": [
  {"tag": "YESTERDAY · U12 L3 Bearings and polar grids", "q": "P is 4 units from O on a bearing of 120°. Q is 4 units from O on a bearing of 300°. How far apart are P and Q?", "a": "8 units"},
  {"tag": "LAST WEEK · U11 L12 Angle notation", "q": "In triangle ABC, angle ABC = 50° and angle BCA = 60°. Find angle CAB.", "a": "70°"},
  {"tag": "LAST MONTH · U10 L8 Tabulating bivariate data", "q": "30 students: 12 are boys. 8 of the boys and 10 of the girls walk to school. How many students do not walk to school?", "a": "12"},
  {"tag": "LAST YEAR · Y7 U13 L8 LCM and prime factorisation", "q": "60 = 2² × 3 × 5 and 72 = 2³ × 3². What is the lowest common multiple of 60 and 72?", "a": "360"}],
 "work": {"dn2": True, "dn3": True},
 "cycles": [
  {"short": "Journeys", "title": "Describing journeys", "los": "Objective 1", "sectionAnim": "trip",
   "concept": {"title": "Legs: a distance and a bearing",
    "points": ["On an isometric grid, the lines go in six directions: 030°, 090°, 150°, 210°, 270° and 330°.",
               "A journey is made of legs. Each leg is a distance and a bearing, for example \"3 units on 090°\".",
               "Describe the legs in order, starting from the start: \"3 units on 090°, then 2 units on 030°\"."],
    "key": "A journey = its legs in order, each a distance and a bearing.",
    "graph": six(),
    "notes": "The grid lines from any dot go on bearings 60° apart, starting at 030°."},
   "pairs": [
    {"change": "describing a journey.",
     "method": {"title": "Describe a journey", "steps": [["The first leg: how far, and which way?", "3 units on 090°"], ["The next leg, starting where the first one ends.", "2 units on 030°"], ["Write the legs in order.", "3 units on 090°, then 2 units on 030°"]]},
     "ido": {"q": "Describe the journey from A to B to C.", "steps": ["3 units on 090°", "2 units on 030°", "3 units on 090°, then 2 units on 030°"], "graph": jy(lat(-3, -2), [(3, 90), (2, 30)])},
     "wedo": {"q": "Describe the journey from A to B to C.", "steps": ["2 units on 330°", "4 units on 090°", "2 units on 330°, then 4 units on 090°"], "graph": jy(lat(-3, -2), [(2, 330), (4, 90)])}},
    {"change": "following a journey.",
     "method": {"title": "Follow a journey", "steps": [["Start at the given point.", "A"], ["Count the dots along each leg in turn.", "2 on 150°, then 3 on 270°"], ["Name the point you end at.", END1_ANS]]},
     "ido": {"q": "Start at A. Go 2 units on 150°, then 3 units on 270°. Which point do you end at?", "steps": ["A", "2 on 150°, then 3 on 270°", END1_ANS], "graph": END1},
     "wedo": {"q": "Start at A. Go 3 units on 030°, then 1 unit on 150°. Which point do you end at?", "steps": ["A", "3 on 030°, then 1 on 150°", END2_ANS], "graph": END2}},
    {"change": "how far altogether.",
     "method": {"title": "Total distance", "steps": [["List the distances of the legs.", "3, 2 and 4"], ["Add them.", "3 + 2 + 4"], ["The total distance travelled.", "9 units"]]},
     "ido": {"q": "A journey goes 3 units on 090°, then 2 units on 030°, then 4 units on 270°. How far is the journey altogether?", "steps": ["3, 2 and 4", "3 + 2 + 4", "9 units"], "graph": jy(lat(-2, -2), [(3, 90), (2, 30), (4, 270)])},
     "wedo": {"q": "A journey goes 2 units on 150°, then 5 units on 090°, then 1 unit on 030°. How far is the journey altogether?", "steps": ["2, 5 and 1", "2 + 5 + 1", "8 units"], "graph": jy(lat(-4, 1), [(2, 150), (5, 90), (1, 30)])}}],
   "cloze": {"text": "A journey is described as its {legs} in order. Each leg is a {distance} and a bearing. On an isometric grid, the lines go on bearings {60}° apart, starting at {030}°.",
             "extra": ["45", "area", "000"]},
   "mcqs": [
    {"q": "An isometric grid has lines on 090°. Which of these bearings is also along a grid line?", "opts": ["150°", "045°", "120°", "180°"], "ans": "A",
     "why": ["✓ 090 + 60", "That's a diagonal on a square grid", "Between the 090° and 150° lines", "The lines near south are 150° and 210°"], "notes": "The lines go on 030°, 090°, 150°, 210°, 270°, 330°."},
    {"q": "Sam walks 3 units on 090°, then 2 units on 030°, then 3 units on 090° again. How far does he walk altogether?", "opts": ["8 units", "6 units", "5 units", "3 units"], "ans": "A",
     "why": ["✓ 3 + 2 + 3", "Missed the 2-unit leg", "Only the first two legs", "Only the last leg"], "notes": ""}],
   "miscons": [
    {"who": "Ava", "task": "Describe the journey from A to B to C.",
     "lines": ["first leg: 3 units on 090°", "second leg: 2 units on 060°", "so 3 units on 090°, then 2 units on 060°"], "wrong": 1,
     "why": "The lines on an isometric grid go on bearings 60° apart, starting at 030°: 030°, 090°, 150°, and so on. The second leg goes up and to the right along a grid line, so it's 030°, not 060°.",
     "fix": ["first leg: 3 units on 090°", "second leg: 2 units on 030°", "so 3 units on 090°, then 2 units on 030°"],
     "graph": jy(lat(-3, -2), [(3, 90), (2, 30)]), "notes": "Grid lines: 030°, 090°, 150°, 210°, 270°, 330°."}],
   "activity": {"title": "Describing journeys", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. Describe the leg from A to B.", "a": "3 units on 090°"},
       {"q": "Use the diagram. Describe the leg from B to C.", "a": "2 units on 030°"},
       {"q": "Use the diagram. How far is the journey from A to D altogether?", "a": "7 units"}],
     "yellow": [
       {"q": "A journey goes 4 units on 150°, then 4 units on 030°. How far is it altogether?", "a": "8 units"},
       {"q": "An isometric grid has lines on 090°. Which grid-line bearing is between 180° and 240°?", "a": "210°"},
       {"q": "Ali walks 2 units on 270°, then 3 units on 330°, then 1 unit on 090°. How far does he walk?", "a": "6 units"}],
     "red": [
       {"q": "Ali goes 3 units on 090°, then 3 units on 210°. What is the bearing of his start from where he finishes?", "a": "330°"},
       {"q": "A journey goes 2 units on 030°, then 2 units on 150°. How far is the end from the start, in a straight line?", "a": "2 units"},
       {"q": "Bo walks 4 units on 090°, then 4 units on 330°. On what bearing is her end from her start?", "a": "030°"}]},
    "graph": {"tier": "green", **ACT1}},
   "hinge": {"q": "A journey goes 3 units on 090°, then 3 units on 330°. Which single leg goes straight from the start to the end?", "opts": ["3 units on 030°", "6 units on 030°", "3 units on 060°", "3 units on 210°"], "ans": "A", "fs": "24",
    "why": ["✓ An equilateral triangle: 3 units on 030°", "Added the distances", "Halfway between 090° and 030°", "That's from the end back to the start"], "notes": "Sketch it: the two legs and the straight line make an equilateral triangle."}},
  {"short": "Undoing", "title": "Doing and undoing journeys", "los": "Objective 2", "sectionAnim": "undo",
   "concept": {"title": "The way back",
    "points": ["To undo a journey, go back the way you came.",
               "Do the legs in reverse order. Keep each distance, and turn each bearing round by 180° to its back bearing.",
               "3 units on 090°, then 2 units on 030° is undone by 2 units on 210°, then 3 units on 270°."],
    "key": "Undo: reverse the order, same distances, back bearings (± 180°).",
    "graph": jy(lat(-3, -2), [(3, 90), (2, 30)], back=True),
    "notes": "Blue: the journey. Red dashed: the way back. You meet the last leg first."},
   "pairs": [
    {"change": "undoing one leg.",
     "method": {"title": "The back bearing", "steps": [["The bearing of the leg.", "030°"], ["Add 180°, or subtract 180° if it's 180° or more.", "030 + 180"], ["The leg back: same distance.", "4 units on 210°"]]},
     "ido": {"q": "A journey is 4 units on 030°. Describe the journey back to the start.", "steps": ["030°", "030 + 180 = 210°", "4 units on 210°"], "graph": jy(lat(-2, -3), [(4, 30)], back=True)},
     "wedo": {"q": "A journey is 3 units on 270°. Describe the journey back to the start.", "steps": ["270°", "270 − 180 = 090°", "3 units on 090°"], "graph": jy(lat(2, 0), [(3, 270)], back=True)}},
    {"change": "undoing two legs.",
     "method": {"title": "Undo a journey", "steps": [["Write the legs in reverse order.", "2 on 030°, then 3 on 090°"], ["Change each bearing to its back bearing.", "030° → 210°, 090° → 270°"], ["The journey back.", "2 units on 210°, then 3 units on 270°"]]},
     "ido": {"q": "A journey goes 3 units on 090°, then 2 units on 030°. Describe the journey back to the start.", "steps": ["2 on 030°, then 3 on 090°", "210° and 270°", "2 units on 210°, then 3 units on 270°"], "graph": jy(lat(-3, -2), [(3, 90), (2, 30)], back=True)},
     "wedo": {"q": "A journey goes 4 units on 150°, then 1 unit on 270°. Describe the journey back to the start.", "steps": ["1 on 270°, then 4 on 150°", "090° and 330°", "1 unit on 090°, then 4 units on 330°"], "graph": jy(lat(-1, 2), [(4, 150), (1, 270)], back=True)}},
    {"change": "a journey that comes home.",
     "method": {"title": "The missing leg", "steps": [["Sketch the legs you know.", "3 on 090°, then 3 on 210°"], ["Join the end to the start.", "an equilateral triangle"], ["The last leg.", "3 units on 330°"]]},
     "ido": {"q": "A journey goes 3 units on 090°, then 3 units on 210°. One more leg takes it back to the start. Describe that leg.", "steps": ["3 on 090°, then 3 on 210°", "an equilateral triangle", "3 units on 330°"], "graph": jy(lat(-2, 1), [(3, 90), (3, 210), (3, 330)])},
     "wedo": {"q": "A journey goes 2 units on 030°, then 2 units on 150°. One more leg takes it back to the start. Describe that leg.", "steps": ["2 on 030°, then 2 on 150°", "an equilateral triangle", "2 units on 270°"], "graph": jy(lat(-1, -1), [(2, 30), (2, 150)])}}],
   "cloze": {"text": "To undo a journey, do the legs in {reverse} order. Each distance stays the {same}, and each bearing changes by {180}°, to its {back} bearing.",
             "extra": ["90", "double", "forward"]},
   "mcqs": [
    {"q": "A journey is 5 units on 150°. Which leg undoes it?", "opts": ["5 units on 330°", "5 units on 150°", "5 units on 030°", "5 units on 210°"], "ans": "A",
     "why": ["✓ 150 + 180", "That's the same leg again", "Took 150 away from 180", "Added 60°"], "notes": ""},
    {"q": "A journey goes 2 units on 090°, then 4 units on 030°. Which journey undoes it?", "opts": ["4 units on 210°, then 2 units on 270°", "2 units on 270°, then 4 units on 210°", "4 units on 030°, then 2 units on 090°", "4 units on 210°, then 2 units on 090°"], "ans": "A",
     "why": ["✓ Reverse order, back bearings", "Back bearings, but the order isn't reversed", "Reversed the order but kept the bearings", "Only one back bearing"], "notes": ""}],
   "miscons": [
    {"who": "Max", "task": "A journey goes 3 units on 030°, then 2 units on 090°. Describe the journey back to the start.",
     "lines": ["back bearings: 210° and 270°", "so 3 units on 210°", "then 2 units on 270°"], "wrong": 1,
     "why": "On the way back you meet the last leg first. Undo the 2 units on 090° first (2 units on 270°), then the 3 units on 030° (3 units on 210°).",
     "fix": ["back bearings: 210° and 270°", "first 2 units on 270°", "then 3 units on 210°"],
     "graph": jy(lat(-3, -2), [(3, 30), (2, 90)], back=True), "notes": "Reverse the order as well as the bearings."}],
   "activity": {"title": "Doing and undoing journeys", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. What is the bearing of the leg back from B to A?", "a": "210°"},
       {"q": "Use the diagram. What is the bearing of the leg back from C to B?", "a": "270°"},
       {"q": "Use the diagram. How far is the journey back from C to A, through B?", "a": "7 units"}],
     "yellow": [
       {"q": "A journey is 6 units on 330°. What is the bearing of the journey back?", "a": "150°"},
       {"q": "A journey goes 2 units on 150°, then 5 units on 270°. Describe the first leg of the journey back.", "a": "5 units on 090°"},
       {"q": "A journey goes 3 units on 210°, then 1 unit on 090°. Describe the second leg of the journey back.", "a": "3 units on 030°"}],
     "red": [
       {"q": "A journey goes 4 units on 090°, then 4 units on 210°. Describe the leg that takes it straight back to the start.", "a": "4 units on 330°"},
       {"q": "A journey goes 2 units on 030°, then 2 units on 150°, then 2 units on 270°. How far does it end from the start?", "a": "0 units: it ends at the start"},
       {"q": "Undo the journey 1 unit on 150°, then 2 units on 030°, then 3 units on 270°. What is the bearing of the last leg of the journey back?", "a": "330°"}]},
    "graph": {"tier": "green", **ACT2}},
   "problem": {"title": "The treasure hunt",
    "context": "Nia hides some treasure. From the tree she walks 3 units on 090°, then 2 units on 030°, then 2 units on 330°.",
    "question": "(a) How far did Nia walk? (b) Describe the first leg of her journey back to the tree. (c) What is the bearing of the last leg of her journey back?",
    "think": ["Add the distances.", "On the way back you meet her last leg first.", "Her first leg was on 090°."],
    "graph": jy(lat(-3, -2), [(3, 90), (2, 30), (2, 330)], names="TBCX"),
    "answer": ["(a) 3 + 2 + 2 = 7 units.", "(b) Undo the last leg: 2 units on 150°.", "(c) Undo the first leg: 090 + 180 = 270°."],
    "notes": "Her journey back: 2 units on 150°, then 2 units on 210°, then 3 units on 270°."},
   "hinge": {"q": "A journey goes 3 units on 150°, then 2 units on 090°. What is the journey back to the start?", "opts": ["2 units on 270°, then 3 units on 330°", "3 units on 330°, then 2 units on 270°", "2 units on 090°, then 3 units on 150°", "2 units on 270°, then 3 units on 150°"], "ans": "A", "fs": "22",
    "why": ["✓ Reverse order, back bearings", "Back bearings, but the order isn't reversed", "Reversed the order but kept the bearings", "Only one back bearing"], "notes": ""}}],
 "tiered": {
  "bronze": [
   item("LO1", "Describe the journey from A to B to C.", "2 units on 090°, then 3 units on 030°",
        ["First leg: 2 units", "First leg on 090°", "Second leg: 3 units on 030°", "Legs written in order, A to B first"],
        tw("Describe the journey from A to B to C.", "3 units on 330°, then 2 units on 090°", ["First leg: 3 units", "First leg on 330°", "Second leg: 2 units on 090°", "Legs written in order, A to B first"], jy(lat(-1, -3), [(3, 330), (2, 90)])),
        jy(lat(-3, -3), [(2, 90), (3, 30)])),
   item("LO1", "A journey goes 4 units on 150°, then 2 units on 090°, then 3 units on 030°. How far is it altogether?", "9 units",
        ["Lists the distances: 4, 2 and 3", "Adds them: 4 + 2 + 3", "9 units"],
        tw("A journey goes 5 units on 270°, then 1 unit on 330°, then 2 units on 030°. How far is it altogether?", "8 units", ["Lists the distances: 5, 1 and 2", "Adds them: 5 + 1 + 2", "8 units"])),
   item("LO2", "A journey is 3 units on 090°. Describe the journey back to the start.", "3 units on 270°",
        ["Back bearing: 090 + 180", "= 270°", "Same distance: 3 units"],
        tw("A journey is 5 units on 030°. Describe the journey back to the start.", "5 units on 210°", ["Back bearing: 030 + 180", "= 210°", "Same distance: 5 units"])),
   item("LO2", "A journey is 2 units on 330°. Describe the journey back to the start.", "2 units on 150°",
        ["Back bearing: 330 − 180 (it's more than 180°)", "= 150°", "Same distance: 2 units"],
        tw("A journey is 4 units on 210°. Describe the journey back to the start.", "4 units on 030°", ["Back bearing: 210 − 180 (it's more than 180°)", "= 030°", "Same distance: 4 units"])),
   item("LO1", "Start at A. Go 2 units on 030°, then 2 units on 090°. Which point do you end at?", PB5_ANS,
        ["2 units on 030° from A (2 dots up and to the right)", "then 2 units on 090° (2 dots to the right)", f"Ends at {PB5_ANS}"],
        tw("Start at A. Go 3 units on 330°, then 1 unit on 270°. Which point do you end at?", PB5T_ANS, ["3 units on 330° from A (3 dots up and to the left)", "then 1 unit on 270° (1 dot to the left)", f"Ends at {PB5T_ANS}"], PB5T),
        PB5)],
  "silver": [
   item("LO2", "A journey goes 3 units on 090°, then 2 units on 150°. Describe the journey back to the start.", "2 units on 330°, then 3 units on 270°",
        ["Legs in reverse order: the 2-unit leg first", "150° becomes 330°", "090° becomes 270°", "2 units on 330°, then 3 units on 270°"],
        tw("A journey goes 4 units on 030°, then 1 unit on 270°. Describe the journey back to the start.", "1 unit on 090°, then 4 units on 210°", ["Legs in reverse order: the 1-unit leg first", "270° becomes 090°", "030° becomes 210°", "1 unit on 090°, then 4 units on 210°"])),
   item("LO1", "Describe the journey from A to D.", "2 units on 030°, then 3 units on 090°, then 2 units on 150°",
        ["A to B: 2 units on 030°", "B to C: 3 units on 090°", "C to D: 2 units on 150°", "All three legs, in order"],
        tw("Describe the journey from A to D.", "1 unit on 330°, then 4 units on 090°, then 3 units on 210°", ["A to B: 1 unit on 330°", "B to C: 4 units on 090°", "C to D: 3 units on 210°", "All three legs, in order"], jy(lat(-3, 0), [(1, 330), (4, 90), (3, 210)])),
        jy(lat(-4, -2), [(2, 30), (3, 90), (2, 150)])),
   item("LO1", "A journey goes 2 units on 030°, then 2 units on 150°. What single leg goes straight from the start to the end?", "2 units on 090°",
        ["Sketches both legs", "Sees an equilateral triangle (every angle 60°)", "The straight leg is 2 units", "on 090°"],
        tw("A journey goes 3 units on 330°, then 3 units on 210°. What single leg goes straight from the start to the end?", "3 units on 270°", ["Sketches both legs", "Sees an equilateral triangle (every angle 60°)", "The straight leg is 3 units", "on 270°"])),
   item("LO2", "A journey goes 4 units on 270°, then 4 units on 030°. One more leg takes it back to the start. Describe that leg.", "4 units on 150°",
        ["Sketches the two legs", "Sees an equilateral triangle", "The last leg is 4 units", "on 150°"],
        tw("A journey goes 2 units on 090°, then 2 units on 330°. One more leg takes it back to the start. Describe that leg.", "2 units on 210°", ["Sketches the two legs", "Sees an equilateral triangle", "The last leg is 2 units", "on 210°"])),
   item("LO2", "Ella says the journey back from \"3 units on 030°, then 2 units on 090°\" is \"3 units on 210°, then 2 units on 270°\". Is Ella right? Justify.", "No. The legs must be done in reverse order: 2 units on 270°, then 3 units on 210°.",
        ["Says no", "The legs must be done in reverse order", "2 units on 270° first", "then 3 units on 210°"],
        tw("Kai says the journey back from \"4 units on 150°, then 1 unit on 270°\" is \"1 unit on 090°, then 4 units on 150°\". Is Kai right? Justify.", "No. The back bearing of 150° is 330°: 1 unit on 090°, then 4 units on 330°.", ["Says no", "Every bearing changes to its back bearing", "The back bearing of 150° is 330°", "1 unit on 090°, then 4 units on 330°"]))],
  "gold": [
   item("LO1", "Bo walks 4 units on 090°, then 4 units on 330°. How far is she from her start, and on what bearing?", "4 units on 030°",
        ["Sketches the journey", "An equilateral triangle: all sides 4 units", "4 units from the start", "on 030°"],
        tw("Cal walks 3 units on 270°, then 3 units on 150°. How far is he from his start, and on what bearing?", "3 units on 210°", ["Sketches the journey", "An equilateral triangle: all sides 3 units", "3 units from the start", "on 210°"])),
   item("LO2", "Undo the journey 1 unit on 150°, then 2 units on 030°, then 3 units on 270°.", "3 units on 090°, then 2 units on 210°, then 1 unit on 330°",
        ["Legs in reverse order: 3, then 2, then 1", "270° becomes 090°", "030° becomes 210°", "150° becomes 330°"],
        tw("Undo the journey 2 units on 330°, then 1 unit on 090°, then 2 units on 210°.", "2 units on 030°, then 1 unit on 270°, then 2 units on 150°", ["Legs in reverse order: 2, then 1, then 2", "210° becomes 030°", "090° becomes 270°", "330° becomes 150°"])),
   item("LO2", "A journey goes 2 units on 030°, then 2 units on 150°, then 2 units on 270°. Where does it finish? Explain.", "Back at the start: the three legs make an equilateral triangle.",
        ["Sketches the three legs", "Each leg turns through 120°, making an equilateral triangle", "It finishes back at the start"],
        tw("A journey goes 3 units on 090°, then 3 units on 210°, then 3 units on 330°. Where does it finish? Explain.", "Back at the start: the three legs make an equilateral triangle.", ["Sketches the three legs", "Each leg turns through 120°, making an equilateral triangle", "It finishes back at the start"])),
   item("LO1", "Plan a journey with three legs, along the lines of an isometric grid, that ends 2 units on 090° from its start. Give its legs.", "For example: 1 unit on 030°, then 2 units on 090°, then 1 unit on 210°",
        ["Three legs, each a distance and a bearing", "Every bearing is along a grid line (030°, 090°, 150°, …)", "Checked by drawing: the end is 2 units on 090° from the start"],
        tw("Plan a journey with three legs, along the lines of an isometric grid, that ends 3 units on 270° from its start. Give its legs.", "For example: 1 unit on 330°, then 3 units on 270°, then 1 unit on 150°", ["Three legs, each a distance and a bearing", "Every bearing is along a grid line (030°, 090°, 150°, …)", "Checked by drawing: the end is 3 units on 270° from the start"])),
   item("LO2", "A journey and the journey back are 14 units long altogether. The journey has two legs. The first leg is 3 units. How long is the second leg?", "4 units",
        ["The journey back is as long as the journey", "The journey is 14 ÷ 2 = 7 units", "Second leg: 7 − 3 = 4 units"],
        tw("A journey and the journey back are 20 units long altogether. The journey has two legs. The first leg is 7 units. How long is the second leg?", "3 units", ["The journey back is as long as the journey", "The journey is 20 ÷ 2 = 10 units", "Second leg: 10 − 7 = 3 units"]))]},
 "exitWritten": True,
 "exitA": [{"q": "Describe the journey from A to B to C.", "a": "3 units on 030°, then 2 units on 090°", "graph": jy(lat(-3, -2), [(3, 30), (2, 90)])},
           {"q": "A journey goes 4 units on 090°, then 2 units on 150°. Describe the journey back to the start.", "a": "2 units on 330°, then 4 units on 270°"}],
 "exitB": [{"q": "Describe the journey from A to B to C.", "a": "2 units on 150°, then 3 units on 090°", "graph": jy(lat(-3, 2), [(2, 150), (3, 90)])},
           {"q": "A journey goes 3 units on 210°, then 1 unit on 090°. Describe the journey back to the start.", "a": "1 unit on 270°, then 3 units on 030°"}],
 "plenary": {"q": "To undo a journey, why isn't it enough to change every bearing to its back bearing?",
   "follow": "Next lesson: finding missing angles with bearings.",
   "graph": jy(lat(-3, -2), [(3, 90), (2, 30)], back=True),
   "notes": "On the way back you meet the last leg first, so the order of the legs reverses too."},
}
save(Ld, "u12-l4")
print("ends:", END1_ANS, END2_ANS, PB5_ANS, PB5T_ANS)
