# Builds u13-l1.json: Year 8 Unit 13 Lesson 1, Anatomy of a circle
# L.O.1 the parts of a circle (centre, radius, diameter, chord, arc, circumference, tangent, sector, segment); diameter = 2 × radius; the diameter is the longest chord
# L.O.2 shapes from circles: every radius is equal, so two radii and a chord make an isosceles triangle; equal circles through each other's centres make equilateral triangles
import sys; sys.path.insert(0, "/home/claude/web/u13lib")
from common import *
from draw1 import anat, tri, two, row
from kw import KW

def item(lo, q, a, ms, twin, graph=None):
    x = {"ms": ms, "twin": twin}
    if graph: x["graph"] = graph
    return [lo, q, a, x]
def tw(q, a, ms, graph=None):
    t = {"q": q, "a": a, "ms": ms}
    if graph: t["graph"] = graph
    return t

ANAT_ALL = anat(("radius", "diameter", "chord", "tangent", "sector", "segment", "arc"), lab={"radius": "radius", "diameter": "diameter", "chord": "chord", "tangent": "tangent", "sector": "sector", "segment": "segment", "arc": "arc"}, names=False)
ACT1 = anat(("radius", "diameter", "chord"))
ACT2 = tri(50, at_o="50°")

Ld = {
 "id": "U13-L1", "unit": "Year 8 · Circles", "title": "Anatomy of a circle",
 "objectives": [
  {"n": "1", "short": "Parts", "head": "The parts of a circle",
   "text": "I can name the parts of a circle, and use the fact that the diameter is twice the radius.",
   "pos": "Understand the anatomy of a circle; be able to identify and use features of a circle", "cycle": "Part 1"},
  {"n": "2", "short": "Shapes", "head": "Shapes from circles",
   "text": "I can use the fact that every radius is the same length to find lengths and angles in shapes made from circles.",
   "pos": "Be able to use circle properties to form shapes; experience reasoning geometrically", "cycle": "Part 2"}],
 "timing": TIMING("the parts of a circle", "shapes from circles"), "pace": PACE,
 "resources": "Compasses and rulers. Exit ticket B slips.",
 "prereq": [
  {"title": "Circles", "remind": "A circle is all the points the same distance from its centre.", "eg": "draw one with compasses"},
  {"title": "Angles in a triangle", "remind": "The three angles of a triangle add up to 180°.", "eg": "40° and 70° leave 70°"},
  {"title": "Isosceles triangles", "remind": "Two equal sides, and the two angles opposite them are equal.", "eg": "base angles 70° and 70°"}],
 "explore": {"title": "radius, diameter, chord",
  "intro": "A guided build, then free drawing. Drag from O to the circle for a radius, or across the circle for a chord or diameter. Drag the yellow points round the circle.",
  "prompts": ["Is every radius the same length? How do you know?", "What makes a chord a diameter?", "Can a chord ever be longer than the diameter? Why not?", "In the triangle made of two radii and a chord, what do you notice about the two angles at the ends of the chord?"]},
 "keywords": [KW["radius"], KW["diameter"], KW["chord"], KW["arc"], KW["isosceles triangle"]],
 "doNow": [
  {"tag": "YESTERDAY · U12 L8 Bearings and loci", "q": "A and B are 8 km apart. How many points are 5 km from A and 5 km from B?", "a": "2"},
  {"tag": "LAST WEEK · U12 L5 Bearings: finding missing angles", "q": "The bearing of B from A is 060°. Angle BAC = 50°, with C clockwise from B. Find the bearing of C from A.", "a": "110°"},
  {"tag": "LAST MONTH · U11 L5 Sum of interior angles of a polygon", "q": "What is the sum of the interior angles of a hexagon?", "a": "720°"},
  {"tag": "LAST YEAR · Y7 U14 L5 Comparing fractions I", "q": "Which is bigger: 3/7 or 3/8?", "a": "3/7"}],
 "cycles": [
  {"short": "Parts", "title": "The parts of a circle", "los": "Objective 1", "sectionAnim": "parts",
   "concept": {"title": "The anatomy of a circle",
    "points": ["The centre is the middle. Every point on the circle is the same distance from it: that distance is the radius.",
               "A diameter goes across through the centre: it is 2 radii. A chord joins any two points on the circle; the diameter is the longest chord.",
               "The circumference is the distance round; part of it is an arc. A sector is a slice between two radii; a segment is cut off by a chord. A tangent touches the circle once."],
    "key": "Diameter = 2 × radius.",
    "graph": ANAT_ALL,
    "notes": "Point at each part on the diagram as you say its name."},
   "pairs": [
    {"change": "radius and diameter.",
     "method": {"title": "Radius and diameter", "steps": [["The diameter is two radii.", "d = 2r"], ["Put in what you know.", "d = 2 × 7"], ["Work it out.", "d = 14 cm"]]},
     "ido": {"q": "A circle has radius 7 cm. Find its diameter.", "steps": ["d = 2r", "d = 2 × 7", "d = 14 cm"]},
     "wedo": {"q": "A circle has diameter 18 cm. Find its radius.", "steps": ["d = 2r", "18 = 2 × r", "r = 9 cm"]}},
    {"change": "naming a part.",
     "method": {"title": "Name the part", "steps": [["Is it a line or a region? Where are its ends or edges?", "a line, both ends on the circle"], ["Does it go through the centre?", "no"], ["Name it.", "a chord"]]},
     "ido": {"q": "Name the line DE.", "steps": ["a line, both ends on the circle", "no", "a chord"], "graph": anat(("radius", "diameter", "chord"))},
     "wedo": {"q": "Name the shaded region.", "steps": ["a region: two radii and an arc", "yes: it's a slice from the centre", "a sector"], "graph": anat(("sector",))}},
    {"change": "the longest chord.",
     "method": {"title": "Can the chord be that long?", "steps": [["The longest chord is the diameter.", "2 × 6 = 12 cm"], ["Compare.", "13 cm > 12 cm"], ["Decide.", "No"]]},
     "ido": {"q": "A circle has radius 6 cm. Can a chord be 13 cm long?", "steps": ["2 × 6 = 12 cm", "13 cm > 12 cm", "No"]},
     "wedo": {"q": "A circle has radius 4.5 cm. Can a chord be 8 cm long?", "steps": ["2 × 4.5 = 9 cm", "8 cm < 9 cm", "Yes"]}}],
   "cloze": {"text": "The {radius} goes from the centre to the circle. The {diameter} goes across through the centre and is twice as long. A {chord} joins two points on the circle. Part of the circumference is an {arc}.",
             "extra": ["tangent", "sector", "half"]},
   "mcqs": [
    {"q": "Which is the longest chord of a circle?", "opts": ["The diameter", "A radius", "A tangent", "An arc"], "ans": "A",
     "why": ["✓ It goes right across, through the centre", "A radius is half a diameter", "A tangent touches at one point: not a chord", "An arc is curved: not a chord"], "notes": ""},
    {"q": "A circle has radius 4 cm. What is its diameter?", "opts": ["8 cm", "2 cm", "4 cm", "16 cm"], "ans": "A",
     "why": ["✓ 2 × 4", "Halved it", "That's the radius", "Squared it"], "notes": "Diameter = 2 × radius."}],
   "miscons": [
    {"who": "Ruby", "task": "A circle has diameter 12 cm. Find its radius.",
     "lines": ["the radius is twice the diameter", "2 × 12 = 24", "the radius is 24 cm"], "wrong": 0,
     "why": "It's the other way round: the diameter is twice the radius. So the radius is half the diameter: 12 ÷ 2 = 6 cm.",
     "fix": ["the diameter is twice the radius", "12 ÷ 2 = 6", "the radius is 6 cm"],
     "graph": anat(("radius", "diameter")), "notes": "Check: the radius should be shorter than the diameter."}],
   "activity": {"title": "The parts of a circle", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. O is the centre. What is the line OA called?", "a": "A radius"},
       {"q": "Use the diagram. What is the line BC called?", "a": "A diameter"},
       {"q": "Use the diagram. What is the line DE called?", "a": "A chord"}],
     "yellow": [
       {"q": "A circle has radius 8.5 cm. Find its diameter.", "a": "17 cm"},
       {"q": "A circle has diameter 23 cm. Find its radius.", "a": "11.5 cm"},
       {"q": "A circle has radius 5 cm. Can a chord be 11 cm long?", "a": "No: the longest chord is 10 cm"}],
     "red": [
       {"q": "Two circles have the same centre. The small one has radius 3 cm. The big one has diameter 14 cm. How far apart are the two circles?", "a": "4 cm"},
       {"q": "Three circles, each of diameter 4 cm, sit in a row, touching, inside a rectangle that fits them exactly. Find the length of the rectangle.", "a": "12 cm"},
       {"q": "The longest chord of a circle is 10 cm. Find the radius.", "a": "5 cm"}]},
    "graph": {"tier": "green", **ACT1}},
   "hinge": {"q": "A circle has diameter 15 cm. What is its radius?", "opts": ["7.5 cm", "30 cm", "15 cm", "5 cm"], "ans": "A", "fs": "26",
    "why": ["✓ 15 ÷ 2", "Doubled the diameter", "That's the diameter", "Divided by 3"], "notes": "The radius is half the diameter."}},
  {"short": "Shapes", "title": "Shapes from circles", "los": "Objective 2", "sectionAnim": "radii",
   "concept": {"title": "Every radius is equal",
    "points": ["Every radius of a circle is the same length.",
               "Join the centre O to two points A and B on the circle: OA = OB. So triangle OAB is isosceles, and its base angles OAB and OBA are equal.",
               "Two equal circles, each through the other's centre, make an equilateral triangle: every side is a radius, so every angle is 60°."],
    "key": "Two radii and a chord make an isosceles triangle.",
    "graph": tri(50, at_o="50°"),
    "notes": "The tick marks show OA = OB."},
   "pairs": [
    {"change": "the base angles.",
     "method": {"title": "Base angles", "steps": [["OA = OB (radii), so the base angles are equal.", "OAB = OBA"], ["Take angle AOB from 180°.", "180 − 70 = 110"], ["Share it between the two base angles.", "110 ÷ 2 = 55°"]]},
     "ido": {"q": "O is the centre. Angle AOB = 70°. Find angle OAB.", "steps": ["OAB = OBA", "180 − 70 = 110", "110 ÷ 2 = 55°"], "graph": tri(70, at_o="70°", at_a="?")},
     "wedo": {"q": "O is the centre. Angle AOB = 100°. Find angle OAB.", "steps": ["OAB = OBA", "180 − 100 = 80", "80 ÷ 2 = 40°"], "graph": tri(100, at_o="100°", at_a="?")}},
    {"change": "a perimeter.",
     "method": {"title": "Perimeter of OAB", "steps": [["OA and OB are radii.", "5 cm each"], ["Add the three sides.", "5 + 5 + 6"], ["The perimeter.", "16 cm"]]},
     "ido": {"q": "O is the centre. The radius is 5 cm and the chord AB is 6 cm. Find the perimeter of triangle OAB.", "steps": ["5 cm each", "5 + 5 + 6", "16 cm"], "graph": tri(75, r="5 cm", ab="6 cm")},
     "wedo": {"q": "O is the centre. The radius is 7 cm and the chord AB is 9 cm. Find the perimeter of triangle OAB.", "steps": ["7 cm each", "7 + 7 + 9", "23 cm"], "graph": tri(80, r="7 cm", ab="9 cm")}},
    {"change": "two circles.",
     "method": {"title": "Two circles through each other's centres", "steps": [["AB, AC and BC are all radii.", "4 cm each"], ["So the triangle is equilateral.", "every angle 60°"], ["The perimeter.", "12 cm"]]},
     "ido": {"q": "Two circles of radius 4 cm pass through each other's centres A and B. They cross at C. Find the perimeter of triangle ABC.", "steps": ["4 cm each", "every angle 60°", "12 cm"], "graph": two(4)},
     "wedo": {"q": "Two circles of radius 6.5 cm pass through each other's centres A and B. They cross at C. Find the perimeter of triangle ABC.", "steps": ["6.5 cm each", "every angle 60°", "19.5 cm"], "graph": two(6.5)}}],
   "cloze": {"text": "Every radius of a circle is the same {length}, so a triangle made of two radii and a chord is {isosceles}. Its two {base} angles are equal. If every side is a radius, the triangle is {equilateral}.",
             "extra": ["scalene", "right", "longer"]},
   "mcqs": [
    {"q": "O is the centre and A, B are on the circle. Which is always true?", "opts": ["OA = OB", "OA = AB", "AB = 2 × OA", "Angle AOB = 60°"], "ans": "A",
     "why": ["✓ Both are radii", "Only when the triangle is equilateral", "Only when AB is a diameter", "It depends where A and B are"], "notes": ""},
    {"q": "Two circles of radius 5 cm pass through each other's centres A and B, and cross at C. Triangle ABC is…", "opts": ["equilateral", "right-angled", "scalene", "isosceles but not equilateral"], "ans": "A",
     "why": ["✓ AB, AC and BC are all 5 cm radii", "Its angles are all 60°", "All three sides are equal", "All three sides are equal, not just two"], "notes": "Every side is a radius."}],
   "miscons": [
    {"who": "Amir", "task": "O is the centre. Angle AOB = 70°. Find angle OAB.",
     "lines": ["triangle OAB is isosceles", "180 − 70 = 110", "so angle OAB = 110°"], "wrong": 2,
     "why": "110° is what's left for the two base angles together. They are equal, so each is 110 ÷ 2 = 55°.",
     "fix": ["triangle OAB is isosceles", "180 − 70 = 110", "110 ÷ 2 = 55, so angle OAB = 55°"],
     "graph": tri(70, at_o="70°", at_a="?"), "notes": "Check: 70 + 55 + 55 = 180."}],
   "activity": {"title": "Shapes from circles", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. O is the centre. Which two sides of triangle OAB are equal?", "a": "OA and OB"},
       {"q": "Use the diagram. Angle AOB = 50°. Find angle OAB.", "a": "65°"},
       {"q": "Use the diagram. The radius is 6 cm and AB is 5 cm. Find the perimeter of triangle OAB.", "a": "17 cm"}],
     "yellow": [
       {"q": "O is the centre. Angle AOB = 110°. Find angle OAB.", "a": "35°"},
       {"q": "O is the centre. Angle OAB = 25°. Find angle AOB.", "a": "130°"},
       {"q": "O is the centre. The radius is 9 cm and triangle OAB has perimeter 25 cm. Find AB.", "a": "7 cm"}],
     "red": [
       {"q": "A regular hexagon has its six corners on a circle of radius 5 cm. Find the perimeter of the hexagon.", "a": "30 cm"},
       {"q": "Two circles of radius 3 cm pass through each other's centres A and B. They cross at C and D. Find the perimeter of ACBD.", "a": "12 cm"},
       {"q": "O is the centre. A, B and C are on the circle. Angle AOB = 90° and angle BOC = 120°. Find angle ABC.", "a": "75°"}]},
    "graph": {"tier": "green", **ACT2}},
   "problem": {"title": "The flower",
    "context": "Seven circles, each of radius 2 cm. One is in the middle. The other six sit round it: each touches the middle circle and its two neighbours. Their six centres make a regular hexagon.",
    "question": "(a) How far apart are the centres of two touching circles? (b) Find the perimeter of the hexagon. (c) How far is it from the middle centre to the furthest point of an outer circle?",
    "think": ["Two touching circles: from one centre to the touching point is a radius, then another radius to the other centre.", "The hexagon's sides join centres of touching circles.", "Middle centre → outer centre → the far edge of that circle."],
    "graph": circ(circles=[{"c": [0, 0], "r": 2, "col": "#3E7BFA"}] + [{"c": oc([0, 0], 4, 60 * i), "r": 2, "col": "#3E7BFA"} for i in range(6)],
                  pts=[P("M", [0, 0], lp=270)] + [P(f"c{i}", oc([0, 0], 4, 60 * i), lab="") for i in range(6)],
                  segs=[{"a": oc([0, 0], 4, 60 * i), "b": oc([0, 0], 4, 60 * (i + 1)), "c": "#E5484D", "w": 1.2, "dash": True} for i in range(6)], pad=1.0),
    "answer": ["(a) 2 + 2 = 4 cm (a radius to the touching point, then another).", "(b) 6 × 4 = 24 cm.", "(c) 4 + 2 = 6 cm."],
    "notes": "The hexagon is 6 equilateral triangles: from the middle centre to each outer centre is also 4 cm."},
   "hinge": {"q": "O is the centre. Angle AOB = 80°. Find angle OAB.", "opts": ["50°", "100°", "80°", "40°"], "ans": "A", "fs": "26",
    "why": ["✓ (180 − 80) ÷ 2", "180 − 80, not halved", "That's angle AOB", "80 ÷ 2"], "notes": "Check: 80 + 50 + 50 = 180."}}],
 "tiered": {
  "bronze": [
   item("LO1", "A circle has radius 6.5 cm. Find its diameter.", "13 cm",
        ["Diameter = 2 × radius", "2 × 6.5", "13 cm"],
        tw("A circle has radius 9.5 cm. Find its diameter.", "19 cm", ["Diameter = 2 × radius", "2 × 9.5", "19 cm"])),
   item("LO1", "Use the diagram. Name the parts labelled a, b and c.", "a: radius, b: chord, c: tangent",
        ["a: radius", "b: chord", "c: tangent"],
        tw("Use the diagram. Name the parts labelled a, b and c.", "a: diameter, b: segment, c: sector", ["a: diameter", "b: segment", "c: sector"],
           anat(("diameter", "segment", "sector"), lab={"diameter": "a", "segment": "b", "sector": "c"}, names=False)),
        anat(("radius", "chord", "tangent"), lab={"radius": "a", "chord": "b", "tangent": "c"}, names=False)),
   item("LO2", "O is the centre. Angle AOB = 60°. Find angle OAB.", "60°",
        ["OA = OB, so the base angles are equal", "180 − 60 = 120", "120 ÷ 2 = 60°"],
        tw("O is the centre. Angle AOB = 120°. Find angle OAB.", "30°", ["OA = OB, so the base angles are equal", "180 − 120 = 60", "60 ÷ 2 = 30°"])),
   item("LO2", "O is the centre. The radius is 4 cm and the chord AB is 5 cm. Find the perimeter of triangle OAB.", "13 cm",
        ["OA = OB = 4 cm", "4 + 4 + 5", "13 cm"],
        tw("O is the centre. The radius is 6 cm and the chord AB is 7 cm. Find the perimeter of triangle OAB.", "19 cm", ["OA = OB = 6 cm", "6 + 6 + 7", "19 cm"])),
   item("LO1", "A circle has diameter 9 cm. Can a chord be 10 cm long? Explain.", "No: the longest chord is the diameter, 9 cm.",
        ["The longest chord is the diameter", "The diameter is 9 cm", "10 cm is longer, so no"],
        tw("A circle has diameter 12 cm. Can a chord be 11 cm long? Explain.", "Yes: 11 cm is less than the diameter, 12 cm.", ["The longest chord is the diameter", "The diameter is 12 cm", "11 cm is shorter, so yes"]))],
  "silver": [
   item("LO2", "O is the centre. Angle OAB = 35°. Find angle AOB.", "110°",
        ["Angle OBA = 35° too (base angles)", "35 + 35 = 70", "180 − 70 = 110°"],
        tw("O is the centre. Angle OAB = 50°. Find angle AOB.", "80°", ["Angle OBA = 50° too (base angles)", "50 + 50 = 100", "180 − 100 = 80°"])),
   item("LO1", "Two circles have the same centre. Their radii are 4 cm and 9 cm. How far apart are the two circles?", "5 cm",
        ["Both radii start at the centre", "9 − 4", "5 cm"],
        tw("Two circles have the same centre. Their diameters are 6 cm and 20 cm. How far apart are the two circles?", "7 cm", ["Radii: 3 cm and 10 cm", "10 − 3", "7 cm"])),
   item("LO2", "A regular hexagon has its six corners on a circle of radius 7 cm. Find its perimeter. Explain.", "42 cm: the hexagon is 6 equilateral triangles, so each side is a radius.",
        ["Joins the centre to each corner: 6 triangles with angle 60° at the centre", "Each triangle is equilateral, so each side is 7 cm", "6 × 7 = 42 cm"],
        tw("A regular hexagon has its six corners on a circle of radius 4.5 cm. Find its perimeter. Explain.", "27 cm: the hexagon is 6 equilateral triangles, so each side is a radius.",
           ["Joins the centre to each corner: 6 triangles with angle 60° at the centre", "Each triangle is equilateral, so each side is 4.5 cm", "6 × 4.5 = 27 cm"])),
   item("LO2", "O is the centre. Triangle OAB has perimeter 30 cm and the chord AB is 8 cm. Find the radius.", "11 cm",
        ["OA + OB = 30 − 8 = 22", "OA = OB", "22 ÷ 2 = 11 cm"],
        tw("O is the centre. Triangle OAB has perimeter 26 cm and the chord AB is 10 cm. Find the radius.", "8 cm", ["OA + OB = 26 − 10 = 16", "OA = OB", "16 ÷ 2 = 8 cm"])),
   item("LO1", "Four circles, each of diameter 5 cm, sit in a row, touching, inside a rectangle that fits them exactly. Find the perimeter of the rectangle.", "50 cm",
        ["Length: 4 × 5 = 20 cm", "Width: one diameter, 5 cm", "2 × (20 + 5) = 50 cm"],
        tw("Three circles, each of radius 3 cm, sit in a row, touching, inside a rectangle that fits them exactly. Find the perimeter of the rectangle.", "48 cm", ["Diameter 6 cm, so length 3 × 6 = 18 cm", "Width: one diameter, 6 cm", "2 × (18 + 6) = 48 cm"], row(3, 6)),
        row(4, 5))],
  "gold": [
   item("LO2", "O is the centre. A, B and C are on the circle, with O inside triangle ABC. Angle AOB = 100° and angle BOC = 140°. Find angle ABC.", "60°",
        ["Angle OBA = (180 − 100) ÷ 2 = 40°", "Angle OBC = (180 − 140) ÷ 2 = 20°", "Angle ABC = 40 + 20 = 60°"],
        tw("O is the centre. A, B and C are on the circle, with O inside triangle ABC. Angle AOB = 80° and angle BOC = 120°. Find angle ABC.", "80°",
           ["Angle OBA = (180 − 80) ÷ 2 = 50°", "Angle OBC = (180 − 120) ÷ 2 = 30°", "Angle ABC = 50 + 30 = 80°"])),
   item("LO2", "Two circles of radius 5 cm pass through each other's centres A and B. They cross at C and D. Find angle CAD. Explain.", "120°: triangles ABC and ABD are equilateral, so angle CAD = 60 + 60.",
        ["AB, AC, BC (and AD, BD) are all radii", "Triangles ABC and ABD are equilateral: 60° each", "Angle CAD = 60 + 60 = 120°"],
        tw("Two circles of radius 8 cm pass through each other's centres A and B. They cross at C. Find angle ACB. Explain.", "60°: AB, AC and BC are all radii, so triangle ABC is equilateral.",
           ["AB, AC and BC are all radii", "So triangle ABC is equilateral", "Angle ACB = 60°"]),
        two(5, rh=True)),
   item("LO1", "Explain why a diameter is the longest chord of a circle.", "For any chord AB, the straight line AB is no longer than going A → O → B, which is 2 radii: a diameter.",
        ["Draws the radii OA and OB to the ends of the chord", "The straight line AB is the shortest way from A to B, so AB is at most OA + OB", "OA + OB = 2 × radius = the diameter"],
        tw("Explain why no chord of a circle of radius 5 cm can be 11 cm long.", "Any chord AB is no longer than OA + OB = 5 + 5 = 10 cm, the diameter.",
           ["Draws the radii OA and OB to the ends of the chord", "AB is at most OA + OB", "OA + OB = 10 cm, less than 11 cm"])),
   item("LO2", "O is the centre. Angle AOB = x°. Write an expression for angle OAB.", "(180 − x) ÷ 2, or 90 − x/2",
        ["The base angles are equal", "Together they make 180 − x", "Each is (180 − x) ÷ 2"],
        tw("O is the centre. Angle OAB = y°. Write an expression for angle AOB.", "180 − 2y", ["Angle OBA = y° too", "The base angles make 2y", "Angle AOB = 180 − 2y"])),
   item("LO2", "Three circles of radius 2 cm each touch the other two. Their centres make a triangle. Find its perimeter, and say what type of triangle it is.", "12 cm: equilateral.",
        ["Touching circles: centres are 2 + 2 = 4 cm apart", "All three sides are 4 cm: equilateral", "3 × 4 = 12 cm"],
        tw("Three circles of radius 3.5 cm each touch the other two. Their centres make a triangle. Find its perimeter, and say what type of triangle it is.", "21 cm: equilateral.",
           ["Touching circles: centres are 3.5 + 3.5 = 7 cm apart", "All three sides are 7 cm: equilateral", "3 × 7 = 21 cm"]))]},
 "exitWritten": True,
 "exitA": [{"q": "A circle has diameter 17 cm. Find its radius.", "a": "8.5 cm"},
           {"q": "O is the centre. Angle AOB = 30°. Find angle OAB.", "a": "75°"}],
 "exitB": [{"q": "A circle has radius 12 cm. Find its diameter.", "a": "24 cm"},
           {"q": "O is the centre. Angle AOB = 140°. Find angle OAB.", "a": "20°"}],
 "plenary": {"q": "Why is every triangle made from two radii and a chord isosceles?",
   "follow": "Next lesson: circle constructions.",
   "graph": tri(50, at_o="50°"),
   "notes": "Every radius of a circle is the same length, so OA = OB: two equal sides."},
}
save(Ld, "u13-l1")
