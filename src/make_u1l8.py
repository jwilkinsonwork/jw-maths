# Builds u1-l8.json: Year 8 Unit 1 Lesson 8, Position-to-term rules (term-to-term rules, comparing types of sequence)
# L.O.1 a term-to-term rule and a starting number make a sequence: add, subtract, multiply, two-step rules
# L.O.2 identify term-to-term rules for a range of sequences (linear, geometric, Fibonacci-like) and compare them with position-to-term rules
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
def S(terms, **o): return {"seq": dict({"terms": list(terms), "diff": True}, **o)}
def gen(a, f, k):
    s = [a]
    for _ in range(k - 1): s.append(f(s[-1]))
    return s
def fib(a, b, k):
    s = [a, b]
    while len(s) < k: s.append(s[-1] + s[-2])
    return s
# every number used below, checked
assert 2 * 12 + 1 == 25 and [3 * n + 2 for n in (1, 2, 3, 4)] == [5, 8, 11, 14] and 56 // 7 * 3 == 24 and 7 * 5 * 2 * 9 == 630
assert gen(3, lambda x: x + 4, 5) == [3, 7, 11, 15, 19] and gen(50, lambda x: x - 6, 5) == [50, 44, 38, 32, 26] and gen(3, lambda x: 2 * x, 5) == [3, 6, 12, 24, 48] and gen(1, lambda x: 3 * x, 5) == [1, 3, 9, 27, 81]
assert gen(2, lambda x: 2 * x + 1, 4) == [2, 5, 11, 23] and gen(1, lambda x: 3 * x - 1, 4) == [1, 2, 5, 14] and gen(5, lambda x: 2 * x, 4)[-1] == 40 and gen(4, lambda x: 3 * x - 2, 3) == [4, 10, 28]
assert gen(4, lambda x: x + 3, 8) == [4, 7, 10, 13, 16, 19, 22, 25] and gen(7, lambda x: 2 * x, 4) == [7, 14, 28, 56] and gen(100, lambda x: x - 15, 8)[-1] == -5 and gen(100, lambda x: x - 15, 7)[-1] == 10
assert gen(3, lambda x: 2 * x - 1, 4) == [3, 5, 9, 17] and gen(2, lambda x: 3 * x, 7)[-2:] == [486, 1458] and 9 * 4 == 36
assert gen(1, lambda x: x + 10, 7)[-1] == 61 and gen(1, lambda x: 2 * x, 7)[-1] == 64 and gen(1, lambda x: x + 10, 6)[-1] == 51 and gen(1, lambda x: 2 * x, 6)[-1] == 32 and gen(6, lambda x: x - 4, 4)[-1] == -6
assert fib(1, 1, 9) == [1, 1, 2, 3, 5, 8, 13, 21, 34] and fib(2, 3, 7)[-2:] == [21, 34] and all(7 + 4 * (n - 1) == 4 * n + 3 for n in range(1, 101)) and 4 * 100 + 3 == 403 and 6 * 100 + 4 == 604
assert fib(3, 4, 6) == [3, 4, 7, 11, 18, 29] and gen(5, lambda x: 3 * x, 4) == [5, 15, 45, 135] and fib(2, 5, 7) == [2, 5, 7, 12, 19, 31, 50] and 5 * 50 + 3 == 253
assert 20 * 20 == 400 and fib(3, 10, 4) == [3, 10, 13, 23] and gen(1, lambda x: 3 * x, 6) == [1, 3, 9, 27, 81, 243] and 81 < 100 and 243 > 120
assert 50 * 2 ** 5 == 1600 and 50 * 2 ** 7 == 6400 < 10000 < 50 * 2 ** 8 and 50 * 2 ** 6 == 3200 < 2000 + 500 * 6 + 0 * 1 + 2000 and 50 * 2 ** 7 > 2000 + 500 * 7
assert fib(2, 2, 5) == [2, 2, 4, 6, 10] and gen(5, lambda x: x + 4, 6)[-2:] == [21, 25] and gen(30, lambda x: x - 3, 6)[-2:] == [18, 15]
assert gen(6, lambda x: x + 5, 5) == [6, 11, 16, 21, 26] and gen(40, lambda x: x - 7, 5) == [40, 33, 26, 19, 12] and gen(2, lambda x: 3 * x, 5) == [2, 6, 18, 54, 162] and gen(5, lambda x: 2 * x, 5) == [5, 10, 20, 40, 80]
assert fib(1, 2, 7)[-2:] == [13, 21] and fib(4, 4, 7)[-2:] == [32, 52] and gen(4, lambda x: 2 * x + 3, 4) == [4, 11, 25, 53] and gen(10, lambda x: x / 2 + 4, 3) == [10, 9, 8.5]
assert 5 * 27 == 135 and 7 * 8 == 56 and all(9 + 7 * (n - 1) == 7 * n + 2 for n in range(1, 50)) and 7 * 40 + 2 == 282 and all(4 + 6 * (n - 1) == 6 * n - 2 for n in range(1, 50)) and 6 * 60 - 2 == 358
assert 2 ** 6 == 64 < 70 and 2 ** 7 == 128 > 80 and 3 ** 4 == 81 < 150 and 3 ** 5 == 243 > 180
assert gen(8, lambda x: 2 * x - 3, 3) == [8, 13, 23] and gen(5, lambda x: 3 * x + 1, 3) == [5, 16, 49]
assert sorted(set(range(7, 50, 5)) & set(range(2, 50, 3))) == [17, 32, 47] and sorted(set(range(3, 50, 4)) & set(range(1, 50, 6))) == [7, 19, 31, 43]
assert fib(2, 6, 5) == [2, 6, 8, 14, 22] and fib(1, 5, 5) == [1, 5, 6, 11, 17]
assert gen(5, lambda x: 3 * x - 2, 4) == [5, 13, 37, 109] and gen(4, lambda x: 3 * x, 4) == [4, 12, 36, 108] and fib(1, 3, 7)[-2:] == [18, 29]

