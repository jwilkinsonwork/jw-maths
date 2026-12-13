# Builds u12-l5.json: Year 8 Unit 12 Lesson 5, Bearings: finding missing angles
# L.O.1 angles at a point with bearings (the angle between two bearings; a bearing from an angle, also past north)
# L.O.2 bearings and parallel lines (north lines are parallel: co-interior angles, the back bearing, the angle at a turn)
# Written practice (mark scheme + twin per question) and written exit tickets, as in U12-L4.
import sys, math; sys.path.insert(0, "/home/claude/web/u12lib")
from common import *
from kw import KW
import kw5  # adds "angles at a point"

O = [0, 0]
def gapmid(dirs):
    """The middle of the widest gap between the given directions (bearings): where a label fits."""
    d = sorted(x % 360 for x in dirs); best, at = -1, 0
    for i, a in enumerate(d):
        b = d[(i + 1) % len(d)] + (360 if i == len(d) - 1 else 0); g = b - a
        if g > best: best, at = g, (a + g / 2) % 360
    return round(at)
def star(rays, bears_=(), angs_=(), r=2.4):
    """Lines from A to named points on given bearings. rays [(name, bearing)]; bears_ [(name, label, radius)]; angs_ [(from, to, label)] clockwise from → to."""
    bb = dict(rays); dirof = lambda n: 0 if n == "N" else bb[n]
    mids = [dirof(n) / 2 for n, _, _ in bears_] + [dirof(f) + ((dirof(t) - dirof(f)) % 360) / 2 for f, t, _ in angs_]  # where the arc labels go: keep A's own label away
    pts = [P("A", O, north=True, lp=gapmid([0] + [b for _, b in rays] + mids))] + [P(n, go(O, b, r), lp=b) for n, b in rays]
    return bear(pts=pts, lines=[{"a": "A", "b": n} for n, _ in rays],
                bears=[{"at": "A", "to": n, "t": t, "r": rr or 0.9} for n, t, rr in bears_],
                angs=[{"at": "A", "from": f, "to": t, "t": lab, **({"r": 2.7} if bears_ else {})} for f, t, lab in angs_], nl=1.25)
def par(b, x="x", d=3.0, lab=None, C=None, abc=None, back=None, names="ABC"):
    """A and B with their (parallel) north lines and the line AB on bearing b. x: the co-interior angle at B. C = (bearing of C from B, length, label or None): the next leg.
    abc: label for angle ABC. back: label for the bearing of A from B (arc at B)."""
    a, bn, cn = names; Bp = go(O, b, d); dirsB = [0, (b + 180) % 360] + ([C[0], C[0] / 2] if C else []) + ([((b + 180) % 360) / 2] if back else [])
    pts = [P(a, O, north=True, lp=gapmid([0, b])), P(bn, Bp, north=True, lp=gapmid(dirsB))]
    lines = [{"a": a, "b": bn, "arrow": True, "c": "#3E7BFA", "w": 1.5}]
    brs = [{"at": a, "to": bn, "t": lab or b3(b)}]
    angs = []
    if x: angs.append({"at": bn, "from": a, "to": "N", "t": x} if b < 180 else {"at": bn, "from": "N", "to": a, "t": x})
    if back: brs.append({"at": bn, "to": a, "t": back, "r": 0.75})
    if C:
        cb, cd, clab = C; pts.append(P(cn, go(Bp, cb, cd), lp=cb)); lines.append({"a": bn, "b": cn, "arrow": True, "c": "#3E7BFA", "w": 1.5})
        if clab: brs.append({"at": bn, "to": cn, "t": clab, "r": 0.9})
        if abc:
            bb = (b + 180) % 360; cw = (bb - cb) % 360  # clockwise from C round to A
            angs.append({"at": bn, "from": cn, "to": a, "t": abc} if cw <= 180 else {"at": bn, "from": a, "to": cn, "t": abc})
    return bear(pts=pts, lines=lines, bears=brs, angs=angs, nl=1.25)
