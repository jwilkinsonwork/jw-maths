# Builds u13-l4.json: Year 8 Unit 13 Lesson 4, Perimeter of compound shapes
# L.O.1 compound shapes as simpler shapes: inside edges don't count; missing lengths from known lengths
# L.O.2 perimeter problems with arc lengths: semicircles and quarter circles added or cut out
import sys, math; sys.path.insert(0, "/home/claude/web/u13lib")
from common import *
from draw4 import lsh, house, tee, rsemi, window, rcut, sqq, corners, dp1
from kw import KW
import importlib.util
_s = importlib.util.spec_from_file_location("kw7", "/home/claude/web/u7lib/kw.py"); _k7 = importlib.util.module_from_spec(_s); _s.loader.exec_module(_k7)

def item(lo, q, a, ms, twin, graph=None):
    x = {"ms": ms, "twin": twin}
    if graph: x["graph"] = graph
    return [lo, q, a, x]
def tw(q, a, ms, graph=None):
    t = {"q": q, "a": a, "ms": ms}
    if graph: t["graph"] = graph
    return t
pi = math.pi
LANG = ["ar", "bn", "zh", "fr", "pl", "pt", "ro", "es", "tr", "uk", "ur"]
KW["perimeter"] = _k7.KW["perimeter"]
KW["compound shape"] = {"word": "Compound shape", "meaning": "A shape made by joining simpler shapes, such as rectangles, triangles and semicircles.", "eg": "an L-shape is two rectangles", "match": "Made from simpler shapes.",
  "tr": dict(zip(LANG, ["شكل مركب", "যৌগিক আকার", "组合图形", "Figure composée", "Figura złożona", "Figura composta", "Figură compusă", "Figura compuesta", "Bileşik şekil", "Складена фігура", "مرکب شکل"]))}
KW["semicircle"] = {"word": "Semicircle", "meaning": "Half a circle, cut along a diameter. Its curved edge is half the circumference.", "eg": "curved edge = π × d ÷ 2", "match": "Half a circle.",
  "tr": dict(zip(LANG, ["نصف دائرة", "অর্ধবৃত্ত", "半圆", "Demi-cercle", "Półkole", "Semicírculo", "Semicerc", "Semicírculo", "Yarım daire", "Півколо", "نیم دائرہ"]))}
KW["quarter circle"] = {"word": "Quarter circle", "meaning": "A quarter of a circle: two radii at right angles and a quarter of the circumference.", "eg": "curved edge = 2 × π × r ÷ 4", "match": "A quarter of a circle.",
  "tr": dict(zip(LANG, ["ربع دائرة", "চতুর্থাংশ বৃত্ত", "四分之一圆", "Quart de cercle", "Ćwiartka koła", "Quarto de círculo", "Sfert de cerc", "Cuarto de círculo", "Çeyrek daire", "Чверть круга", "چوتھائی دائرہ"]))}

ACT1 = lsh(12, 10, 5, 4)
ACT2 = rsemi(14, 10)

