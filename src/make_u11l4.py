# Builds u11-l4.json: Year 8 Unit 11 Lesson 4, Compounding triangles
import sys; sys.path.insert(0, "/home/claude/web/u11lib")
from common import *
from kw import KW

R6 = reg(6, 1, 0)
HEXC = poly(R6, extra=[{"a": [0, 0], "b": p} for p in R6], dots=True)
HEXSAM = poly(R6, extra=[{"a": [0, 0], "b": p} for p in R6], tris=[{"v": [0, 1, 2]}])
S3 = 3 ** 0.5
HOUSE = poly([[0, 0], [2, 0], [2, 2], [1, 2 + S3], [0, 2]], extra=[{"a": [0, 2], "b": [2, 2], "dash": True}], angs=[{"at": 2, "t": "?"}])
STR4 = [[0, 0], [2, 0], [2.5, S3 / 2], [0.5, S3 / 2]]
STR5L = poly(STR4, extra=[{"a": [0.5, S3 / 2], "b": [1, 0], "dash": True}, {"a": [1, 0], "b": [1.5, S3 / 2], "dash": True}, {"a": [1.5, S3 / 2], "b": [2, 0], "dash": True}])
def ttab(cols, tri, sums):
    return tbl(["Sides"] + [str(c) for c in cols], [["Triangles"] + tri, ["Angle sum (°)"] + sums], widths=[3.4] + [1.6] * len(cols), wide=2.6)
ACT2 = ttab([3, 4, 5, 6, 7], [1, 2, 3, 4, "?"], [180, 360, 540, "?", "?"])
PENT_IN = poly(reg(5), extra=[{"a": [0, 0], "b": p} for p in reg(5)], dots=True, tris=[{"v": [0, 1, 2]}])

