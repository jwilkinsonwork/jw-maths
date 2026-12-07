# Builds u11-l12.json: Year 8 Unit 11 Lesson 12, Angle notation
import sys, math; sys.path.insert(0, "/home/claude/web/u11lib")
from common import *
from kw import KW

R2 = lambda P: [[round(x, 4), round(y, 4)] for x, y in P]
def pol(r, a): return [r * math.cos(math.radians(a)), r * math.sin(math.radians(a))]
def tri(A_, B_, base=3.0):
    """Triangle with angles A_ at the first vertex and B_ at the second, on a base of length base."""
    C_ = 180 - A_ - B_; b = base * math.sin(math.radians(B_)) / math.sin(math.radians(C_))
    return R2([[0, 0], [base, 0], pol(b, A_)])
def quad(a1, b, c1, a2, d, c2, AC=4.0):
    """Quadrilateral ABCD with diagonal AC along the x-axis: ∠BAC = a1, ∠ABC = b, ∠BCA = c1 (B below); ∠CAD = a2, ∠ADC = d, ∠ACD = c2 (D above)."""
    AB = AC * math.sin(math.radians(c1)) / math.sin(math.radians(b)); AD = AC * math.sin(math.radians(c2)) / math.sin(math.radians(d))
    return R2([[0, 0], pol(AB, -a1), [AC, 0], pol(AD, a2)])
Q = quad(40, 110, 30, 35, 95, 50)
A, B, C, D = Q
QD = poly(Q, labels=["A", "B", "C", "D"], diags=[[0, 2]], angs=[{"at": 1, "t": "110°"}, {"at": 3, "t": "95°"}],
          arcs=[{"c": A, "a": B, "b": C, "t": "40°"}, {"c": A, "a": C, "b": D, "t": "35°"}])
def regc(n, letters=True, centre=True, ang=None, rad=(0, 1)):
    """Regular n-gon ABC… (A bottom left) with centre O and radii to the vertices in rad."""
    P = reg(n, 1, rot=270 - 180 / n)
    o = {"labels": [chr(65 + i) for i in range(n)] if letters else None, "eq": list(range(n))}
    if centre:
        o["extra"] = [{"a": [0, 0], "b": P[i], "c": "#3E7BFA", "dash": True} for i in rad]
        o["texts"] = [{"at": [0.07, 0.1], "t": "O", "c": "#23264A"}]
    if ang: o["arcs"] = ang(P)
    return poly(P, **o)
_P5 = reg(5, 1, rot=270 - 36)
def _ix(p1, p2, p3, p4):
    d = (p1[0] - p2[0]) * (p3[1] - p4[1]) - (p1[1] - p2[1]) * (p3[0] - p4[0]); t = ((p1[0] - p3[0]) * (p3[1] - p4[1]) - (p1[1] - p3[1]) * (p3[0] - p4[0])) / d
    return [round(p1[0] + t * (p2[0] - p1[0]), 4), round(p1[1] + t * (p2[1] - p1[1]), 4)]
_X = _ix(_P5[0], _P5[2], _P5[1], _P5[3])
PSTAR = poly(_P5, labels=["A", "B", "C", "D", "E"], diags=[[0, 2], [1, 3]], eq=list(range(5)), texts=[{"at": [_X[0] + 0.02, _X[1] + 0.16], "t": "X", "c": "#23264A"}],
             arcs=[{"c": _X, "a": _P5[0], "b": _P5[1], "t": "?"}])
HEXO = regc(6, ang=lambda P: [{"c": [0, 0], "a": P[0], "b": P[1], "t": "?"}])

