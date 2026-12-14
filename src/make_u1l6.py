# Builds u1-l6.json: Year 8 Unit 1 Lesson 6, Tracking calculations (dot chains, from Y7 U6)
# L.O.1 read a dot-chain sequence (first chain + a group added each time) and write tracking calculations from it: first + (n − 1) × group
# L.O.2 compare approaches: the same chain as n groups of the difference with dots missing or extra (dn + c); check they agree; choose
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
def DC(a, d, k=4, view="start"): return {"dchain": {"a": a, "d": d, "k": k, "view": view}}
def S(terms, **o): return {"seq": dict({"terms": list(terms), "diff": True}, **o)}
T = lambda a, d, n: a + (n - 1) * d
# every number used below, checked
assert 34 - 4 * 1 == 30 and 6 * 6 + 3 == 39 and 18 // 4 * 10 + 18 % 4 * 10 // 4 == 45 and 25 * 17 * 4 == 1700
assert [T(3, 4, n) for n in (1, 2, 3, 4)] == [3, 7, 11, 15] and [T(2, 5, n) for n in (1, 2, 3, 4)] == [2, 7, 12, 17] and T(3, 4, 10) == 39 and T(2, 5, 12) == 57
assert T(5, 3, 6) == 20 and 5 + 6 * 3 == 23 and T(2, 3, 8) == 23 and 2 + 8 * 3 == 26
assert [T(4, 3, n) for n in (1, 2, 3, 4)] == [4, 7, 10, 13] and T(4, 3, 20) == 61 and T(6, 5, 12) == 61 and T(3, 7, 11) == 73
assert (32 - 17) // 3 == 5 and 17 - 2 * 5 == 7 and T(4, 6, 18) == 106 <= 110 < T(4, 6, 19) and 110 - 106 == 4 and T(20, 2, 7) == T(2, 5, 7) == 32 and T(6, 4, 10) == 42
assert all(T(3, 4, n) == 4 * n - 1 for n in range(1, 200)) and all(T(7, 4, n) == 4 * n + 3 for n in range(1, 99)) and T(3, 4, 25) == 99 and T(2, 5, 20) == 97 == 5 * 20 - 3
assert 4 * 100 - 1 == 399 and 5 * 100 - 3 == 497 and all(T(5, 3, n) == 3 * n + 2 for n in range(1, 99)) and all(T(9, 5, n) == 5 * n + 4 for n in range(1, 99))
assert 3 * 30 + 2 == 92 and all(T(6, 4, n) == 4 * n + 2 for n in range(1, 50)) and all(T(3, 5, n) == 5 * n - 2 for n in range(1, 50)) and T(7, 3, 40) == 3 * 40 + 4 == 124
assert all(T(10, 6, n) == 6 * n + 4 for n in range(1, 50)) and 4 * 37 - 1 == 147 and 4 * 38 - 1 == 151 and 47 - 50 == -3
assert T(4, 3, 20) == 61 == 3 * 20 + 1 and 3 * 33 + 1 == 100 and 199 % 3 and T(8, 3, 1) == 8 and all(T(8, 3, n) == 3 * n + 5 for n in range(1, 50))
assert T(2, 4, 5) == 18 and T(5, 2, 5) == 13 and [T(4, 5, n) for n in (1, 2, 3, 4)] == [4, 9, 14, 19] and [T(1, 6, n) for n in (1, 2, 3, 4)] == [1, 7, 13, 19]
assert T(3, 2, 10) == 21 and T(8, 3, 10) == 35 and all(T(4, 3, n) == 3 * n + 1 for n in range(1, 50)) and all(T(6, 5, n) == 5 * n + 1 for n in range(1, 50)) and 2 * 50 + 5 == 105 and 4 * 25 - 3 == 97
assert T(5, 6, 16) == 95 and T(2, 9, 13) == 110 and T(5, 3, 40) == 3 * 40 + 2 == 122 and T(7, 2, 30) == 2 * 30 + 5 == 65
assert all(T(10, 7, n) == 7 * n + 3 for n in range(1, 50)) and all(T(11, 9, n) == 9 * n + 2 for n in range(1, 50)) and all(T(1, 5, n) == 5 * n - 4 for n in range(1, 50)) and all(T(2, 7, n) == 7 * n - 5 for n in range(1, 50))
assert (51 - 26) // 5 == 5 and 26 - 3 * 5 == 11 and (50 - 20) // 5 == 6 and 20 - 2 * 6 == 8 and 6 * 32 + 5 == 197 and 6 * 33 + 5 == 203 and 7 * 43 - 2 == 299 and 7 * 44 - 2 == 306
assert T(20, 3, 7) == T(2, 6, 7) == 38 and T(30, 2, 9) == T(6, 5, 9) == 46 and 7 * 28 + 4 == 200 and 7 * 27 + 11 == 200 and 6 * 16 + 4 == 100 and 6 * 15 + 10 == 100
assert T(7, 4, 15) == 63 and all(T(2, 5, n) == 5 * n - 3 for n in range(1, 9)) and T(3, 6, 12) == 69 and all(T(9, 4, n) == 4 * n + 5 for n in range(1, 9))

