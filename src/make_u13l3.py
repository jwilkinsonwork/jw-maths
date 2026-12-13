# Builds u13-l3.json: Year 8 Unit 13 Lesson 3, Circumference
# L.O.1 π as circumference ÷ diameter (pattern-spotting with rolled circles); C = πd = 2πr, in terms of π and rounded; working backwards
# L.O.2 arc lengths: the curved edge of a semicircle (and quarter circle); perimeters that include arcs
import sys, math; sys.path.insert(0, "/home/claude/web/u13lib")
from common import *
from draw3 import wheel, circle_d, semi, quarter, sq_semi, dp1
from kw import KW

def item(lo, q, a, ms, twin, graph=None):
    x = {"ms": ms, "twin": twin}
    if graph: x["graph"] = graph
    return [lo, q, a, x]
def tw(q, a, ms, graph=None):
    t = {"q": q, "a": a, "ms": ms}
    if graph: t["graph"] = graph
    return t
pi = math.pi

KW["pi"] = {"word": "Pi (π)", "meaning": "The number you get when you divide any circle's circumference by its diameter: 3.14159… It never ends or repeats.", "eg": "C ÷ d = π for every circle", "match": "Circumference ÷ diameter.",
  "tr": dict(zip(["ar", "bn", "zh", "fr", "pl", "pt", "ro", "es", "tr", "uk", "ur"], ["باي (π)", "পাই (π)", "圆周率 (π)", "Pi (π)", "Liczba pi (π)", "Pi (π)", "Pi (π)", "Pi (π)", "Pi sayısı (π)", "Число пі (π)", "پائی (π)"]))}
KW["semicircle"] = {"word": "Semicircle", "meaning": "Half a circle, cut along a diameter. Its edge is half the circumference plus the diameter.", "eg": "a protractor is a semicircle", "match": "Half a circle.",
  "tr": dict(zip(["ar", "bn", "zh", "fr", "pl", "pt", "ro", "es", "tr", "uk", "ur"], ["نصف دائرة", "অর্ধবৃত্ত", "半圆", "Demi-cercle", "Półkole", "Semicírculo", "Semicerc", "Semicírculo", "Yarım daire", "Півколо", "نیم دائرہ"]))}

ACT1 = circle_d(d=8)
ACT2 = semi(10)