Ld = {
 "id": "U11-L4", "unit": "Year 8 · Angles in polygons", "title": "Compounding triangles",
 "objectives": [
  {"n": "1", "short": "Build", "head": "Build polygons from triangles",
   "text": "I can join triangles to make polygons and work out the polygon's angles from the triangles' angles.",
   "pos": "Experience constructing polygons from triangles", "cycle": "Part 1"},
  {"n": "2", "short": "Patterns", "head": "Spot the pattern",
   "text": "I can spot the pattern linking a polygon's sides, its triangles and its angle sum, and use it to predict.",
   "pos": "Experience pattern-spotting and conjecturing", "cycle": "Part 2"}],
 "timing": TIMING("build polygons from triangles", "spot and use the pattern"), "pace": PACE,
 "resources": "Exit ticket B slips. Equilateral triangle cut-outs (optional).",
 "prereq": [
  {"title": "Equilateral triangles", "remind": "All three angles are 60°.", "eg": "60 + 60 + 60 = 180"},
  {"title": "Angles round a point", "remind": "They add up to 360°.", "eg": "six 60° angles"},
  {"title": "Diagonals from one vertex", "remind": "n − 3 of them.", "eg": "a hexagon: 3"}],
 "explore": {"title": "triangle builder",
  "intro": "Choose a polygon and a way to split it into triangles. The panel counts the triangles and works out the angle sum. Record each result in the table.",
  "prompts": ["From one vertex: how many triangles for 5, 6, 7 sides? What's the rule?", "From a point inside: why do you take off 360°?", "From a point on a side: how many triangles, and what do you take off?", "Do all three ways give the same angle sum?"]},
 "keywords": [KW["angle sum"], KW["interior angle"], KW["regular polygon"]],
 "doNow": [
  {"tag": "YESTERDAY · U11 L3 Interior angles 2", "q": "A triangle inside a polygon has angles x, 2x and 60°. Find x.", "a": "40°"},
  {"tag": "LAST WEEK · U10 L8 Tabulating bivariate data", "q": "In a two-way table, 16 of the 40 Year 8 students said yes. What percentage said yes?", "a": "40%"},
  {"tag": "LAST MONTH · U9 L8 Means from frequency tables", "q": "Scores of 1, 2 and 3 have frequencies 2, 3 and 5. What is the mean score?", "a": "2.3"},
  {"tag": "LAST YEAR · Y7 U12 L4 Mixed isometries", "q": "How many of these keep a shape the same size: translation, rotation, reflection, enlargement by 2?", "a": "3"}],
 "work": {"dn1": True, "dn3": True},
 "cycles": [
  {"short": "Build", "title": "Build polygons from triangles", "los": "Objective 1", "sectionAnim": "build",
   "concept": {"title": "Joining triangles",
    "points": ["Triangles can be joined edge to edge to build polygons.",
               "At each vertex of the new polygon, the angles of the triangles that meet there add up to the interior angle.",
               "If the triangles meet at a point inside, those angles are not interior angles of the polygon: they make 360°."],
    "key": "Add the angles that meet at each vertex.",
    "graph": HEXC,
    "notes": "Six equilateral triangles: two 60° angles meet at each vertex, so each interior angle is 120°."},
   "pairs": [
    {"change": "different shapes.",
     "method": {"title": "Angles that meet", "steps": [["Find the angle of each shape at the vertex.", "60° and 60°"], ["Check they're both inside the polygon.", "yes"], ["Add them.", "120°"]]},
     "ido": {"q": "Six equilateral triangles make a regular hexagon. Find each interior angle.", "steps": ["60° and 60°", "yes", "120°"], "graph": HEXC},
     "wedo": {"q": "A square and an equilateral triangle make a house-shaped pentagon. Find the angle where they meet.", "steps": ["90° and 60°", "yes", "150°"], "graph": HOUSE}},
    {"change": "different triangles.",
     "method": {"title": "Two triangles make a quadrilateral", "steps": [["Find the two angles that meet at the vertex.", "60° and 40°"], ["Add them.", "100°"], ["Check: all the quadrilateral's angles add to 2 × 180.", "360°"]]},
     "ido": {"q": "Triangles with angles 50°, 60°, 70° and 40°, 70°, 70° are joined along a side. The 60° and 40° angles meet. Find that interior angle.", "steps": ["60° and 40°", "100°", "360°"]},
     "wedo": {"q": "Triangles with angles 30°, 80°, 70° and 55°, 45°, 80° are joined along a side. The 80° angles meet. Find that interior angle.", "steps": ["80° and 80°", "160°", "360°"]}},
    {"change": "more triangles.",
     "method": {"title": "Angle sum from the triangles", "steps": [["Count the triangles.", "3"], ["Check every triangle angle is part of an interior angle.", "yes: none at a point inside"], ["Multiply by 180.", "540°"]]},
     "ido": {"q": "A pentagon is built from 3 triangles joined at one vertex. What do its interior angles add up to?", "steps": ["3", "yes", "540°"], "graph": poly(reg(5), diags=[[0, 2], [0, 3]], tris=[{"v": [0, 1, 2]}, {"v": [0, 2, 3], "c": "#3E7BFA"}, {"v": [0, 3, 4], "c": "#0F9D8A"}])},
     "wedo": {"q": "A hexagon is built from 4 triangles joined at one vertex. What do its interior angles add up to?", "steps": ["4", "yes", "720°"], "graph": poly(reg(6), diags=[[0, 2], [0, 3], [0, 4]], tris=[{"v": [0, 1, 2]}, {"v": [0, 2, 3], "c": "#3E7BFA"}, {"v": [0, 3, 4], "c": "#0F9D8A"}, {"v": [0, 4, 5], "c": "#E5484D"}])}}],
   "cloze": {"text": "When triangles are joined, the angles that {meet} at a vertex add up to the interior angle. Six equilateral triangles make a regular hexagon with interior angles of {120}°. Angles round a point inside make {360}°.",
             "extra": ["180", "60", "split"]},
   "mcqs": [
    {"q": "A square and an equilateral triangle share a side. What is the angle where they meet, on the outside edge?", "opts": ["150°", "120°", "90°", "60°"], "ans": "A",
     "why": ["✓ 90 + 60", "60 + 60", "Just the square", "Just the triangle"], "notes": ""},
    {"q": "Two triangles are joined along a side to make a quadrilateral. What do the quadrilateral's angles add up to?", "opts": ["360°", "180°", "540°", "720°"], "ans": "A",
     "why": ["✓ 2 × 180", "Only one triangle", "3 triangles", "4 triangles"], "notes": ""}],
   "miscons": [
    {"who": "Sam", "task": "What do the hexagon's interior angles add up to?",
     "lines": ["there are 6 triangles", "6 × 180 = 1080", "so the interior angles add up to 1080°"], "wrong": 2,
     "why": "The angles round the centre point aren't interior angles of the hexagon. They make 360°, so take them off.",
     "fix": ["there are 6 triangles", "6 × 180 = 1080", "1080 − 360 = 720°"],
     "graph": HEXSAM, "notes": "Which angles of the yellow triangle are at the hexagon's vertices?"}],
   "activity": {"title": "Build polygons from triangles", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. How many triangles make the hexagon?", "a": "6"},
       {"q": "Use the diagram. The angles at the centre are all equal. What is each one?", "a": "60°"},
       {"q": "Use the diagram. How many triangle angles meet at each vertex of the hexagon?", "a": "2"}],
     "yellow": [
       {"q": "Use the diagram. The triangles are equilateral. What is each interior angle of the hexagon?", "a": "120°"},
       {"q": "Use the diagram. What do the angles at the centre add up to?", "a": "360°"},
       {"q": "A square and an equilateral triangle are joined to make a house-shaped pentagon. What is the angle where they meet?", "a": "150°"}],
     "red": [
       {"q": "Triangles with angles 50°, 60°, 70° and 40°, 70°, 70° are joined along a side. The 60° and 40° angles meet. What is that interior angle?", "a": "100°"},
       {"q": "Use the diagram. What do the six interior angles of the hexagon add up to?", "a": "720°"},
       {"q": "Three equilateral triangles are joined in a row to make a trapezium. What is its largest interior angle?", "a": "120°"}]},
    "graph": {"tier": "green", **HEXC}},
   "hinge": {"q": "Six equilateral triangles make a regular hexagon. What is each interior angle?", "opts": ["120°", "60°", "360°", "180°"], "ans": "A", "fs": "26",
    "why": ["✓ 60 + 60", "Only one triangle's angle", "The angles at the centre", "A straight line"], "notes": ""}},
  {"short": "Patterns", "title": "Spot the pattern", "los": "Objective 2", "sectionAnim": "pattern",
   "concept": {"title": "Sides, triangles, angle sum",
    "points": ["Split a polygon from one vertex: a polygon with n sides makes n − 2 triangles.",
               "So its angle sum is (n − 2) × 180°. Each extra side adds one more triangle: 180° more.",
               "From a point inside you get n triangles, but take off the 360° round the point: n × 180 − 360 gives the same answer."],
    "key": "n sides → n − 2 triangles → (n − 2) × 180°.",
    "graph": ttab([3, 4, 5, 6, 7, 8], [1, 2, 3, 4, 5, 6], [180, 360, 540, 720, 900, 1080]),
    "notes": "Ask for a conjecture before showing the rule."},
   "pairs": [
    {"change": "a bigger polygon.",
     "method": {"title": "Triangles from n sides", "steps": [["Look at the table: sides and triangles.", "3 → 1, 4 → 2, 5 → 3"], ["The rule: subtract 2.", "n − 2"], ["Use it.", "8 − 2 = 6"]]},
     "ido": {"q": "How many triangles does an octagon split into from one vertex?", "steps": ["1, 2, 3, …", "n − 2", "6"], "graph": ttab([3, 4, 5, 6, 7, 8], [1, 2, 3, 4, 5, "?"], [180, 360, 540, 720, 900, "?"])},
     "wedo": {"q": "How many triangles does a 12-sided polygon split into from one vertex?", "steps": ["1, 2, 3, …", "n − 2", "10"]}},
    {"change": "a different polygon.",
     "method": {"title": "The angle sum", "steps": [["Find the number of triangles.", "7 − 2 = 5"], ["Multiply by 180.", "5 × 180"], ["That's the angle sum.", "900°"]]},
     "ido": {"q": "What do the interior angles of a heptagon add up to?", "steps": ["5", "5 × 180", "900°"]},
     "wedo": {"q": "What do the interior angles of a decagon add up to?", "steps": ["8", "8 × 180", "1440°"]}},
    {"change": "a hexagon.",
     "method": {"title": "From a point inside", "steps": [["Join the point to every vertex: n triangles.", "5 triangles"], ["Multiply by 180.", "900°"], ["Take off the 360° round the point.", "540°"]]},
     "ido": {"q": "A point inside a pentagon is joined to every vertex. Use the triangles to find the angle sum.", "steps": ["5", "900", "540°"], "graph": PENT_IN},
     "wedo": {"q": "A point inside a hexagon is joined to every vertex. Use the triangles to find the angle sum.", "steps": ["6", "1080", "720°"], "graph": poly(reg(6), extra=[{"a": [0, 0], "b": p} for p in reg(6)], dots=True)}}],
   "cloze": {"text": "A polygon with n sides splits into n − {2} triangles from one vertex, so its angle sum is (n − 2) × {180}°. Each extra side adds {180}° to the angle sum.",
             "extra": ["3", "360", "90"]},
   "mcqs": [
    {"q": "How many triangles does a pentagon split into from one vertex?", "opts": ["3", "5", "4", "2"], "ans": "A",
     "why": ["✓ 5 − 2", "That's the sides", "5 − 1", "5 − 3: that's the diagonals"], "notes": "D mixes up diagonals and triangles."},
    {"q": "What is the angle sum of a polygon with 9 sides?", "opts": ["1260°", "1620°", "1080°", "1440°"], "ans": "A",
     "why": ["✓ 7 × 180", "9 × 180", "6 × 180", "8 × 180"], "notes": ""}],
   "miscons": [
    {"who": "Leo", "task": "Find the angle sum of a 10-sided polygon.",
     "lines": ["it has 10 sides", "10 − 2 = 8 triangles", "8 × 360 = 2880°"], "wrong": 2,
     "why": "Each triangle's angles add up to 180°, not 360°.",
     "fix": ["it has 10 sides", "10 − 2 = 8 triangles", "8 × 180 = 1440°"],
     "graph": ttab([3, 4, 5, 6], [1, 2, 3, 4], [180, 360, 540, 720]), "notes": "Check against the table: 4 sides → 360°, not 720°."}],
   "activity": {"title": "Spot the pattern", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the table. How many triangles does a heptagon split into?", "a": "5"},
       {"q": "Use the table. What is the angle sum of a hexagon?", "a": "720°"},
       {"q": "Use the table. By how much does the angle sum go up each time a side is added?", "a": "180°"}],
     "yellow": [
       {"q": "Use the table. What is the angle sum of a heptagon?", "a": "900°"},
       {"q": "How many triangles does a 10-sided polygon split into from one vertex?", "a": "8"},
       {"q": "A polygon splits into 9 triangles from one vertex. How many sides does it have?", "a": "11"}],
     "red": [
       {"q": "A point inside an octagon is joined to every vertex. How many triangles are made?", "a": "8"},
       {"q": "A point inside an octagon is joined to every vertex. Use the triangles to find the octagon's angle sum.", "a": "1080°"},
       {"q": "Ava says the angle sum of a polygon with n sides is 180n. Is she right?", "a": "No: it's (n − 2) × 180, so 360° less"}]},
    "graph": {"tier": "green", **ACT2}},
   "problem": {"title": "A strip of triangles",
    "context": "Four equilateral triangles are joined edge to edge in a row.",
    "question": "(a) How many sides does the new shape have? (b) What is its largest interior angle? (c) What do its interior angles add up to?",
    "think": ["Trace the outline only.", "Where do two 60° angles meet?", "Use the number of sides."],
    "graph": STR5L,
    "answer": ["(a) 4: it's a parallelogram.", "(b) 60 + 60 = 120°.", "(c) 60 + 120 + 60 + 120 = 360°."],
    "notes": "Four triangles but only a quadrilateral: the triangles aren't all from one vertex."},
   "hinge": {"q": "What is the angle sum of an octagon?", "opts": ["1080°", "1440°", "900°", "720°"], "ans": "A", "fs": "26",
    "why": ["✓ 6 × 180", "8 × 180", "5 × 180", "4 × 180"], "notes": "B: forgot the − 2."}}],
 "tiered": {
  "bronze": [["LO2", "Table 1: fill in the Triangles row.", "1, 2, 3, 4, 5, 6, 7, 8"],
             ["LO2", "Table 1: fill in the Angle sum row.", "180, 360, …, 1440"],
             ["LO1", "Two equilateral triangles make a rhombus. Find its angles.", "60°, 120°, 60°, 120°"],
             ["LO1", "Six equilateral triangles make a regular hexagon. Find each interior angle.", "120°"],
             ["LO2", "What is the angle sum of an octagon?", "1080°"]],
  "silver": [["LO2", "Write a rule for the number of triangles in a polygon with n sides.", "n − 2"],
             ["LO2", "Write a rule for the angle sum of a polygon with n sides.", "(n − 2) × 180"],
             ["LO1", "Equilateral triangles are stuck on opposite sides of a square. Find the hexagon's interior angles.", "150°, 150°, 60°, 150°, 150°, 60°"],
             ["LO2", "What is the angle sum of a 20-sided polygon?", "3240°"],
             ["LO1", "Can four equilateral triangles make a polygon with a reflex angle?", "Yes, e.g. a chevron shape"]],
  "gold": [["LO2", "Explain why joining a point inside gives n × 180 − 360.", "n triangles, but the 360° round the point aren't interior angles"],
           ["LO2", "A polygon's angle sum is 1980°. How many sides does it have?", "13"],
           ["LO2", "Join a point on one side to every other vertex. How many triangles, and what do you subtract?", "n − 1 triangles; subtract 180°"],
           ["LO2", "Show that (n − 2) × 180 and 180n − 360 are the same.", "Expand the bracket"],
           ["LO1", "Make three different polygons from exactly four equilateral triangles. Find each angle sum.", "e.g. parallelogram 360°, trapezium-type 360°, pentagon 540°"]]},
 "exitA": [{"q": "Six equilateral triangles meet at a point to make a regular hexagon. Find one interior angle of the hexagon.", "a": "120°"},
           {"q": "What is the angle sum of a heptagon?", "a": "900°"}],
 "exitB": [{"q": "A square and an equilateral triangle are joined along a side. Find the angle where they meet.", "a": "150°"},
           {"q": "What is the angle sum of a nonagon?", "a": "1260°"}],
 "plenary": {"q": "Why does each extra side add 180° to a polygon's angle sum?",
   "follow": "Next lesson: the sum of interior angles of any polygon.",
   "graph": ttab([3, 4, 5, 6, 7, 8], [1, 2, 3, 4, 5, 6], [180, 360, 540, 720, 900, 1080]),
   "notes": "One more side: one more triangle from the vertex."},
}
save(Ld, "u11-l4")
