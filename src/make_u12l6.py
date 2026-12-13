# Builds u12-l6.json: Year 8 Unit 12 Lesson 6, Generalising A from B and B from A
# L.O.1 pairs of bearings (the bearing back either way; is it a pair? they differ by 180°)
# L.O.2 generalising with algebra (x and x ± 180; solve for x from a pair of expressions, a total, a multiple)
# Written practice (mark scheme + twin) and written exit tickets, as in U12-L4/L5.
import sys; sys.path.insert(0, "/home/claude/web/u12lib")
from common import *
from draw5 import star, par, gapmid, O
from kw import KW
import kw6  # "pair of bearings", "equation"

def pair(b, la=None, lb="?", x=None):
    """A and B with parallel north lines: the bearing of B from A (arc at A) and of A from B (arc at B)."""
    return par(b, x=x, lab=la, back=lb)
def line3(b):
    """A, B and C on one line, each on the same bearing from the one before."""
    B = go(O, b, 2.4); C = go(B, b, 2.4)
    return bear(pts=[P("A", O, north=True, lp=gapmid([0, b])), P("B", B, north=True, lp=gapmid([0, b, b + 180])), P("C", C, north=True, lp=gapmid([0, b + 180]))],
                lines=[{"a": "A", "b": "B", "arrow": True, "c": "#3E7BFA", "w": 1.5}, {"a": "B", "b": "C", "arrow": True, "c": "#3E7BFA", "w": 1.5}],
                bears=[{"at": "A", "to": "B", "t": b3(b)}, {"at": "B", "to": "C", "t": b3(b), "r": 0.9}], nl=1.1)

CONCEPT1 = pair(65, lb="245°")
CONCEPT2 = pair(70, la="x", lb="x + 180")
ACT1 = pair(60, x="x", lb="?")
ACT2 = pair(70, la="x", lb="x + 180")

def item(lo, q, a, ms, twin, graph=None):
    x = {"ms": ms, "twin": twin}
    if graph: x["graph"] = graph
    return [lo, q, a, x]
def tw(q, a, ms, graph=None):
    t = {"q": q, "a": a, "ms": ms}
    if graph: t["graph"] = graph
    return t