def meet(p, b1, q, b2):
    """Where the ray from p on bearing b1 meets the ray from q on bearing b2."""
    u, v = brg(b1), brg(b2); det = u[0] * (-v[1]) - u[1] * (-v[0])
    t = ((q[0] - p[0]) * (-v[1]) - (q[1] - p[1]) * (-v[0])) / det
    return [round(p[0] + u[0] * t, 4), round(p[1] + u[1] * t, 4)]

# the orienteering course: S → P on 060°, P → Q on 170°, Q → S on 300°
Sp = O; Pp = go(Sp, 60, 3); Qp = meet(Sp, 120, Pp, 170)
COURSE = bear(pts=[P("S", Sp, north=True, lp=240), P("P", Pp, north=True, lp=40), P("Q", Qp, north=True, lp=150)],
              lines=[{"a": "S", "b": "P", "arrow": True, "c": "#3E7BFA", "w": 1.5}, {"a": "P", "b": "Q", "arrow": True, "c": "#3E7BFA", "w": 1.5}, {"a": "Q", "b": "S", "arrow": True, "c": "#3E7BFA", "w": 1.5}],
              bears=[{"at": "S", "to": "P", "t": "060°"}, {"at": "P", "to": "Q", "t": "170°", "r": 0.6}, {"at": "Q", "to": "S", "t": "300°", "r": 0.6}], nl=1.1)

ACT1 = star([("B", 40), ("C", 130), ("D", 250)], angs_=[("N", "B", "40°"), ("B", "C", "90°"), ("C", "D", "120°")])
ACT2 = par(50, x="x", C=(140, 2.6, "140°"))
CONCEPT1 = star([("B", 70), ("C", 160)], bears_=[("B", "070°", 0.8)], angs_=[("B", "C", "90°")])
CONCEPT2 = par(70, x="110°", back="250°")

def item(lo, q, a, ms, twin, graph=None):
    x = {"ms": ms, "twin": twin}
    if graph: x["graph"] = graph
    return [lo, q, a, x]
def tw(q, a, ms, graph=None):
    t = {"q": q, "a": a, "ms": ms}
    if graph: t["graph"] = graph
    return t

