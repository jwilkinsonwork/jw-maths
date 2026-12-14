# Builds u1-l7.json: Year 8 Unit 1 Lesson 7, Generalising linear sequences (growing patterns)
# L.O.1 tell linear from non-linear growing patterns (same tiles added each time vs differences that change)
# L.O.2 form position-to-term rules from the structure of linear patterns; reason informally about non-linear ones (n × n, n × (n + 1), staircases)
import sys; sys.path.insert(0, "/home/claude/web/u1lib")
from common import *
from kw import KW

def item(lo, q, a, ms, twin, graph=None):
    x = {"ms": ms, "twin": twin}
    if graph: x["graph"] = graph
    return [lo, q, a, x]
def tw(q, a, ms, graph=None):
    t = {"q": q, "a": a, "ms": ms}
    if graph: t["graph"] = graph
    return t
def TL(fam, k=4, **o): return {"tiles": dict({"fam": fam, "k": k}, **o)}
def S(terms, **o): return {"seq": dict({"terms": list(terms), "diff": True}, **o)}
L_ = lambda n: 2 * n + 1; P_ = lambda n: 4 * n + 1; SQ = lambda n: n * n; RC = lambda n, e=1: n * (n + e); ST = lambda n: n * (n + 1) // 2; T_ = lambda n: 3 * n + 1
lin = lambda s: len({s[i + 1] - s[i] for i in range(len(s) - 1)}) == 1
# every number used below, checked
assert 5 + 11 * 3 == 38 and 7 + 19 * 4 == 83 and 40 // 8 * 5 == 25 and 48 * 25 == 1200
assert [L_(n) for n in (1, 2, 3, 4)] == [3, 5, 7, 9] and [P_(n) for n in (1, 2, 3, 4)] == [5, 9, 13, 17] and [SQ(n) for n in (1, 2, 3, 4)] == [1, 4, 9, 16] and [ST(n) for n in (1, 2, 3, 4)] == [1, 3, 6, 10]
assert [3 * n + 2 for n in (1, 2, 3)] == [5, 8, 11] and 3 * 5 + 2 == 17 and P_(5) == 21 and lin([2, 5, 8, 11]) and not lin([2, 6, 12, 20]) and 10 + 3 * 3 == 19
assert [3 * n + 1 for n in (1, 2, 3, 4)] == [4, 7, 10, 13] and 3 * 6 + 1 == 19 and ST(5) == 15 and 6 + 9 * 4 == 42 and SQ(7) == 49 and RC(6) == 42 and (37 - 17) // 4 == 5 and 17 - 10 == 7
assert L_(10) == 21 and P_(25) == 101 and [T_(n) for n in (1, 2, 3)] == [4, 7, 10] and all(2 * n + 1 + n == T_(n) for n in range(1, 20)) and SQ(12) == 144
assert RC(8, 2) == 80 and 4 * 10 + 4 == 44 and SQ(10) + 44 == 144 == 12 * 12 and ST(10) == 55 and SQ(20) == 400 and RC(10) == 110 and RC(5) == 30
assert [2 * n + 6 for n in (1, 2, 3, 4)] == [8, 10, 12, 14] and 2 * 20 + 6 == 46 and (60 - 6) // 2 == 27 and 4 * 10 + 4 == 44
assert [2 * n + 1 for n in (1, 2, 3, 4, 5)] == [3, 5, 7, 9, 11] and [4 * n + 1 for n in range(1, 6)][-1] == 21 and SQ(6) == 36 and SQ(9) == 81 and L_(15) == 31 and P_(10) == 41
assert [4 * n - 1 for n in (1, 2, 3, 4)] == [3, 7, 11, 15] and [2 * n + 4 for n in (1, 2, 3, 4)] == [6, 8, 10, 12] and not lin([5, 8, 12, 17]) and lin([7, 10, 13, 16])
assert (26 - 11) // 3 == 5 and 11 - 5 == 6 and (26 - 14) // 3 == 4 and 14 - 8 == 6 and P_(20) == 81 and L_(30) == 61 and RC(9) == 90 and RC(7, 3) == 70 and all(n + 2 + 2 * n == 3 * n + 2 for n in range(1, 9))
assert [2, 4, 8, 14, 22, 32] == [2 + n * (n - 1) for n in range(1, 7)] and ST(20) == 210 and ST(15) == 120 and SQ(22) == 484 < 500 < SQ(23) == 529 and SQ(14) == 196 < 200 < SQ(15) == 225
assert all((n * n > 2 * n + 1) == (n >= 3) for n in range(1, 30)) and all((n * n > 4 * n) == (n >= 5) for n in range(1, 30))
assert not lin([4, 9, 16, 25]) and lin([7, 11, 15, 19])