Ld = {
 "id": "U12-L6", "unit": "Year 8 · Bearings", "title": "Generalising A from B and B from A",
 "objectives": [
  {"n": "1", "short": "Pairs", "head": "Pairs of bearings",
   "text": "I can find the bearing of A from B when I know the bearing of B from A, and tell whether two bearings are a pair.",
   "pos": "Be able to find 'pairs' of bearings; experience pattern-spotting in relation to 'pairs' of bearings", "cycle": "Part 1"},
  {"n": "2", "short": "Generalising", "head": "Generalising with algebra",
   "text": "I can write the bearing back as x + 180 or x − 180, and form and solve equations from pairs of bearings.",
   "pos": "Experience generalising the relationship of A from B and B from A", "cycle": "Part 2"}],
 "timing": TIMING("pairs of bearings", "generalise and solve"), "pace": PACE,
 "resources": "Exit ticket B slips.",
 "prereq": [
  {"title": "Back bearings", "remind": "Add 180°, or subtract 180° if the bearing is 180° or more.", "eg": "the back bearing of 060° is 240°"},
  {"title": "Expressions", "remind": "Letters stand for numbers: x + 180 is 180 more than x.", "eg": "if x = 40, x + 180 = 220"},
  {"title": "Solving equations", "remind": "Do the same to both sides to get x on its own.", "eg": "2x + 40 = 200, so 2x = 160, x = 80"}],
 "explore": {"title": "pairs of bearings",
  "intro": "Turn the line from A to B. The panel shows both bearings of the pair. Press Record to add the pair to the table.",
  "prompts": ["What do you notice about every pair in the table?", "When is the bearing of A from B the bigger one?", "What do the two bearings add up to? Does it change?", "If the bearing of B from A is x, what is the bearing of A from B?"]},
 "keywords": [KW["pair of bearings"], KW["back bearing"], KW["equation"]],
 "doNow": [
  {"tag": "YESTERDAY · U12 L5 Bearings: finding missing angles", "q": "The bearing of B from A is 050°. Angle BAC = 70°, with C clockwise from B. Find the bearing of C from A.", "a": "120°"},
  {"tag": "LAST WEEK · U12 L2 Bearings and the Cartesian plane", "q": "A is at (0, 0) and B is at (3, 3). What is the bearing of B from A?", "a": "045°"},
  {"tag": "LAST MONTH · U11 L2 Interior angles of a triangle", "q": "Two angles of a triangle are 48° and 75°. Find the third angle.", "a": "57°"},
  {"tag": "LAST YEAR · Y7 U14 L2 Fractions and units of measure", "q": "How many millilitres are in 3/4 of a litre?", "a": "750"}],
 "work": {"dn2": True},
 "cycles": [
  {"short": "Pairs", "title": "Pairs of bearings", "los": "Objective 1", "sectionAnim": "flip",
   "concept": {"title": "There and back",
    "points": ["The bearing of B from A and the bearing of A from B are a pair: there, and back.",
               "Back is the opposite direction, a half turn, so the two bearings always differ by exactly 180°.",
               "Less than 180°? Add 180°. 180° or more? Subtract 180°. The answer must be from 000° to 359°."],
    "key": "A pair of bearings always differs by 180°.",
    "graph": CONCEPT1,
    "notes": "065° there, 245° back: 245 − 65 = 180."},
   "pairs": [
    {"change": "a bearing less than 180°.",
     "method": {"title": "Bearing back: add", "steps": [["The bearing there.", "065°"], ["Less than 180°, so add 180°.", "065 + 180"], ["The bearing back.", "245°"]]},
     "ido": {"q": "The bearing of B from A is 065°. Find the bearing of A from B.", "steps": ["065°", "065 + 180", "245°"], "graph": pair(65)},
     "wedo": {"q": "The bearing of B from A is 130°. Find the bearing of A from B.", "steps": ["130°", "130 + 180", "310°"], "graph": pair(130)}},
    {"change": "a bearing of 180° or more.",
     "method": {"title": "Bearing back: subtract", "steps": [["The bearing there.", "290°"], ["180° or more, so subtract 180°.", "290 − 180"], ["The bearing back, in three figures.", "110°"]]},
     "ido": {"q": "The bearing of A from B is 290°. Find the bearing of B from A.", "steps": ["290°", "290 − 180", "110°"], "graph": pair(110, la="?", lb="290°")},
     "wedo": {"q": "The bearing of A from B is 215°. Find the bearing of B from A.", "steps": ["215°", "215 − 180", "035°"], "graph": pair(35, la="?", lb="215°")}},
    {"change": "is it a pair?",
     "method": {"title": "Is it a pair?", "steps": [["Subtract the smaller bearing from the larger.", "250 − 70"], ["Work it out.", "180"], ["Exactly 180°: a pair. Anything else: not a pair.", "Yes, a pair"]]},
     "ido": {"q": "Are 070° and 250° a pair of bearings?", "steps": ["250 − 70", "180", "Yes, a pair"]},
     "wedo": {"q": "Are 125° and 315° a pair of bearings?", "steps": ["315 − 125", "190", "No, not a pair"]}}],
   "cloze": {"text": "The bearing of B from A and the bearing of A from B are a {pair}. They always differ by {180}°. If the bearing is less than 180°, {add} 180°. If it is 180° or more, {subtract} 180°.",
             "extra": ["90", "360", "multiply"]},
   "mcqs": [
    {"q": "The bearing of Q from P is 155°. What is the bearing of P from Q?", "opts": ["335°", "025°", "205°", "155°"], "ans": "A",
     "why": ["✓ 155 + 180", "180 − 155", "Added 50", "That's the same bearing"], "notes": ""},
    {"q": "Which of these is a pair of bearings?", "opts": ["040° and 220°", "040° and 140°", "040° and 320°", "040° and 240°"], "ans": "A",
     "why": ["✓ 220 − 40 = 180", "They differ by 100°", "They add up to 360°: not a pair", "They differ by 200°"], "notes": "A pair differs by exactly 180°."}],
   "miscons": [
    {"who": "Zara", "task": "The bearing of A from B is 230°. Find the bearing of B from A.",
     "lines": ["it's a pair, so they differ by 180°", "230 + 180 = 410", "so the bearing of B from A is 410°"], "wrong": 2,
     "why": "A bearing is always less than 360°, so 410° can't be right. 230° is more than 180°, so subtract: 230 − 180 = 050°. (Or take a full turn off 410: 410 − 360 = 050°.)",
     "fix": ["it's a pair, so they differ by 180°", "230° is more than 180°, so subtract: 230 − 180 = 50", "so the bearing of B from A is 050°"],
     "graph": pair(50, la="?", lb="230°"), "notes": "Sketch it: B is north-east of A."}],
   "activity": {"title": "Pairs of bearings", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. The bearing of B from A is 060°. Find angle x.", "a": "120°"},
       {"q": "Use the diagram. What is the bearing of A from B?", "a": "240°"},
       {"q": "Use the diagram. What is the difference between the bearing of A from B and the bearing of B from A?", "a": "180°"}],
     "yellow": [
       {"q": "The bearing of B from A is 085°. Find the bearing of A from B.", "a": "265°"},
       {"q": "The bearing of A from B is 345°. Find the bearing of B from A.", "a": "165°"},
       {"q": "Are 110° and 300° a pair of bearings?", "a": "No: they differ by 190°"}],
     "red": [
       {"q": "A bearing and its pair add up to 300°. What are the two bearings?", "a": "060° and 240°"},
       {"q": "P is due east of Q. What is the bearing of Q from P?", "a": "270°"},
       {"q": "The bearing of B from A is x°, where x is less than 180. The bearing of A from B is 3x°. Find x.", "a": "90"}]},
    "graph": {"tier": "green", **ACT1}},
   "hinge": {"q": "The bearing of B from A is 300°. What is the bearing of A from B?", "opts": ["120°", "480°", "060°", "300°"], "ans": "A", "fs": "26",
    "why": ["✓ 300 − 180", "Added 180°: not a bearing", "360 − 300", "That's the same bearing"], "notes": "300° is more than 180°, so subtract."}},
  {"short": "Generalising", "title": "Generalising with algebra", "los": "Objective 2", "sectionAnim": "algebra",
   "concept": {"title": "x and x + 180",
    "points": ["Call the bearing of B from A x°.",
               "If x is less than 180, the bearing of A from B is (x + 180)°. If x is 180 or more, it is (x − 180)°.",
               "Either way: the larger bearing of a pair = the smaller one + 180. Use that to write an equation, then solve it."],
    "key": "Larger bearing = smaller bearing + 180.",
    "graph": CONCEPT2,
    "notes": "If x were more than 180 (B west of A), the bearing back would be x − 180."},
   "pairs": [
    {"change": "an expression for the bearing back.",
     "method": {"title": "Write the bearing back", "steps": [["Is the bearing less than 180°?", "yes"], ["Then add 180 to the expression.", "x + 20 + 180"], ["Simplify.", "(x + 200)°"]]},
     "ido": {"q": "The bearing of B from A is (x + 20)°, and it is less than 180°. Write an expression for the bearing of A from B.", "steps": ["yes", "x + 20 + 180", "(x + 200)°"]},
     "wedo": {"q": "The bearing of B from A is (2y)°, and it is less than 180°. Write an expression for the bearing of A from B.", "steps": ["yes", "2y + 180", "(2y + 180)°"]}},
    {"change": "solving for x.",
     "method": {"title": "Solve a pair", "steps": [["Larger = smaller + 180.", "3x − 40 = x + 180"], ["Solve.", "2x = 220, x = 110"], ["Check: both bearings, 180° apart.", "110° and 290°"]]},
     "ido": {"q": "The bearing of B from A is x°. The bearing of A from B is (3x − 40)°. Find x.", "steps": ["3x − 40 = x + 180", "2x = 220, x = 110", "110° and 290°"]},
     "wedo": {"q": "The bearing of B from A is (x + 30)°. The bearing of A from B is 4x°. Find x.", "steps": ["4x = x + 30 + 180", "3x = 210, x = 70", "100° and 280°"]}},
    {"change": "a pair from its total.",
     "method": {"title": "A pair from its total", "steps": [["Call the smaller one x: the pair is x and x + 180.", "x + x + 180 = 260"], ["Solve.", "2x = 80, x = 40"], ["The two bearings.", "040° and 220°"]]},
     "ido": {"q": "A pair of bearings add up to 260°. Find the two bearings.", "steps": ["x + x + 180 = 260", "2x = 80, x = 40", "040° and 220°"]},
     "wedo": {"q": "A pair of bearings add up to 400°. Find the two bearings.", "steps": ["x + x + 180 = 400", "2x = 220, x = 110", "110° and 290°"]}}],
   "cloze": {"text": "If the bearing of B from A is x° and x is less than 180, the bearing of A from B is x {+} 180. In any pair, the {larger} bearing is the {smaller} one plus {180}°.",
             "extra": ["×", "90", "equal"]},
   "mcqs": [
    {"q": "The bearing of B from A is (2x)°, and it is less than 180°. What is the bearing of A from B?", "opts": ["(2x + 180)°", "(2x − 180)°", "4x°", "(180 − 2x)°"], "ans": "A",
     "why": ["✓ Less than 180°: add 180", "That's for 180° or more", "Doubled it", "That's the co-interior angle at B"], "notes": ""},
    {"q": "A pair of bearings add up to 300°. What is the smaller one?", "opts": ["060°", "150°", "120°", "030°"], "ans": "A",
     "why": ["✓ 2x + 180 = 300, so x = 60", "Halved 300: forgot the 180 between them", "300 − 180, but not halved", "Halved twice"], "notes": "x + x + 180 = 300."}],
   "miscons": [
    {"who": "Kai", "task": "A pair of bearings add up to 280°. Find the two bearings.",
     "lines": ["call them x and x + 180", "x + x + 180 = 280", "x + 180 = 280, so x = 100", "the bearings are 100° and 280°"], "wrong": 2,
     "why": "x + x is 2x, not x. So 2x + 180 = 280, 2x = 100 and x = 50. Check: 100° + 280° = 380°, not 280°.",
     "fix": ["call them x and x + 180", "x + x + 180 = 280", "2x + 180 = 280, so 2x = 100 and x = 50", "the bearings are 050° and 230°"],
     "notes": "Always check the pair adds up to the total."}],
   "activity": {"title": "Generalising with algebra", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. The bearing of B from A is x°. When x = 40, what is the bearing of A from B?", "a": "220°"},
       {"q": "Use the diagram. The bearing of A from B is 250°. What is x?", "a": "70"},
       {"q": "Use the diagram. The two bearings add up to 300°. Find x.", "a": "60"}],
     "yellow": [
       {"q": "The bearing of B from A is x°. The bearing of A from B is (2x + 30)°. Find x.", "a": "150"},
       {"q": "A pair of bearings add up to 340°. Find the smaller bearing.", "a": "080°"},
       {"q": "The bearing of B from A is (x + 10)°. The bearing of A from B is 3x°. Find x.", "a": "95"}],
     "red": [
       {"q": "The bearing of B from A is 5x°. The bearing of A from B is 2x°. Find x.", "a": "60"},
       {"q": "In a pair of bearings, one is 4 times the other. Find both bearings.", "a": "060° and 240°"},
       {"q": "B is on a bearing of 050° from A, and C is on a bearing of 050° from B. What is the bearing of A from C?", "a": "230°"}]},
    "graph": {"tier": "green", **ACT2}},
   "problem": {"title": "The coastguard",
    "context": "A coastguard at C can see a boat B. The bearing of B from C is (3x + 10)°. The bearing of C from B is (x + 30)°.",
    "question": "(a) Find x. (b) Find the bearing of B from C. (c) Find the bearing of C from B.",
    "think": ["Which bearing is the larger one? The larger = the smaller + 180.", "Try both ways: one gives a negative x, which can't be a bearing.", "Check: the two bearings must differ by 180°."],
    "graph": bear(pts=[P("C", O, north=True, lp=150), P("B", go(O, 310, 3), north=True, lp=300)], lines=[{"a": "C", "b": "B", "c": "#3E7BFA", "w": 1.5}],
        bears=[{"at": "C", "to": "B", "t": "(3x + 10)°", "r": 0.9}, {"at": "B", "to": "C", "t": "(x + 30)°", "r": 1.2}], nl=1.2, pad=3.6),
    "answer": ["(a) 3x + 10 = x + 30 + 180, so 2x = 200 and x = 100. (The other way, x + 30 = 3x + 190, gives x = −80.)", "(b) 3 × 100 + 10 = 310°.", "(c) 100 + 30 = 130°."],
    "notes": "Check: 310 − 130 = 180."},
   "hinge": {"q": "The bearing of B from A is x°, and the bearing of A from B is 3x°. What is x?", "opts": ["90", "45", "60", "180"], "ans": "A", "fs": "26",
    "why": ["✓ 3x = x + 180, so 2x = 180", "3x = x + 90", "3x = 180", "x = 180 gives 540°: not a bearing"], "notes": "Check: 090° and 270°."}}],
 "tiered": {
  "bronze": [
   item("LO1", "The bearing of B from A is 045°. Find the bearing of A from B.", "225°",
        ["Less than 180°, so add 180°", "045 + 180", "225°"],
        tw("The bearing of B from A is 110°. Find the bearing of A from B.", "290°", ["Less than 180°, so add 180°", "110 + 180", "290°"])),
   item("LO1", "The bearing of A from B is 260°. Find the bearing of B from A.", "080°",
        ["180° or more, so subtract 180°", "260 − 180", "080°"],
        tw("The bearing of A from B is 305°. Find the bearing of B from A.", "125°", ["180° or more, so subtract 180°", "305 − 180", "125°"])),
   item("LO1", "Are 080° and 260° a pair of bearings? Explain.", "Yes: they differ by exactly 180°.",
        ["Finds the difference: 260 − 80", "= 180", "Yes, a pair"],
        tw("Are 135° and 305° a pair of bearings? Explain.", "No: they differ by 170°, not 180°.", ["Finds the difference: 305 − 135", "= 170", "No, not a pair"])),
   item("LO2", "The bearing of B from A is x°, where x is less than 180. Write an expression for the bearing of A from B.", "(x + 180)°",
        ["Less than 180°, so add 180", "(x + 180)°"],
        tw("The bearing of B from A is x°, where x is more than 180. Write an expression for the bearing of A from B.", "(x − 180)°", ["More than 180°, so subtract 180", "(x − 180)°"])),
   item("LO1", "Use the diagram. Find the bearing of A from B.", "255°",
        ["Bearing of B from A: 075°", "075 + 180", "255°"],
        tw("Use the diagram. Find the bearing of A from B.", "320°", ["Bearing of B from A: 140°", "140 + 180", "320°"], pair(140)),
        pair(75))],
  "silver": [
   item("LO2", "A pair of bearings add up to 320°. Find both bearings.", "070° and 250°",
        ["The pair is x and x + 180", "x + x + 180 = 320, so 2x = 140", "x = 70", "070° and 250°"],
        tw("A pair of bearings add up to 260°. Find both bearings.", "040° and 220°", ["The pair is x and x + 180", "x + x + 180 = 260, so 2x = 80", "x = 40", "040° and 220°"])),
   item("LO2", "The bearing of B from A is x°. The bearing of A from B is (3x − 20)°. Find x.", "100",
        ["Larger = smaller + 180: 3x − 20 = x + 180", "2x = 200", "x = 100 (bearings 100° and 280°)"],
        tw("The bearing of B from A is x°. The bearing of A from B is (2x + 40)°. Find x.", "140", ["Larger = smaller + 180: 2x + 40 = x + 180", "x = 140", "Checks: 140° and 320°"])),
   item("LO1", "P is south-west of Q. What is the bearing of Q from P?", "045°",
        ["The bearing of P from Q is 225° (south-west)", "225 − 180", "045°"],
        tw("P is north-west of Q. What is the bearing of Q from P?", "135°", ["The bearing of P from Q is 315° (north-west)", "315 − 180", "135°"])),
   item("LO1", "Sam says the bearing of A from B is always bigger than the bearing of B from A. Is he right? Explain.", "No. For example, if the bearing of B from A is 250°, the bearing of A from B is 070°.",
        ["Says no", "Gives an example with the bearing of B from A of 180° or more", "Shows the bearing back is smaller (subtract 180°)"],
        tw("Noor says a pair of bearings always add up to 360°. Is she right? Explain.", "No. For example, 040° and 220° are a pair but add up to 260°. A pair differs by 180°.", ["Says no", "Gives a pair that doesn't add up to 360°", "A pair differs by 180°"])),
   item("LO2", "The bearing of B from A is (x + 40)°. The bearing of A from B is (4x − 50)°. Find both bearings.", "130° and 310°",
        ["Larger = smaller + 180: 4x − 50 = x + 40 + 180", "3x = 270, x = 90", "130° and 310°"],
        tw("The bearing of B from A is (x + 20)°. The bearing of A from B is (3x − 40)°. Find both bearings.", "140° and 320°", ["Larger = smaller + 180: 3x − 40 = x + 20 + 180", "2x = 240, x = 120", "140° and 320°"]))],
  "gold": [
   item("LO2", "In a pair of bearings, one is 5 times the other. Find both bearings.", "045° and 225°",
        ["The pair is x and 5x", "5x = x + 180, so 4x = 180", "x = 45", "045° and 225°"],
        tw("In a pair of bearings, one is 7 times the other. Find both bearings.", "030° and 210°", ["The pair is x and 7x", "7x = x + 180, so 6x = 180", "x = 30", "030° and 210°"])),
   item("LO2", "The bearing of B from A is 3x°. The bearing of A from B is (x + 20)°. Find x, and explain why there is only one answer.", "x = 100: the bearings are 300° and 120°.",
        ["Tries 3x as the larger: 3x = x + 20 + 180, x = 100", "Tries x + 20 as the larger: x + 20 = 3x + 180, x = −80", "A bearing can't be negative, so x = 100 only", "Checks: 300° and 120°"],
        tw("The bearing of B from A is 4x°. The bearing of A from B is (x + 30)°. Find x, and explain why there is only one answer.", "x = 70: the bearings are 280° and 100°.",
           ["Tries 4x as the larger: 4x = x + 30 + 180, x = 70", "Tries x + 30 as the larger: x + 30 = 4x + 180, x = −50", "A bearing can't be negative, so x = 70 only", "Checks: 280° and 100°"])),
   item("LO1", "B is on a bearing of 070° from A. C is on a bearing of 070° from B. Find the bearing of A from C, and explain.", "250°: A, B and C are on one straight line, so it's the bearing back.",
        ["A, B and C are in a straight line on 070°", "The bearing of A from C is the bearing back", "070 + 180 = 250°"],
        tw("B is on a bearing of 130° from A. C is on a bearing of 130° from B. Find the bearing of A from C, and explain.", "310°: A, B and C are on one straight line, so it's the bearing back.", ["A, B and C are in a straight line on 130°", "The bearing of A from C is the bearing back", "130 + 180 = 310°"]),
        line3(70)),
   item("LO2", "Explain why a pair of bearings can't add up to 150°.", "Call the smaller one x: the pair adds up to 2x + 180, which is at least 180°.",
        ["Writes the total as x + (x + 180) = 2x + 180", "x can't be negative, so the total is at least 180°", "150 is less than 180, so it can't happen"],
        tw("Explain why a pair of bearings can't add up to 560°.", "2x + 180 = 560 gives x = 190, but the smaller bearing must be less than 180°.", ["Writes the total as x + (x + 180) = 2x + 180", "2x + 180 = 560 gives x = 190", "The smaller bearing must be less than 180°, so it can't happen"])),
   item("LO1", "A ship sails from P to Q on 120°. It then sails back towards P, but 30° anticlockwise of the exact way back. On what bearing does it sail?", "270°",
        ["The exact way back: 120 + 180 = 300°", "Anticlockwise, so subtract: 300 − 30", "270°"],
        tw("A ship sails from P to Q on 080°. It then sails back towards P, but 35° anticlockwise of the exact way back. On what bearing does it sail?", "225°", ["The exact way back: 080 + 180 = 260°", "Anticlockwise, so subtract: 260 − 35", "225°"]))]},
 "exitWritten": True,
 "exitA": [{"q": "The bearing of A from B is 310°. Find the bearing of B from A.", "a": "130°"},
           {"q": "The bearing of B from A is x°. The bearing of A from B is (2x + 70)°. Find x.", "a": "110"}],
 "exitB": [{"q": "The bearing of B from A is 155°. Find the bearing of A from B.", "a": "335°"},
           {"q": "The bearing of B from A is x°. The bearing of A from B is (3x + 20)°. Find x.", "a": "80"}],
 "plenary": {"q": "Why do the bearing of B from A and the bearing of A from B always differ by exactly 180°?",
   "follow": "Next lesson: bearing intersections.",
   "graph": CONCEPT1,
   "notes": "From A to B and from B to A are opposite directions: a half turn, 180°."},
}
save(Ld, "u12-l6")