Ld = {
 "id": "U12-L5", "unit": "Year 8 · Bearings", "title": "Bearings: finding missing angles",
 "objectives": [
  {"n": "1", "short": "Angles at a point", "head": "Angles from bearings",
   "text": "I can find the angle between two bearings, and find a bearing from an angle, even when it goes past north.",
   "pos": "Be able to find missing angle problems involving bearings; experience spotting patterns with bearings as positions rotate", "cycle": "Part 1"},
  {"n": "2", "short": "Parallel lines", "head": "Bearings and parallel lines",
   "text": "I can use the parallel north lines (co-interior angles add up to 180°) to find back bearings and the angle at a turn.",
   "pos": "Be able to find missing bearings combined with angles in parallel lines; understand how bearings relate to each other in increasingly complex diagrams", "cycle": "Part 2"}],
 "timing": TIMING("angles between bearings", "bearings and parallel lines"), "pace": PACE,
 "resources": "Protractors (optional). Exit ticket B slips.",
 "prereq": [
  {"title": "Bearings", "remind": "Clockwise from north, three figures.", "eg": "east is 090°"},
  {"title": "Angles at a point", "remind": "They add up to 360°.", "eg": "120° and 240° make a full turn"},
  {"title": "Parallel lines", "remind": "Co-interior angles (a C shape) add up to 180°.", "eg": "70° and 110°"}],
 "explore": {"title": "turn the lines",
  "intro": "Turn the lines to B and C. The panel shows both bearings, the angle between them, and the angle at B between north and the line back to A.",
  "prompts": ["How can you get angle BAC from the two bearings?", "What happens to angle BAC when C goes past north?", "Make the bearing of B 060°. What is the angle at B? Try 100° and 150°.", "What do the bearing at A and the angle at B always add up to?"]},
 "keywords": [KW["angles at a point"], KW["parallel lines"], KW["co-interior angles"]],
 "doNow": [
  {"tag": "YESTERDAY · U12 L4 Finding your bearings", "q": "A journey goes 3 units on 090°, then 2 units on 030°. Describe the first leg of the journey back.", "a": "2 units on 210°"},
  {"tag": "LAST WEEK · U12 L1 Introduction to bearings", "q": "What is the bearing of north-west?", "a": "315°"},
  {"tag": "LAST MONTH · U11 L1 Polygons", "q": "A regular polygon has 9 equal sides. How many vertices does it have?", "a": "9"},
  {"tag": "LAST YEAR · Y7 U14 L1 Equal parts of a whole", "q": "A bar is split into 5 equal parts and 2 parts are shaded. What fraction of the bar is not shaded?", "a": "3/5"}],
 "work": {"dn0": True},
 "cycles": [
  {"short": "Angles at a point", "title": "Angles from bearings", "los": "Objective 1", "sectionAnim": "sweep",
   "concept": {"title": "The angle between two bearings",
    "points": ["Bearings from the same point are all measured clockwise from north, so the angle between two of them is their difference: 160° − 70° = 90°.",
               "To find a new bearing from an angle, add the angle if you turn clockwise, and subtract it if you turn anticlockwise.",
               "Past north? Angles at a point add up to 360°: add or subtract 360°, so a bearing of −40° is really 320°."],
    "key": "Angle between bearings = their difference. Past north: ± 360°.",
    "graph": CONCEPT1,
    "notes": "The arcs from north to B and to C overlap: the difference is the angle between the lines."},
   "pairs": [
    {"change": "the angle between two bearings.",
     "method": {"title": "Angle between two bearings", "steps": [["Write both bearings.", "070° and 160°"], ["Subtract the smaller from the larger.", "160 − 70"], ["The angle between the lines.", "90°"]]},
     "ido": {"q": "The bearing of B from A is 070°. The bearing of C from A is 160°. Find angle BAC.", "steps": ["070° and 160°", "160 − 70", "90°"], "graph": star([("B", 70), ("C", 160)], bears_=[("B", "070°", 0.75), ("C", "160°", 1.15)], angs_=[("B", "C", "?")])},
     "wedo": {"q": "The bearing of B from A is 040°. The bearing of C from A is 215°. Find angle BAC.", "steps": ["040° and 215°", "215 − 40", "175°"], "graph": star([("B", 40), ("C", 215)], bears_=[("B", "040°", 0.75), ("C", "215°", 1.15)], angs_=[("B", "C", "?")])}},
    {"change": "a bearing from an angle.",
     "method": {"title": "Bearing from an angle", "steps": [["The bearing you know.", "050°"], ["Clockwise: add the angle.", "050 + 85"], ["The new bearing, in three figures.", "135°"]]},
     "ido": {"q": "The bearing of B from A is 050°. Angle BAC = 85°, with C clockwise from B. Find the bearing of C from A.", "steps": ["050°", "050 + 85", "135°"], "graph": star([("B", 50), ("C", 135)], bears_=[("B", "050°", 0.75)], angs_=[("B", "C", "85°")])},
     "wedo": {"q": "The bearing of B from A is 110°. Angle BAC = 125°, with C clockwise from B. Find the bearing of C from A.", "steps": ["110°", "110 + 125", "235°"], "graph": star([("B", 110), ("C", 235)], bears_=[("B", "110°", 0.75)], angs_=[("B", "C", "125°")])}},
    {"change": "a bearing that goes past north.",
     "method": {"title": "Past north", "steps": [["Anticlockwise: subtract the angle.", "030 − 70"], ["Negative? It has gone past north.", "−40"], ["Add 360° to get the bearing.", "−40 + 360 = 320°"]]},
     "ido": {"q": "The bearing of B from A is 030°. Angle BAC = 70°, with C anticlockwise from B. Find the bearing of C from A.", "steps": ["030 − 70", "−40", "−40 + 360 = 320°"], "graph": star([("B", 30), ("C", 320)], bears_=[("B", "030°", 0.75)], angs_=[("C", "B", "70°")])},
     "wedo": {"q": "The bearing of B from A is 060°. Angle BAC = 95°, with C anticlockwise from B. Find the bearing of C from A.", "steps": ["060 − 95", "−35", "−35 + 360 = 325°"], "graph": star([("B", 60), ("C", 325)], bears_=[("B", "060°", 0.75)], angs_=[("C", "B", "95°")])}}],
   "cloze": {"text": "A bearing is measured {clockwise} from {north}. The angle between two bearings from the same point is their {difference}. If a bearing goes past north, add or subtract {360}°.",
             "extra": ["180", "anticlockwise", "sum"]},
   "mcqs": [
    {"q": "The bearings of B and C from A are 035° and 120°. What is angle BAC?", "opts": ["85°", "155°", "95°", "275°"], "ans": "A",
     "why": ["✓ 120 − 35", "Added the bearings", "A subtraction slip: 120 − 35 is 85", "That's the reflex angle, the other way round"], "notes": "The angle between two bearings is their difference."},
    {"q": "Seen from A, C is 25° anticlockwise from north. What is the bearing of C from A?", "opts": ["335°", "025°", "155°", "205°"], "ans": "A",
     "why": ["✓ 360 − 25", "That's 25° clockwise from north", "180 − 25: measured from south", "180 + 25: measured from south"], "notes": "A bearing is clockwise from north: 360 − 25 = 335°."}],
   "miscons": [
    {"who": "Ava", "task": "The bearing of B from A is 080°. Angle BAC = 120°, with C anticlockwise from B. Find the bearing of C from A.",
     "lines": ["C is anticlockwise from B, so subtract the angle", "120 − 80 = 40", "so the bearing of C from A is 040°"], "wrong": 1,
     "why": "The angle comes off the bearing: 080 − 120, not 120 − 80. That is −40: C has gone 40° past north, anticlockwise. Add 360°: −40 + 360 = 320°.",
     "fix": ["C is anticlockwise from B, so subtract the angle", "080 − 120 = −40: 40° past north", "so the bearing of C from A is 360 − 40 = 320°"],
     "graph": star([("B", 80), ("C", 320)], bears_=[("B", "080°", 0.75)], angs_=[("C", "B", "120°")]), "notes": "Sketch it: is C east or west of north?"}],
   "activity": {"title": "Angles from bearings", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. The angle from north to B is 40°. What is the bearing of B from A?", "a": "040°"},
       {"q": "Use the diagram. What is the bearing of C from A?", "a": "130°"},
       {"q": "Use the diagram. What is the bearing of D from A?", "a": "250°"}],
     "yellow": [
       {"q": "The bearings of P and Q from O are 065° and 190°. Find angle POQ.", "a": "125°"},
       {"q": "The bearing of B from A is 145°. Angle BAC = 60°, with C clockwise from B. Find the bearing of C from A.", "a": "205°"},
       {"q": "The bearing of B from A is 050°. Angle BAC = 80°, with C anticlockwise from B. Find the bearing of C from A.", "a": "330°"}],
     "red": [
       {"q": "From a lighthouse, ship P is on 020° and ship Q is on 290°. Find the angle between the two ships, as seen from the lighthouse.", "a": "90°"},
       {"q": "Lines from A to B, C and D split the angles at A into three equal angles. B is on 010° and C is on 130°. What is the bearing of D from A?", "a": "250°"},
       {"q": "The bearing of B from A is 060°. The north lines at A and B are parallel. What is the bearing of A from B?", "a": "240°"}]},
    "graph": {"tier": "green", **ACT1}},
   "hinge": {"q": "The bearing of B from A is 110°. Angle BAC = 150°, with C anticlockwise from B. What is the bearing of C from A?", "opts": ["320°", "260°", "040°", "140°"], "ans": "A", "fs": "24",
    "why": ["✓ 110 − 150 = −40, and −40 + 360 = 320", "Added the angle: that's clockwise", "150 − 110: subtracted the wrong way round", "180 − 40"], "notes": "Sketch it: C is 40° anticlockwise of north."}},
  {"short": "Parallel lines", "title": "Bearings and parallel lines", "los": "Objective 2", "sectionAnim": "cshape",
   "concept": {"title": "North lines are parallel",
    "points": ["The north lines at A and at B are parallel, and the line AB crosses them.",
               "The bearing at A and the angle at B between north and BA are co-interior angles (a C shape), so they add up to 180°: 70° and 110°.",
               "The bearing of A from B goes clockwise from north the long way round: 360 − 110 = 250°. That's 070 + 180: the back bearing."],
    "key": "North lines are parallel: the bearing at A + the angle at B = 180°.",
    "graph": CONCEPT2,
    "notes": "Trace the C shape: down the north line at A, along AB, up the north line at B."},
   "pairs": [
    {"change": "the angle at the other end.",
     "method": {"title": "The co-interior angle", "steps": [["The bearing of B from A.", "070°"], ["Co-interior angles add up to 180°.", "180 − 70"], ["The angle at B between north and BA.", "110°"]]},
     "ido": {"q": "The bearing of B from A is 070°. Find angle x, between north at B and the line BA.", "steps": ["070°", "180 − 70", "110°"], "graph": par(70)},
     "wedo": {"q": "The bearing of B from A is 125°. Find angle x, between north at B and the line BA.", "steps": ["125°", "180 − 125", "55°"], "graph": par(125)}},
    {"change": "the bearing back.",
     "method": {"title": "The bearing of A from B", "steps": [["The co-interior angle at B.", "180 − 70 = 110°"], ["Clockwise from north at B to the line BA: the long way round.", "360 − 110"], ["The bearing of A from B.", "250°"]]},
     "ido": {"q": "The bearing of B from A is 070°. Find the bearing of A from B.", "steps": ["180 − 70 = 110°", "360 − 110", "250°"], "graph": par(70, x="110°", back="?")},
     "wedo": {"q": "The bearing of B from A is 125°. Find the bearing of A from B.", "steps": ["180 − 125 = 55°", "360 − 55", "305°"], "graph": par(125, x="55°", back="?")}},
    {"change": "the angle at a turn.",
     "method": {"title": "Angle at a turn", "steps": [["The bearing of A from B: the back bearing.", "060 + 180 = 240°"], ["The bearing of C from B.", "150°"], ["Angle ABC is the difference.", "240 − 150 = 90°"]]},
     "ido": {"q": "The bearing of B from A is 060°. The bearing of C from B is 150°. Find angle ABC.", "steps": ["060 + 180 = 240°", "150°", "240 − 150 = 90°"], "graph": par(60, x=None, C=(150, 2.6, "150°"), abc="?")},
     "wedo": {"q": "The bearing of B from A is 040°. The bearing of C from B is 170°. Find angle ABC.", "steps": ["040 + 180 = 220°", "170°", "220 − 170 = 50°"], "graph": par(40, x=None, C=(170, 2.6, "170°"), abc="?")}}],
   "cloze": {"text": "North lines at different points are {parallel}. The bearing of B from A and the angle at B between north and BA are {co-interior} angles, so they add up to {180}°. The bearing of A from B is the {back} bearing.",
             "extra": ["90", "alternate", "equal"]},
   "mcqs": [
    {"q": "The bearing of B from A is 040°. What is the angle at B between north and the line BA?", "opts": ["140°", "040°", "220°", "320°"], "ans": "A",
     "why": ["✓ Co-interior: 180 − 40", "Thought they were equal (alternate) angles", "That's the bearing of A from B", "360 − 40"], "notes": "A C shape between the north lines: they add up to 180°."},
    {"q": "The bearing of B from A is 080°. The bearing of C from B is 200°. What is angle ABC?", "opts": ["60°", "120°", "100°", "280°"], "ans": "A",
     "why": ["✓ The bearing of A from B is 260°; 260 − 200 = 60", "200 − 80: that's how far the direction turns", "180 − 80", "360 − 80"], "notes": "Find the bearing of A from B first."}],
   "miscons": [
    {"who": "Max", "task": "The bearing of B from A is 115°. Find the bearing of A from B.",
     "lines": ["the north lines at A and B are parallel", "the angle at B between north and BA is 115° (alternate angles)", "so the bearing of A from B is 360 − 115 = 245°"], "wrong": 1,
     "why": "The angle at A and the angle at B are on the same side of AB, between the parallel north lines: a C shape. They're co-interior, so they add up to 180°: the angle at B is 180 − 115 = 65°.",
     "fix": ["the north lines at A and B are parallel", "the angle at B between north and BA is 180 − 115 = 65° (co-interior)", "so the bearing of A from B is 360 − 65 = 295°"],
     "graph": par(115, x="?"), "notes": "Check: 115 + 180 = 295°."}],
   "activity": {"title": "Bearings and parallel lines", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. The bearing of B from A is 050°. Find angle x.", "a": "130°"},
       {"q": "Use the diagram. What is the bearing of A from B?", "a": "230°"},
       {"q": "Use the diagram. The bearing of C from B is 140°. Find angle ABC.", "a": "90°"}],
     "yellow": [
       {"q": "The bearing of Q from P is 035°. Find the bearing of P from Q.", "a": "215°"},
       {"q": "The bearing of B from A is 160°. Find the angle at B between north and the line BA.", "a": "20°"},
       {"q": "The bearing of B from A is 070°. The bearing of C from B is 190°. Find angle ABC.", "a": "60°"}],
     "red": [
       {"q": "The bearing of A from B is 300°. Find the bearing of B from A.", "a": "120°"},
       {"q": "A ship sails from P on 050° to Q, then turns and sails on 160° to R. Through what angle does the ship turn at Q?", "a": "110°"},
       {"q": "The bearing of B from A is 080°, the bearing of C from B is 200° and the bearing of A from C is 320°. Find angle BCA.", "a": "60°"}]},
    "graph": {"tier": "green", **ACT2}},
   "problem": {"title": "The orienteering course",
    "context": "From the start S, Jo runs on 060° to checkpoint P. From P she runs on 170° to checkpoint Q. From Q she runs straight back to S on 300°.",
    "question": "(a) Find the bearing of S from P. (b) Find angle SPQ. (c) Find angle PQS.",
    "think": ["The back bearing of 060°.", "Angle SPQ is between the bearing of S from P and the bearing of Q from P.", "Find the bearing of P from Q first."],
    "graph": COURSE,
    "answer": ["(a) 060 + 180 = 240°.", "(b) 240 − 170 = 70°.", "(c) The bearing of P from Q is 170 + 180 = 350°, and of S from Q is 300°: 350 − 300 = 50°."],
    "notes": "Check: angle PSQ = 120 − 60 = 60°, and 60 + 70 + 50 = 180°."},
   "hinge": {"q": "The bearing of B from A is 050°. The bearing of C from B is 120°. What is angle ABC?", "opts": ["110°", "70°", "130°", "170°"], "ans": "A", "fs": "24",
    "why": ["✓ The bearing of A from B is 230°; 230 − 120 = 110", "120 − 50: that's the turn", "180 − 50", "50 + 120"], "notes": "Back bearing first, then the difference."}}],
 "tiered": {
  "bronze": [
   item("LO1", "The bearings of B and C from A are 030° and 115°. Find angle BAC.", "85°",
        ["Writes both bearings: 030° and 115°", "Subtracts: 115 − 30", "85°"],
        tw("The bearings of B and C from A are 045° and 170°. Find angle BAC.", "125°", ["Writes both bearings: 045° and 170°", "Subtracts: 170 − 45", "125°"])),
   item("LO1", "The bearing of B from A is 070°. Angle BAC = 45°, with C clockwise from B. Find the bearing of C from A.", "115°",
        ["Clockwise, so add the angle", "070 + 45", "115°"],
        tw("The bearing of B from A is 120°. Angle BAC = 65°, with C clockwise from B. Find the bearing of C from A.", "185°", ["Clockwise, so add the angle", "120 + 65", "185°"])),
   item("LO2", "The bearing of B from A is 060°. Find the angle at B between north and the line BA.", "120°",
        ["North lines at A and B are parallel", "Co-interior angles add up to 180°: 180 − 60", "120°"],
        tw("The bearing of B from A is 035°. Find the angle at B between north and the line BA.", "145°", ["North lines at A and B are parallel", "Co-interior angles add up to 180°: 180 − 35", "145°"])),
   item("LO2", "The bearing of Q from P is 140°. Find the bearing of P from Q.", "320°",
        ["Back bearing: 140 + 180", "= 320°"],
        tw("The bearing of Q from P is 075°. Find the bearing of P from Q.", "255°", ["Back bearing: 075 + 180", "= 255°"])),
   item("LO1", "Use the diagram. Find the bearing of C from A.", "135°",
        ["Bearing of B from A: 035°", "Adds angle BAC: 035 + 100", "135°"],
        tw("Use the diagram. Find the bearing of C from A.", "125°", ["Bearing of B from A: 050°", "Adds angle BAC: 050 + 75", "125°"], star([("B", 50), ("C", 125)], angs_=[("N", "B", "50°"), ("B", "C", "75°")])),
        star([("B", 35), ("C", 135)], angs_=[("N", "B", "35°"), ("B", "C", "100°")]))],
  "silver": [
   item("LO1", "The bearing of B from A is 040°. Angle BAC = 75°, with C anticlockwise from B. Find the bearing of C from A.", "325°",
        ["Anticlockwise, so subtract: 040 − 75", "= −35: past north", "−35 + 360 = 325°"],
        tw("The bearing of B from A is 055°. Angle BAC = 85°, with C anticlockwise from B. Find the bearing of C from A.", "330°", ["Anticlockwise, so subtract: 055 − 85", "= −30: past north", "−30 + 360 = 330°"])),
   item("LO1", "From a lighthouse, boat P is on 050° and boat Q is on 310°. Find the angle between the boats, as seen from the lighthouse.", "100°",
        ["From 310° round to north: 360 − 310 = 50°", "From north to 050°: 50°", "50 + 50 = 100°"],
        tw("From a lighthouse, boat P is on 035° and boat Q is on 280°. Find the angle between the boats, as seen from the lighthouse.", "115°", ["From 280° round to north: 360 − 280 = 80°", "From north to 035°: 35°", "80 + 35 = 115°"])),
   item("LO2", "The bearing of B from A is 070°. The bearing of C from B is 160°. Find angle ABC.", "90°",
        ["Bearing of A from B: 070 + 180 = 250°", "Bearing of C from B: 160°", "Angle ABC = 250 − 160 = 90°"],
        tw("The bearing of B from A is 030°. The bearing of C from B is 130°. Find angle ABC.", "80°", ["Bearing of A from B: 030 + 180 = 210°", "Bearing of C from B: 130°", "Angle ABC = 210 − 130 = 80°"])),
   item("LO2", "The bearing of A from B is 285°. Find the bearing of B from A.", "105°",
        ["Back bearing: 285 − 180 (it's more than 180°)", "= 105°"],
        tw("The bearing of A from B is 220°. Find the bearing of B from A.", "040°", ["Back bearing: 220 − 180 (it's more than 180°)", "= 040°"])),
   item("LO2", "Leo says: \"The bearing of B from A is 050°, so the angle at B between north and BA is also 50°, because they are alternate angles.\" Is Leo right? Justify.", "No. They are co-interior angles, so they add up to 180°: the angle at B is 130°.",
        ["Says no", "The angles are co-interior (a C shape between the parallel north lines)", "Co-interior angles add up to 180°", "180 − 50 = 130°"],
        tw("Mia says: \"The bearing of B from A is 120°, so the angle at B between north and BA is also 120°, because they are alternate angles.\" Is Mia right? Justify.", "No. They are co-interior angles, so they add up to 180°: the angle at B is 60°.", ["Says no", "The angles are co-interior (a C shape between the parallel north lines)", "Co-interior angles add up to 180°", "180 − 120 = 60°"]))],
  "gold": [
   item("LO2", "A ship sails from P on 040° to Q, then on 150° to R. Through what angle does it turn at Q?", "110°",
        ["Sketches the route with north lines at P and Q", "The turn is the change in bearing", "150 − 40 = 110°"],
        tw("A ship sails from P on 075° to Q, then on 200° to R. Through what angle does it turn at Q?", "125°", ["Sketches the route with north lines at P and Q", "The turn is the change in bearing", "200 − 75 = 125°"])),
   item("LO2", "The bearing of Q from P is 050°. The bearing of R from Q is 170°. Angle PRQ = 50°. Find the bearing of R from P.", "120°",
        ["Angle PQR = (050 + 180) − 170 = 60°", "Angle QPR = 180 − 60 − 50 = 70°", "R is clockwise of Q, seen from P: 050 + 70", "= 120°"],
        tw("The bearing of Q from P is 030°. The bearing of R from Q is 150°. Angle PRQ = 60°. Find the bearing of R from P.", "090°", ["Angle PQR = (030 + 180) − 150 = 60°", "Angle QPR = 180 − 60 − 60 = 60°", "R is clockwise of Q, seen from P: 030 + 60", "= 090°"])),
   item("LO1", "Lines from A to B, C, D and E split the angles at A into four equal angles, going clockwise. The bearing of B from A is 020°. Find the bearings of C, D and E from A.", "110°, 200° and 290°",
        ["Angles at a point add up to 360°", "Each angle is 360 ÷ 4 = 90°", "C: 020 + 90 = 110°", "D: 200° and E: 290°"],
        tw("Lines from A to B, C, D and E split the angles at A into four equal angles, going clockwise. The bearing of B from A is 065°. Find the bearings of C, D and E from A.", "155°, 245° and 335°", ["Angles at a point add up to 360°", "Each angle is 360 ÷ 4 = 90°", "C: 065 + 90 = 155°", "D: 245° and E: 335°"])),
   item("LO2", "The bearing of B from A is x, where x is less than 180°. Show that the bearing of A from B is x + 180°.", "The angle at B between north and BA is 180 − x (co-interior). The bearing of A from B is 360 − (180 − x) = 180 + x.",
        ["Co-interior angles: the angle at B is 180 − x", "The bearing of A from B goes clockwise the long way: 360 − (180 − x)", "= 180 + x"],
        tw("The bearing of B from A is x, where x is more than 180°. Show that the bearing of A from B is x − 180°.", "Anticlockwise from north, B is 360 − x from A. The co-interior angle at B is 180 − (360 − x) = x − 180, measured clockwise from north to BA: the bearing of A from B.",
           ["Anticlockwise from north at A, the angle to B is 360 − x", "Co-interior angles: the angle at B is 180 − (360 − x)", "= x − 180, clockwise from north: the bearing of A from B"])),
   item("LO1", "Ben faces a bearing of 075°. He turns 130° anticlockwise, then 50° clockwise. What bearing does he face now?", "355°",
        ["Anticlockwise turn: 075 − 130 = −55", "Clockwise turn: −55 + 50 = −5", "Past north: −5 + 360 = 355°"],
        tw("Ben faces a bearing of 040°. He turns 110° anticlockwise, then 30° clockwise. What bearing does he face now?", "320°", ["Anticlockwise turn: 040 − 110 = −70", "Clockwise turn: −70 + 30 = −40", "Past north: −40 + 360 = 320°"]))]},
 "exitWritten": True,
 "exitA": [{"q": "The bearing of B from A is 060°. Angle BAC = 95°, with C clockwise from B. Find the bearing of C from A.", "a": "155°"},
           {"q": "The bearing of B from A is 050°. The bearing of C from B is 160°. Find angle ABC.", "a": "70°"}],
 "exitB": [{"q": "The bearing of B from A is 140°. Angle BAC = 65°, with C clockwise from B. Find the bearing of C from A.", "a": "205°"},
           {"q": "The bearing of B from A is 030°. The bearing of C from B is 120°. Find angle ABC.", "a": "90°"}],
 "plenary": {"q": "Why do the bearing of B from A and the angle at B between north and BA always add up to 180°?",
   "follow": "Next lesson: generalising A from B and B from A.",
   "graph": CONCEPT2,
   "notes": "The north lines at A and B are parallel and AB crosses them: the two angles on the same side make a C shape, so they're co-interior."},
}
save(Ld, "u12-l5")
print("course P, Q:", Pp, Qp, "check bearings", round(brgof(Pp, Qp)), round(brgof(Qp, Sp)))