Ld = {
 "id": "U11-L12", "unit": "Year 8 · Angles in polygons", "title": "Angle notation",
 "objectives": [
  {"n": "1", "short": "Naming angles", "head": "Naming angles with three letters",
   "text": "I can name an angle with three letters, with the vertex in the middle, and find angles described this way.",
   "pos": "Be able to describe angles by stating the name of vertices; understand angle notation conventions", "cycle": "Part 1"},
  {"n": "2", "short": "Regular polygons", "head": "Angle notation in regular polygons",
   "text": "I can find angles such as ∠ABC, ∠AOB and ∠OAB in regular polygons, using what I know about their angles.",
   "pos": "Be able to find the size of missing angles applying what is known about angles in regular polygons", "cycle": "Part 2"}],
 "timing": TIMING("name angles with three letters", "find named angles in regular polygons"), "pace": PACE,
 "resources": "Exit ticket B slips.",
 "prereq": [
  {"title": "Angles in a triangle", "remind": "They add up to 180°.", "eg": "40°, 110° and 30°"},
  {"title": "Regular polygon angles", "remind": "Exterior 360 ÷ n; interior 180 − exterior.", "eg": "regular pentagon: 72° and 108°"},
  {"title": "Isosceles triangle", "remind": "Two equal sides, two equal base angles.", "eg": "top 72°, base angles 54° each"}],
 "explore": {"title": "name the angle",
  "intro": "An angle is marked on the shape. Click three letters to name it, then check. The vertex of the angle goes in the middle.",
  "prompts": ["Which letter always goes in the middle?", "Does ∠ABC mean the same as ∠CBA?", "Why isn't one letter, like ∠B, always enough?", "Name an angle that isn't at a corner of the shape."]},
 "keywords": [KW["angle notation"], KW["vertex"], KW["interior angle"]],
 "doNow": [
  {"tag": "YESTERDAY · U11 L11 Interior and exterior angles", "q": "A regular hexagon and a square share a side. Find the angle outside both at a shared corner.", "a": "150°"},
  {"tag": "LAST WEEK · U11 L8 Finding missing angles in polygons", "q": "A quadrilateral has angles 85°, 95° and 100°. Find the fourth angle.", "a": "80°"},
  {"tag": "LAST MONTH · U10 L4 Lines of best fit", "q": "Find the mean of the x values 2, 4, 7, 8 and 9.", "a": "6"},
  {"tag": "LAST YEAR · Y7 U13 L4 Prime deductions", "q": "I am a prime number between 30 and 40. My digits add up to 4. What number am I?", "a": "31"}],
 "work": {"dn0": True},
 "cycles": [
  {"short": "Naming angles", "title": "Naming angles with three letters", "los": "Objective 1", "sectionAnim": "name",
   "concept": {"title": "The vertex goes in the middle",
    "points": ["∠ABC (say \"angle ABC\") is the angle at B, between the lines BA and BC. The middle letter is the vertex.",
               "∠ABC and ∠CBA are the same angle: the outer letters can go either way round.",
               "Three letters matter when several angles meet at one point: at A, ∠BAC, ∠CAD and ∠BAD are all different."],
    "key": "∠ABC: the angle at B, between BA and BC.",
    "graph": QD,
    "notes": "∠BAC = 40°, ∠CAD = 35°, so ∠BAD = 75°."},
   "pairs": [
    {"change": "naming a marked angle.",
     "method": {"title": "Name the marked angle", "steps": [["Find the vertex: it goes in the middle.", "Q"], ["Find the two arms: their other ends go outside.", "P and R"], ["Write it.", "∠PQR (or ∠RQP)"]]},
     "ido": {"q": "Name the marked angle.", "steps": ["Q", "P, R", "∠PQR"], "graph": poly(tri(55, 75), labels=["P", "Q", "R"], arcs=[{"c": tri(55, 75)[1], "a": tri(55, 75)[2], "b": tri(55, 75)[0], "t": "?"}])},
     "wedo": {"q": "Name the marked angle.", "steps": ["Z", "Y, W", "∠YZW"], "graph": poly(R2([[0, 0], [3.2, 0], [3.6, 2.2], [0.4, 2.6]]), labels=["W", "X", "Y", "Z"], angs=[{"at": 3, "t": "?"}])}},
    {"change": "finding a named angle.",
     "method": {"title": "Find a named angle", "steps": [["Read each name: find each angle on the shape.", "∠BAC at A, ∠ABC at B"], ["Use the angle fact for the shape.", "angles in a triangle: 180°"], ["Find the missing angle.", "∠ACB = 180 − 50 − 70 = 60°"]]},
     "ido": {"q": "In triangle ABC, ∠BAC = 50° and ∠ABC = 70°. Find ∠ACB.", "steps": ["at A and B", "180°", "60°"], "graph": poly(tri(50, 70), labels=["A", "B", "C"], angs=[{"at": 0, "t": "50°"}, {"at": 1, "t": "70°"}, {"at": 2, "t": "?"}])},
     "wedo": {"q": "In quadrilateral ABCD, ∠DAB = 80°, ∠ABC = 95° and ∠BCD = 100°. Find ∠CDA.", "steps": ["at A, B and C", "360°", "85°"], "graph": poly(R2([[0, 0], [3.4, 0], [3.9, 2.4], [0.5, 2.9]]), labels=["A", "B", "C", "D"])}},
    {"change": "angles that aren't whole corners.",
     "method": {"title": "Part of a corner", "steps": [["∠BCA is at C, between CB and CA: only part of the corner.", "in triangle ABC"], ["Use the triangle.", "180 − 40 − 110"], ["Angle.", "∠BCA = 30°"]]},
     "ido": {"q": "Use the diagram. Find ∠BCA.", "steps": ["triangle ABC", "180 − 40 − 110", "30°"], "graph": QD},
     "wedo": {"q": "Use the diagram. Find ∠ACD.", "steps": ["triangle ACD", "180 − 35 − 95", "50°"], "graph": QD}}],
   "cloze": {"text": "In ∠ABC the {middle} letter is the vertex. The angle is between the lines BA and {BC}. ∠ABC and ∠{CBA} are the same angle. Three letters are needed when several angles meet at the same {point}.",
             "extra": ["first", "AC", "BAC"]},
   "mcqs": [
    {"q": "In ∠PQR, where is the angle?", "opts": ["At Q", "At P", "At R", "On the line PR"], "ans": "A",
     "why": ["✓ The middle letter", "The first letter isn't the vertex", "The last letter isn't the vertex", "It's at a point"], "notes": ""},
    {"q": "Use the diagram on the board: ∠BAC = 40° and ∠CAD = 35°. What is ∠BAD?", "opts": ["75°", "5°", "40°", "35°"], "ans": "A",
     "why": ["✓ 40 + 35", "Subtracted", "Just ∠BAC", "Just ∠CAD"], "notes": "Show the concept diagram."}],
   "miscons": [
    {"who": "Sam", "task": "Name the marked angle at Q in triangle PQR.",
     "lines": ["the angle is at Q", "so it's ∠QPR", "(or ∠QRP)"], "wrong": 1,
     "why": "The vertex goes in the middle, not first. ∠QPR would be the angle at P. The angle at Q is ∠PQR (or ∠RQP).",
     "fix": ["the angle is at Q", "so it's ∠PQR", "(or ∠RQP)"],
     "graph": poly(tri(55, 75), labels=["P", "Q", "R"], angs=[{"at": 1, "t": "?"}]), "notes": "Middle letter = vertex."}],
   "activity": {"title": "Naming angles with three letters", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. What is ∠ABC?", "a": "110°"},
       {"q": "Use the diagram. Find ∠BCA.", "a": "30°"},
       {"q": "Use the diagram. Find ∠ACD.", "a": "50°"}],
     "yellow": [
       {"q": "Use the diagram. Find ∠BCD.", "a": "80°"},
       {"q": "In triangle PQR, ∠PQR = 64° and ∠QRP = 58°. Find ∠RPQ.", "a": "58°"},
       {"q": "Where is ∠XYZ?", "a": "At Y"}],
     "red": [
       {"q": "In quadrilateral ABCD, ∠DAB = 80°, ∠ABC = 95° and ∠BCD = 100°. Find ∠CDA.", "a": "85°"},
       {"q": "Use the diagram. Find ∠BAD + ∠BCD.", "a": "155°"},
       {"q": "In triangle ABC, ∠BAC = x, ∠ABC = 2x and ∠BCA = 3x. Find ∠ABC.", "a": "60°"}]},
    "graph": {"tier": "green", **QD}},
   "hinge": {"q": "In triangle PQR, where is ∠QRP?", "opts": ["At R", "At Q", "At P", "Between Q and P"], "ans": "A", "fs": "26",
    "why": ["✓ The middle letter", "Sam's mistake: the first letter", "The last letter", "It's at a vertex"], "notes": ""}},
  {"short": "Regular polygons", "title": "Angle notation in regular polygons", "los": "Objective 2", "sectionAnim": "regs",
   "concept": {"title": "Three angles to know",
    "points": ["∠ABC is an interior angle of the regular polygon: 180 − 360 ÷ n.",
               "O is the centre. The n angles round O, like ∠AOB, are equal: 360 ÷ n each.",
               "Triangle AOB is isosceles (OA = OB), so ∠OAB = ∠OBA = (180 − ∠AOB) ÷ 2: half the interior angle."],
    "key": "∠AOB = 360 ÷ n; ∠OAB = (180 − ∠AOB) ÷ 2; ∠ABC = 180 − 360 ÷ n.",
    "graph": HEXO,
    "notes": "Regular hexagon: ∠AOB = 60°, ∠OAB = 60°, ∠ABC = 120°."},
   "pairs": [
    {"change": "an interior angle.",
     "method": {"title": "∠ABC", "steps": [["Exterior angle.", "360 ÷ 5 = 72"], ["Interior angle.", "180 − 72"], ["∠ABC.", "108°"]]},
     "ido": {"q": "ABCDE is a regular pentagon. Find ∠ABC.", "steps": ["72", "180 − 72", "108°"], "graph": regc(5, centre=False, ang=lambda P: [{"c": P[1], "a": P[2], "b": P[0], "t": "?"}])},
     "wedo": {"q": "ABCDEFGH is a regular octagon. Find ∠BCD.", "steps": ["45", "180 − 45", "135°"], "graph": regc(8, centre=False, ang=lambda P: [{"c": P[2], "a": P[3], "b": P[1], "t": "?"}])}},
    {"change": "an angle at the centre.",
     "method": {"title": "∠AOB", "steps": [["Angles round O: n equal angles.", "6 angles"], ["Share 360°.", "360 ÷ 6"], ["∠AOB.", "60°"]]},
     "ido": {"q": "ABCDEF is a regular hexagon with centre O. Find ∠AOB.", "steps": ["6", "360 ÷ 6", "60°"], "graph": HEXO},
     "wedo": {"q": "ABCDEFGHIJ is a regular decagon with centre O. Find ∠AOB.", "steps": ["10", "360 ÷ 10", "36°"], "graph": regc(10, ang=lambda P: [{"c": [0, 0], "a": P[0], "b": P[1], "t": "?"}])}},
    {"change": "an isosceles triangle from the centre.",
     "method": {"title": "∠OAB", "steps": [["∠AOB first.", "360 ÷ 5 = 72"], ["Triangle AOB is isosceles: share what's left.", "180 − 72 = 108"], ["∠OAB.", "108 ÷ 2 = 54°"]]},
     "ido": {"q": "ABCDE is a regular pentagon with centre O. Find ∠OAB.", "steps": ["72", "108", "54°"], "graph": regc(5, ang=lambda P: [{"c": P[0], "a": P[1], "b": [0, 0], "t": "?"}])},
     "wedo": {"q": "ABCDEFGHI is a regular nonagon with centre O. Find ∠OAB.", "steps": ["40", "140", "70°"], "graph": regc(9, ang=lambda P: [{"c": P[0], "a": P[1], "b": [0, 0], "t": "?"}])}}],
   "cloze": {"text": "In a regular polygon with centre O, ∠AOB = 360 ÷ {n}. Triangle AOB is {isosceles}, so ∠OAB = (180 − ∠AOB) ÷ {2}. ∠ABC is an {interior} angle.",
             "extra": ["exterior", "equilateral", "3"]},
   "mcqs": [
    {"q": "ABCDEF is a regular hexagon with centre O. What is ∠AOB?", "opts": ["60°", "120°", "30°", "360°"], "ans": "A",
     "why": ["✓ 360 ÷ 6", "That's ∠ABC", "Halved", "All the way round"], "notes": ""},
    {"q": "ABCDEFGH is a regular octagon with centre O. What is ∠OAB?", "opts": ["67.5°", "45°", "135°", "22.5°"], "ans": "A",
     "why": ["✓ (180 − 45) ÷ 2", "That's ∠AOB", "That's ∠ABC", "45 ÷ 2"], "notes": ""}],
   "miscons": [
    {"who": "Ava", "task": "ABCDEF is a regular hexagon with centre O. Find ∠AOB.",
     "lines": ["the interior angle of a regular hexagon is 120°", "∠AOB is an angle of the hexagon", "so ∠AOB = 120°"], "wrong": 1,
     "why": "The middle letter is O, the centre, not a corner of the hexagon. Six equal angles fit round O, so ∠AOB = 360 ÷ 6.",
     "fix": ["six equal angles fit round the centre O", "360 ÷ 6 = 60", "so ∠AOB = 60°"],
     "graph": HEXO, "notes": "Read the middle letter first."}],
   "activity": {"title": "Angle notation in regular polygons", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. ABCDEF is a regular hexagon with centre O. Find ∠ABC.", "a": "120°"},
       {"q": "Use the diagram. Find ∠AOB.", "a": "60°"},
       {"q": "Use the diagram. Find ∠OAB.", "a": "60°"}],
     "yellow": [
       {"q": "ABCDE is a regular pentagon. Find ∠ABC.", "a": "108°"},
       {"q": "ABCDEFGH is a regular octagon with centre O. Find ∠AOB.", "a": "45°"},
       {"q": "ABCDE is a regular pentagon with centre O. Find ∠OAB.", "a": "54°"}],
     "red": [
       {"q": "ABCDEF is a regular hexagon. Find ∠ACE.", "a": "60°"},
       {"q": "ABCDE is a regular pentagon. Find ∠ACD.", "a": "72°"},
       {"q": "A regular polygon has centre O, and ∠AOB = 24°. How many sides does it have?", "a": "15"}]},
    "graph": {"tier": "green", **regc(6, ang=lambda P: [])}},
   "problem": {"title": "Inside a regular pentagon",
    "context": "ABCDE is a regular pentagon. The diagonals AC and BD cross at X.",
    "question": "(a) Find ∠ABC. (b) Find ∠BAC. (c) Find ∠AXB.",
    "think": ["Interior angle of a regular pentagon.", "Triangle ABC is isosceles.", "Triangle ABX: ∠XBA is the same size as ∠BAC."],
    "graph": PSTAR,
    "answer": ["(a) 108°.", "(b) (180 − 108) ÷ 2 = 36°.", "(c) 180 − 36 − 36 = 108°."],
    "notes": "∠ABD = ∠BAC = 36° by symmetry."},
   "hinge": {"q": "ABCDEFGHIJ is a regular decagon with centre O. What is ∠AOB?", "opts": ["36°", "144°", "72°", "18°"], "ans": "A", "fs": "26",
    "why": ["✓ 360 ÷ 10", "Ava's mistake: the interior angle", "360 ÷ 5", "Halved"], "notes": ""}}],
 "tiered": {
  "bronze": [["LO1", "Draw triangle XYZ and mark ∠XYZ.", "The angle at Y"],
             ["LO1", "In triangle ABC, ∠BAC = 45° and ∠ABC = 85°. Find ∠ACB.", "50°"],
             ["LO2", "ABCDEF is a regular hexagon. Find ∠BCD.", "120°"],
             ["LO2", "ABCD is a square with centre O. Find ∠AOB.", "90°"],
             ["LO1", "Write two different names for the angle at Q in triangle PQR.", "∠PQR and ∠RQP"]],
  "silver": [["LO2", "ABCDEFGHIJ is a regular decagon with centre O. Find ∠OAB.", "72°"],
             ["LO2", "ABCDEFGH is a regular octagon. Find ∠BAC.", "22.5°"],
             ["LO1", "In quadrilateral PQRS, ∠SPQ = 75°, ∠PQR = 105° and ∠QRS = 90°. Find ∠RSP.", "90°"],
             ["LO2", "ABCDEF is a regular hexagon. Find ∠ACD.", "90°"],
             ["LO2", "A regular polygon has centre O and ∠OAB = 75°. How many sides does it have?", "12"]],
  "gold": [["LO2", "ABCDE is a regular pentagon. Diagonals AC and AD are drawn. Find ∠CAD.", "36°"],
           ["LO2", "ABCDEFGH is a regular octagon. Find ∠ACE.", "90°"],
           ["LO2", "ABCDEF is a regular hexagon with centre O. Explain why triangle AOB is equilateral.", "∠AOB = 60° and the base angles are 60° too"],
           ["LO1", "Why is '∠A' not enough to name an angle when a diagonal is drawn from A?", "More than one angle meets at A"],
           ["LO2", "In a regular polygon with centre O, ∠OAB = 80°. How many sides does it have?", "18"]]},
 "exitA": [{"q": "In triangle ABC, ∠BAC = 35° and ∠ABC = 100°. Find ∠ACB.", "a": "45°"},
           {"q": "ABCDEFGH is a regular octagon with centre O. Find ∠AOB.", "a": "45°"}],
 "exitB": [{"q": "In triangle PQR, ∠QPR = 55° and ∠PQR = 80°. Find ∠PRQ.", "a": "45°"},
           {"q": "ABCDEFGHIJ is a regular decagon with centre O. Find ∠AOB.", "a": "36°"}],
 "plenary": {"q": "Why do we put the vertex in the middle when we name an angle? What's the most useful thing you've learned about polygons in this unit?",
   "follow": "Next unit: bearings.",
   "graph": HEXO,
   "notes": "End of Unit 11: angle sums, exterior angles, regular polygons and notation."},
}
save(Ld, "u11-l12")