Ld = {
 "id": "U1-L8", "unit": "Year 8 · Sequences", "title": "Position-to-term rules",
 "objectives": [
  {"n": "1", "short": "Term-to-term rules", "head": "Term-to-term rules",
   "text": "I can use a term-to-term rule and a starting number to make a sequence, including rules that multiply or have two steps.",
   "pos": "Understand that sequences can be described using term-to-term rules and a starting number; be able to form sequences given a term-to-term rule and a starting number", "cycle": "Part 1"},
  {"n": "2", "short": "Comparing sequences", "head": "Comparing sequences",
   "text": "I can find the term-to-term rule for different types of sequence, and decide when a position-to-term rule is better.",
   "pos": "Be able to identify term-to-term rules for a range of sequences; experience comparing the features of different types of sequence", "cycle": "Part 2"}],
 "timing": TIMING("term-to-term rules", "comparing sequences"), "pace": PACE,
 "resources": "Mini whiteboards. Calculators for the bacteria problem (optional). Exit ticket B slips.",
 "prereq": [
  {"title": "Differences", "remind": "Subtract each term from the next.", "eg": "3, 7, 11: +4"},
  {"title": "Position-to-term rules", "remind": "Difference × n, plus the zero term.", "eg": "7, 11, 15: 4n + 3"},
  {"title": "Doubling and halving", "remind": "Doubling is × 2; halving is ÷ 2.", "eg": "12 → 24 → 48"}],
 "explore": {"title": "sequence machine",
  "intro": "A guided investigation, then free play. Choose a term-to-term rule, drag the sliders to set the starting number and the amount, and watch the sequence it makes.",
  "prompts": ["Which rules make linear sequences?", "What happens to the differences when the rule multiplies?", "How is 'add the two before' different from the other rules?", "When would you rather have a position-to-term rule?"]},
 "keywords": [KW["term-to-term rule"], KW["position-to-term rule"], KW["sequence"], KW["term"], KW["non-linear"]],
 "doNow": [
  {"tag": "YESTERDAY · Y8 U1 L7 Generalising linear sequences", "q": "L-shape pattern n has 2n + 1 tiles. How many tiles are in pattern 12?", "a": "25"},
  {"tag": "LAST WEEK · Y8 U1 L4 Position-to-term rules", "q": "Find the rule for 5, 8, 11, 14, …: □n + □.", "a": "3n + 2"},
  {"tag": "LAST MONTH · Y7 U16 L8 Dividing into a ratio", "q": "Share 56 sweets in the ratio 3 : 4. How many are in the smaller share?", "a": "24"},
  {"tag": "LAST YEAR · Y7 U2 L4 Associativity", "q": "Work out 7 × 5 × 2 × 9. Group the numbers to make it easier.", "a": "630"}],
 "cycles": [
  {"short": "Term-to-term rules", "title": "Term-to-term rules", "los": "Objective 1", "sectionAnim": "t2t",
   "concept": {"title": "From one term to the next",
    "points": ["A term-to-term rule tells you how to get from one term to the next. With a starting number, it makes the whole sequence.",
               "Start at 3, add 4: 3, 7, 11, 15. Start at 3, double: 3, 6, 12, 24.",
               "Rules can have two steps: start at 2, multiply by 2 then add 1: 2, 5, 11, 23."],
    "key": "Starting number + term-to-term rule = sequence",
    "graph": S([3, 7, 11, 15], diff=["+4", "+4", "+4"]),
    "notes": "The same rule with a different starting number makes a different sequence."},
   "pairs": [
    {"change": "making a sequence.",
     "method": {"title": "Making a sequence", "steps": [["Write the starting number.", "3"], ["Apply the rule to get the next term.", "3 + 4 = 7"], ["Keep applying it to each new term.", "3, 7, 11, 15, 19"]]},
     "ido": {"q": "Start at 3 and add 4. Write the first five terms.", "steps": ["3", "3 + 4 = 7", "3, 7, 11, 15, 19"], "graph": S([3, 7, 11, 15, 19], diff=["+4"] * 4)},
     "wedo": {"q": "Start at 50 and subtract 6. Write the first five terms.", "steps": ["50", "50 − 6 = 44", "50, 44, 38, 32, 26"], "graph": S([50, 44, 38, 32, 26], diff=["−6"] * 4)}},
    {"change": "multiplying rules.",
     "method": {"title": "Multiplying rules", "steps": [["Start with the starting number.", "3"], ["Multiply each term to get the next.", "3 × 2 = 6"], ["The jumps get bigger.", "3, 6, 12, 24, 48"]]},
     "ido": {"q": "Start at 3 and double. Write the first five terms.", "steps": ["3", "× 2: 6", "3, 6, 12, 24, 48"], "graph": S([3, 6, 12, 24, 48], diff=["×2"] * 4)},
     "wedo": {"q": "Start at 1 and multiply by 3. Write the first five terms.", "steps": ["1", "× 3: 3", "1, 3, 9, 27, 81"], "graph": S([1, 3, 9, 27, 81], diff=["×3"] * 4)}},
    {"change": "two-step rules.",
     "method": {"title": "Two-step rules", "steps": [["Do the first step.", "2 × 2 = 4"], ["Then the second step.", "4 + 1 = 5"], ["Repeat from the new term.", "2, 5, 11, 23"]]},
     "ido": {"q": "Start at 2. The rule is multiply by 2, then add 1. Write the first four terms.", "steps": ["2 × 2 = 4", "4 + 1 = 5", "2, 5, 11, 23"]},
     "wedo": {"q": "Start at 1. The rule is multiply by 3, then subtract 1. Write the first four terms.", "steps": ["1 × 3 = 3", "3 − 1 = 2", "1, 2, 5, 14"]}}],
   "cloze": {"text": "A {term-to-term} rule tells you how to get from one term to the {next}. You also need a {starting} number.",
             "extra": ["position-to-term", "previous", "last"]},
   "mcqs": [
    {"q": "Start at 5. The rule is multiply by 2. What is the 4th term?", "opts": ["40", "20", "11", "80"], "ans": "A",
     "why": ["✓ 5, 10, 20, 40", "20 is the 3rd term", "Added 2 three times", "80 is the 5th term"], "notes": ""},
    {"q": "Start at 4. The rule is multiply by 3, then subtract 2. What is the 3rd term?", "opts": ["28", "10", "30", "14"], "ans": "A",
     "why": ["✓ 4, 10, 28", "10 is the 2nd term", "Forgot to subtract 2 the second time", "Added 3 and 2 instead of multiplying"], "notes": ""}],
   "miscons": [
    {"who": "Ali", "task": "Start at 1. The rule is double. Write the first five terms.",
     "lines": ["double means add 2", "1, 3, 5, 7, 9"], "wrong": 0,
     "why": "Doubling means multiply by 2, not add 2. The terms are 1, 2, 4, 8, 16.",
     "fix": ["× 2 each time", "1, 2, 4, 8, 16"],
     "graph": S([1, 2, 4, 8, 16], diff=["×2"] * 4), "notes": "Double 7 is 14, not 9."}],
   "activity": {"title": "Term-to-term rules", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. What is the term-to-term rule? Add □.", "a": "3"},
       {"q": "Use the diagram. What are the next two terms?", "a": "16, 19"},
       {"q": "Use the diagram. If the rule stays the same, what is the 8th term?", "a": "25"}],
     "yellow": [
       {"q": "Start at 7 and multiply by 2. What are the 2nd, 3rd and 4th terms?", "a": "14, 28, 56"},
       {"q": "Start at 100 and subtract 15. Which term is the first negative one, and what is it?", "a": "The 8th: −5"},
       {"q": "Start at 3. The rule is multiply by 2, then subtract 1. Write the next three terms.", "a": "5, 9, 17"}],
     "red": [
       {"q": "Start at 2 and multiply by 3. Which term is the first one above 1000, and what is it?", "a": "The 7th: 1458"},
       {"q": "The 3rd term of a 'multiply by 2' sequence is 36. What is the starting number?", "a": "9"},
       {"q": "Two sequences start at 1. A adds 10 each time. B doubles each time. Which term is the first where B is bigger than A?", "a": "The 7th (64 and 61)"}]},
    "graph": {"tier": "green", **S([4, 7, 10, 13], diff=["+3"] * 3)}},
   "hinge": {"q": "Start at 6. The rule is subtract 4. What is the 4th term?", "opts": ["−6", "−2", "−10", "2"], "ans": "A", "fs": "30",
    "why": ["✓ 6, 2, −2, −6", "−2 is the 3rd term", "−10 is the 5th term", "2 is the 2nd term"], "notes": ""}},
  {"short": "Comparing sequences", "title": "Comparing sequences", "los": "Objective 2", "sectionAnim": "types",
   "concept": {"title": "Different rules, different sequences",
    "points": ["Linear: the same amount is added each time. Term-to-term rule: add d.",
               "Multiplying: each term is multiplied by the same number: 2, 6, 18, 54 (× 3). The differences grow.",
               "Fibonacci-like: each term is the sum of the two before it: 1, 1, 2, 3, 5, 8.",
               "For a far term, a position-to-term rule is quicker than going one term at a time."],
    "key": "Add d · multiply by r · add the two before",
    "graph": S([2, 6, 18, 54], diff=["×3"] * 3),
    "notes": "Only the 'add d' rules make linear sequences."},
   "pairs": [
    {"change": "finding the rule.",
     "method": {"title": "Finding the term-to-term rule", "steps": [["Look at the differences.", "4, 12, 36: not the same"], ["Try dividing each term by the one before.", "6 ÷ 2 = 3, 18 ÷ 6 = 3"], ["Write the rule.", "multiply by 3"]]},
     "ido": {"q": "Find the term-to-term rule for 2, 6, 18, 54, …", "steps": ["4, 12, 36: not linear", "× 3 each time", "Multiply by 3"], "graph": S([2, 6, 18, 54])},
     "wedo": {"q": "Find the term-to-term rule for 80, 40, 20, 10, …", "steps": ["−40, −20, −10: not linear", "÷ 2 each time", "Halve"], "graph": S([80, 40, 20, 10])}},
    {"change": "add the two before.",
     "method": {"title": "Adding the two before", "steps": [["Check: is each term the sum of the two before?", "2 + 3 = 5 ✓"], ["Add the last two terms.", "5 + 8 = 13"], ["Keep going.", "8 + 13 = 21"]]},
     "ido": {"q": "Write the next two terms of 1, 1, 2, 3, 5, 8, …", "steps": ["3 + 5 = 8 ✓", "5 + 8 = 13", "13, 21"], "graph": S([1, 1, 2, 3, 5, 8], diff=False)},
     "wedo": {"q": "Write the next two terms of 2, 3, 5, 8, 13, …", "steps": ["5 + 8 = 13 ✓", "8 + 13 = 21", "21, 34"], "graph": S([2, 3, 5, 8, 13], diff=False)}},
    {"change": "which rule for a far term?",
     "method": {"title": "Choosing a rule for a far term", "steps": [["Term-to-term: 99 steps. Too slow.", "add 4, 99 times"], ["Find the position-to-term rule.", "4n + 3"], ["Put the position in.", "4 × 100 + 3 = 403"]]},
     "ido": {"q": "Find the 100th term of 7, 11, 15, 19, …", "steps": ["Adding 4 ninety-nine times is slow", "4n + 3", "403"]},
     "wedo": {"q": "Find the 100th term of 10, 16, 22, 28, …", "steps": ["Adding 6 is slow", "6n + 4", "604"]}}],
   "cloze": {"text": "In a {linear} sequence the term-to-term rule adds the same amount each time. When each term is multiplied by the same number, the differences {grow}. To find the 100th term, a {position-to-term} rule is quicker.",
             "extra": ["descending", "shrink", "term-to-term"]},
   "mcqs": [
    {"q": "Which sequence has the term-to-term rule 'multiply by 2'?", "opts": ["3, 6, 12, 24", "2, 4, 6, 8", "3, 5, 7, 9", "1, 4, 9, 16"], "ans": "A",
     "why": ["✓ Each term doubles", "Add 2", "Add 2", "Square numbers"], "notes": ""},
    {"q": "What is the next term of 3, 4, 7, 11, 18, …?", "opts": ["29", "25", "36", "22"], "ans": "A",
     "why": ["✓ 11 + 18: the sum of the two before", "Added 7 again", "Doubled 18", "Added 4"], "notes": ""}],
   "miscons": [
    {"who": "Mia", "task": "Find the term-to-term rule for 3, 6, 12, 24, …",
     "lines": ["the differences are 3, 6, 12", "the rule is add 3"], "wrong": 1,
     "why": "The differences double, so it isn't adding a fixed amount. Each term is multiplied by 2.",
     "fix": ["6 ÷ 3 = 2, 12 ÷ 6 = 2", "multiply by 2"],
     "graph": S([3, 6, 12, 24]), "notes": "Add 3 would give 3, 6, 9, 12."}],
   "activity": {"title": "Comparing sequences", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. Each term is the sum of the two before it. What is the next term?", "a": "13"},
       {"q": "Use the diagram. What are the 8th and 9th terms?", "a": "21, 34"},
       {"q": "Use the diagram. Is this sequence linear?", "a": "No"}],
     "yellow": [
       {"q": "Find the term-to-term rule for 5, 15, 45, 135, …: multiply by □.", "a": "3"},
       {"q": "Each term of 2, 5, 7, 12, 19, … is the sum of the two before. Write the next two terms.", "a": "31, 50"},
       {"q": "Use a position-to-term rule to find the 50th term of 8, 13, 18, 23, …", "a": "5n + 3: 253"}],
     "red": [
       {"q": "1, 4, 9, 16, 25, … has no single 'add' rule. Use the position-to-term rule n × n to find term 20.", "a": "400"},
       {"q": "A Fibonacci-like sequence goes 3, □, □, 23. Each term is the sum of the two before. Find the missing terms.", "a": "10, 13"},
       {"q": "Sequence A starts at 1 and multiplies by 3. Sequence B is 20n. Which term is the first where A is bigger?", "a": "The 6th (243 and 120)"}]},
    "graph": {"tier": "green", **S([1, 1, 2, 3, 5, 8], diff=False)}},
   "problem": {"title": "Growing bacteria",
    "context": "A colony of 50 bacteria doubles every hour: 50, 100, 200, 400, …",
    "question": "(a) How many bacteria are there after 5 hours? (b) After how many hours are there first more than 10 000? (c) Another colony starts with 2000 and grows by 500 each hour. After how many hours is the doubling colony bigger?",
    "think": ["Double 5 times.", "Keep doubling and count the hours.", "Write both lists hour by hour: 0, 1, 2, …"],
    "graph": S([50, 100, 200, 400], diff=["×2"] * 3),
    "answer": ["(a) 50, 100, 200, 400, 800, 1600: 1600.", "(b) 6400 after 7 hours, 12 800 after 8: 8 hours.", "(c) Hour 6: 3200 and 5000; hour 7: 6400 and 5500. After 7 hours."],
    "notes": "The doubling colony starts far behind but always overtakes a linear one in the end."},
   "hinge": {"q": "Which sequence is Fibonacci-like (each term is the sum of the two before)?", "opts": ["2, 2, 4, 6, 10", "2, 4, 8, 16, 32", "2, 4, 6, 8, 10", "2, 3, 5, 7, 11"], "ans": "A", "fs": "30",
    "why": ["✓ 2 + 2 = 4, 2 + 4 = 6, 4 + 6 = 10", "Doubles", "Adds 2", "Prime numbers"], "notes": ""}}],
 "tiered": {
  "bronze": [
   item("LO1", "Use the diagram. Write the next two terms.", "21, 25",
        ["+4 each time", "17 + 4 = 21", "25"],
        tw("Use the diagram. Write the next two terms.", "18, 15", ["−3", "18", "15"], S([30, 27, 24, 21])), S([5, 9, 13, 17])),
   item("LO1", "Start at 6 and add 5. Write the first five terms.", "6, 11, 16, 21, 26",
        ["6", "+5", "6, 11, 16, 21, 26"],
        tw("Start at 40 and subtract 7. Write the first five terms.", "40, 33, 26, 19, 12", ["40", "−7", "40, 33, 26, 19, 12"])),
   item("LO1", "Start at 2 and multiply by 3. Write the first five terms.", "2, 6, 18, 54, 162",
        ["2", "× 3", "2, 6, 18, 54, 162"],
        tw("Start at 5 and double. Write the first five terms.", "5, 10, 20, 40, 80", ["5", "× 2", "5, 10, 20, 40, 80"])),
   item("LO2", "Find the term-to-term rule for 64, 32, 16, 8, …", "Halve (÷ 2)",
        ["Not the same differences", "64 ÷ 2 = 32", "Halve"],
        tw("Find the term-to-term rule for 1, 10, 100, 1000, …", "Multiply by 10", ["× 10", "10 × 10 = 100", "× 10"])),
   item("LO2", "Each term is the sum of the two before. Write the next two terms of 1, 2, 3, 5, 8, …", "13, 21",
        ["5 + 8 = 13", "8 + 13 = 21", "13, 21"],
        tw("Each term is the sum of the two before. Write the next two terms of 4, 4, 8, 12, 20, …", "32, 52", ["12 + 20", "20 + 32", "32, 52"]))],
  "silver": [
   item("LO1", "Start at 4. The rule is multiply by 2, then add 3. Write the next three terms.", "11, 25, 53",
        ["4 × 2 + 3 = 11", "11 × 2 + 3 = 25", "25 × 2 + 3 = 53"],
        tw("Start at 10. The rule is halve, then add 4. Write the next two terms.", "9, 8.5", ["5 + 4 = 9", "4.5 + 4", "8.5"])),
   item("LO1", "The 4th term of a 'multiply by 3' sequence is 135. What is the starting number?", "5",
        ["135 ÷ 3 = 45", "45 ÷ 3 = 15", "15 ÷ 3 = 5"],
        tw("The 4th term of a 'double' sequence is 56. What is the starting number?", "7", ["28", "14", "7"])),
   item("LO2", "Describe 3, 6, 9, 12, … with a term-to-term rule and with a position-to-term rule.", "Start at 3, add 3; 3n",
        ["+3 each time", "Starts at 3", "Position-to-term: 3n"],
        tw("Describe 5, 7, 9, 11, … with both kinds of rule.", "Start at 5, add 2; 2n + 3", ["+2", "start 5", "2n + 3"])),
   item("LO2", "Use a position-to-term rule to find the 40th term of 9, 16, 23, 30, …", "7n + 2: 282",
        ["+7: 7n", "9 − 7 = 2", "7 × 40 + 2 = 282"],
        tw("Use a position-to-term rule to find the 60th term of 4, 10, 16, 22, …", "6n − 2: 358", ["6n", "− 2", "358"])),
   item("LO2", "Sequence A starts at 1 and doubles. Sequence B is 10n. From which term is A bigger?", "From the 8th (128 and 80)",
        ["Term 7: 64 and 70", "Term 8: 128 and 80", "From the 8th"],
        tw("Sequence A starts at 1 and triples. Sequence B is 30n. From which term is A bigger?", "From the 6th (243 and 180)", ["Term 5: 81 and 150", "Term 6: 243 and 180", "6th"]))],
  "gold": [
   item("LO1", "A sequence has the rule 'multiply by 2, then subtract 3'. Its 3rd term is 23. What is the starting number?", "8",
        ["Undo: add 3, then halve", "23 → 13", "13 → 8"],
        tw("A sequence has the rule 'multiply by 3, then add 1'. Its 3rd term is 49. What is the starting number?", "5", ["Undo: − 1, ÷ 3", "49 → 16", "16 → 5"])),
   item("LO1", "Sequence A starts at 7 and adds 5. Sequence B starts at 2 and adds 3. Which numbers below 50 are in both?", "17, 32 and 47",
        ["A: 7, 12, 17, …", "B: 2, 5, 8, …, 17", "Then every 15: 17, 32, 47"],
        tw("Sequence A starts at 3 and adds 4. Sequence B starts at 1 and adds 6. Which numbers below 50 are in both?", "7, 19, 31 and 43", ["A: 3, 7, 11, …", "B: 1, 7, 13, …", "Every 12 from 7"])),
   item("LO2", "A Fibonacci-like sequence goes 2, □, □, □, 22. Find the missing terms.", "6, 8, 14",
        ["Call the 2nd term x: 2, x, 2 + x, 2 + 2x, 4 + 3x", "4 + 3x = 22: x = 6", "2, 6, 8, 14, 22"],
        tw("A Fibonacci-like sequence goes 1, □, □, □, 17. Find the missing terms.", "5, 6, 11", ["2 + 3x = 17", "x = 5", "1, 5, 6, 11, 17"])),
   item("LO2", "Explain why 'start at 3 and double' can't have a position-to-term rule like dn + c.", "dn + c is linear, with a constant difference. Doubling gives differences 3, 6, 12, … that keep changing.",
        ["dn + c: constant difference d", "3, 6, 12, 24: differences 3, 6, 12", "They change: not linear"],
        tw("Explain why 'start at 50 and subtract 4' always makes a linear sequence.", "It takes away the same amount each time, so the difference is always −4.", ["Same amount each time", "Constant difference", "Linear"])),
   item("LO2", "Start at 1 and multiply by 2. Describe term n in words, and use it to find term 11.", "2 multiplied by itself n − 1 times; term 11 is 1024",
        ["Term 1: 1, term 2: 2, term 3: 2 × 2", "Term n: n − 1 lots of × 2", "Term 11: 2¹⁰ = 1024"],
        tw("Start at 3 and multiply by 10. Describe term n, and find term 6.", "3 followed by n − 1 zeros; 300 000", ["3, 30, 300", "n − 1 zeros", "300 000"]))]},
 "exitWritten": True,
 "exitA": [{"q": "Start at 5. The rule is multiply by 3, then subtract 2. Write the first four terms.", "a": "5, 13, 37, 109"},
           {"q": "Find the term-to-term rule for 4, 12, 36, 108, …", "a": "Multiply by 3"}],
 "exitB": [{"q": "Start at 40 and subtract 6. Write the first five terms.", "a": "40, 34, 28, 22, 16"},
           {"q": "Each term is the sum of the two before. Write the next two terms of 1, 3, 4, 7, 11, …", "a": "18, 29"}],
 "plenary": {"q": "When is a term-to-term rule enough, and when do you need a position-to-term rule?",
   "follow": "Next unit: forming and solving equations.",
   "graph": S([2, 6, 18, 54], diff=["×3"] * 3),
   "notes": "Term-to-term is fine for the next few terms and for non-linear rules like doubling or Fibonacci. For a far term of a linear sequence, the position-to-term rule goes straight there."},
}
save(Ld, "u1-l8")