Ld = {
 "id": "U13-L4", "unit": "Year 8 · Circles", "title": "Perimeter of compound shapes",
 "objectives": [
  {"n": "1", "short": "Compound", "head": "Compound shapes",
   "text": "I can break a compound shape into simpler shapes, find missing lengths, and find its perimeter.",
   "pos": "Experience identifying features within complex shapes; experience organising shapes by compound elements; understand compound shapes as comprising of simpler known shapes", "cycle": "Part 1"},
  {"n": "2", "short": "Arcs", "head": "Perimeters with arcs",
   "text": "I can solve perimeter problems on compound shapes that include semicircles and quarter circles.",
   "pos": "Be able to solve perimeter problems involving compound shapes and arc lengths", "cycle": "Part 2"}],
 "timing": TIMING("compound shapes", "perimeters with arcs"), "pace": PACE,
 "resources": "Calculators with a π button. Squared paper. Exit ticket B slips.",
 "prereq": [
  {"title": "Perimeter", "remind": "The perimeter is the total distance round the outside edge of a shape.", "eg": "a 5 cm by 3 cm rectangle: 16 cm"},
  {"title": "Circumference", "remind": "C = π × d, or 2 × π × r.", "eg": "d = 10 cm: C = 31.4 cm"},
  {"title": "Arcs", "remind": "A semicircle's curved edge is half the circumference; a quarter circle's is a quarter.", "eg": "d = 10 cm: 5π = 15.7 cm"}],
 "explore": {"title": "building compound shapes",
  "intro": "A guided investigation, then free building. Drag across the grid to paint squares; the red line is the perimeter. Then stick semicircles on, or cut them out, and watch the straight and curved parts of the perimeter change.",
  "prompts": ["What happens to the perimeter where two pieces join?", "How can you find a missing side from the sides you know?", "Does sticking on a semicircle make the perimeter longer or shorter? What about cutting one out?", "Can two different shapes have the same perimeter?"]},
 "keywords": [KW["compound shape"], KW["perimeter"], KW["semicircle"], KW["quarter circle"], KW["arc"]],
 "doNow": [
  {"tag": "YESTERDAY · U13 L3 Circumference", "q": "A circle has diameter 12 cm. Find its circumference to 1 d.p.", "a": "37.7 cm"},
  {"tag": "LAST WEEK · U12 L8 Bearings and loci", "q": "A boat sails on a bearing of 070°. On what bearing must it sail to come straight back?", "a": "250°"},
  {"tag": "LAST MONTH · U11 L8 Finding missing angles in polygons", "q": "Four angles of a pentagon are 100°, 110°, 120° and 95°. Find the fifth angle.", "a": "115°"},
  {"tag": "LAST YEAR · Y7 U14 L8 Mixed comparisons", "q": "Which is the smallest: 0.7, 65% or 3/4?", "a": "65%"}],
 "cycles": [
  {"short": "Compound", "title": "Compound shapes", "los": "Objective 1", "sectionAnim": "split",
   "concept": {"title": "Break it into shapes you know",
    "points": ["A compound shape is made from simpler shapes joined together: rectangles, triangles, semicircles.",
               "The perimeter is the distance round the OUTSIDE. An edge where two pieces join is inside the shape, so it doesn't count.",
               "Find missing lengths from the lengths you know: in an L-shape, the two short sides across add up to the full width."],
    "key": "Go round the outside: every outside edge once, no inside edges.",
    "graph": lsh(10, 8, 4, 3, split=True),
    "notes": "The dashed line splits the L into two rectangles. It's inside, so it isn't part of the perimeter."},
   "pairs": [
    {"change": "missing lengths in an L-shape.",
     "method": {"title": "Perimeter of an L-shape", "steps": [["Find the missing width: full width − the width you know.", "10 − 4 = 6 cm"], ["Find the missing height the same way.", "8 − 3 = 5 cm"], ["Add all six sides.", "10 + 3 + 6 + 5 + 4 + 8 = 36 cm"]]},
     "ido": {"q": "Find the perimeter of the L-shape.", "steps": ["10 − 4 = 6 cm", "8 − 3 = 5 cm", "10 + 3 + 6 + 5 + 4 + 8 = 36 cm"], "graph": lsh(10, 8, 4, 3)},
     "wedo": {"q": "Find the perimeter of the L-shape.", "steps": ["12 − 5 = 7 cm", "9 − 4 = 5 cm", "12 + 4 + 7 + 5 + 5 + 9 = 42 cm"], "graph": lsh(12, 9, 5, 4)}},
    {"change": "an inside edge.",
     "method": {"title": "Leave out the join", "steps": [["Spot the edge where the pieces join: it's inside.", "the 8 cm join"], ["Add only the outside edges.", "8 + 5 + 5 + 5 + 5"], ["Total.", "28 cm"]]},
     "ido": {"q": "A rectangle 8 cm by 5 cm has a triangle on top with sloping sides of 5 cm. Find the perimeter.", "steps": ["the 8 cm join is inside", "8 + 5 + 5 + 5 + 5", "28 cm"], "graph": house(8, 5, 5)},
     "wedo": {"q": "A rectangle 6 cm by 4 cm has a triangle on top with sloping sides of 5 cm. Find the perimeter.", "steps": ["the 6 cm join is inside", "6 + 4 + 5 + 5 + 4", "24 cm"], "graph": house(6, 4, 5)}},
    {"change": "hidden lengths in a T-shape.",
     "method": {"title": "Perimeter of a T-shape", "steps": [["The stem is in the middle: share out what's left of the bar.", "(10 − 4) ÷ 2 = 3 cm each side"], ["Go round the outside, using opposite sides.", "10 + 4 + 3 + 6 + 4 + 6 + 3 + 4"], ["Total.", "40 cm"]]},
     "ido": {"q": "The stem is in the middle of the bar. Find the perimeter of the T-shape.", "steps": ["(10 − 4) ÷ 2 = 3 cm each side", "10 + 4 + 3 + 6 + 4 + 6 + 3 + 4", "40 cm"], "graph": tee(10, 4, 4, 6)},
     "wedo": {"q": "The stem is in the middle of the bar. Find the perimeter of the T-shape.", "steps": ["(14 − 4) ÷ 2 = 5 cm each side", "14 + 3 + 5 + 6 + 4 + 6 + 5 + 3", "46 cm"], "graph": tee(14, 3, 4, 6)}}],
   "cloze": {"text": "A {compound} shape is made of simpler shapes. Its perimeter is the distance round the {outside}. An edge where two pieces {join} doesn't count. Find a missing length from the lengths you {know}.",
             "extra": ["inside", "area", "guess"]},
   "mcqs": [
    {"q": "An L-shape is made from two rectangles. Which edge is NOT part of its perimeter?", "opts": ["The edge where the two rectangles join", "The longest edge", "The shortest edge", "Every edge counts"], "ans": "A",
     "why": ["✓ It's inside the shape", "The longest edge is on the outside", "The shortest edge is on the outside too", "The join isn't on the outside"], "notes": ""},
    {"q": "A rectilinear shape is 12 cm wide. Across its top are two edges: 5 cm and ?. What is ?", "opts": ["7 cm", "17 cm", "12 cm", "5 cm"], "ans": "A",
     "why": ["✓ 12 − 5", "Added instead of subtracting", "That's the whole width", "That's the edge you already know"], "notes": "The edges across the top add up to the full width."}],
   "miscons": [
    {"who": "Ruby", "task": "A rectangle 8 cm by 5 cm has a triangle on top with sloping sides of 5 cm. Find the perimeter.",
     "lines": ["the rectangle's perimeter is 8 + 5 + 8 + 5 = 26 cm", "the triangle's perimeter is 5 + 5 + 8 = 18 cm", "so the perimeter is 26 + 18 = 44 cm"], "wrong": 2,
     "why": "Adding both perimeters counts the 8 cm join twice, and it isn't on the outside at all. Take it off twice: 44 − 8 − 8 = 28 cm.",
     "fix": ["the rectangle's perimeter is 8 + 5 + 8 + 5 = 26 cm", "the triangle's perimeter is 5 + 5 + 8 = 18 cm", "the join is inside and was counted twice: 44 − 8 − 8 = 28 cm"],
     "graph": house(8, 5, 5), "notes": "Safer: trace round the outside and add each edge once."}],
   "activity": {"title": "Compound shapes", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. Find the missing horizontal length.", "a": "7 cm"},
       {"q": "Use the diagram. Find the missing vertical length.", "a": "6 cm"},
       {"q": "Use the diagram. Find the perimeter.", "a": "44 cm"}],
     "yellow": [
       {"q": "A 6 cm by 4 cm rectangle and a 3 cm by 4 cm rectangle are joined along their 4 cm sides. Find the perimeter of the new shape.", "a": "26 cm"},
       {"q": "A square of side 6 cm has an equilateral triangle on top. Find the perimeter.", "a": "30 cm"},
       {"q": "A T-shape is a 12 cm by 2 cm bar with a stem 4 cm wide and 5 cm tall in the middle of it. Find the perimeter.", "a": "38 cm"}],
     "red": [
       {"q": "An L-shape is a 10 cm by 7 cm rectangle with a corner cut away. Find its perimeter.", "a": "34 cm"},
       {"q": "A rectangle 8 cm by 3 cm lies flat. An identical rectangle stands upright on its left end. Find the perimeter of the L-shape.", "a": "38 cm"},
       {"q": "An L-shape has perimeter 40 cm and is 12 cm wide. How tall is it?", "a": "8 cm"}]},
    "graph": {"tier": "green", **ACT1}},
   "hinge": {"q": "A 10 cm by 4 cm rectangle and a 4 cm square are joined along a 4 cm side to make a longer rectangle. The perimeter is…", "opts": ["36 cm", "44 cm", "28 cm", "40 cm"], "ans": "A", "fs": "26",
    "why": ["✓ A 14 cm by 4 cm rectangle", "Added both perimeters: the join is counted twice", "That's the first rectangle only", "Took the join off only once"], "notes": "The join is inside."}},
  {"short": "Arcs", "title": "Perimeters with arcs", "los": "Objective 2", "sectionAnim": "arcs4",
   "concept": {"title": "Straight parts plus curved parts",
    "points": ["Split the outside edge into straight parts and curved parts.",
               "A semicircle adds π × d ÷ 2. A quarter circle adds 2 × π × r ÷ 4. The straight edge it sits on is now inside, so leave it out.",
               "A semicircle cut out still adds its curved edge: the perimeter goes round the gap."],
    "key": "Perimeter = straight parts + curved parts.",
    "graph": rsemi(10, 6),
    "notes": "Trace the outside: three straight edges, then the curve. The dashed 6 cm edge is inside."},
   "pairs": [
    {"change": "a semicircle stuck on.",
     "method": {"title": "Adding a semicircle", "steps": [["Add the straight edges on the outside: the join is inside.", "10 + 6 + 10 = 26 cm"], ["Add half the circumference.", "π × 6 ÷ 2 = 9.42…"], ["Total, then round.", "26 + 9.42… = 35.4 cm"]]},
     "ido": {"q": "A rectangle 10 cm by 6 cm has a semicircle on one 6 cm end. Find the perimeter to 1 d.p.", "steps": ["10 + 6 + 10 = 26 cm", "π × 6 ÷ 2 = 9.42…", "26 + 9.42… = 35.4 cm"], "graph": rsemi(10, 6)},
     "wedo": {"q": "A rectangle 12 cm by 8 cm has a semicircle on one 8 cm end. Find the perimeter to 1 d.p.", "steps": ["12 + 8 + 12 = 32 cm", "π × 8 ÷ 2 = 12.56…", "32 + 12.56… = 44.6 cm"], "graph": rsemi(12, 8)}},
    {"change": "a semicircle cut out.",
     "method": {"title": "Cutting out a semicircle", "steps": [["Add the straight edges that are left: the gap isn't an edge.", "10 + 6 + 6 + 3 + 3 = 28 cm"], ["Add the curved edge round the gap.", "π × 4 ÷ 2 = 6.28…"], ["Total, then round.", "28 + 6.28… = 34.3 cm"]]},
     "ido": {"q": "A semicircle of diameter 4 cm is cut from the middle of the top of a 10 cm by 6 cm rectangle. Find the perimeter to 1 d.p.", "steps": ["10 + 6 + 6 + 3 + 3 = 28 cm", "π × 4 ÷ 2 = 6.28…", "28 + 6.28… = 34.3 cm"], "graph": rcut(10, 6, 4)},
     "wedo": {"q": "A semicircle of diameter 6 cm is cut from the middle of the top of a 12 cm by 7 cm rectangle. Find the perimeter to 1 d.p.", "steps": ["12 + 7 + 7 + 3 + 3 = 32 cm", "π × 6 ÷ 2 = 9.42…", "32 + 9.42… = 41.4 cm"], "graph": rcut(12, 7, 6)}},
    {"change": "a quarter circle.",
     "method": {"title": "Adding a quarter circle", "steps": [["Add the straight edges on the outside: the shared radius is inside.", "6 + 6 + 6 + 6 = 24 cm"], ["Add a quarter of the circumference.", "2 × π × 6 ÷ 4 = 9.42…"], ["Total, then round.", "24 + 9.42… = 33.4 cm"]]},
     "ido": {"q": "A quarter circle of radius 6 cm is joined to a 6 cm square. Find the perimeter to 1 d.p.", "steps": ["6 + 6 + 6 + 6 = 24 cm", "2 × π × 6 ÷ 4 = 9.42…", "24 + 9.42… = 33.4 cm"], "graph": sqq(6)},
     "wedo": {"q": "A quarter circle of radius 10 cm is joined to a 10 cm square. Find the perimeter to 1 d.p.", "steps": ["10 + 10 + 10 + 10 = 40 cm", "2 × π × 10 ÷ 4 = 15.70…", "40 + 15.70… = 55.7 cm"], "graph": sqq(10)}}],
   "cloze": {"text": "Split the perimeter into {straight} parts and {curved} parts. A semicircle on a side adds π × d ÷ {2}, and the side it sits on is {inside}, so leave it out. A semicircle cut out adds its curved edge too.",
             "extra": ["area", "4", "outside"]},
   "mcqs": [
    {"q": "A semicircle of diameter 8 cm is stuck on the end of a rectangle. How much does the curve add to the perimeter?", "opts": ["4π cm", "8π cm", "4π + 8 cm", "16π cm"], "ans": "A",
     "why": ["✓ Half of 8π", "That's the whole circumference", "The 8 cm diameter is inside: don't add it", "Used 8 as the radius and didn't halve"], "notes": ""},
    {"q": "A semicircle is cut out of the side of a rectangle. Compared with the rectangle, the perimeter…", "opts": ["goes up: you lose a straight edge d but gain a longer curve", "goes down: part of the shape is missing", "stays the same", "halves"], "ans": "A",
     "why": ["✓ The curve is about 1.57 × d, longer than the d it replaces", "Less area, but more edge", "The curve is longer than the straight edge", "Nothing halves"], "notes": "Perimeter and area don't move together."}],
   "miscons": [
    {"who": "Kai", "task": "A rectangle 10 cm by 6 cm has a semicircle on one 6 cm end. Find the perimeter to 1 d.p.",
     "lines": ["straight edges: 10 + 6 + 10 + 6 = 32 cm", "curved edge: π × 6 ÷ 2 = 9.42 cm", "perimeter = 41.4 cm"], "wrong": 0,
     "why": "The 6 cm edge under the semicircle is now inside the shape. Only three straight edges are on the outside: 10 + 6 + 10 = 26 cm.",
     "fix": ["straight edges: 10 + 6 + 10 = 26 cm (the join is inside)", "curved edge: π × 6 ÷ 2 = 9.42 cm", "perimeter = 35.4 cm"],
     "graph": rsemi(10, 6), "notes": "Trace round the outside with your finger."}],
   "activity": {"title": "Perimeters with arcs", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. Add up the straight edges on the outside.", "a": "38 cm"},
       {"q": "Use the diagram. Find the length of the curved edge to 1 d.p.", "a": "15.7 cm"},
       {"q": "Use the diagram. Find the perimeter to 1 d.p.", "a": "53.7 cm"}],
     "yellow": [
       {"q": "A rectangle 20 cm by 10 cm has a semicircle on each 10 cm end. Find the perimeter to 1 d.p.", "a": "71.4 cm"},
       {"q": "A square of side 8 cm has a semicircle cut out of one side; the diameter is the whole side. Find the perimeter to 1 d.p.", "a": "36.6 cm"},
       {"q": "A quarter circle of radius 5 cm is joined to a 5 cm square along a radius. Find the perimeter to 1 d.p.", "a": "27.9 cm"}],
     "red": [
       {"q": "A square of side 10 cm has a semicircle on every side, pointing outwards. Find the perimeter to 1 d.p.", "a": "62.8 cm"},
       {"q": "The edge of a shape is made of one semicircle with diameter 12 cm and two semicircles with diameter 6 cm. Find its perimeter to 1 d.p.", "a": "37.7 cm"},
       {"q": "A quarter circle of radius 4 cm is cut from one corner of a 10 cm square. Find the perimeter to 1 d.p.", "a": "38.3 cm"}]},
    "graph": {"tier": "green", **ACT2}},
   "problem": {"title": "The window",
    "context": "A window is a rectangle 80 cm wide and 100 cm tall with a semicircle on top. A draught strip goes all the way round the outside edge.",
    "question": "(a) Find the total length of the straight edges. (b) Find the perimeter of the window to 1 d.p. (c) Draught strip is sold in 2 m lengths. How many lengths are needed?",
    "think": ["The 80 cm edge under the semicircle is inside.", "The curve is half of π × 80.", "2 m = 200 cm. You can't buy part of a length."],
    "graph": window(80, 100),
    "answer": ["(a) 100 + 80 + 100 = 280 cm.", "(b) π × 80 ÷ 2 = 125.66…, so 280 + 125.66… = 405.7 cm.", "(c) 405.7 ÷ 200 = 2.03…, so 3 lengths."],
    "notes": "Part (c): round UP: 2 lengths fall just short."},
   "hinge": {"q": "A 10 cm square has a semicircle on one side, pointing outwards. Its perimeter is…", "opts": ["30 + 5π cm", "40 + 5π cm", "30 + 10π cm", "40 + 10π cm"], "ans": "A", "fs": "26",
    "why": ["✓ Three sides, plus half of 10π", "Counted the side under the semicircle", "Used the whole circumference", "Both mistakes"], "notes": "Straight parts + curved parts."}}],
 "tiered": {
  "bronze": [
   item("LO1", "Use the diagram. Find the two missing lengths, then the perimeter.", "6 cm and 5 cm; 32 cm",
        ["9 − 3 = 6 cm", "7 − 2 = 5 cm", "9 + 2 + 6 + 5 + 3 + 7 = 32 cm"],
        tw("Use the diagram. Find the two missing lengths, then the perimeter.", "7 cm and 5 cm; 38 cm", ["11 − 4 = 7 cm", "8 − 3 = 5 cm", "11 + 3 + 7 + 5 + 4 + 8 = 38 cm"], lsh(11, 8, 4, 3)),
        lsh(9, 7, 3, 2)),
   item("LO1", "A rectangle 7 cm by 4 cm has an equilateral triangle on its 7 cm top edge. Find the perimeter.", "29 cm",
        ["The 7 cm join is inside", "7 + 4 + 7 + 7 + 4", "29 cm"],
        tw("A rectangle 9 cm by 5 cm has an equilateral triangle on its 9 cm top edge. Find the perimeter.", "37 cm", ["The 9 cm join is inside", "9 + 5 + 9 + 9 + 5", "37 cm"])),
   item("LO2", "A rectangle 8 cm by 4 cm has a semicircle on one 4 cm end. Find the perimeter to 1 d.p.", "26.3 cm",
        ["Straight: 8 + 4 + 8 = 20 cm", "Curve: π × 4 ÷ 2 = 6.28…", "26.3 cm"],
        tw("A rectangle 9 cm by 6 cm has a semicircle on one 6 cm end. Find the perimeter to 1 d.p.", "33.4 cm", ["Straight: 9 + 6 + 9 = 24 cm", "Curve: π × 6 ÷ 2 = 9.42…", "33.4 cm"])),
   item("LO2", "A square of side 6 cm has a semicircle cut out of one side; the diameter is the whole side. Find the perimeter to 1 d.p.", "27.4 cm",
        ["Three sides are left: 18 cm", "Curve: π × 6 ÷ 2 = 9.42…", "27.4 cm"],
        tw("A square of side 10 cm has a semicircle cut out of one side; the diameter is the whole side. Find the perimeter to 1 d.p.", "45.7 cm", ["Three sides are left: 30 cm", "Curve: π × 10 ÷ 2 = 15.70…", "45.7 cm"])),
   item("LO1", "Explain why the edge where two shapes join is not part of the perimeter.", "The perimeter is the distance round the outside; the join is inside the shape.",
        ["Perimeter = distance round the outside", "The join has shape on both sides of it", "So going round the outside never uses it"],
        tw("Two 5 cm squares are joined side to side. Explain why the perimeter is 30 cm, not 40 cm.", "Each square's perimeter is 20 cm, but the shared 5 cm edge is counted in both and is inside: 40 − 5 − 5 = 30 cm.",
           ["20 + 20 = 40 counts the join twice", "The join is inside", "40 − 5 − 5 = 30 cm"]))],
  "silver": [
   item("LO1", "A T-shape is a 12 cm by 3 cm bar with a stem 4 cm wide and 7 cm tall in the middle. Find the perimeter.", "44 cm",
        ["(12 − 4) ÷ 2 = 4 cm each side", "12 + 3 + 4 + 7 + 4 + 7 + 4 + 3", "44 cm"],
        tw("A T-shape is a 16 cm by 2 cm bar with a stem 6 cm wide and 5 cm tall in the middle. Find the perimeter.", "46 cm", ["(16 − 6) ÷ 2 = 5 cm each side", "16 + 2 + 5 + 5 + 6 + 5 + 5 + 2", "46 cm"])),
   item("LO1", "An L-shape is 15 cm wide and 9 cm tall. Explain why you don't need the other lengths, and find the perimeter.", "48 cm",
        ["The short edges across the top add up to 15", "The short edges up the right add up to 9", "2 × (15 + 9) = 48 cm"],
        tw("An L-shape is 13 cm wide and 10 cm tall. Explain why you don't need the other lengths, and find the perimeter.", "46 cm", ["The short edges across add up to 13", "The short edges up add up to 10", "2 × (13 + 10) = 46 cm"])),
   item("LO2", "Use the diagram. Find the perimeter to 1 d.p.", "44.6 cm",
        ["Straight: 8 + 8 + 8 + 8 = 32 cm", "Curve: 2 × π × 8 ÷ 4 = 12.56…", "44.6 cm"],
        tw("Use the diagram. Find the perimeter to 1 d.p.", "66.8 cm", ["Straight: 12 × 4 = 48 cm", "Curve: 2 × π × 12 ÷ 4 = 18.84…", "66.8 cm"], sqq(12)), sqq(8)),
   item("LO2", "A rectangle 20 cm by 12 cm has a semicircle on each 12 cm end. Find the perimeter to 1 d.p.", "77.7 cm",
        ["Straight: 20 + 20 = 40 cm", "Two semicircles make a circle: π × 12 = 37.69…", "77.7 cm"],
        tw("A rectangle 30 cm by 10 cm has a semicircle on each 10 cm end. Find the perimeter to 1 d.p.", "91.4 cm", ["Straight: 30 + 30 = 60 cm", "Two semicircles make a circle: π × 10 = 31.41…", "91.4 cm"])),
   item("LO2", "A semicircle of diameter 6 cm is cut from the middle of a 14 cm side of a 14 cm by 8 cm rectangle. Find the perimeter to 1 d.p.", "47.4 cm",
        ["Straight: 14 + 8 + 8 + 8 = 38 cm (14 − 6 = 8 left on top)", "Curve: π × 6 ÷ 2 = 9.42…", "47.4 cm"],
        tw("A semicircle of diameter 8 cm is cut from the middle of a 16 cm side of a 16 cm by 6 cm rectangle. Find the perimeter to 1 d.p.", "48.6 cm", ["Straight: 16 + 6 + 6 + 8 = 36 cm", "Curve: π × 8 ÷ 2 = 12.56…", "48.6 cm"]))],
  "gold": [
   item("LO2", "A quarter circle of radius 5 cm is cut from each corner of a 20 cm by 14 cm rectangle. Find the perimeter to 1 d.p.", "59.4 cm",
        ["Each side loses 5 cm at both ends: 10 + 4 + 10 + 4 = 28 cm", "Four quarter circles make a whole circle: 2 × π × 5 = 31.41…", "28 + 31.41… = 59.4 cm"],
        tw("A quarter circle of radius 3 cm is cut from each corner of a 16 cm by 10 cm rectangle. Find the perimeter to 1 d.p.", "46.8 cm", ["10 + 4 + 10 + 4 = 28 cm", "Four quarters: 2 × π × 3 = 18.84…", "46.8 cm"], corners(16, 10, 3)),
        corners(20, 14, 5)),
   item("LO2", "A shape is a rectangle with a semicircle on each end. Its perimeter is 100 cm and the semicircles have diameter 20 cm. How long is each straight side, to 1 d.p.?", "18.6 cm",
        ["The two curves make a circle: π × 20 = 62.83…", "100 − 62.83… = 37.16… for two straight sides", "37.16… ÷ 2 = 18.6 cm"],
        tw("A shape is a rectangle with a semicircle on each end. Its perimeter is 80 cm and the semicircles have diameter 14 cm. How long is each straight side, to 1 d.p.?", "18.0 cm", ["π × 14 = 43.98…", "80 − 43.98… = 36.01…", "36.01… ÷ 2 = 18.0 cm"])),
   item("LO1", "An L-shape has perimeter 50 cm. It is 14 cm wide. How tall is it?", "11 cm",
        ["The perimeter of an L-shape is 2 × (width + height)", "Width + height = 50 ÷ 2 = 25", "Height = 25 − 14 = 11 cm"],
        tw("An L-shape has perimeter 42 cm. It is 12 cm wide. How tall is it?", "9 cm", ["Perimeter = 2 × (width + height)", "Width + height = 21", "Height = 21 − 12 = 9 cm"])),
   item("LO2", "Explain why cutting a semicircle out of the side of a rectangle makes its perimeter longer.", "You lose a straight edge d but gain a curve π × d ÷ 2 ≈ 1.57d, which is longer.",
        ["You lose the straight edge: d", "You gain the curve: π × d ÷ 2, about 1.57 × d", "1.57d > d, so the perimeter goes up"],
        tw("A semicircle of diameter 10 cm is cut out of one side of a rectangle. Show that the perimeter goes up by 5.7 cm (to 1 d.p.).", "Lose 10 cm of straight edge, gain 5π = 15.7 cm of curve: 15.7 − 10 = 5.7 cm.",
           ["Lose 10 cm", "Gain π × 10 ÷ 2 = 15.70…", "15.70… − 10 = 5.7 cm"])),
   item("LO2", "Use the diagram: an L-shape with a semicircle on its top edge. Find the perimeter to 1 d.p.", "38.3 cm",
        ["Straight: 10 + 3 + 6 + 5 + 8 = 32 cm (the 4 cm top is inside)", "Curve: π × 4 ÷ 2 = 6.28…", "38.3 cm"],
        tw("Use the diagram: an L-shape with a semicircle on its top edge. Find the perimeter to 1 d.p.", "45.4 cm", ["Straight: 12 + 4 + 6 + 5 + 9 = 36 cm", "Curve: π × 6 ÷ 2 = 9.42…", "45.4 cm"],
           lsh(12, 9, 6, 4, semi_top=True)),
        lsh(10, 8, 4, 3, semi_top=True))]},
 "exitWritten": True,
 "exitA": [{"q": "An L-shape is 9 cm wide and 6 cm tall. Find its perimeter.", "a": "30 cm"},
           {"q": "A rectangle 10 cm by 4 cm has a semicircle on one 4 cm end. Find the perimeter to 1 d.p.", "a": "30.3 cm"}],
 "exitB": [{"q": "A 6 cm by 3 cm rectangle and a 3 cm square are joined along a 3 cm side to make a longer rectangle. Find the perimeter.", "a": "24 cm"},
           {"q": "A quarter circle of radius 8 cm is joined to an 8 cm square along a radius. Find the perimeter to 1 d.p.", "a": "44.6 cm"}],
 "plenary": {"q": "Why doesn't the edge where two shapes join count in the perimeter?",
   "follow": "Next lesson: area of circles.",
   "graph": rsemi(10, 6),
   "notes": "The perimeter is a walk round the outside: you never walk along the join."},
}
save(Ld, "u13-l4")