Ld = {
 "id": "U1-L7", "unit": "Year 8 · Sequences", "title": "Generalising linear sequences",
 "objectives": [
  {"n": "1", "short": "Linear or non-linear?", "head": "Linear or non-linear?",
   "text": "I can tell whether a growing pattern is linear by looking at what is added each time.",
   "pos": "Understand the critical features of linear versus non-linear sequences; be able to identify linear sequences from growing patterns", "cycle": "Part 1"},
  {"n": "2", "short": "Rules from patterns", "head": "Rules from patterns",
   "text": "I can use the structure of a growing pattern to find its position-to-term rule, and reason about rules for non-linear patterns.",
   "pos": "Be able to form position-to-term rules from growing patterns for linear sequences; experience reasoning (informally) position-to-term rules for non-linear sequences based on growing patterns", "cycle": "Part 2"}],
 "timing": TIMING("linear or non-linear patterns", "rules from patterns"), "pace": PACE,
 "resources": "Square tiles or squared paper for building the patterns. Mini whiteboards. Exit ticket B slips.",
 "prereq": [
  {"title": "Differences", "remind": "Subtract each term from the next.", "eg": "3, 5, 7: +2"},
  {"title": "Position-to-term rules", "remind": "Difference × n, plus the zero term.", "eg": "3, 5, 7: 2n + 1"},
  {"title": "Square numbers", "remind": "n × n.", "eg": "1, 4, 9, 16, 25"}],
 "explore": {"title": "pattern lab",
  "intro": "A guided investigation, then free play. Pick a growing pattern, drag the slider to grow it, and watch the table of tiles and differences.",
  "prompts": ["Which patterns add the same number of tiles each time?", "How does the picture show the rule?", "What happens to the differences for the square pattern?", "Can you predict pattern 10 without drawing it?"]},
 "keywords": [KW["linear sequence"], KW["non-linear"], KW["constant difference"], KW["position-to-term rule"], KW["generalise"]],
 "doNow": [
  {"tag": "YESTERDAY · Y8 U1 L6 Tracking calculations", "q": "A dot chain starts with 5 dots and adds 3 each time. How many dots are in term 12?", "a": "5 + 11 × 3 = 38"},
  {"tag": "LAST WEEK · Y8 U1 L3 Generalising linear sequences", "q": "Use a tracking calculation to find the 20th term of 7, 11, 15, 19, …", "a": "7 + 19 × 4 = 83"},
  {"tag": "LAST MONTH · Y7 U16 L7 Dividing into a ratio", "q": "Share £40 in the ratio 3 : 5. What is the larger share?", "a": "£25"},
  {"tag": "LAST YEAR · Y7 U2 L3 Multiplication", "q": "Work out 48 × 25.", "a": "1200"}],
 "cycles": [
  {"short": "Linear or non-linear?", "title": "Linear or non-linear?", "los": "Objective 1", "sectionAnim": "grow",
   "concept": {"title": "What is added each time?",
    "points": ["Count the tiles in each pattern and find the differences.",
               "If the same number of tiles is added each time, the pattern is linear. L-shapes: 3, 5, 7, 9 (+2 each time).",
               "Squares: 1, 4, 9, 16 add 3, then 5, then 7. The differences change, so the pattern is non-linear."],
    "key": "Same tiles added each time: linear",
    "graph": TL("L", 4, counts=True),
    "notes": "In the L-shapes one tile is added to each arm. In the squares a whole new row and column is added, and it gets bigger every time."},
   "pairs": [
    {"change": "counting and comparing.",
     "method": {"title": "Is the pattern linear?", "steps": [["Count the tiles in each pattern.", "3, 5, 7, 9"], ["Find the differences.", "+2, +2, +2"], ["Same every time: linear.", "linear"]]},
     "ido": {"q": "Is the L-shape pattern linear?", "steps": ["3, 5, 7, 9", "+2, +2, +2", "Linear"], "graph": TL("L", 4, counts=True)},
     "wedo": {"q": "Is the plus-shape pattern linear?", "steps": ["5, 9, 13, 17", "+4, +4, +4", "Linear"], "graph": TL("plus", 3, counts=True)}},
    {"change": "non-linear patterns.",
     "method": {"title": "Spotting non-linear patterns", "steps": [["Count the tiles.", "1, 4, 9, 16"], ["Find the differences.", "+3, +5, +7"], ["They change: non-linear.", "non-linear"]]},
     "ido": {"q": "Is the square pattern linear?", "steps": ["1, 4, 9, 16", "+3, +5, +7", "Non-linear"], "graph": TL("sq", 4, counts=True)},
     "wedo": {"q": "Is the staircase pattern linear?", "steps": ["1, 3, 6, 10", "+2, +3, +4", "Non-linear"], "graph": TL("stair", 4, counts=True)}},
    {"change": "what is added.",
     "method": {"title": "What is added?", "steps": [["Find what each new pattern adds.", "a column of 3"], ["Keep adding it.", "5, 8, 11, 14"], ["Work out the pattern you need.", "pattern 5: 17"]]},
     "ido": {"q": "How many tiles will pattern 5 have?", "steps": ["Adds a column of 3", "5, 8, 11, 14", "17"], "graph": TL("bar", 3, d=3, c=2, counts=True)},
     "wedo": {"q": "How many tiles will pattern 5 of the plus shape have?", "steps": ["Adds 4 (one on each arm)", "5, 9, 13, 17", "21"], "graph": TL("plus", 3, counts=True)}}],
   "cloze": {"text": "A growing pattern is {linear} when the same number of tiles is {added} each time. A square pattern adds 3, then 5, then 7 tiles, so it is {non-linear}.",
             "extra": ["descending", "removed", "constant"]},
   "mcqs": [
    {"q": "Which pattern sequence is linear?", "opts": ["2, 5, 8, 11 tiles", "1, 4, 9, 16 tiles", "1, 3, 6, 10 tiles", "2, 6, 12, 20 tiles"], "ans": "A",
     "why": ["✓ +3 every time", "+3, +5, +7: square numbers", "+2, +3, +4: staircases", "+4, +6, +8: rectangles"], "notes": ""},
    {"q": "A linear pattern has 4, 7, 10 tiles. How many tiles are in pattern 6?", "opts": ["19", "16", "22", "24"], "ans": "A",
     "why": ["✓ 10 + 3 × 3", "Only added 2 more lots of 3", "Added 4 more lots of 3", "6 × 4"], "notes": ""}],
   "miscons": [
    {"who": "Leo", "task": "A square pattern has 1, 4, 9, 16 tiles. How many tiles are in pattern 6?",
     "lines": ["the difference is 3", "16 + 3 + 3 = 22"], "wrong": 0,
     "why": "The differences are 3, 5, 7: they grow by 2 each time. Next come +9 and +11: 25, 36. Or pattern 6 is a 6 × 6 square: 36.",
     "fix": ["+9, then +11", "36"],
     "graph": TL("sq", 4, counts=True), "notes": "Only the first difference is 3."}],
   "activity": {"title": "Linear or non-linear?", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. How many tiles are in pattern 4?", "a": "13"},
       {"q": "Use the diagram. How many tiles are added each time?", "a": "3"},
       {"q": "Use the diagram. How many tiles will pattern 6 have?", "a": "19"}],
     "yellow": [
       {"q": "A pattern has 1, 3, 6, 10 tiles. Is it linear? If the pattern of differences carries on, how many tiles are in pattern 5?", "a": "No; 15"},
       {"q": "A pattern has 6, 10, 14, 18 tiles. Is it linear? How many tiles are in pattern 10?", "a": "Yes; 6 + 9 × 4 = 42"},
       {"q": "Square patterns have 1, 4, 9, 16 tiles. How many tiles are in pattern 7?", "a": "49"}],
     "red": [
       {"q": "A pattern has 2, 6, 12, 20 tiles. The differences are 4, 6, 8. How many tiles are in pattern 6?", "a": "42 (+10, then +12)"},
       {"q": "Pattern 3 of a linear pattern has 17 tiles and pattern 7 has 37. How many tiles does pattern 1 have?", "a": "7 (it adds 5)"},
       {"q": "Pattern 1 has 3 tiles and pattern 2 has 6. Could pattern 3 have 12 tiles if the pattern is linear?", "a": "No: linear means +3 again, so 9"}]},
    "graph": {"tier": "green", **TL("bar", 4, d=3, c=1, counts=True, hideCnt=[4])}},
   "hinge": {"q": "Which pattern sequence is NOT linear?", "opts": ["1, 4, 9, 16", "3, 5, 7, 9", "4, 8, 12, 16", "10, 13, 16, 19"], "ans": "A", "fs": "30",
    "why": ["✓ +3, +5, +7: not linear", "Linear: +2", "Linear: +4", "Linear: +3"], "notes": ""}},
  {"short": "Rules from patterns", "title": "Rules from patterns", "los": "Objective 2", "sectionAnim": "rule",
   "concept": {"title": "Let the picture give the rule",
    "points": ["Use the picture to explain the rule. L-shape pattern n has n tiles across, n tiles up, and 1 corner: 2n + 1.",
               "Check it with the differences: +2 each time gives 2n, and pattern 1 has 3 = 2 + 1.",
               "Square pattern n has n rows of n tiles: n × n. The rule multiplies n by itself, so it is non-linear."],
    "key": "Picture → rule: 2n + 1 (linear), n × n (non-linear)",
    "graph": TL("L", 3, counts=True),
    "notes": "The orange tiles grow with n; the teal corner stays the same."},
   "pairs": [
    {"change": "rule from the structure.",
     "method": {"title": "A rule from the picture", "steps": [["Find the parts that grow with n.", "n across, n up"], ["Find the parts that stay the same.", "1 corner"], ["Add them up.", "2n + 1"]]},
     "ido": {"q": "Find the rule for the L-shape pattern from its picture.", "steps": ["n across, n up", "1 corner", "2n + 1"], "graph": TL("L", 3, counts=True)},
     "wedo": {"q": "Find the rule for the plus-shape pattern from its picture.", "steps": ["4 arms of n", "1 centre", "4n + 1"], "graph": TL("plus", 3, counts=True)}},
    {"change": "checking with the differences.",
     "method": {"title": "Check the rule", "steps": [["Does the difference match the multiplier?", "+2 and 2n ✓"], ["Does n = 1 give pattern 1?", "2 + 1 = 3 ✓"], ["Both: the rule works.", "2n + 1"]]},
     "ido": {"q": "Check that 2n + 1 fits the L-shape counts 3, 5, 7, 9.", "steps": ["+2 and 2n ✓", "2 + 1 = 3 ✓", "It works"]},
     "wedo": {"q": "Check that 4n + 1 fits the plus-shape counts 5, 9, 13, 17.", "steps": ["+4 and 4n ✓", "4 + 1 = 5 ✓", "It works"]}},
    {"change": "non-linear rules.",
     "method": {"title": "Reasoning about non-linear patterns", "steps": [["Describe pattern n.", "n rows of n"], ["Write the calculation.", "n × n"], ["Use it for a big pattern.", "20 × 20 = 400"]]},
     "ido": {"q": "How many tiles are in square pattern 20?", "steps": ["n rows of n", "n × n", "400"], "graph": TL("sq", 3, counts=True)},
     "wedo": {"q": "Rectangle pattern n is n tiles wide and n + 1 tall. How many tiles are in pattern 10?", "steps": ["n by n + 1", "n × (n + 1)", "10 × 11 = 110"], "graph": TL("rect", 3, counts=True)}}],
   "cloze": {"text": "In the L-shape pattern, pattern n has n tiles across, n tiles up and 1 {corner}, so the rule is 2n + {1}. In a square pattern, pattern n has n × n tiles, which is {non-linear}.",
             "extra": ["linear", "2", "edge"]},
   "mcqs": [
    {"q": "Pattern n of a plus shape has a centre tile and 4 arms of n tiles. Which rule gives its tiles?", "opts": ["4n + 1", "4n", "n + 4", "5n"], "ans": "A",
     "why": ["✓ 4 arms of n and the centre", "Forgot the centre tile", "4 tiles added, not 4 arms of n", "Counted the centre as a fifth arm"], "notes": ""},
    {"q": "Rectangle pattern n is n tiles wide and n + 1 tiles tall. How many tiles are in pattern 5?", "opts": ["30", "11", "26", "25"], "ans": "A",
     "why": ["✓ 5 × 6", "Added the sides: 5 + 6", "5 × 5 + 1", "5 × 5: a square"], "notes": ""}],
   "miscons": [
    {"who": "Zoe", "task": "Find the number of tiles in L-shape pattern 10.",
     "lines": ["the pattern goes 3, 5, 7: +2 each time", "pattern 10 = 2 × 10 = 20"], "wrong": 1,
     "why": "2n gives 2 for pattern 1, but it has 3 tiles: the corner adds 1. The rule is 2n + 1, so pattern 10 has 21.",
     "fix": ["2n + 1", "2 × 10 + 1 = 21"],
     "graph": TL("L", 3, counts=True), "notes": "Check the rule with pattern 1."}],
   "activity": {"title": "Rules from patterns", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. How many tiles are in each arm of pattern 3?", "a": "3"},
       {"q": "Use the diagram. Pattern n has 4 arms of n tiles and a centre. Complete the rule: □n + 1.", "a": "4"},
       {"q": "Use the diagram. How many tiles are in pattern 25?", "a": "4 × 25 + 1 = 101"}],
     "yellow": [
       {"q": "T-shape pattern n has a top row of 2n + 1 tiles and a stem of n tiles below it. How many tiles are in patterns 1, 2 and 3?", "a": "4, 7, 10"},
       {"q": "Find the rule for the T-shape pattern: □n + □.", "a": "3n + 1"},
       {"q": "Square pattern n has n × n tiles. Which pattern has 144 tiles?", "a": "Pattern 12"}],
     "red": [
       {"q": "Pattern n is a rectangle n tiles wide and n + 2 tall. How many tiles are in pattern 8? Is the pattern linear?", "a": "80; no"},
       {"q": "Pattern n is an n × n square with a border of 4n + 4 tiles round it. How many border tiles are in pattern 10, and how many tiles altogether?", "a": "44; 144"},
       {"q": "Staircase pattern n has 1 + 2 + … + n tiles. Two copies fit together to make an n by n + 1 rectangle. How many tiles are in staircase 10?", "a": "10 × 11 ÷ 2 = 55"}]},
    "graph": {"tier": "green", **TL("plus", 3, counts=True)}},
   "problem": {"title": "Garden paths",
    "context": "A row of square flower beds is surrounded by a path of paving slabs. 1 bed needs 8 slabs, 2 beds need 10 slabs, 3 beds need 12 slabs.",
    "question": "(a) How many slabs do 20 beds need? (b) How many beds need 60 slabs? (c) A square garden of 10 × 10 beds has a path of 4n + 4 slabs round it. How many slabs is that?",
    "think": ["Each extra bed adds 2 slabs: one above, one below.", "The ends always need 3 slabs each: 2n + 6.", "Put n = 10 into 4n + 4."],
    "graph": S([8, 10, 12, 14], pos=True),
    "answer": ["(a) 2 × 20 + 6 = 46 slabs.", "(b) 60 − 6 = 54, 54 ÷ 2 = 27 beds.", "(c) 4 × 10 + 4 = 44 slabs."],
    "notes": "Ask students to sketch 1, 2 and 3 beds to see where the 2n and the 6 come from."},
   "hinge": {"q": "Pattern n is a row of n tiles and a separate column of n + 2 tiles. Which rule gives its tiles?", "opts": ["2n + 2", "n + 2", "2n", "n × (n + 2)"], "ans": "A", "fs": "30",
    "why": ["✓ n + (n + 2)", "Forgot the row", "Forgot the 2 extra", "Multiplied instead of adding"], "notes": ""}}],
 "tiered": {
  "bronze": [
   item("LO1", "Use the diagram. How many tiles are in pattern 5?", "11",
        ["3, 5, 7, 9", "+2 each time", "11"],
        tw("Use the diagram. How many tiles are in pattern 5?", "21", ["5, 9, 13, 17", "+4", "21"], TL("bar", 4, d=4, c=1, counts=True)), TL("bar", 4, d=2, c=1, counts=True)),
   item("LO1", "Is 2, 5, 8, 11 linear? What is the next term?", "Yes (+3); 14",
        ["+3, +3, +3", "Linear", "14"],
        tw("Is 1, 2, 4, 8 linear?", "No: +1, +2, +4", ["+1, +2, +4", "Change", "Non-linear"])),
   item("LO1", "Square patterns have 1, 4, 9, 16 tiles. How many tiles are in pattern 6?", "36",
        ["+5 then +7: 25, then +11", "Or 6 × 6", "36"],
        tw("Square patterns have 1, 4, 9, 16 tiles. How many tiles are in pattern 9?", "81", ["9 × 9", "81", "81"])),
   item("LO2", "L-shape pattern n has n tiles across, n tiles up and a corner. How many tiles are in pattern 15?", "31",
        ["2n + 1", "2 × 15 + 1", "31"],
        tw("Plus-shape pattern n has 4 arms of n tiles and a centre. How many tiles are in pattern 10?", "41", ["4n + 1", "41", "41"])),
   item("LO2", "A pattern has 3, 7, 11, 15 tiles. Write its rule.", "4n − 1",
        ["+4: 4n", "3 = 4 − 1", "4n − 1"],
        tw("A pattern has 6, 8, 10, 12 tiles. Write its rule.", "2n + 4", ["+2: 2n", "6 = 2 + 4", "2n + 4"]))],
  "silver": [
   item("LO1", "A pattern has 5, 8, 12, 17 tiles. Is it linear? Explain.", "No: +3, +4, +5 change",
        ["+3, +4, +5", "Not the same", "Non-linear"],
        tw("A pattern has 7, 10, 13, 16 tiles. Is it linear? Explain.", "Yes: +3 every time", ["+3", "Same", "Linear"])),
   item("LO1", "Pattern 2 of a linear pattern has 11 tiles and pattern 5 has 26. How many tiles does pattern 1 have?", "6",
        ["26 − 11 = 15 over 3 steps", "+5", "11 − 5 = 6"],
        tw("Pattern 3 of a linear pattern has 14 tiles and pattern 6 has 26. How many tiles does pattern 1 have?", "6", ["12 over 3", "+4", "14 − 8 = 6"])),
   item("LO2", "Plus-shape pattern n has 4n + 1 tiles. Which pattern has 81 tiles?", "Pattern 20",
        ["81 − 1 = 80", "80 ÷ 4 = 20", "Pattern 20"],
        tw("L-shape pattern n has 2n + 1 tiles. Which pattern has 61 tiles?", "Pattern 30", ["60", "÷ 2", "30"])),
   item("LO2", "Rectangle pattern n is n wide and n + 1 tall. How many tiles are in pattern 9?", "90",
        ["n × (n + 1)", "9 × 10", "90"],
        tw("Rectangle pattern n is n wide and n + 3 tall. How many tiles are in pattern 7?", "70", ["7 × 10", "70", "70"])),
   item("LO2", "T-shape pattern n has a top row of 2n + 1 tiles and a stem of n tiles. Write its rule.", "3n + 1",
        ["2n + 1 + n", "3n + 1", "Check: pattern 1 has 4"],
        tw("Pattern n has a top row of n + 2 tiles and a stem of 2n tiles. Write its rule.", "3n + 2", ["n + 2 + 2n", "3n + 2", "Check: 5"]))],
  "gold": [
   item("LO1", "A pattern starts with 2 tiles. Its differences are 2, 4, 6, 8, … How many tiles are in pattern 6?", "32",
        ["2, 4, 8, 14", "+8: 22, +10: 32", "32"],
        tw("A pattern starts with 1 tile. Its differences are 3, 5, 7, … How many tiles are in pattern 6?", "36", ["1, 4, 9, 16", "25, 36", "36"])),
   item("LO2", "An n × n square has a border of tiles round it. Explain why the border has 4n + 4 tiles.", "Each of the 4 sides has n tiles, and the 4 corners add 4 more.",
        ["4 sides of n", "4 corners", "4n + 4"],
        tw("Explain why L-shape pattern n has 2n + 1 tiles.", "n across, n up, and 1 corner tile.", ["n across", "n up", "+1 corner"])),
   item("LO2", "Staircase pattern n has n × (n + 1) ÷ 2 tiles. How many tiles are in staircase 20?", "210",
        ["20 × 21", "420", "÷ 2 = 210"],
        tw("Staircase pattern n has n × (n + 1) ÷ 2 tiles. How many tiles are in staircase 15?", "120", ["15 × 16 = 240", "÷ 2", "120"])),
   item("LO2", "Which square pattern is the first with more than 500 tiles?", "Pattern 23 (529)",
        ["22 × 22 = 484", "23 × 23 = 529", "Pattern 23"],
        tw("Which square pattern is the first with more than 200 tiles?", "Pattern 15 (225)", ["14 × 14 = 196", "15 × 15 = 225", "Pattern 15"])),
   item("LO1", "Square pattern n has n × n tiles; L-shape pattern n has 2n + 1. For which patterns does the square have more tiles?", "From pattern 3 on",
        ["n = 2: 4 < 5", "n = 3: 9 > 7", "From 3 on: squares grow faster"],
        tw("Square pattern n has n × n tiles; pattern B has 4n. For which patterns does the square have more?", "From pattern 5 on", ["n = 4: equal", "n = 5: 25 > 20", "From 5 on"]))]},
 "exitWritten": True,
 "exitA": [{"q": "A pattern has 4, 9, 16, 25 tiles. Is it linear? Explain.", "a": "No: +5, +7, +9 change"},
           {"q": "L-shape pattern n has n tiles across, n tiles up and a corner. Write its rule.", "a": "2n + 1"}],
 "exitB": [{"q": "A pattern has 7, 11, 15, 19 tiles. Is it linear? Explain.", "a": "Yes: +4 every time"},
           {"q": "Plus-shape pattern n has a centre and 4 arms of n tiles. Write its rule.", "a": "4n + 1"}],
 "plenary": {"q": "How can you tell from a growing pattern whether it is linear? How did the picture help you find the rule?",
   "follow": "Next lesson: term-to-term rules.",
   "graph": TL("sq", 3, counts=True),
   "notes": "Linear patterns add the same group each time; non-linear ones add more and more. The parts that grow with n give the multiplier; the parts that stay the same give the number added."},
}
save(Ld, "u1-l7")
