# Builds u14-l2.json: Year 8 Unit 14 Lesson 2, Nets of cubes
# L.O.1 a net is a 3-D shape opened out flat: recognise and draw nets of a cube
# L.O.2 visualise folding: opposite faces, and the edges and vertices that meet
import sys, math; sys.path.insert(0, "/home/claude/web/u14lib")
from common import *
from draw14 import cuboid, sqnet, sqinfo, sqmeet, nets
from kw import KW

def item(lo, q, a, ms, twin, graph=None):
    x = {"ms": ms, "twin": twin}
    if graph: x["graph"] = graph
    return [lo, q, a, x]
def tw(q, a, ms, graph=None):
    t = {"q": q, "a": a, "ms": ms}
    if graph: t["graph"] = graph
    return t
def need(cells, ok=True):
    assert sqinfo(cells)["ok"] == ok, cells
    return cells

CROSS = need([[1, 0], [0, 1], [1, 1], [2, 1], [1, 2], [1, 3]])          # A B C D E F; opposite A–E, B–D, C–F
NA = need([[0, 1], [1, 1], [2, 1], [3, 1], [1, 0], [3, 2]])
NB = need([[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]], False)     # 2 by 3 rectangle
NC = need([[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [3, 2]])            # staircase
SAME = need([[0, 1], [1, 1], [2, 1], [3, 1], [0, 0], [2, 0]], False)   # two flaps on the same side
BLOCK = need([[0, 1], [1, 1], [2, 1], [3, 1], [0, 0], [1, 0]], False)  # a 2 by 2 block
TNET = need([[0, 0], [1, 0], [2, 0], [1, 1], [1, 2], [1, 3]])
DICE = need([[0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [2, 2]])           # opposite 0–5, 1–3, 2–4
I = sqinfo(DICE)["opp"]; assert I[1] == 3 and I[2] == 4 and I[0] == 5
Z = sqinfo(NC)["opp"]; assert Z[0] == 3 and Z[1] == 4 and Z[2] == 5
assert sqmeet(CROSS, 1, 0) == [(0, 3)] and sqmeet(CROSS, 1, 2) == [(4, 3)] and sqmeet(CROSS, 1, 3) == [(5, 3)]

L6 = list("ABCDEF")
CROSS_L = sqnet(CROSS, labs=L6)
CROSS_X = sqnet(CROSS, labs=L6, em=[{"a": [0, 1], "b": [1, 1], "t": "x"}])          # B top meets A left
CROSS_Y = sqnet(CROSS, labs=L6, em=[{"a": [0, 2], "b": [1, 2], "t": "y", "c": "#3E7BFA"}])  # B bottom meets E left
Z_L = sqnet(NC, labs=L6)
THREE = nets([(NA, "A"), (NB, "B"), (NC, "C")], gap=1.3)
DICE_N = sqnet(DICE, labs=["3", "1", "2", "P", "Q", "R"])

Ld = {
 "id": "U14-L2", "unit": "Year 8 · Volume and surface area of prisms", "title": "Nets of cubes",
 "objectives": [
  {"n": "1", "short": "Nets", "head": "Nets of a cube",
   "text": "I can recognise and draw nets of a cube, and explain why some arrangements of six squares are not nets.",
   "pos": "Understand a net is a 3-D shape opened out flat; experience visualising cubes being created from nets; experience using vocabulary including net", "cycle": "Part 1"},
  {"n": "2", "short": "Folding", "head": "Folding in your head",
   "text": "I can work out which faces will be opposite each other, and which edges will meet, when a net is folded.",
   "pos": "Experience visualising cubes being created from nets; experience justifying and explaining their reasoning; experience using vocabulary including face, edge, vertex/vertices, net, opposite", "cycle": "Part 2"}],
 "timing": TIMING("nets of a cube", "folding in your head"), "pace": PACE,
 "resources": "Squared paper, scissors and sticky tape (to cut out and fold nets). A dice to pass round. Exit ticket B slips.",
 "prereq": [
  {"title": "Faces, edges and vertices", "remind": "A cube has 6 faces, 12 edges and 8 vertices.", "eg": "6 square faces"},
  {"title": "Area of a square", "remind": "Area of a square = side × side.", "eg": "a 3 cm square has area 9 cm²"},
  {"title": "Opposite", "remind": "Opposite faces are on the other side of the shape: they never touch.", "eg": "the top and bottom of a box"}],
 "explore": {"title": "folding nets",
  "intro": "A guided investigation, then free play. Tap squares on the grid to make a net, then drag the slider to fold it up. Does it make a cube?",
  "prompts": ["Which arrangements of six squares fold into a cube? Which don't, and why?", "Which squares end up opposite each other?", "How many different nets of a cube can you find?", "Is there a pattern in the ones that work?"]},
 "keywords": [KW["net"], KW["cube"], KW["face"], KW["edge"], KW["opposite"]],
 "doNow": [
  {"tag": "YESTERDAY · U14 L1 Faces, edges and vertices", "q": "How many edges does a triangular prism have?", "a": "9"},
  {"tag": "LAST WEEK · U13 L6 Area of sectors", "q": "A sector has radius 6 cm and angle 90°. Find its area to 1 d.p.", "a": "28.3 cm²"},
  {"tag": "LAST MONTH · U12 L2 Bearings and the Cartesian plane", "q": "What is the bearing of south-east?", "a": "135°"},
  {"tag": "LAST YEAR · Y7 U15 L6 Modelling division by fractions I", "q": "How many quarters are there in 3?", "a": "12"}],
 "cycles": [
  {"short": "Nets", "title": "Nets of a cube", "los": "Objective 1", "sectionAnim": "fold",
   "concept": {"title": "A net is a 3-D shape opened out flat",
    "points": ["Cut along some edges of a cube and lay it flat: the flat shape is a net. Fold it back up and you get the cube.",
               "A net of a cube has 6 squares, one for each face. There are 11 different nets of a cube.",
               "Not every arrangement of 6 squares works: if two squares would fold onto the same face, it isn't a net."],
    "key": "6 squares, and no two of them fold onto the same face.",
    "graph": CROSS_L,
    "notes": "The cross: C is the base, A, B, D and E fold up, F folds over as the lid."},
   "pairs": [
    {"change": "the cross and the T.",
     "method": {"title": "Folding a net in your head", "steps": [["Choose a square for the base.", "C"], ["Fold the squares joined to it up to make the sides.", "A, B, D and E"], ["Fold the last square over as the lid. Check every face is used once.", "F is the lid ✓"]]},
     "ido": {"q": "Will this net fold to make a cube?", "steps": ["Base C", "A, B, D, E fold up", "F is the lid: yes"], "graph": CROSS_L},
     "wedo": {"q": "Will this net fold to make a cube?", "steps": ["Base: the square below the top row", "The top row folds into the back and the two sides", "The last two squares make the front and the lid: yes"], "graph": sqnet(TNET)}},
    {"change": "spotting a non-net.",
     "method": {"title": "Spotting a non-net", "steps": [["A 2 by 2 block of squares can never fold into a cube.", "it would overlap"], ["Five or more squares in a row can't either.", "the 5th wraps onto the 1st"], ["Two squares on the same side of a row of four fold onto the same face.", "not a net"]]},
     "ido": {"q": "Will this net fold to make a cube?", "steps": ["It has a 2 by 2 block", "Those faces would overlap", "No"], "graph": sqnet(NB)},
     "wedo": {"q": "Will this net fold to make a cube?", "steps": ["A row of four makes a loop of four faces", "Both top squares fold onto the same end", "No"], "graph": sqnet(SAME)}},
    {"change": "the area of a net.",
     "method": {"title": "The area of a net", "steps": [["Area of one square = edge × edge.", "2 × 2 = 4 cm²"], ["A net of a cube has 6 squares.", "6 squares"], ["Area of the net = 6 × one square.", "6 × 4 = 24 cm²"]]},
     "ido": {"q": "A cube has edges 2 cm long. Find the area of its net.", "steps": ["2 × 2 = 4 cm²", "6 squares", "6 × 4 = 24 cm²"]},
     "wedo": {"q": "A cube has edges 5 cm long. Find the area of its net.", "steps": ["5 × 5 = 25 cm²", "6 squares", "6 × 25 = 150 cm²"]}}],
   "cloze": {"text": "A {net} is a 3-D shape opened out flat. A net of a cube has {6} squares. If two squares would fold onto the same {face}, it is not a net.",
             "extra": ["edge", "4", "solid"]},
   "mcqs": [
    {"q": "How many squares are there in a net of a cube?", "opts": ["6", "4", "8", "12"], "ans": "A",
     "why": ["✓ One for each face", "That's just the sides", "That's the vertices", "That's the edges"], "notes": ""},
    {"q": "Which of these can be part of a net of a cube?", "opts": ["A row of 4 squares", "A 2 by 2 block", "A row of 5 squares", "A 2 by 3 rectangle"], "ans": "A",
     "why": ["✓ It folds into a loop of 4 faces", "A 2 by 2 block always overlaps", "The 5th square wraps onto the 1st", "It contains 2 by 2 blocks"], "notes": ""}],
   "miscons": [
    {"who": "Leo", "task": "Will this arrangement of squares fold to make a cube?",
     "lines": ["it has 6 squares, and a cube has 6 faces", "so it is a net of a cube"], "wrong": 1,
     "why": "6 squares is needed, but not enough: the squares have to fold onto different faces. This 2 by 3 rectangle has 2 by 2 blocks, so some squares overlap.",
     "fix": ["it has 6 squares, and a cube has 6 faces", "but it has 2 by 2 blocks, which overlap: it is not a net"],
     "graph": sqnet(NB), "notes": "Fold it in your head (or cut it out): the top row and the bottom row clash."}],
   "activity": {"title": "Nets of a cube", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. Will net A fold to make a cube?", "a": "Yes"},
       {"q": "Use the diagram. Will net B fold to make a cube?", "a": "No"},
       {"q": "Use the diagram. Will net C fold to make a cube?", "a": "Yes"}],
     "yellow": [
       {"q": "How many squares does a net of a cube have?", "a": "6"},
       {"q": "A cube has edges 3 cm long. What is the area of one square in its net?", "a": "9 cm²"},
       {"q": "Six squares are joined in a straight line. Will they fold to make a cube?", "a": "No"}],
     "red": [
       {"q": "A net of a cube is made of squares with sides of 4 cm. What is the total area of the net?", "a": "96 cm²"},
       {"q": "Four squares are joined in a row. Two more squares are joined to the top of the 1st and the 3rd squares. Will it fold to make a cube?", "a": "No"},
       {"q": "The total area of a net of a cube is 150 cm². How long is each edge of the cube?", "a": "5 cm"}]},
    "graph": {"tier": "green", **THREE}},
   "hinge": {"q": "Which of these is NOT a net of a cube?", "opts": ["A 2 by 3 rectangle", "A cross", "A T shape", "A staircase"], "ans": "A", "fs": "26",
    "why": ["✓ It contains 2 by 2 blocks", "The cross is a net", "The T is a net", "The 2-2-2 staircase is a net"], "notes": "Look for 2 by 2 blocks and rows of 5."}},
  {"short": "Folding", "title": "Folding in your head", "los": "Objective 2", "sectionAnim": "opp",
   "concept": {"title": "Opposite faces never touch",
    "points": ["Squares that are next to each other in a net share an edge, so they can't be opposite.",
               "In a row of three squares, the 1st and the 3rd are opposite: the middle one bends between them.",
               "Edges meet where the net bends round a corner: count out from the corner, one pair of edges at a time."],
    "key": "Skip one square in a row: that's the opposite face.",
    "graph": CROSS_L,
    "notes": "A and E, B and D, C and F are opposite."},
   "pairs": [
    {"change": "opposite faces.",
     "method": {"title": "Finding opposite faces", "steps": [["Find a straight row of three squares.", "A, C, E"], ["The 1st and 3rd are opposite.", "A and E"], ["Do the same for the other rows.", "B and D; C and F"]]},
     "ido": {"q": "Which face is opposite face A?", "steps": ["Row A, C, E", "Skip C", "E"], "graph": CROSS_L},
     "wedo": {"q": "Which face is opposite face B?", "steps": ["Row B, C, D", "Skip C", "D"], "graph": CROSS_L}},
    {"change": "dice nets.",
     "method": {"title": "Dice nets", "steps": [["On a dice, opposite faces add up to 7.", "1 + 6, 2 + 5, 3 + 4"], ["Find the face opposite each blank.", "P is opposite 1"], ["Use the rule.", "P = 7 − 1 = 6"]]},
     "ido": {"q": "This is the net of a dice. Opposite faces add up to 7. Find P.", "steps": ["P and 1 are in a row with one square between", "They are opposite", "P = 7 − 1 = 6"], "graph": DICE_N},
     "wedo": {"q": "Use the same dice net. Find Q.", "steps": ["Q and 2 are in a row with one square between", "They are opposite", "Q = 7 − 2 = 5"], "graph": DICE_N}},
    {"change": "edges that meet.",
     "method": {"title": "Edges that meet", "steps": [["Find the corner where the net bends round.", "the corner between B and C"], ["The edges either side of that corner meet.", "B's top edge and A's left edge"], ["Count out from the corner for the next pair.", "one pair at a time"]]},
     "ido": {"q": "When the net is folded, which face does edge x join?", "steps": ["x is the top edge of B", "B and A meet round the corner of C", "x joins face A"], "graph": CROSS_X},
     "wedo": {"q": "When the net is folded, which face does edge y join?", "steps": ["y is the bottom edge of B", "B and E meet round the corner of C", "y joins face E"], "graph": CROSS_Y}}],
   "cloze": {"text": "{Opposite} faces never touch. Squares that are next to each other in a net share an {edge}. In a row of three, the 1st and the {3rd} squares are opposite. At each vertex of a cube, {3} faces meet.",
             "extra": ["Adjacent", "2nd", "4"]},
   "mcqs": [
    {"q": "Four squares are in a row in a net of a cube. Which square is opposite the 1st?", "opts": ["The 3rd", "The 2nd", "The 4th", "None of them"], "ans": "A",
     "why": ["✓ Skip one square", "The 2nd shares an edge with it", "The 4th folds round to touch it", "The row makes a loop of 4 faces: two pairs of opposites"], "notes": ""},
    {"q": "On a dice net, 4 is on one square. What number is on the opposite square?", "opts": ["3", "4", "2", "5"], "ans": "A",
     "why": ["✓ 7 − 4", "That's the same number", "4 + 2 ≠ 7", "4 + 5 ≠ 7"], "notes": ""}],
   "miscons": [
    {"who": "Isla", "task": "Which face is opposite face C in this net?",
     "lines": ["C is next to B in the net", "so B is opposite C"], "wrong": 1,
     "why": "B and C share an edge, so they meet on the cube: they can't be opposite. Skip one square: C, E, F is a row, so F is opposite C.",
     "fix": ["C is next to B in the net, so they share an edge", "C, E, F is a row: F is opposite C"],
     "graph": CROSS_L, "notes": "Neighbours in the net are neighbours on the cube."}],
   "activity": {"title": "Folding in your head", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. Which face is opposite face A?", "a": "E"},
       {"q": "Use the diagram. Which face is opposite face B?", "a": "D"},
       {"q": "Use the diagram. How many faces share an edge with face A once it's folded?", "a": "4"}],
     "yellow": [
       {"q": "On a dice, opposite faces add up to 7. What number is opposite the 2?", "a": "5"},
       {"q": "When a net of a cube is folded, how many faces meet at each vertex?", "a": "3"},
       {"q": "Four squares in a row fold round to make 4 faces of a cube. Which square is opposite the 2nd square?", "a": "The 4th"}],
     "red": [
       {"q": "A net of a cube is folded up. How many pairs of edges get joined together (not counting the folds)?", "a": "7"},
       {"q": "How many edges are there round the outside of a net of a cube?", "a": "14"},
       {"q": "A dice net has four squares in a row, numbered 1, 2, 6 and 5. The other two squares are 3 and what number?", "a": "4"}]},
    "graph": {"tier": "green", **CROSS_L}},
   "problem": {"title": "Designing a dice",
    "context": "Ruby is making a dice from this net. On a dice, opposite faces add up to 7. She has already written 1, 2 and 3.",
    "question": "Find the numbers that go on (a) P, (b) Q and (c) R.",
    "think": ["Find the square opposite each blank: skip one square in a row.", "Squares next to each other can't be opposite.", "Opposite faces add up to 7."],
    "graph": DICE_N,
    "answer": ["(a) P is opposite 1: P = 6.", "(b) Q is opposite 2: Q = 5.", "(c) R is opposite 3: R = 4."],
    "notes": "3 and R are the flaps either side of the row of four, so they're opposite. Cut it out and fold to check."},
   "hinge": {"q": "In a row of three squares in a net, which two are opposite?", "opts": ["The 1st and 3rd", "The 1st and 2nd", "The 2nd and 3rd", "None"], "ans": "A", "fs": "26",
    "why": ["✓ The middle one bends between them", "They share an edge", "They share an edge", "The 1st and 3rd are"], "notes": ""}}],
 "tiered": {
  "bronze": [
   item("LO1", "Use the diagram. Will this net fold to make a cube?", "Yes",
        ["Choose a base square", "Fold the four squares round it up", "The last square is the lid: yes"],
        tw("Use the diagram. Will this net fold to make a cube?", "No", ["Look for a 2 by 2 block", "There is one", "So no"], sqnet(BLOCK)),
        sqnet(TNET)),
   item("LO1", "A cube has edges 3 cm long. Find the area of its net.", "54 cm²",
        ["3 × 3 = 9 cm²", "6 squares", "6 × 9 = 54 cm²"],
        tw("A cube has edges 4 cm long. Find the area of its net.", "96 cm²", ["4 × 4 = 16 cm²", "6 squares", "6 × 16 = 96 cm²"])),
   item("LO2", "Use the diagram. Which face is opposite face D?", "B",
        ["Row B, C, D", "Skip C", "B"],
        tw("Use the diagram. Which face is opposite face F?", "C", ["Row C, E, F", "Skip E", "C"], CROSS_L), CROSS_L),
   item("LO1", "Explain why six squares in a row can't be a net of a cube.", "Four squares fold round into a loop; the 5th square lands back on the 1st, so faces overlap.",
        ["4 squares make a loop", "The 5th folds onto the 1st", "Faces overlap, so no"],
        tw("Explain why a 2 by 2 block of squares can't be part of a net of a cube.", "All four squares meet at one corner, but only 3 faces meet at a vertex of a cube.", ["4 squares share a corner", "A cube has 3 faces at each vertex", "So they overlap"])),
   item("LO2", "On a dice, opposite faces add up to 7. What is opposite the 6?", "1",
        ["Opposite faces add to 7", "7 − 6", "= 1"],
        tw("On a dice, opposite faces add up to 7. What is opposite the 3?", "4", ["Opposite faces add to 7", "7 − 3", "= 4"]))],
  "silver": [
   item("LO2", "Use the diagram. Which face is opposite face C?", "F",
        ["In a staircase, follow the chain of squares: C, D, E, F", "Each square is opposite the one 3 steps along the chain", "F"],
        tw("Use the diagram. Which face is opposite face A?", "D", ["Follow the chain: A, B, C, D", "3 steps along", "D"], Z_L), Z_L),
   item("LO1", "The area of a net of a cube is 96 cm². How long is each edge?", "4 cm",
        ["96 ÷ 6 = 16 cm²", "edge × edge = 16", "edge = 4 cm"],
        tw("The area of a net of a cube is 216 cm². How long is each edge?", "6 cm", ["216 ÷ 6 = 36 cm²", "edge × edge = 36", "edge = 6 cm"])),
   item("LO2", "Use the diagram. When the net is folded, which face does edge x join?", "A",
        ["x is the top edge of B", "B and A meet round the corner of C", "A"],
        tw("Use the diagram. When the net is folded, which face does edge y join?", "E", ["y is the bottom edge of B", "B and E meet round the corner of C", "E"], CROSS_Y), CROSS_X),
   item("LO1", "Draw a net of a cube that is not a cross. Explain how it folds.", "e.g. a T shape: the top row makes the back and sides, the stem makes the base, front and lid.",
        ["6 squares", "No 2 by 2 blocks, no row of 5", "Fold to check"],
        tw("Draw a net of a cube that has a row of only three squares in it.", "e.g. the 3-3 net or the 2-2-2 staircase.", ["6 squares", "Longest row 3", "Fold to check"])),
   item("LO2", "When a net of a cube is folded, how many squares meet at each vertex?", "3",
        ["A vertex of a cube is where 3 faces meet", "So 3 squares", "3"],
        tw("When a net of a cube is folded, how many squares meet along each edge?", "2", ["An edge is where 2 faces meet", "So 2 squares", "2"]))],
  "gold": [
   item("LO2", "Explain why there are 7 pairs of edges that get joined when a net of a cube is folded.", "The 6 squares have 24 edges. 5 folds already join 10 of them. The other 14 join in 7 pairs (14 ÷ 2), making 12 cube edges with the 5 folds.",
        ["6 × 4 = 24 square edges", "5 folds use 10 of them", "14 left: 7 pairs; 5 + 7 = 12 edges ✓"],
        tw("Explain why the outline of every net of a cube has 14 edges.", "24 square edges − 10 used by the 5 folds = 14.", ["6 × 4 = 24", "5 folds use 10", "24 − 10 = 14"])),
   item("LO2", "Use the dice net. Find R. Explain how you know which face it is opposite.", "4: R is opposite the 3.",
        ["1, 2, P, Q is a row of four: it folds into a loop", "3 and R are the flaps on either side of the loop, so they're opposite", "R = 7 − 3 = 4"],
        tw("Use the dice net. Find P and Q.", "P = 6, Q = 5", ["P is opposite 1: 7 − 1 = 6", "Q is opposite 2: 7 − 2 = 5", "P = 6, Q = 5"], DICE_N), DICE_N),
   item("LO1", "How many different nets of a cube are there? Sketch three of them.", "11 (turning or flipping a net doesn't make a new one)",
        ["6 with a row of four", "4 with a row of three (2-3-1 and 3-3 types)", "1 staircase 2-2-2: 11"],
        tw("Some nets of a cube have a row of four squares. How many?", "6", ["One square above the row and one below", "Count the different positions", "6"])),
   item("LO2", "A cube is painted red on 3 faces that all meet at one vertex. On its net, can two red squares be opposite? Explain.", "No: faces that meet at a vertex are all next to each other, and opposite faces never meet.",
        ["The 3 faces share a vertex", "So each pair shares an edge", "Opposite faces share nothing: no"],
        tw("A cube is painted on two opposite faces. Can the two painted squares be next to each other in its net? Explain.", "No: squares next to each other in a net share an edge, and opposite faces don't.", ["Neighbours in a net share an edge", "Opposite faces never touch", "No"])),
   item("LO1", "A cube with edges 10 cm is made from a net cut from a 40 cm by 30 cm sheet of card. What area of card is wasted?", "600 cm²",
        ["Card: 40 × 30 = 1200 cm²", "Net: 6 × 10 × 10 = 600 cm²", "1200 − 600 = 600 cm²"],
        tw("A cube with edges 5 cm is made from a net cut from a 20 cm by 15 cm sheet of card. What area of card is wasted?", "150 cm²", ["20 × 15 = 300 cm²", "6 × 25 = 150 cm²", "300 − 150 = 150 cm²"]))]},
 "exitWritten": True,
 "exitA": [{"q": "How many squares are there in a net of a cube?", "a": "6"},
           {"q": "In a row of three squares in a net, which two are opposite?", "a": "The 1st and the 3rd"}],
 "exitB": [{"q": "Draw a net of a cube.", "a": "Any of the 11 nets, e.g. a cross"},
           {"q": "A cube has edges 2 cm long. Find the area of its net.", "a": "24 cm²"}],
 "plenary": {"q": "How can you tell whether six squares will fold into a cube without cutting them out?",
   "follow": "Next lesson: nets of cuboids.",
   "graph": CROSS_L,
   "notes": "No 2 by 2 blocks, no rows of five, no two flaps on the same side of a row of four. Then fold in your head: base, sides, lid."},
}
save(Ld, "u14-l2")