Ld = {
 "id": "U1-L6", "unit": "Year 8 · Sequences", "title": "Tracking calculations",
 "objectives": [
  {"n": "1", "short": "Dot chains", "head": "Dot chains",
   "text": "I can read a dot-chain sequence and write a tracking calculation for any term from it.",
   "pos": "Be able to form tracking calculations from dot-chain sequences", "cycle": "Part 1"},
  {"n": "2", "short": "Comparing approaches", "head": "Comparing approaches",
   "text": "I can see the same dot chain in different ways, write a tracking calculation for each, and show they agree.",
   "pos": "Experience comparing different approaches to form tracking calculations", "cycle": "Part 2"}],
 "timing": TIMING("dot chains", "comparing approaches"), "pace": PACE,
 "resources": "Counters or dotty paper for building dot chains. Mini whiteboards. Exit ticket B slips.",
 "prereq": [
  {"title": "Dot chains (Year 7)", "remind": "A dot chain grows by adding the same group of dots each time.", "eg": "3, 7, 11: add 4 dots"},
  {"title": "Tracking calculations", "remind": "First term + (position − 1) × difference.", "eg": "3 + 9 × 4 = 39"},
  {"title": "Position-to-term rules", "remind": "Difference × n, plus the zero term.", "eg": "3, 7, 11: 4n − 1"}],
 "explore": {"title": "dot chain builder",
  "intro": "A guided investigation, then free play. Drag the sliders to set the first chain and the group added each time. Switch how the dots are grouped, and tap a term to see its tracking calculations.",
  "prompts": ["How many groups are added to make term 10?", "What does each grouping tell you about the tracking calculation?", "Why do the two tracking calculations always agree?", "Which calculation is quicker for term 100?"]},
 "keywords": [KW["tracking calculation"], KW["term"], KW["constant difference"], KW["position-to-term rule"], KW["generalise"]],
 "doNow": [
  {"tag": "YESTERDAY · Y8 U1 L5 Number grid sequences", "q": "Find the rule for 30, 26, 22, 18, …: □ − □n.", "a": "34 − 4n"},
  {"tag": "LAST WEEK · Y8 U1 L2 Tracking calculations", "q": "A 6-column grid starts at 1. Write the tracking calculation for the number in row 7, column 3, and work it out.", "a": "6 × 6 + 3 = 39"},
  {"tag": "LAST MONTH · Y7 U16 L6 Ratio and proportion", "q": "4 tickets cost £18. How much do 10 tickets cost?", "a": "£45"},
  {"tag": "LAST YEAR · Y7 U2 L2 Commutativity", "q": "Work out 25 × 17 × 4. Change the order to make it easier.", "a": "1700"}],
 "cycles": [
  {"short": "Dot chains", "title": "Dot chains", "los": "Objective 1", "sectionAnim": "chain",
   "concept": {"title": "Start, then add a group each time",
    "points": ["In a dot chain, each term is the one before with the same group of dots added.",
               "Here the first term is 3 dots, and each term adds a group of 4: 3, 7, 11, 15.",
               "Term n has the first 3 dots and n − 1 groups of 4: 3 + (n − 1) × 4. Term 10: 3 + 9 × 4 = 39."],
    "key": "Term = first chain + (n − 1) groups",
    "graph": DC(3, 4, 4),
    "notes": "Term 1 has no groups added yet, so term 10 has 9."},
   "pairs": [
    {"change": "reading the chain.",
     "method": {"title": "Reading a dot chain", "steps": [["Count the dots in each term.", "3, 7, 11, 15"], ["What is added each time?", "a group of 4"], ["That is the difference.", "+4"]]},
     "ido": {"q": "Use the dot chain. Write the first four terms. How many dots are added each time?", "steps": ["3, 7, 11, 15", "a group of 4", "+4"], "graph": DC(3, 4, 4)},
     "wedo": {"q": "Use the dot chain. Write the first four terms. How many dots are added each time?", "steps": ["2, 7, 12, 17", "a group of 5", "+5"], "graph": DC(2, 5, 4)}},
    {"change": "a term far along.",
     "method": {"title": "A tracking calculation from a chain", "steps": [["Start with the first chain.", "3 dots"], ["Count the groups added: one less than the term.", "term 10: 9 groups"], ["First chain + groups × group size.", "3 + 9 × 4 = 39"]]},
     "ido": {"q": "Use the dot chain. Write a tracking calculation for term 10, and work it out.", "steps": ["3 dots", "9 groups of 4", "3 + 9 × 4 = 39"], "graph": DC(3, 4, 4)},
     "wedo": {"q": "Use the dot chain. Write a tracking calculation for term 12, and work it out.", "steps": ["2 dots", "11 groups of 5", "2 + 11 × 5 = 57"], "graph": DC(2, 5, 4)}},
    {"change": "any term.",
     "method": {"title": "Any term n", "steps": [["The first chain stays the same.", "3"], ["Term n has n − 1 groups.", "(n − 1) × 4"], ["Write it in one calculation.", "3 + (n − 1) × 4"]]},
     "ido": {"q": "Write a tracking calculation for term n of the 3, 7, 11, 15 dot chain.", "steps": ["3", "(n − 1) × 4", "3 + (n − 1) × 4"], "graph": DC(3, 4, 3)},
     "wedo": {"q": "Write a tracking calculation for term n of a dot chain that starts with 6 dots and adds 2 each time.", "steps": ["6", "(n − 1) × 2", "6 + (n − 1) × 2"], "graph": DC(6, 2, 3)}}],
   "cloze": {"text": "In a dot {chain}, each term adds the same {group} of dots. Term 10 has the first term plus {9} groups.",
             "extra": ["10", "row", "column"]},
   "mcqs": [
    {"q": "A dot chain starts with 5 dots and adds 3 dots each time. How many dots are in term 6?", "opts": ["20", "23", "18", "30"], "ans": "A",
     "why": ["✓ 5 + 5 × 3", "Added 6 groups: term 6 has only 5", "Forgot the first 5 dots", "6 × 5: multiplied the wrong numbers"], "notes": ""},
    {"q": "Which tracking calculation gives term n of a chain that starts with 4 dots and adds 6 each time?", "opts": ["4 + (n − 1) × 6", "4 + n × 6", "6 + (n − 1) × 4", "4n + 6"], "ans": "A",
     "why": ["✓ 4 dots, then n − 1 groups of 6", "n groups is one too many", "The first chain and the group size are swapped", "Groups of 4 plus 6 gives 10 for term 1"], "notes": ""}],
   "miscons": [
    {"who": "Noah", "task": "A dot chain starts with 2 dots and adds 3 each time. How many dots are in term 8?",
     "lines": ["8 groups of 3 are added", "2 + 8 × 3 = 26"], "wrong": 0,
     "why": "Term 1 has no groups added, so term 8 has only 7: 2 + 7 × 3 = 23.",
     "fix": ["7 groups are added", "2 + 7 × 3 = 23"],
     "graph": DC(2, 3, 3), "notes": "Check with term 2: 2 + 2 × 3 = 8, but term 2 has 5 dots."}],
   "activity": {"title": "Dot chains", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the dot chain. How many dots are in term 4?", "a": "13"},
       {"q": "Use the dot chain. How many dots are added each time?", "a": "3"},
       {"q": "Use the dot chain. Write a tracking calculation for term 20, and work it out.", "a": "4 + 19 × 3 = 61"}],
     "yellow": [
       {"q": "A dot chain starts with 6 dots and adds 5 dots each time. How many dots are in term 12?", "a": "6 + 11 × 5 = 61"},
       {"q": "A dot chain has 7, 11, 15, … dots. Complete its tracking calculation: □ + (n − 1) × □.", "a": "7 + (n − 1) × 4"},
       {"q": "A dot chain starts with 3 dots and adds 7 each time. Which term has 73 dots?", "a": "70 ÷ 7 = 10 groups: term 11"}],
     "red": [
       {"q": "Term 3 of a dot chain has 17 dots and term 6 has 32. How many dots does term 1 have?", "a": "7 (it adds 5)"},
       {"q": "Mo has 110 dots. He builds a chain that starts with 4 dots and adds 6 each time. What is the biggest term he can make, and how many dots are left?", "a": "Term 18 (106 dots), 4 left"},
       {"q": "Chain A starts with 20 dots and adds 2. Chain B starts with 2 dots and adds 5. In which term do they have the same number of dots?", "a": "Term 7 (32 dots)"}]},
    "graph": {"tier": "green", **DC(4, 3, 4)}},
   "hinge": {"q": "A dot chain starts with 6 dots and adds 4 each time. How many dots are in term 10?", "opts": ["42", "46", "40", "60"], "ans": "A", "fs": "30",
    "why": ["✓ 6 + 9 × 4", "10 groups: one too many", "Forgot the first 6 dots", "10 × 6"], "notes": ""}},
  {"short": "Comparing approaches", "title": "Comparing approaches", "los": "Objective 2", "sectionAnim": "groups",
   "concept": {"title": "Group the dots another way",
    "points": ["There's more than one way to see a chain. 3, 7, 11, …: start with 3 and add groups of 4, giving 3 + (n − 1) × 4.",
               "Or see term n as n groups of 4 with one dot missing: 4 × n − 1.",
               "Both give the same numbers: term 10 is 39 either way. The second one is the position-to-term rule 4n − 1."],
    "key": "Different groupings, same terms",
    "graph": DC(3, 4, 4, "groups"),
    "notes": "The hollow dot is the one missing from each full set of groups."},
   "pairs": [
    {"change": "groups of the difference.",
     "method": {"title": "Groups of the difference", "steps": [["Make every group the size of the difference.", "groups of 4"], ["Term n has n groups.", "4 × n"], ["How many dots are missing or extra?", "1 missing: 4 × n − 1"]]},
     "ido": {"q": "See each term of the 3, 7, 11, … chain as groups of 4. Write term n.", "steps": ["Groups of 4", "4 × n", "1 missing: 4 × n − 1"], "graph": DC(3, 4, 4, "groups")},
     "wedo": {"q": "See each term of the 7, 11, 15, … chain as groups of 4. Write term n.", "steps": ["Groups of 4", "4 × n", "3 extra: 4 × n + 3"], "graph": DC(7, 4, 3, "groups")}},
    {"change": "checking they agree.",
     "method": {"title": "Checking two calculations agree", "steps": [["Work out the first one.", "3 + 24 × 4 = 99"], ["Work out the second one.", "4 × 25 − 1 = 99"], ["The same: both describe the chain.", "99"]]},
     "ido": {"q": "Show that 3 + (n − 1) × 4 and 4 × n − 1 give the same term 25.", "steps": ["3 + 24 × 4 = 99", "4 × 25 − 1 = 99", "The same"]},
     "wedo": {"q": "Show that 2 + (n − 1) × 5 and 5 × n − 3 give the same term 20.", "steps": ["2 + 19 × 5 = 97", "5 × 20 − 3 = 97", "The same"]}},
    {"change": "choosing an approach.",
     "method": {"title": "Choosing an approach", "steps": [["Both calculations work.", "3 + 99 × 4 or 4 × 100 − 1"], ["Pick the one with less to do.", "4 × 100 − 1"], ["Work it out.", "399"]]},
     "ido": {"q": "Find term 100 of the 3, 7, 11, … chain. Which calculation is quicker?", "steps": ["3 + 99 × 4 or 4 × 100 − 1", "4 × 100 − 1", "399"]},
     "wedo": {"q": "Find term 100 of the 2, 7, 12, … chain. Which calculation is quicker?", "steps": ["2 + 99 × 5 or 5 × 100 − 3", "5 × 100 − 3", "497"]}}],
   "cloze": {"text": "Seeing term n as n groups of the difference gives the {position-to-term} rule. For 3, 7, 11, … each term is n groups of 4 with one dot {missing}, so the rule is 4n {−} 1.",
             "extra": ["extra", "+", "term-to-term"]},
   "mcqs": [
    {"q": "A chain has 5, 8, 11, … dots. Seen as groups of 3, term n is…", "opts": ["3 × n + 2", "3 × n + 5", "5 × n + 3", "3 × n − 2"], "ans": "A",
     "why": ["✓ One group of 3 and 2 extra makes 5", "Added the whole first term", "The group size and the extra are swapped", "The 2 dots are extra, not missing"], "notes": ""},
    {"q": "Which of these is NOT the same as 6 + (n − 1) × 2?", "opts": ["2n + 6", "2n + 4", "4 + 2 × n", "2 × (n − 1) + 6"], "ans": "A",
     "why": ["✓ Not the same: it gives 8 for term 1", "The same: 2n + 4", "The same, written the other way round", "The same: the order of adding doesn't matter"], "notes": ""}],
   "miscons": [
    {"who": "Amy", "task": "A chain has 9, 14, 19, … dots. Write term n as groups of 5.",
     "lines": ["each term is groups of 5", "term n: 5 × n + 9"], "wrong": 1,
     "why": "Term 1 already has one group of 5, so only 4 dots are extra: 5 × n + 4. Check: 5 × 1 + 4 = 9.",
     "fix": ["9 = 5 + 4", "5 × n + 4"],
     "graph": DC(9, 5, 3, "groups"), "notes": "Check with term 1: 5 + 9 = 14, not 9."}],
   "activity": {"title": "Comparing approaches", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. Each term is made of groups of 3. How many groups are in term 4?", "a": "4"},
       {"q": "Use the diagram. How many extra dots are there in every term?", "a": "2"},
       {"q": "Use the diagram. Use 3 × n + 2 to find term 30.", "a": "92"}],
     "yellow": [
       {"q": "A chain has 6, 10, 14, … dots. Write term n as groups of 4: 4 × n + □.", "a": "2"},
       {"q": "A chain has 3, 8, 13, … dots. Write term n as groups of 5: 5 × n − □.", "a": "2"},
       {"q": "Use 7 + (n − 1) × 3 and 3 × n + 4 to find term 40. Do they agree?", "a": "124 both: yes"}],
     "red": [
       {"q": "Lily writes 10 + (n − 1) × 6 for a chain. Raj writes 6n + 4. Do they describe the same chain?", "a": "Yes: both give 10, 16, 22, …"},
       {"q": "Which is the first term of the chain 4n − 1 with more than 150 dots? Give the term number and the dots.", "a": "Term 38: 151 dots"},
       {"q": "Term 10 of a chain has 47 dots, and it adds 5 dots each time. Write its rule: 5n − □.", "a": "5n − 3"}]},
    "graph": {"tier": "green", **DC(5, 3, 4, "groups")}},
   "problem": {"title": "Matchstick squares",
    "context": "Squares are made in a row from matchsticks. 1 square uses 4 sticks, 2 squares use 7, 3 squares use 10.",
    "question": "(a) How many sticks do 20 squares need? (b) What is the most squares you can make with 100 sticks? (c) Can a row use exactly 200 sticks?",
    "think": ["Each new square adds 3 sticks.", "Two ways: 4 + (n − 1) × 3, or 3 sticks for each square plus 1 to close the first one: 3n + 1.", "Is 200 one more than a multiple of 3?"],
    "graph": S([4, 7, 10, 13], pos=True),
    "answer": ["(a) 3 × 20 + 1 = 61 sticks.", "(b) 3n + 1 = 100 when n = 33: 33 squares.", "(c) No: 199 isn't a multiple of 3."],
    "notes": "Ask who used which calculation, and why both work."},
   "hinge": {"q": "Which tracking calculation describes the chain 8, 11, 14, …?", "opts": ["3 × n + 5", "3 × n + 8", "8 × n + 3", "3 × n − 5"], "ans": "A", "fs": "30",
    "why": ["✓ One group of 3 and 5 extra makes 8", "Added the whole first term", "The group size and the extra are swapped", "5 extra, not 5 missing"], "notes": ""}}],
 "tiered": {
  "bronze": [
   item("LO1", "Use the dot chain. How many dots are in term 5?", "18",
        ["2, 6, 10, 14", "+4 each time", "14 + 4 = 18"],
        tw("Use the dot chain. How many dots are in term 5?", "13", ["5, 7, 9, 11", "+2", "13"], DC(5, 2, 4)), DC(2, 4, 4)),
   item("LO1", "A dot chain starts with 4 dots and adds 5 each time. Write the first four terms.", "4, 9, 14, 19",
        ["4", "+5", "4, 9, 14, 19"],
        tw("A dot chain starts with 1 dot and adds 6 each time. Write the first four terms.", "1, 7, 13, 19", ["1", "+6", "1, 7, 13, 19"])),
   item("LO1", "A dot chain starts with 3 dots and adds 2 each time. How many dots are in term 10?", "21",
        ["9 groups of 2", "3 + 18", "21"],
        tw("A dot chain starts with 8 dots and adds 3 each time. How many dots are in term 10?", "35", ["9 groups", "8 + 27", "35"])),
   item("LO2", "A chain has 4, 7, 10, … dots. Write term n as groups of 3.", "3 × n + 1",
        ["Groups of 3", "4 = 3 + 1", "3 × n + 1"],
        tw("A chain has 6, 11, 16, … dots. Write term n as groups of 5.", "5 × n + 1", ["Groups of 5", "6 = 5 + 1", "5 × n + 1"])),
   item("LO2", "Use 2 × n + 5 to find term 50 of a chain.", "105",
        ["2 × 50 = 100", "+ 5", "105"],
        tw("Use 4 × n − 3 to find term 25 of a chain.", "97", ["100", "− 3", "97"]))],
  "silver": [
   item("LO1", "Write a tracking calculation for term n of a chain that starts with 9 dots and adds 4 each time.", "9 + (n − 1) × 4",
        ["9 to start", "n − 1 groups of 4", "9 + (n − 1) × 4"],
        tw("Write a tracking calculation for term n of a chain that starts with 12 dots and adds 7 each time.", "12 + (n − 1) × 7", ["12", "(n − 1) × 7", "12 + (n − 1) × 7"])),
   item("LO1", "A chain starts with 5 dots and adds 6 each time. Which term has 95 dots?", "Term 16",
        ["95 − 5 = 90", "90 ÷ 6 = 15 groups", "Term 16"],
        tw("A chain starts with 2 dots and adds 9 each time. Which term has 110 dots?", "Term 13", ["108", "12 groups", "Term 13"])),
   item("LO2", "Show that 5 + (n − 1) × 3 and 3n + 2 give the same term 40.", "Both give 122",
        ["5 + 39 × 3 = 122", "3 × 40 + 2 = 122", "The same"],
        tw("Show that 7 + (n − 1) × 2 and 2n + 5 give the same term 30.", "Both give 65", ["7 + 58 = 65", "60 + 5 = 65", "The same"])),
   item("LO2", "A chain has 10, 17, 24, … dots. Write its rule as groups of 7.", "7n + 3",
        ["Groups of 7", "10 = 7 + 3", "7n + 3"],
        tw("A chain has 11, 20, 29, … dots. Write its rule as groups of 9.", "9n + 2", ["Groups of 9", "11 = 9 + 2", "9n + 2"])),
   item("LO2", "A chain has 1, 6, 11, … dots. Write its rule as groups of 5 with dots missing.", "5n − 4",
        ["Groups of 5", "1 = 5 − 4", "5n − 4"],
        tw("A chain has 2, 9, 16, … dots. Write its rule as groups of 7 with dots missing.", "7n − 5", ["Groups of 7", "2 = 7 − 5", "7n − 5"]))],
  "gold": [
   item("LO1", "Term 4 of a dot chain has 26 dots and term 9 has 51. How many dots does term 1 have?", "11",
        ["51 − 26 = 25 over 5 groups", "Groups of 5", "26 − 3 × 5 = 11"],
        tw("Term 3 of a dot chain has 20 dots and term 8 has 50. How many dots does term 1 have?", "8", ["30 over 5", "Groups of 6", "20 − 12 = 8"])),
   item("LO2", "Explain why 4 + (n − 1) × 3 and 3n + 1 always give the same answer.", "The first 4 dots are one group of 3 plus 1, so term n is n groups of 3 plus 1.",
        ["4 = 3 + 1", "So n groups of 3, plus 1", "3n + 1"],
        tw("Explain why 6 + (n − 1) × 2 and 2n + 4 always give the same answer.", "6 = 2 + 4: one group of 2 plus 4, so n groups of 2 plus 4.", ["6 = 2 + 4", "n groups of 2", "2n + 4"])),
   item("LO2", "Which is the first term of the chain 6n + 5 with more than 200 dots?", "Term 33 (203 dots)",
        ["6n + 5 > 200: 6n > 195", "195 ÷ 6 = 32.5", "Term 33: 203"],
        tw("Which is the first term of the chain 7n − 2 with more than 300 dots?", "Term 44 (306 dots)", ["7n > 302", "43.1", "Term 44: 306"])),
   item("LO1", "Chain A starts with 20 dots and adds 3. Chain B starts with 2 dots and adds 6. In which term are they equal?", "Term 7 (38 dots)",
        ["B gains 3 each term", "18 ÷ 3 = 6 groups", "Term 7: 38"],
        tw("Chain A starts with 30 dots and adds 2. Chain B starts with 6 dots and adds 5. In which term are they equal?", "Term 9 (46 dots)", ["Gains 3", "24 ÷ 3 = 8", "Term 9: 46"])),
   item("LO2", "One term of a chain has exactly 200 dots. The chain adds 7 dots each time and its rule is 7n + c, with c between 0 and 20. Give the two possible values of c, with the term numbers.", "c = 4 (term 28) or c = 11 (term 27)",
        ["200 = 7 × 28 + 4", "200 = 7 × 27 + 11", "c = 4 or 11"],
        tw("One term of a chain has exactly 100 dots. It adds 6 dots each time and its rule is 6n + c, with c between 0 and 12. Give the two possible values of c.", "c = 4 (term 16) or c = 10 (term 15)", ["6 × 16 + 4", "6 × 15 + 10", "4 or 10"]))]},
 "exitWritten": True,
 "exitA": [{"q": "A dot chain starts with 7 dots and adds 4 each time. Write a tracking calculation for term 15, and work it out.", "a": "7 + 14 × 4 = 63"},
           {"q": "A chain has 2, 7, 12, … dots. Write term n as groups of 5.", "a": "5 × n − 3"}],
 "exitB": [{"q": "A dot chain starts with 3 dots and adds 6 each time. Write a tracking calculation for term 12, and work it out.", "a": "3 + 11 × 6 = 69"},
           {"q": "A chain has 9, 13, 17, … dots. Write term n as groups of 4.", "a": "4 × n + 5"}],
 "plenary": {"q": "Which tracking calculation would you use for term 100, and why? Why do the two always agree?",
   "follow": "Next lesson: growing patterns.",
   "graph": DC(3, 4, 4, "groups"),
   "notes": "Both count the same dots, grouped differently. n groups of the difference is quicker for big terms: one multiplication and a small adjustment."},
}
save(Ld, "u1-l6")