Ld = {
 "id": "U13-L3", "unit": "Year 8 · Circles", "title": "Circumference",
 "objectives": [
  {"n": "1", "short": "π", "head": "Circumference and π",
   "text": "I can explain π as circumference ÷ diameter, and use C = πd to find a circumference, giving my answer in terms of π or rounded.",
   "pos": "Understand Pi as the ratio between diameter and circumference; be able to calculate the circumference of a circle; experience pattern-spotting between diameter and circumference lengths", "cycle": "Part 1"},
  {"n": "2", "short": "Arcs", "head": "Arcs and perimeters",
   "text": "I can find the arc length of a semicircle (and a quarter circle) and use it in perimeter problems.",
   "pos": "Be able to calculate the arc length of a semi-circle; be able to calculate perimeters involving arc lengths", "cycle": "Part 2"}],
 "timing": TIMING("circumference and π", "arcs and perimeters"), "pace": PACE,
 "resources": "Calculators with a π button. String and round objects (tins, cups) if you want students to measure. Exit ticket B slips.",
 "prereq": [
  {"title": "Diameter and radius", "remind": "The diameter is twice the radius.", "eg": "radius 4 cm, diameter 8 cm"},
  {"title": "Rounding", "remind": "To 1 decimal place: look at the second decimal place to decide.", "eg": "31.415… → 31.4"},
  {"title": "Perimeter", "remind": "The perimeter is the total distance round the edge of a shape.", "eg": "add every side"}],
 "explore": {"title": "rolling a circle",
  "intro": "A guided investigation, then free play. Drag the wheel along the ground to roll it: the red edge it lays down is its circumference. Change the size and roll again: the table records the diameter and circumference each time.",
  "prompts": ["How many diameters fit along the circumference? Is it the same for every size?", "What do you get when you divide the circumference by the diameter?", "How long is the curved edge laid down by half a turn?", "How would you find the perimeter of a semicircle?"]},
 "keywords": [KW["circumference"], KW["pi"], KW["diameter"], KW["arc"], KW["semicircle"]],
 "doNow": [
  {"tag": "YESTERDAY · U13 L2 Circle constructions", "q": "A circle centre A radius 4 cm and a circle centre B radius 7 cm cross at C and D. Find the perimeter of ACBD.", "a": "22 cm"},
  {"tag": "LAST WEEK · U12 L7 Bearing intersections", "q": "B is due east of A. C is on a bearing of 050° from A and 320° from B. Find angle ACB.", "a": "90°"},
  {"tag": "LAST MONTH · U11 L7 Generalising the sum of interior angles of polygons", "q": "Use 180 × (n − 2) to find the sum of the interior angles of a 20-sided polygon.", "a": "3240°"},
  {"tag": "LAST YEAR · Y7 U14 L7 Ordering decimal fractions", "q": "Which is the largest: 0.4, 0.38 or 0.395?", "a": "0.4"}],
 "cycles": [
  {"short": "π", "title": "Circumference and π", "los": "Objective 1", "sectionAnim": "roll",
   "concept": {"title": "Just over 3 diameters",
    "points": ["Roll any circle one full turn: the distance it covers is its circumference. It's always just over 3 diameters.",
               "Circumference ÷ diameter is the same for every circle. This number is π (pi) = 3.14159…, and it never ends.",
               "So C = π × d, or C = 2 × π × r. Give the answer in terms of π (like 10π cm), or use the π button and round (31.4 cm)."],
    "key": "C = πd",
    "graph": wheel(4),
    "notes": "The red line is the unrolled circumference: 3 diameters and a bit more."},
   "pairs": [
    {"change": "from the diameter.",
     "method": {"title": "Circumference from the diameter", "steps": [["Write the formula.", "C = πd"], ["Put in the diameter: that's the answer in terms of π.", "C = π × 10 = 10π cm"], ["Use the π button, then round to 1 d.p.", "31.4 cm"]]},
     "ido": {"q": "A circle has diameter 10 cm. Find its circumference, in terms of π and to 1 d.p.", "steps": ["C = πd", "C = π × 10 = 10π cm", "31.4 cm"], "graph": circle_d(d=10)},
     "wedo": {"q": "A circle has diameter 7 cm. Find its circumference, in terms of π and to 1 d.p.", "steps": ["C = πd", "C = π × 7 = 7π cm", "22.0 cm"], "graph": circle_d(d=7)}},
    {"change": "from the radius.",
     "method": {"title": "Circumference from the radius", "steps": [["Double the radius to get the diameter.", "d = 2 × 4 = 8 cm"], ["C = πd.", "C = 8π cm"], ["Round to 1 d.p.", "25.1 cm"]]},
     "ido": {"q": "A circle has radius 4 cm. Find its circumference to 1 d.p.", "steps": ["d = 2 × 4 = 8 cm", "C = 8π cm", "25.1 cm"], "graph": circle_d(r=4)},
     "wedo": {"q": "A circle has radius 6.5 cm. Find its circumference to 1 d.p.", "steps": ["d = 2 × 6.5 = 13 cm", "C = 13π cm", "40.8 cm"], "graph": circle_d(r=6.5)}},
    {"change": "backwards.",
     "method": {"title": "Diameter from the circumference", "steps": [["C = πd, so d = C ÷ π.", "d = 50 ÷ π"], ["Use the π button.", "15.915…"], ["Round to 1 d.p.", "15.9 cm"]]},
     "ido": {"q": "A circle has circumference 50 cm. Find its diameter to 1 d.p.", "steps": ["d = 50 ÷ π", "15.915…", "15.9 cm"]},
     "wedo": {"q": "A circle has circumference 100 cm. Find its diameter to 1 d.p.", "steps": ["d = 100 ÷ π", "31.830…", "31.8 cm"]}}],
   "cloze": {"text": "For every circle, circumference ÷ {diameter} is the same number. It's called {pi}, and it's about {3.14}. So C = π × d, or C = 2 × π × {radius}.",
             "extra": ["area", "3", "square"]},
   "mcqs": [
    {"q": "What is π?", "opts": ["Circumference ÷ diameter, for any circle", "The radius of a circle", "Exactly 3.14", "Circumference ÷ radius"], "ans": "A",
     "why": ["✓ The same for every circle", "π is a number, not a length", "3.14 is π rounded: π never ends", "That gives 2π"], "notes": ""},
    {"q": "A circle has diameter 3 cm. What is its circumference, to 1 d.p.?", "opts": ["9.4 cm", "9 cm", "6 cm", "28.3 cm"], "ans": "A",
     "why": ["✓ π × 3", "Used π = 3", "Doubled the diameter", "Used π × 3²"], "notes": "C = πd."}],
   "miscons": [
    {"who": "Isla", "task": "A circle has radius 4 cm. Find its circumference to 1 d.p.",
     "lines": ["C = πd", "C = π × 4", "C = 12.6 cm"], "wrong": 1,
     "why": "4 cm is the radius, not the diameter. The diameter is 2 × 4 = 8 cm, so C = π × 8 = 25.1 cm.",
     "fix": ["C = πd, and d = 2 × 4 = 8 cm", "C = π × 8", "C = 25.1 cm"],
     "graph": circle_d(r=4), "notes": "Check: the circumference should be just over 3 diameters, about 3 × 8 = 24."}],
   "activity": {"title": "Circumference and π", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. The diameter is 8 cm. Write the circumference in terms of π: C = __π cm.", "a": "8π cm"},
       {"q": "Use the diagram. Find the circumference to 1 d.p.", "a": "25.1 cm"},
       {"q": "Use the diagram. Find the radius.", "a": "4 cm"}],
     "yellow": [
       {"q": "A circle has diameter 15 cm. Find its circumference to 1 d.p.", "a": "47.1 cm"},
       {"q": "A circle has radius 9 cm. Find its circumference to 1 d.p.", "a": "56.5 cm"},
       {"q": "A circle has radius 2.5 cm. Write its circumference in terms of π: C = __π cm.", "a": "5π cm"}],
     "red": [
       {"q": "A circle has circumference 40 cm. Find its diameter to 1 d.p.", "a": "12.7 cm"},
       {"q": "A circle has circumference 30π cm. Find its radius.", "a": "15 cm"},
       {"q": "Circle A has diameter 6 cm. Circle B has radius 6 cm. How much longer is B's circumference than A's? Give your answer to 1 d.p.", "a": "18.8 cm"}]},
    "graph": {"tier": "green", **ACT1}},
   "hinge": {"q": "A circle has radius 5 cm. Its circumference is…", "opts": ["10π cm", "5π cm", "25π cm", "10 cm"], "ans": "A", "fs": "26",
    "why": ["✓ d = 10, so C = 10π", "Used the radius as the diameter", "That's π × 5²: area, next week", "Forgot π"], "notes": "Diameter first."}},
  {"short": "Arcs", "title": "Arcs and perimeters", "los": "Objective 2", "sectionAnim": "arcs",
   "concept": {"title": "Part of the circumference",
    "points": ["A semicircle's curved edge is half the circumference: π × d ÷ 2.",
               "Its perimeter is the curved edge plus the straight diameter: π × d ÷ 2 + d.",
               "A quarter circle's curved edge is a quarter of the circumference. Its perimeter adds two radii."],
    "key": "Perimeter = curved part + straight parts.",
    "graph": semi(10, lab_c="5π"),
    "notes": "Trace the perimeter with your finger: the curve, then the straight edge."},
   "pairs": [
    {"change": "the curved edge of a semicircle.",
     "method": {"title": "The arc of a semicircle", "steps": [["The full circumference.", "C = 10π"], ["Half of it.", "10π ÷ 2 = 5π cm"], ["Round to 1 d.p.", "15.7 cm"]]},
     "ido": {"q": "A semicircle has diameter 10 cm. Find the length of its curved edge, in terms of π and to 1 d.p.", "steps": ["C = 10π", "10π ÷ 2 = 5π cm", "15.7 cm"], "graph": semi(10)},
     "wedo": {"q": "A semicircle has diameter 12 cm. Find the length of its curved edge, in terms of π and to 1 d.p.", "steps": ["C = 12π", "12π ÷ 2 = 6π cm", "18.8 cm"], "graph": semi(12)}},
    {"change": "the perimeter of a semicircle.",
     "method": {"title": "Perimeter of a semicircle", "steps": [["The curved edge.", "5π = 15.70…"], ["Add the straight edge: the diameter.", "5π + 10"], ["Round to 1 d.p.", "25.7 cm"]]},
     "ido": {"q": "A semicircle has diameter 10 cm. Find its perimeter to 1 d.p.", "steps": ["5π = 15.70…", "5π + 10", "25.7 cm"], "graph": semi(10)},
     "wedo": {"q": "A semicircle has diameter 8 cm. Find its perimeter to 1 d.p.", "steps": ["4π = 12.56…", "4π + 8", "20.6 cm"], "graph": semi(8)}},
    {"change": "a quarter circle.",
     "method": {"title": "Perimeter of a quarter circle", "steps": [["The curved edge: a quarter of the circumference.", "2π × 6 ÷ 4 = 3π"], ["Add the two radii.", "3π + 6 + 6"], ["Round to 1 d.p.", "21.4 cm"]]},
     "ido": {"q": "A quarter circle has radius 6 cm. Find its perimeter to 1 d.p.", "steps": ["2π × 6 ÷ 4 = 3π", "3π + 6 + 6", "21.4 cm"], "graph": quarter(6)},
     "wedo": {"q": "A quarter circle has radius 10 cm. Find its perimeter to 1 d.p.", "steps": ["2π × 10 ÷ 4 = 5π", "5π + 10 + 10", "35.7 cm"], "graph": quarter(10)}}],
   "cloze": {"text": "A semicircle's curved edge is {half} the circumference. Its perimeter is the curved edge plus the {diameter}. A quarter circle's perimeter is a {quarter} of the circumference plus two {radii}.",
             "extra": ["double", "area", "chords"]},
   "mcqs": [
    {"q": "The curved edge of a semicircle with diameter d is…", "opts": ["πd ÷ 2", "πd", "πd ÷ 4", "2πd"], "ans": "A",
     "why": ["✓ Half the circumference", "That's the whole circumference", "That's a quarter circle", "Twice the circumference"], "notes": ""},
    {"q": "The perimeter of a quarter circle with radius r is…", "opts": ["2πr ÷ 4 + 2r", "2πr ÷ 4", "πr + r", "2πr + 2r"], "ans": "A",
     "why": ["✓ A quarter of the circumference, plus two radii", "Forgot the two straight edges", "That's half the circumference plus one radius", "That's the whole circumference"], "notes": "Curved part + straight parts."}],
   "miscons": [
    {"who": "Theo", "task": "A semicircle has diameter 10 cm. Find its perimeter to 1 d.p.",
     "lines": ["the curved edge is π × 10 ÷ 2 = 15.7 cm", "so the perimeter is 15.7 cm"], "wrong": 1,
     "why": "The perimeter goes all the way round: the curved edge AND the straight diameter. 15.7 + 10 = 25.7 cm.",
     "fix": ["the curved edge is π × 10 ÷ 2 = 15.7 cm", "add the diameter: 15.7 + 10 = 25.7 cm"],
     "graph": semi(10), "notes": "Trace round the whole shape."}],
   "activity": {"title": "Arcs and perimeters", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. Find the length of the curved edge to 1 d.p.", "a": "15.7 cm"},
       {"q": "Use the diagram. How long is the straight edge?", "a": "10 cm"},
       {"q": "Use the diagram. Find the perimeter to 1 d.p.", "a": "25.7 cm"}],
     "yellow": [
       {"q": "A semicircle has diameter 14 cm. Find the length of its curved edge to 1 d.p.", "a": "22.0 cm"},
       {"q": "A semicircle has diameter 6 cm. Find its perimeter to 1 d.p.", "a": "15.4 cm"},
       {"q": "A semicircle has radius 5 cm. Find its perimeter to 1 d.p.", "a": "25.7 cm"}],
     "red": [
       {"q": "A quarter circle has radius 8 cm. Find its perimeter to 1 d.p.", "a": "28.6 cm"},
       {"q": "A semicircle's curved edge is 12π cm. How long is its straight edge?", "a": "24 cm"},
       {"q": "A circle of diameter 10 cm is cut in half. Find the total perimeter of the two semicircles to 1 d.p.", "a": "51.4 cm"}]},
    "graph": {"tier": "green", **ACT2}},
   "problem": {"title": "The bike wheel",
    "context": "A bike wheel has diameter 70 cm. Each time the wheel turns once, the bike moves forward by the wheel's circumference.",
    "question": "(a) Write the circumference in terms of π: C = __π cm. (b) Find the circumference to 1 d.p. (c) How many complete turns does the wheel make when the bike travels 100 m?",
    "think": ["C = πd.", "Use the π button and round.", "100 m = 10 000 cm. How many whole circumferences fit into 10 000 cm?"],
    "graph": wheel(70, lab="70 cm", marks=False),
    "answer": ["(a) C = 70π cm.", "(b) 70π = 219.9 cm.", "(c) 10 000 ÷ 219.91… = 45.47…, so 45 complete turns."],
    "notes": "Part (c): round down: the 46th turn isn't finished."},
   "hinge": {"q": "A semicircle has diameter 20 cm. Its perimeter is…", "opts": ["10π + 20 cm", "10π cm", "20π + 20 cm", "10π + 10 cm"], "ans": "A", "fs": "26",
    "why": ["✓ Half of 20π, plus the diameter", "Forgot the straight edge", "Used the whole circumference", "Added the radius, not the diameter"], "notes": "Curved part + straight part."}}],
 "tiered": {
  "bronze": [
   item("LO1", "A circle has diameter 9 cm. Find its circumference, in terms of π and to 1 d.p.", "9π cm; 28.3 cm",
        ["C = πd", "9π cm", "28.3 cm"],
        tw("A circle has diameter 13 cm. Find its circumference, in terms of π and to 1 d.p.", "13π cm; 40.8 cm", ["C = πd", "13π cm", "40.8 cm"])),
   item("LO1", "A circle has radius 3 cm. Find its circumference to 1 d.p.", "18.8 cm",
        ["d = 6 cm", "C = 6π", "18.8 cm"],
        tw("A circle has radius 11 cm. Find its circumference to 1 d.p.", "69.1 cm", ["d = 22 cm", "C = 22π", "69.1 cm"])),
   item("LO2", "A semicircle has diameter 16 cm. Find the length of its curved edge, in terms of π and to 1 d.p.", "8π cm; 25.1 cm",
        ["Full circumference 16π", "Half: 8π cm", "25.1 cm"],
        tw("A semicircle has diameter 9 cm. Find the length of its curved edge, in terms of π and to 1 d.p.", "4.5π cm; 14.1 cm", ["Full circumference 9π", "Half: 4.5π cm", "14.1 cm"])),
   item("LO2", "A semicircle has diameter 12 cm. Find its perimeter to 1 d.p.", "30.8 cm",
        ["Curved edge 6π = 18.84…", "Add the diameter: 6π + 12", "30.8 cm"],
        tw("A semicircle has diameter 20 cm. Find its perimeter to 1 d.p.", "51.4 cm", ["Curved edge 10π = 31.41…", "Add the diameter: 10π + 20", "51.4 cm"])),
   item("LO1", "Explain why the circumference of any circle is just over 3 times its diameter.", "C = πd and π is 3.14…, so C is about 3.14 diameters.",
        ["C = πd", "π is about 3.14", "So C is about 3.14 × d: just over 3 diameters"],
        tw("A circle has diameter 5 cm. Without a calculator, estimate its circumference. Is the real answer more or less?", "About 15 cm (3 × 5); the real answer is a bit more (15.7 cm).", ["Uses π ≈ 3", "3 × 5 = 15 cm", "A bit more, because π is more than 3"]))],
  "silver": [
   item("LO1", "A circle has circumference 62.8 cm. Find its diameter to the nearest cm.", "20 cm",
        ["d = C ÷ π", "62.8 ÷ π = 19.98…", "20 cm"],
        tw("A circle has circumference 94.2 cm. Find its diameter to the nearest cm.", "30 cm", ["d = C ÷ π", "94.2 ÷ π = 29.98…", "30 cm"])),
   item("LO1", "Circle A has radius 5 cm. Circle B has diameter 5 cm. Find the difference between their circumferences, in terms of π.", "5π cm",
        ["A: d = 10, C = 10π", "B: C = 5π", "10π − 5π = 5π cm"],
        tw("Circle A has radius 8 cm. Circle B has diameter 8 cm. Find the difference between their circumferences, in terms of π.", "8π cm", ["A: d = 16, C = 16π", "B: C = 8π", "16π − 8π = 8π cm"])),
   item("LO2", "A quarter circle has radius 10 cm. Find its perimeter to 1 d.p.", "35.7 cm",
        ["Curved edge: 20π ÷ 4 = 5π", "Add two radii: 5π + 20", "35.7 cm"],
        tw("A quarter circle has radius 6 cm. Find its perimeter to 1 d.p.", "21.4 cm", ["Curved edge: 12π ÷ 4 = 3π", "Add two radii: 3π + 12", "21.4 cm"]), quarter(10)),
   item("LO2", "A semicircle has radius 7 cm. Find its perimeter in terms of π.", "7π + 14 cm",
        ["d = 14 cm", "Curved edge: 14π ÷ 2 = 7π", "7π + 14 cm"],
        tw("A semicircle has radius 4.5 cm. Find its perimeter in terms of π.", "4.5π + 9 cm", ["d = 9 cm", "Curved edge: 9π ÷ 2 = 4.5π", "4.5π + 9 cm"])),
   item("LO1", "A wheel of diameter 50 cm rolls one full turn. How far does it move, to the nearest cm?", "157 cm",
        ["One turn = one circumference", "C = 50π = 157.07…", "157 cm"],
        tw("A wheel of diameter 64 cm rolls one full turn. How far does it move, to the nearest cm?", "201 cm", ["One turn = one circumference", "C = 64π = 201.06…", "201 cm"]))],
  "gold": [
   item("LO1", "A wheel has diameter 60 cm. How many complete turns does it make in 1 km?", "530",
        ["C = 60π = 188.49… cm", "1 km = 100 000 cm; 100 000 ÷ 188.49… = 530.5…", "530 complete turns"],
        tw("A wheel has diameter 70 cm. How many complete turns does it make in 1 km?", "454", ["C = 70π = 219.91… cm", "100 000 ÷ 219.91… = 454.7…", "454 complete turns"])),
   item("LO2", "A semicircle's curved edge is 9π cm. Find its perimeter, in terms of π.", "9π + 18 cm",
        ["Half the circumference is 9π, so the whole is 18π", "So d = 18 cm", "Perimeter = 9π + 18 cm"],
        tw("A semicircle's curved edge is 15π cm. Find its perimeter, in terms of π.", "15π + 30 cm", ["The whole circumference is 30π", "So d = 30 cm", "Perimeter = 15π + 30 cm"])),
   item("LO1", "Explain why C = 2πr gives the same answer as C = πd.", "d = 2r, so πd = π × 2r = 2πr.",
        ["The diameter is two radii: d = 2r", "So πd = π × 2r", "= 2πr"],
        tw("Explain why doubling the diameter of a circle doubles its circumference.", "C = πd. With 2d, C = π × 2d = 2πd: twice as long.", ["C = πd", "With diameter 2d: π × 2d = 2πd", "That's twice πd"])),
   item("LO2", "A semicircle has perimeter 36 cm, to the nearest cm. Find its diameter to the nearest cm.", "14 cm",
        ["Perimeter = πd ÷ 2 + d = d × (π ÷ 2 + 1)", "π ÷ 2 + 1 = 2.570…", "36 ÷ 2.570… = 14.0…: 14 cm"],
        tw("A semicircle has perimeter 18 cm, to the nearest cm. Find its diameter to the nearest cm.", "7 cm", ["Perimeter = d × (π ÷ 2 + 1)", "π ÷ 2 + 1 = 2.570…", "18 ÷ 2.570… = 7.0…: 7 cm"])),
   item("LO2", "A shape is a square of side 8 cm with a semicircle on one side. Find its perimeter to 1 d.p.", "36.6 cm",
        ["Three sides of the square: 24 cm (the fourth is inside)", "Semicircle curve: 8π ÷ 2 = 4π = 12.56…", "24 + 12.56… = 36.6 cm"],
        tw("A shape is a square of side 10 cm with a semicircle on one side. Find its perimeter to 1 d.p.", "45.7 cm", ["Three sides of the square: 30 cm", "Semicircle curve: 10π ÷ 2 = 5π = 15.70…", "30 + 15.70… = 45.7 cm"], sq_semi(10)),
        sq_semi(8))]},
 "exitWritten": True,
 "exitA": [{"q": "A circle has diameter 11 cm. Find its circumference to 1 d.p.", "a": "34.6 cm"},
           {"q": "A semicircle has diameter 8 cm. Find its perimeter to 1 d.p.", "a": "20.6 cm"}],
 "exitB": [{"q": "A circle has radius 7 cm. Find its circumference in terms of π.", "a": "14π cm"},
           {"q": "A quarter circle has radius 4 cm. Find its perimeter to 1 d.p.", "a": "14.3 cm"}],
 "plenary": {"q": "Why is the circumference of every circle about 3.14 times its diameter?",
   "follow": "Next lesson: perimeter of compound shapes.",
   "graph": wheel(4),
   "notes": "π is circumference ÷ diameter for every circle: all circles are the same shape, just scaled."},
}
save(Ld, "u13-l3")
