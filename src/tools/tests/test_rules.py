# Turns the raw lesson question bank into the unit test bank.
# Every question type gets a ruling: dropped (and why), or kept with its marks and how they're given:
#   one   - one answer box, all or nothing, worth m marks
#   last  - the boxes before the last were method steps (hints): only the final answer is asked, all or nothing
#   each  - the question asks for several answers: each box right or wrong on its own, worth its weight (default 1)
#   all   - several boxes, but the marks only come when every box is right (guessable boxes)
#   dep   - "Is X right? Justify": the Yes/No (box d) only scores when every justification box is right
# Then adds the "Is X right?" questions written here, whose justification is never a number in the question.
import json, random, re, sys, csv
from fractions import Fraction

R = []  # (lesson, level letter or '*', slot prefix, action, marks or extra, options)
def rule(lid, lv, pre, act, m=None, **o): R.append((lid, lv, pre, act, m, o))
D = lambda lid, lv, pre, why: rule(lid, lv, pre, "drop", why=why)
REPL = "replaced by a version that can be stepped or plain"
HINT, YN, CHO, CALC = "the question gives part of the method away", "yes/no boxes on their own", "a two- or three-option choice that can be guessed", "needs a calculator answer and a decision we can't justify without one"

# ---- L1 rounding to the nearest £1, 10, 100, 1000
for s in ("0-green-0", "0-green-1", "1-green-0", "1-green-1", "1-green-2"): D("U5-L1", "e", s, HINT)
rule("U5-L1", "e", "0-green-2", "one", 1)
rule("U5-L1", "*", "x-Round", "one", 1)
rule("U5-L1", "m", "0-yellow", "one", 1); rule("U5-L1", "m", "1-yellow-0", "one", 1); rule("U5-L1", "m", "1-yellow-1", "one", 2, why="the rounding carries into a new column"); rule("U5-L1", "m", "1-yellow-2", "one", 1)
rule("U5-L1", "h", "0-red-0", "one", 1); rule("U5-L1", "h", "0-red-1", "each"); D("U5-L1", "h", "0-red-2", HINT)
rule("U5-L1", "h", "1-red-0", "each"); rule("U5-L1", "h", "1-red-1", "each"); D("U5-L1", "h", "1-red-2", YN)
# ---- L2 smallest and largest before rounding
for s, w in (("0-green-0", YN), ("0-green-1", HINT), ("0-green-2", HINT), ("1-green-0", HINT), ("1-green-1", YN), ("1-green-2", HINT)): D("U5-L2", "e", s, w)
rule("U5-L2", "e", "x-", "one", 1)
rule("U5-L2", "m", "0-yellow", "each"); rule("U5-L2", "m", "1-yellow", "each"); rule("U5-L2", "m", "x-", "one", 1)
rule("U5-L2", "h", "0-red-0", "each"); rule("U5-L2", "h", "0-red-1", "dep", d=0); rule("U5-L2", "h", "0-red-2", "each")
rule("U5-L2", "h", "1-red-0", "each"); rule("U5-L2", "h", "1-red-1", "one", 1); D("U5-L2", "h", "1-red-2", YN)
rule("U5-L2", "h", "x-A length", "one", 1); rule("U5-L2", "h", "x-Something costs # to the nearest #. What is the least", "one", 1)
rule("U5-L2", "h", "x-Something costs # to the nearest #. What is the most", "one", 2, why="the most it could cost is in pence (…99)"); rule("U5-L2", "h", "x-A whole number rounds to # to the nearest # and", "one", 2, why="two conditions")
# ---- L3 decimal places
rule("U5-L3", "e", "0-green-0", "each"); D("U5-L3", "e", "0-green-1", HINT); D("U5-L3", "e", "0-green-2", HINT); D("U5-L3", "e", "1-green-0", HINT)
rule("U5-L3", "e", "1-green-1", "one", 1); D("U5-L3", "e", "1-green-2", YN); rule("U5-L3", "e", "x-", "one", 1)
rule("U5-L3", "m", "0-yellow-0", "one", 1); rule("U5-L3", "m", "0-yellow-1", "one", 1); rule("U5-L3", "m", "0-yellow-2", "one", 2, label={0: "To 1 d.p."}, why="rounds up into the ones and keeps the zero")
rule("U5-L3", "m", "1-yellow", "each"); rule("U5-L3", "m", "x-Round # to # decimal place.", "one", 1); rule("U5-L3", "m", "x-Round # to # decimal places.", "one", 2, why="carries and keeps zeros")
rule("U5-L3", "m", "x-", "one", 1)
rule("U5-L3", "h", "0-red-0", "each"); rule("U5-L3", "h", "0-red-1", "dep", d=0); rule("U5-L3", "h", "0-red-2", "one", 2, why="two conditions")
rule("U5-L3", "h", "1-red-0", "each"); D("U5-L3", "h", "1-red-1", "the justification (the upper bound) is the number in the question, so it could be copied"); rule("U5-L3", "h", "1-red-2", "each")
rule("U5-L3", "h", "x-x is", "one", 2, why="two conditions"); rule("U5-L3", "h", "x-Round", "one", 2, why="carries and keeps zeros"); rule("U5-L3", "h", "x-", "one", 1)
# ---- L4 estimation
rule("U5-L4", "e", "0-green-0", "last", 2); D("U5-L4", "e", "0-green-1", HINT); rule("U5-L4", "e", "0-green-2", "last", 2); D("U5-L4", "e", "1-green-0", HINT)
D("U5-L4", "e", "1-green-1", CHO); D("U5-L4", "e", "1-green-2", HINT); rule("U5-L4", "e", "x-", "one", 2)
rule("U5-L4", "m", "0-yellow-1", "drop", why=REPL); rule("U5-L4", "m", "0-yellow", "one", 2); rule("U5-L4", "m", "1-yellow-0", "one", 2); D("U5-L4", "m", "1-yellow-1", CALC); rule("U5-L4", "m", "1-yellow-2", "each", calc=True); rule("U5-L4", "m", "x-Estimate # × #.", "drop", why=REPL); rule("U5-L4", "m", "x-", "one", 2)
rule("U5-L4", "h", "0-red-0", "drop", why=REPL); rule("U5-L4", "h", "0-red-2", "drop", why=REPL); rule("U5-L4", "h", "0-red", "one", 2); rule("U5-L4", "h", "1-red-0", "drop", why=REPL)
D("U5-L4", "h", "1-red-1", "the right answer needs a calculator (replaced by an 'Is it sensible?' question with an estimate)"); D("U5-L4", "h", "1-red-2", CHO)
rule("U5-L4", "h", "x-Estimate # × # ÷ #.", "drop", why=REPL); rule("U5-L4", "h", "x-Estimate # × #.", "drop", why=REPL); rule("U5-L4", "h", "x-", "one", 2)
# ---- L5 significant figures
for s in ("0-green-0", "0-green-1", "0-green-2", "1-green-0", "1-green-1", "1-green-2"): D("U5-L5", "e", s, HINT)
rule("U5-L5", "e", "x-", "one", 1)
rule("U5-L5", "m", "0-yellow-0", "all", 2, why="the column is a three-option choice, so it only counts with the figure"); rule("U5-L5", "m", "0-yellow-1", "all", 2, why="the column is a three-option choice, so it only counts with the figure")
rule("U5-L5", "m", "0-yellow-2", "one", 1); rule("U5-L5", "m", "1-yellow", "each"); rule("U5-L5", "m", "x-", "one", 1)
rule("U5-L5", "h", "0-red-0", "one", 1); rule("U5-L5", "h", "0-red-1", "one", 1); D("U5-L5", "h", "0-red-2", YN); rule("U5-L5", "h", "1-red-0", "one", 1)
rule("U5-L5", "h", "1-red-1", "drop", why=REPL); rule("U5-L5", "h", "1-red-2", "one", 1)
rule("U5-L5", "h", "x-What is the value of the #st", "one", 1); rule("U5-L5", "h", "x-What is the value", "drop", why=REPL); rule("U5-L5", "h", "x-How many", "one", 1)
# ---- L6 rounding to significant figures
for s, w in (("0-green-0", HINT), ("0-green-1", HINT), ("0-green-2", HINT), ("1-green-0", HINT), ("1-green-1", HINT), ("1-green-2", YN)): D("U5-L6", "e", s, w)
rule("U5-L6", "e", "x-", "one", 1)
rule("U5-L6", "m", "0-yellow-0", "one", 1); rule("U5-L6", "m", "0-yellow-1", "one", 1); rule("U5-L6", "m", "0-yellow-2", "one", 2, why="carries and keeps the zero")
rule("U5-L6", "m", "1-yellow", "each"); rule("U5-L6", "m", "x-", "one", 1)
rule("U5-L6", "h", "0-red-0", "one", 1, q=[(r", and why\?", "?")]); rule("U5-L6", "h", "0-red-1", "each"); D("U5-L6", "h", "0-red-2", YN)
rule("U5-L6", "h", "1-red-0", "each"); rule("U5-L6", "h", "1-red-1", "dep", d=0); D("U5-L6", "h", "1-red-2", HINT)
rule("U5-L6", "h", "x-A crowd", "drop", why=REPL); rule("U5-L6", "h", "x-", "one", 1)
# ---- L7 estimating to check
for s, w in (("0-green-0", HINT), ("0-green-1", HINT), ("0-green-2", HINT), ("1-green-1", HINT), ("1-green-2", YN)): D("U5-L7", "e", s, w)
rule("U5-L7", "e", "1-green-0", "last", 2); rule("U5-L7", "e", "x-", "one", 1)
rule("U5-L7", "m", "0-yellow-0", "each"); rule("U5-L7", "m", "0-yellow-1", "each"); rule("U5-L7", "m", "0-yellow-2", "one", 1)
rule("U5-L7", "m", "1-yellow-0", "drop", why=REPL); rule("U5-L7", "m", "1-yellow-1", "one", 2); rule("U5-L7", "m", "1-yellow-2", "each", calc=True); rule("U5-L7", "m", "x-", "one", 2)
D("U5-L7", "h", "0-red-0", CHO); rule("U5-L7", "h", "0-red-1", "one", 2, why="two conditions, four options"); rule("U5-L7", "h", "0-red-2", "dep", d=1)
rule("U5-L7", "h", "1-red-0", "each", calc=True); rule("U5-L7", "h", "1-red-1", "dep", d=2); rule("U5-L7", "h", "1-red-2", "dep", d=1)
rule("U5-L7", "h", "x-Estimate # × # ÷ #.", "drop", why=REPL); rule("U5-L7", "h", "x-", "one", 2)
# ---- L8 problems
for s in ("0-green-0", "0-green-1", "0-green-2", "1-green-1"): D("U5-L8", "e", s, HINT)
rule("U5-L8", "e", "1-green-0", "one", 1); rule("U5-L8", "e", "1-green-2", "one", 1); rule("U5-L8", "e", "x-", "one", 2)
rule("U5-L8", "m", "0-yellow-0", "drop", why=REPL); rule("U5-L8", "m", "0-yellow-1", "drop", why=REPL); rule("U5-L8", "m", "0-yellow-2", "drop", why=REPL)
rule("U5-L8", "m", "1-yellow-0", "drop", why=REPL); D("U5-L8", "m", "1-yellow-1", YN); rule("U5-L8", "m", "1-yellow-2", "each", calc=True)
rule("U5-L8", "m", "x-", "drop", why=REPL)
rule("U5-L8", "h", "0-red-0", "dep", d=1); rule("U5-L8", "h", "0-red-1", "one", 2); rule("U5-L8", "h", "0-red-2", "dep", d=1)
rule("U5-L8", "h", "1-red-0", "one", 3, calc=True, why="area, 10% extra, divide, round up (needs 5.05 × 2.4 worked out exactly)"); rule("U5-L8", "h", "1-red-1", "drop", why=REPL); D("U5-L8", "h", "1-red-2", CHO)
rule("U5-L8", "h", "x-A room", "drop", why=REPL); rule("U5-L8", "h", "x-A wall # metres by # metres. One of the tins", "drop", why=REPL); rule("U5-L8", "h", "x-", "one", 3, calc=True, why="area, divide, round up (needs e.g. 6.7 × 2.8 worked out exactly)")


# ---- second review (J, 4 Dec): no question may carry part of the answer or a step; hard means more than one idea at once ----
GIVES = "the question carries part of the answer or a step (a claim one step from the answer, or the rounded numbers)"
OVR = []
def o(lid, lv, pre, act, m=None, **kw): OVR.append((lid, lv, pre, act, m, kw))
o("U5-L1", "h", "0-red-0", "drop", why=GIVES)                       # Leo: '£19.05 rounds to £20 because…'
o("U5-L2", "h", "0-red-1", "drop", why=GIVES)                       # 'which end is wrong: 250 or 350?'
o("U5-L2", "h", "1-red-1", "drop", why=GIVES)                       # Mia says the most is £750
o("U5-L4", "h", "0-red-1", "drop", why=GIVES)                       # Ava: 0.46 × 52 ≈ 0 × 50
o("U5-L5", "h", "0-red-1", "drop", why=GIVES)                       # Ava: its value is 4
o("U5-L5", "h", "1-red-2", "drop", why=GIVES)                       # 'you look at the 3rd s.f.'
o("U5-L6", "h", "0-red-0", "drop", why=GIVES)                       # Isla writes 0.5
o("U5-L8", "h", "0-red-1", "drop", why=GIVES)                       # Ava: 0 × 1 = 0
o("U5-L8", "h", "x-A wall is # metres by # metres. One of the tins", "drop", why=REPL)
EASYM = "one step: hard questions need more than one idea at once"
o("U5-L1", "h", "0-red-1", "each", mv="medium", why=EASYM); o("U5-L1", "h", "1-red-0", "each", mv="medium", why=EASYM); o("U5-L1", "h", "x-Round", "one", 2, mv="medium", why="carries into a new column")
o("U5-L2", "h", "0-red-0", "each", mv="medium", why=EASYM); o("U5-L2", "h", "1-red-0", "each", mv="medium", why=EASYM)
o("U5-L2", "h", "x-A length", "one", 1, mv="medium", why=EASYM); o("U5-L2", "h", "x-Something costs # to the nearest #. What is the least", "one", 1, mv="medium", why=EASYM)
o("U5-L2", "h", "x-Something costs # to the nearest #. What is the most", "one", 2, mv="medium", why="the most it could cost is in pence (…99)")
o("U5-L3", "h", "0-red-0", "each", mv="medium", why=EASYM); o("U5-L3", "h", "1-red-0", "each", mv="medium", why=EASYM); o("U5-L3", "h", "x-Round", "one", 2, mv="medium", why="carries and keeps zeros")
o("U5-L3", "h", "x-A length", "one", 1, mv="medium", why=EASYM); o("U5-L3", "h", "x-A mass", "one", 1, mv="medium", why=EASYM); o("U5-L3", "h", "x-x = ", "one", 1, mv="medium", why=EASYM)
o("U5-L4", "h", "x-Estimate # ÷ #.", "one", 2, mv="medium", why=EASYM)
o("U5-L5", "h", "0-red-0", "one", 1, mv="medium", why=EASYM); o("U5-L5", "h", "1-red-0", "one", 1, mv="medium", why=EASYM); o("U5-L5", "h", "x-", "one", 1, mv="medium", why=EASYM)
o("U5-L6", "h", "0-red-1", "each", q=[(r"\s*What do you notice\?", "")]); o("U5-L6", "h", "x-Round", "one", 1, mv="medium", why=EASYM); o("U5-L6", "h", "x-A number is", "one", 1, mv="medium", why=EASYM)
o("U5-L7", "h", "0-red-2", "dep", d=1, mv="medium", why="the calculator answer is close to the estimate, so it is one step")
# single-step rounding is basic fluency: easy, not medium
FLU = "one rounding step: basic fluency"
for pre in ("0-yellow-0", "0-yellow-1", "0-yellow-2", "1-yellow-0", "1-yellow-2", "x-Round"): o("U5-L1", "m", pre, "one", 1, mv="easy", why=FLU)
o("U5-L2", "m", "x-A mass", "one", 1, mv="easy", why=FLU); o("U5-L2", "m", "x-A length", "one", 1, mv="easy", why=FLU)
o("U5-L3", "m", "0-yellow-0", "one", 1, mv="easy", why=FLU); o("U5-L3", "m", "0-yellow-1", "one", 1, mv="easy", why=FLU); o("U5-L3", "m", "x-Round # to # decimal place.", "one", 1, mv="easy", why=FLU)
o("U5-L5", "m", "x-What is the", "one", 1, mv="easy", why=FLU)
o("U5-L6", "m", "0-yellow-0", "one", 1, mv="easy", why=FLU); o("U5-L6", "m", "0-yellow-1", "one", 1, mv="easy", why=FLU); o("U5-L6", "m", "x-Round # to # significant figure.", "one", 1, mv="easy", why=FLU)


# ================= Unit 6 Ratio review =================
DUP = "a near copy of one of the lesson's own question types"
# U6-L1 Parts and wholes
for lv in ("e", "m", "h"): o("U6-L1", lv, "x-", "drop", why=DUP)
o("U6-L1", "e", "0-green-0", "one", 1); o("U6-L1", "e", "0-green-1", "one", 1); o("U6-L1", "e", "0-green-2", "one", 1)
o("U6-L1", "e", "1-green-0", "last", 1, q=[(r"How many parts make the whole\? ", "")]); o("U6-L1", "e", "1-green-1", "one", 1); o("U6-L1", "e", "1-green-2", "one", 1)
o("U6-L1", "m", "0-yellow-0", "one", 1); o("U6-L1", "m", "0-yellow-1", "one", 2, why="find the other group, then write the ratio"); o("U6-L1", "m", "0-yellow-2", "each")
o("U6-L1", "m", "1-yellow-0", "each"); o("U6-L1", "m", "1-yellow-1", "one", 1); o("U6-L1", "m", "1-yellow-2", "one", 2, why="find the other part, then write the ratio")
o("U6-L1", "h", "0-red-0", "each", mv="medium", why="two short steps")
o("U6-L1", "h", "0-red-1", "drop", why=YN); o("U6-L1", "h", "0-red-2", "drop", why=GIVES)
o("U6-L1", "h", "1-red-0", "one", 1, mv="medium", why=EASYM); o("U6-L1", "h", "1-red-1", "each")
o("U6-L1", "h", "1-red-2", "drop", why=REPL)

# U6-L2 Equivalence
STRIP = lambda *xs: [(x, "") for x in xs]
o("U6-L2", "*", "x-", "drop", why=DUP)
o("U6-L2", "e", "0-green-0", "one", 1, q=STRIP(r" \(Both numbers are in the 2 times table\.\)")); o("U6-L2", "e", "0-green-1", "one", 1); o("U6-L2", "e", "0-green-2", "one", 1)
o("U6-L2", "e", "1-green-0", "each"); o("U6-L2", "e", "1-green-1", "one", 1); o("U6-L2", "e", "1-green-2", "one", 1, q=STRIP(r"Use the double number line\. "))
o("U6-L2", "m", "0-yellow-0", "one", 1); o("U6-L2", "m", "0-yellow-1", "one", 2, why="change the units, then simplify"); o("U6-L2", "m", "0-yellow-2", "one", 1)
o("U6-L2", "m", "1-yellow-0", "one", 1); o("U6-L2", "m", "1-yellow-1", "one", 1); o("U6-L2", "m", "1-yellow-2", "dep", d=0, why="the simplest form is the justification, and it isn't in the question")
o("U6-L2", "h", "0-red-0", "drop", why=CHO); o("U6-L2", "h", "0-red-1", "one", 2, why="make whole numbers, then simplify"); o("U6-L2", "h", "0-red-2", "one", 1, mv="medium", why=EASYM)
o("U6-L2", "h", "1-red-0", "drop", why=CHO); o("U6-L2", "h", "1-red-1", "drop", why=REPL); o("U6-L2", "h", "1-red-2", "drop", why="the same skill is tested in Lesson 3 (a difference between shares)")
# U6-L3 Sharing in a ratio
o("U6-L3", "*", "x-", "drop", why=DUP)
o("U6-L3", "e", "0-green-0", "drop", why="the same skill as sharing a total in a ratio (0-green-1)"); o("U6-L3", "e", "0-green-1", "all", 1); o("U6-L3", "e", "0-green-2", "all", 1)
o("U6-L3", "e", "1-green-0", "all", 1); o("U6-L3", "e", "1-green-1", "all", 1, q=STRIP(r" \(Angles on a line add to 180°\.\)")); o("U6-L3", "e", "1-green-2", "drop", why="the same skill as the largest angle in a triangle (1-yellow-0)")
o("U6-L3", "m", "0-yellow-0", "drop", why="the same skill as sharing a total in a ratio"); o("U6-L3", "m", "0-yellow-1", "one", 1); o("U6-L3", "m", "0-yellow-2", "drop", why="the same skill as a three-part share")
o("U6-L3", "m", "1-yellow-0", "one", 1); o("U6-L3", "m", "1-yellow-1", "all", 2, why="halve the perimeter, then share"); o("U6-L3", "m", "1-yellow-2", "one", 1)
o("U6-L3", "h", "0-red-0", "drop", why=REPL); o("U6-L3", "h", "0-red-1", "one", 2, why="find both colours, then the new red"); o("U6-L3", "h", "0-red-2", "drop", why="the same skill as a rectangle's sides (1-yellow-1)")
o("U6-L3", "h", "1-red-0", "drop", why=YN); o("U6-L3", "h", "1-red-1", "drop", why=REPL); o("U6-L3", "h", "1-red-2", "one", 2, why="needs the angle sum of a quadrilateral")
# U6-L4 Equal proportion
o("U6-L4", "*", "x-", "drop", why=DUP)
o("U6-L4", "e", "0-green-0", "one", 1, q=STRIP(r" \(Divide the litres by the minutes\.\)")); o("U6-L4", "e", "0-green-1", "all", 1); o("U6-L4", "e", "0-green-2", "all", 1)
o("U6-L4", "e", "1-green-0", "all", 1); o("U6-L4", "e", "1-green-1", "one", 1, q=[(r"^The line on the grid shows", "A line through the origin shows")]); o("U6-L4", "e", "1-green-2", "one", 1, q=STRIP(r" \(Rise ÷ run\.\)"))
o("U6-L4", "m", "0-yellow-0", "drop", why=REPL); o("U6-L4", "m", "0-yellow-1", "one", 2, why="find the rate, then divide"); o("U6-L4", "m", "0-yellow-2", "drop", why=CHO)
o("U6-L4", "m", "1-yellow-0", "one", 1); o("U6-L4", "m", "1-yellow-1", "drop", why=YN); o("U6-L4", "m", "1-yellow-2", "each")
o("U6-L4", "h", "0-red-0", "drop", why=REPL); o("U6-L4", "h", "0-red-1", "each"); o("U6-L4", "h", "0-red-2", "drop", why=YN)
o("U6-L4", "h", "1-red-0", "drop", why=CHO); o("U6-L4", "h", "1-red-1", "each"); o("U6-L4", "h", "1-red-2", "dep", d=2, why="the two costs are the justification for 'not in equal proportion'")

# ================= Unit 7 Real-life graphs =================
# U7-L1 Representing linear relationships
o("U7-L1", "e", "x-", "one", 1)
o("U7-L1", "*", "x-", "drop", why=DUP)
o("U7-L1", "e", "0-green-0", "drop", why="a four-box table: the same skill as the taxi cost question"); o("U7-L1", "e", "0-green-1", "all", 1); o("U7-L1", "e", "0-green-2", "one", 1)
o("U7-L1", "e", "1-green-0", "one", 1, q=STRIP(r" \(Where does it meet the y-axis\?\)")); o("U7-L1", "e", "1-green-1", "one", 1); o("U7-L1", "e", "1-green-2", "drop", why="the same skill as reading the cost graph (0-green-2)")
o("U7-L1", "m", "0-yellow-0", "drop", why="the same skill as the taxi cost question"); o("U7-L1", "m", "0-yellow-1", "drop", why=CHO)
o("U7-L1", "m", "1-yellow-0", "each"); o("U7-L1", "m", "1-yellow-1", "drop", why=REPL); o("U7-L1", "m", "1-yellow-2", "drop", why=CHO)
o("U7-L1", "h", "0-red-0", "drop", why="the same skill as hours for a budget"); o("U7-L1", "h", "0-red-1", "drop", why="the same skill as the fixed charge and rate from a graph")
o("U7-L1", "h", "0-red-2", "one", 2, why="two rules made equal"); o("U7-L1", "h", "1-red-0", "drop", why="the same skill as 0-red-2")
o("U7-L1", "h", "1-red-1", "one", 2, why="pounds and pence, then two rules made equal"); o("U7-L1", "h", "1-red-2", "one", 2, why="two rules that go down, made equal")

# U7-L2 Piecewise relationships (1)
o("U7-L2", "*", "x-", "drop", why=DUP)
o("U7-L2", "e", "0-green-0", "drop", why="part of the two-section question (0-green-1)"); o("U7-L2", "e", "0-green-1", "one", 1); o("U7-L2", "e", "0-green-2", "each")
o("U7-L2", "e", "1-green-0", "one", 1); o("U7-L2", "e", "1-green-1", "drop", why="part of the section rate question (1-green-2)"); o("U7-L2", "e", "1-green-2", "one", 1)
o("U7-L2", "m", "0-yellow-0", "each"); o("U7-L2", "m", "0-yellow-1", "one", 1); o("U7-L2", "m", "0-yellow-2", "drop", why="the same skill as the two-section question")
o("U7-L2", "m", "1-yellow-0", "each"); o("U7-L2", "m", "1-yellow-1", "each"); o("U7-L2", "m", "1-yellow-2", "one", 1)
o("U7-L2", "h", "0-red-0", "drop", why=REPL); o("U7-L2", "h", "0-red-1", "one", 2, why="included minutes, then pence and pounds"); o("U7-L2", "h", "0-red-2", "drop", why="the same skill as the stepped 'how long to reach' question")
o("U7-L2", "h", "1-red-0", "one", 2, why="find the section, then work on from its corner"); o("U7-L2", "h", "1-red-1", "all", 2, why="the choice only counts with the difference in rates"); o("U7-L2", "h", "1-red-2", "each")

# U7-L3 Piecewise relationships (2)
o("U7-L3", "*", "x-", "drop", why=DUP)
o("U7-L3", "e", "0-green-0", "one", 1); o("U7-L3", "e", "0-green-1", "one", 1); o("U7-L3", "e", "0-green-2", "all", 2, why="fill, wait and drain: the corners only count together")
o("U7-L3", "e", "1-green-0", "one", 1, q=STRIP(r" \(It's flat\.\)")); o("U7-L3", "e", "1-green-1", "drop", why="part of the falling-section rate question (1-green-2)"); o("U7-L3", "e", "1-green-2", "one", 1)
o("U7-L3", "m", "0-yellow-0", "drop", why="the same skill as draining for a time (0-green-0)"); o("U7-L3", "m", "0-yellow-1", "one", 1); o("U7-L3", "m", "0-yellow-2", "drop", why="the same skill as the battery question")
o("U7-L3", "m", "1-yellow-0", "drop", why="the same skill as the falling-section rate (1-green-2)"); o("U7-L3", "m", "1-yellow-1", "each"); o("U7-L3", "m", "1-yellow-2", "drop", why=CHO)
o("U7-L3", "h", "0-red-0", "one", 2, why="what's left after the first section, then the time at the new rate"); o("U7-L3", "h", "0-red-1", "one", 2, why="combine the two rates first"); o("U7-L3", "h", "0-red-2", "drop", why="the same skill as the two-section draining question")
o("U7-L3", "h", "1-red-0", "drop", why="the same skill as the falling-section rate (1-green-2)"); o("U7-L3", "h", "1-red-1", "one", 2, why="two times from two rates, then the difference"); o("U7-L3", "h", "1-red-2", "one", 2, why="work back from the rate to where the graph meets the x-axis")

# U7-L4 Sketching (most of its activity questions are choices, so the test uses its number questions and new stepped and justify ones)
o("U7-L4", "*", "x-", "drop", why=DUP)
o("U7-L4", "e", "0-green-0", "drop", why=CHO); o("U7-L4", "e", "0-green-1", "drop", why=CHO); o("U7-L4", "e", "0-green-2", "one", 1)
o("U7-L4", "e", "1-green-0", "drop", why=CHO); o("U7-L4", "e", "1-green-1", "drop", why=CHO); o("U7-L4", "e", "1-green-2", "drop", why=CHO)
o("U7-L4", "m", "0-yellow-0", "each"); o("U7-L4", "m", "0-yellow-1", "dep", d=2, why="the two rates justify which cylinder is wider"); o("U7-L4", "m", "0-yellow-2", "drop", why=CHO)
o("U7-L4", "m", "1-yellow-0", "drop", why="the shape is a choice that can be guessed, and the height is only a sum"); o("U7-L4", "m", "1-yellow-1", "each"); o("U7-L4", "m", "1-yellow-2", "drop", why=CHO)
o("U7-L4", "h", "0-red-0", "all", 2, why="rate ÷ cross-section for each part"); o("U7-L4", "h", "0-red-1", "drop", why=REPL); o("U7-L4", "h", "0-red-2", "drop", why="the same skill as the average rate question (0-green-2)")
o("U7-L4", "h", "1-red-0", "drop", why=CHO); o("U7-L4", "h", "1-red-1", "drop", why="the first hour's number is in the question; replaced by a justify question"); o("U7-L4", "h", "1-red-2", "dep", d=1, why="the height in A justifies which is higher")

# U7-L5 Speed as a rate
o("U7-L5", "*", "x-", "drop", why=DUP)
o("U7-L5", "e", "0-green-0", "one", 1); o("U7-L5", "e", "0-green-1", "one", 1); o("U7-L5", "e", "0-green-2", "one", 1)
o("U7-L5", "e", "1-green-0", "one", 1); o("U7-L5", "e", "1-green-1", "drop", why="the same skill as speed from a distance and a time (0-green-0)"); o("U7-L5", "e", "1-green-2", "dep", d=1, q=[(r"^Change \d+ m/s into km/h\. ", "")], why="the speed in km/h justifies which is faster")
o("U7-L5", "m", "0-yellow-0", "drop", why="the same skill as 0-green-0, in m/s"); o("U7-L5", "m", "0-yellow-1", "one", 2, why="change minutes into a fraction of an hour first"); o("U7-L5", "m", "0-yellow-2", "one", 2, why="minutes for 1 km, then for the whole distance")
o("U7-L5", "m", "1-yellow-0", "one", 1); o("U7-L5", "m", "1-yellow-1", "one", 1); o("U7-L5", "m", "1-yellow-2", "drop", why="replaced by a justify question (j-U7L5-line)")
o("U7-L5", "h", "0-red-0", "one", 2, why="minutes that are not a simple fraction of an hour"); o("U7-L5", "h", "0-red-1", "one", 2, why="hours and minutes together"); o("U7-L5", "h", "0-red-2", "one", 2, why="km into m and minutes into seconds")
o("U7-L5", "h", "1-red-0", "drop", why="replaced by a justify question (j-U7L5-compare)"); o("U7-L5", "h", "1-red-1", "one", 2, why="km/h into metres each second"); o("U7-L5", "h", "1-red-2", "dep", d=1, why="the speed in mph justifies over or under the limit")

# U7-L6 Distance-time graphs
o("U7-L6", "*", "x-", "drop", why=DUP)
o("U7-L6", "e", "0-green-0", "one", 1); o("U7-L6", "e", "0-green-1", "drop", why="the same skill as Lesson 5's speed from a graph"); o("U7-L6", "e", "0-green-2", "last", 1, q=[(r"What is happening, and for how many hours\?", "For how many hours is the traveller stopped?")])
o("U7-L6", "m", "0-yellow-0", "each"); o("U7-L6", "m", "0-yellow-1", "each"); o("U7-L6", "m", "0-yellow-2", "dep", d=0, why="the speed justifies which section is fastest")
o("U7-L6", "h", "0-red-0", "all", 2, why="two journeys: when and where they meet"); o("U7-L6", "h", "0-red-1", "one", 2, why="minutes on the axis, km/h in the answer"); o("U7-L6", "h", "0-red-2", "drop", why="the same skill as 0-yellow-1")
o("U7-L6", "e", "1-green-0", "drop", why="the same skill as the average speed from the graph (1-green-1)"); o("U7-L6", "e", "1-green-1", "last", 1, q=[(r"What is the total distance, the total time, and the average speed\?", "What is the average speed, in km/h?")]); o("U7-L6", "e", "1-green-2", "one", 1)
o("U7-L6", "m", "1-yellow-0", "last", 2, q=[(r"How many hours does each part take\? ", "")], why="the time for each part, then total ÷ total"); o("U7-L6", "m", "1-yellow-1", "one", 2, why="add distances and minutes, then km/h"); o("U7-L6", "m", "1-yellow-2", "one", 1)
o("U7-L6", "h", "1-red-0", "drop", why="the same skill as 1-yellow-0"); o("U7-L6", "h", "1-red-1", "one", 2, why="work back from an average"); o("U7-L6", "h", "1-red-2", "one", 2, why="the time allowed, then the time left")

# U7-L7 Displacement-time graphs (1)
o("U7-L7", "*", "x-", "drop", why=DUP)
o("U7-L7", "e", "0-green-0", "one", 1); o("U7-L7", "e", "0-green-1", "drop", why="the same skill as Lesson 6's stop question"); o("U7-L7", "e", "0-green-2", "one", 1)
o("U7-L7", "e", "1-green-0", "one", 1); o("U7-L7", "e", "1-green-1", "all", 1, why="distance travelled and displacement only count together"); o("U7-L7", "e", "1-green-2", "drop", why="the same skill as Lesson 6's average speed")
o("U7-L7", "m", "0-yellow-0", "all", 2, why="out, the stop, and the time home"); o("U7-L7", "m", "0-yellow-1", "one", 2, why="find the section, then how far through it"); o("U7-L7", "m", "0-yellow-2", "each")
o("U7-L7", "m", "1-yellow-0", "each"); o("U7-L7", "m", "1-yellow-1", "last", 2, q=[(r"Find the distance travelled and the average speed\.", "Find the average speed for the whole journey.")], why="distance travelled, not displacement"); o("U7-L7", "m", "1-yellow-2", "drop", why="the same skill as 1-yellow-0")
o("U7-L7", "h", "0-red-0", "one", 2, why="time out, the wait, and time back"); o("U7-L7", "h", "0-red-1", "one", 2, why="two speeds and one total time"); o("U7-L7", "h", "0-red-2", "drop", why="the same skill as 0-yellow-2")
o("U7-L7", "h", "1-red-0", "last", 2, q=[(r"How long does the whole run take\? ", "")], why="the distance out, the time back, then total ÷ total"); o("U7-L7", "h", "1-red-1", "one", 2, why="the time each way, then total ÷ total"); o("U7-L7", "h", "1-red-2", "one", 2, why="work back from an average speed")

# U7-L8 Displacement-time graphs (2)
o("U7-L8", "*", "x-", "drop", why=DUP)
o("U7-L8", "e", "0-green-0", "one", 1); o("U7-L8", "e", "0-green-1", "one", 1); o("U7-L8", "e", "0-green-2", "one", 1)
o("U7-L8", "e", "1-green-0", "drop", why="the same skill as Lesson 5's distance = speed × time"); o("U7-L8", "e", "1-green-1", "all", 1, why="distance and displacement only count together"); o("U7-L8", "e", "1-green-2", "drop", why=CHO)
o("U7-L8", "m", "0-yellow-0", "each"); o("U7-L8", "m", "0-yellow-1", "each"); o("U7-L8", "m", "0-yellow-2", "drop", why="the displacement is the diameter given in the question")
o("U7-L8", "m", "1-yellow-0", "drop", why="the same skill as 0-green-1"); o("U7-L8", "m", "1-yellow-1", "each"); o("U7-L8", "m", "1-yellow-2", "drop", why="the same skill as Lesson 5's speed from a graph")
o("U7-L8", "h", "0-red-0", "all", 2, why="both corners one side from the start"); o("U7-L8", "h", "0-red-1", "drop", why="the same skill as 1-yellow-1"); o("U7-L8", "h", "0-red-2", "drop", why=CHO)
o("U7-L8", "h", "1-red-0", "each"); o("U7-L8", "h", "1-red-1", "drop", why="replaced by a version that can be stepped or plain"); o("U7-L8", "h", "1-red-2", "each")

# ================= Unit 8 Direct and inverse proportion =================
# U8-L1 Multiplicative relationships
o("U8-L1", "*", "x-", "drop", why=DUP)
o("U8-L1", "e", "0-green-0", "each"); o("U8-L1", "e", "0-green-1", "one", 1); o("U8-L1", "e", "0-green-2", "drop", why=CHO)
o("U8-L1", "e", "1-green-0", "drop", why=HINT); o("U8-L1", "e", "1-green-1", "one", 1); o("U8-L1", "e", "1-green-2", "one", 1)
o("U8-L1", "m", "0-yellow-0", "drop", why=REPL); o("U8-L1", "m", "0-yellow-1", "each"); o("U8-L1", "m", "0-yellow-2", "drop", why=CHO)
o("U8-L1", "m", "1-yellow-0", "drop", why=CHO); o("U8-L1", "m", "1-yellow-1", "each"); o("U8-L1", "m", "1-yellow-2", "drop", why="the same skill as 1-yellow-1")
o("U8-L1", "h", "0-red-0", "one", 2, mv="medium", why="find the scale factor from one part"); o("U8-L1", "h", "0-red-1", "each"); o("U8-L1", "h", "0-red-2", "one", 2, why="add, then simplify")
o("U8-L1", "h", "1-red-0", "drop", why=REPL); o("U8-L1", "h", "1-red-1", "each"); o("U8-L1", "h", "1-red-2", "dep", d=0, why="the two areas justify which is proportional")

# U8-L2 Introduction to conversion
o("U8-L2", "*", "x-", "drop", why=DUP)
o("U8-L2", "e", "0-green-0", "drop", why="the same skill as Lesson 1's constant from a table"); o("U8-L2", "e", "0-green-1", "one", 1); o("U8-L2", "e", "0-green-2", "drop", why=CHO)
o("U8-L2", "e", "1-green-0", "one", 1); o("U8-L2", "e", "1-green-1", "one", 1); o("U8-L2", "e", "1-green-2", "drop", why="the same skill as Lesson 1's ratio table")
o("U8-L2", "m", "0-yellow-0", "each"); o("U8-L2", "m", "0-yellow-1", "each"); o("U8-L2", "m", "0-yellow-2", "drop", why="the same skill as 0-yellow-1")
o("U8-L2", "m", "1-yellow-0", "each"); o("U8-L2", "m", "1-yellow-1", "each"); o("U8-L2", "m", "1-yellow-2", "drop", why="the same skill as 0-yellow-1")
o("U8-L2", "h", "0-red-0", "each"); o("U8-L2", "h", "0-red-1", "drop", why="the same skill as 0-yellow-1"); o("U8-L2", "h", "0-red-2", "each")
o("U8-L2", "h", "1-red-0", "each"); o("U8-L2", "h", "1-red-1", "dep", d=1, why="the mass in kg justifies over or not"); o("U8-L2", "h", "1-red-2", "each")

# U8-L3 Direct proportion in the Cartesian plane
o("U8-L3", "*", "x-", "drop", why=DUP)
o("U8-L3", "e", "0-green-0", "one", 1); o("U8-L3", "e", "0-green-1", "drop", why=HINT); o("U8-L3", "e", "0-green-2", "drop", why=CHO)
o("U8-L3", "e", "1-green-0", "one", 1); o("U8-L3", "e", "1-green-1", "drop", why="the same skill as Lesson 2's conversions"); o("U8-L3", "e", "1-green-2", "drop", why="the same skill as reading the conversion graph")
o("U8-L3", "m", "0-yellow-0", "drop", why="the same skill as Lesson 1's constant questions"); o("U8-L3", "m", "0-yellow-1", "one", 1); o("U8-L3", "m", "0-yellow-2", "last", 1, q=[(r"Is the cost directly proportional to the miles\? ", "")])
o("U8-L3", "m", "1-yellow-0", "drop", why="the same skill as Lesson 2's conversions both ways"); o("U8-L3", "m", "1-yellow-1", "one", 1); o("U8-L3", "m", "1-yellow-2", "dep", d=0, why="the distance in km justifies which is further")
o("U8-L3", "h", "0-red-0", "drop", why=CHO); o("U8-L3", "h", "0-red-1", "last", 2, q=[(r"Does it pass through \(\d+, \d+\)\? ", "")], why="a constant that isn't a whole number"); o("U8-L3", "h", "0-red-2", "last", 2, why="choose the graph through the origin, then use it")
o("U8-L3", "h", "1-red-0", "each"); o("U8-L3", "h", "1-red-1", "one", 2, why="two conversions in a row"); o("U8-L3", "h", "1-red-2", "last", 2, q=[(r"Is it direct proportion\? ", "")], why="a straight line that isn't direct proportion")

# U8-L4 Gradient and the constant of proportionality
o("U8-L4", "*", "x-", "drop", why=DUP)
o("U8-L4", "e", "0-green-0", "one", 1); o("U8-L4", "e", "0-green-1", "drop", why="the same skill as Lesson 1's y = kx"); o("U8-L4", "e", "0-green-2", "drop", why=CHO)
o("U8-L4", "e", "1-green-0", "drop", why="the same skill as Lesson 2's conversions"); o("U8-L4", "e", "1-green-1", "drop", why="the same skill as Lesson 2's conversions"); o("U8-L4", "e", "1-green-2", "one", 1)
o("U8-L4", "m", "0-yellow-0", "drop", why="the same skill as Lesson 3's line through the origin"); o("U8-L4", "m", "0-yellow-1", "each"); o("U8-L4", "m", "0-yellow-2", "dep", d=0, why="the gradient justifies which line is steeper")
o("U8-L4", "m", "1-yellow-0", "each"); o("U8-L4", "m", "1-yellow-1", "each"); o("U8-L4", "m", "1-yellow-2", "drop", why="the same skill as 1-yellow-0")
o("U8-L4", "h", "0-red-0", "last", 2, q=[(r"Does it pass through \(\d+, \d+\)\? ", "")], why="a decimal gradient, used backwards"); o("U8-L4", "h", "0-red-1", "one", 2, why="two gradients at the same x"); o("U8-L4", "h", "0-red-2", "one", 2, why="find a gradient, scale it, then use it")
o("U8-L4", "h", "1-red-0", "each"); o("U8-L4", "h", "1-red-1", "one", 2, why="swap the axes: the reciprocal gradient"); o("U8-L4", "h", "1-red-2", "each")

# U8-L5 Unitary method
o("U8-L5", "*", "x-", "drop", why=DUP)
o("U8-L5", "e", "0-green-0", "one", 1); o("U8-L5", "e", "0-green-1", "drop", why="the same skill as Lesson 1's multiplying up"); o("U8-L5", "e", "0-green-2", "drop", why="the same skill as 0-yellow-0")
o("U8-L5", "e", "1-green-0", "one", 1); o("U8-L5", "e", "1-green-1", "one", 1); o("U8-L5", "e", "1-green-2", "drop", why="the same skill as 1-green-0")
o("U8-L5", "m", "0-yellow-0", "each"); o("U8-L5", "m", "0-yellow-1", "drop", why="the same skill as 0-yellow-0"); o("U8-L5", "m", "0-yellow-2", "dep", d=1, why="the cost of one can justifies the choice")
o("U8-L5", "m", "1-yellow-0", "each"); o("U8-L5", "m", "1-yellow-1", "each"); o("U8-L5", "m", "1-yellow-2", "one", 1)
o("U8-L5", "h", "0-red-0", "each"); o("U8-L5", "h", "0-red-1", "one", 2, why="rate per litre, then scale"); o("U8-L5", "h", "0-red-2", "each")
o("U8-L5", "h", "1-red-0", "drop", why="the same skill as 1-yellow-0"); o("U8-L5", "h", "1-red-1", "one", 2, why="a fraction constant used backwards"); o("U8-L5", "h", "1-red-2", "each")

# U8-L6 Non-integer constants and reciprocals
o("U8-L6", "*", "x-", "drop", why=DUP)
o("U8-L6", "e", "0-green-0", "one", 1); o("U8-L6", "e", "0-green-1", "one", 1); o("U8-L6", "e", "0-green-2", "drop", why="the same skill as 0-yellow-1")
o("U8-L6", "e", "1-green-0", "drop", why="the same skill as 1-green-1"); o("U8-L6", "e", "1-green-1", "one", 1); o("U8-L6", "e", "1-green-2", "drop", why="the same skill as 1-yellow-1")
o("U8-L6", "m", "0-yellow-0", "each"); o("U8-L6", "m", "0-yellow-1", "each"); o("U8-L6", "m", "0-yellow-2", "one", 1)
o("U8-L6", "m", "1-yellow-0", "one", 1); o("U8-L6", "m", "1-yellow-1", "each"); o("U8-L6", "m", "1-yellow-2", "drop", why="the same skill as 1-red-0")
o("U8-L6", "h", "0-red-0", "each"); o("U8-L6", "h", "0-red-1", "each"); o("U8-L6", "h", "0-red-2", "dep", d=1, why="the costs per kg justify the choice")
o("U8-L6", "h", "1-red-0", "each"); o("U8-L6", "h", "1-red-1", "drop", why="a 4-way choice the number can't justify"); o("U8-L6", "h", "1-red-2", "each")

# U8-L7 Inverse proportion (1)
o("U8-L7", "*", "x-", "drop", why=DUP)
o("U8-L7", "e", "0-green-0", "one", 1); o("U8-L7", "e", "0-green-1", "drop", why="the same skill as 0-green-0"); o("U8-L7", "e", "0-green-2", "drop", why="the same skill as 0-green-0")
o("U8-L7", "e", "1-green-0", "drop", why="the same skill as 1-green-1"); o("U8-L7", "e", "1-green-1", "dep", d=1, why="the product justifies the choice"); o("U8-L7", "e", "1-green-2", "dep", d=1, why="the product or quotient justifies the choice")
o("U8-L7", "m", "0-yellow-0", "each"); o("U8-L7", "m", "0-yellow-1", "drop", why="the same skill as 0-yellow-0"); o("U8-L7", "m", "0-yellow-2", "drop", why="the same skill as 0-yellow-0")
o("U8-L7", "m", "1-yellow-0", "each"); o("U8-L7", "m", "1-yellow-1", "dep", d=1, why="the missing value shows the type was used"); o("U8-L7", "m", "1-yellow-2", "dep", d=1, why="the missing value shows the type was used")
o("U8-L7", "h", "0-red-0", "each"); o("U8-L7", "h", "0-red-1", "one", 2, why="scale the width, so divide the length"); o("U8-L7", "h", "0-red-2", "drop", why="the same skill as 0-red-0")
o("U8-L7", "h", "1-red-0", "drop", why="the same skill as 1-yellow-0"); o("U8-L7", "h", "1-red-1", "dep", d=1, why="the product shows why it is neither"); o("U8-L7", "h", "1-red-2", "drop", why=YN)

# U8-L8 Inverse proportion (2)
o("U8-L8", "*", "x-", "drop", why=DUP)
o("U8-L8", "e", "0-green-0", "drop", why="the same skill as Lesson 7's product"); o("U8-L8", "e", "0-green-1", "drop", why="the same skill as 0-yellow-0"); o("U8-L8", "e", "0-green-2", "one", 1)
o("U8-L8", "e", "1-green-0", "one", 1); o("U8-L8", "e", "1-green-1", "one", 1); o("U8-L8", "e", "1-green-2", "drop", why="the same skill as 1-yellow-0")
o("U8-L8", "m", "0-yellow-0", "one", 1); o("U8-L8", "m", "0-yellow-1", "one", 2, why="distance first, then time"); o("U8-L8", "m", "0-yellow-2", "each")
o("U8-L8", "m", "1-yellow-0", "one", 1); o("U8-L8", "m", "1-yellow-1", "each"); o("U8-L8", "m", "1-yellow-2", "drop", why="the same skill as 1-red-1")
o("U8-L8", "h", "0-red-0", "each"); o("U8-L8", "h", "0-red-1", "drop", why="the same skill as 0-yellow-1"); o("U8-L8", "h", "0-red-2", "one", 2, why="the new total of dogs, then the product")
o("U8-L8", "h", "1-red-0", "drop", why="the same skill as 1-yellow-1"); o("U8-L8", "h", "1-red-1", "each"); o("U8-L8", "h", "1-red-2", "one", 2, why="person-days, then divide by the days")

# U8-L9 Direct and inverse proportion
o("U8-L9", "*", "x-", "drop", why=DUP)
o("U8-L9", "e", "0-green-0", "drop", why="the same skill as Lesson 7's direct-or-inverse tables"); o("U8-L9", "e", "0-green-1", "drop", why="the same skill as Lesson 7's direct-or-inverse tables"); o("U8-L9", "e", "0-green-2", "drop", why="the same skill as Lesson 7's graphs")
o("U8-L9", "e", "1-green-0", "one", 1); o("U8-L9", "e", "1-green-1", "drop", why="the same skill as Lesson 7's product"); o("U8-L9", "e", "1-green-2", "each")
o("U8-L9", "m", "0-yellow-0", "dep", d=1, why="the constant shows the type was understood"); o("U8-L9", "m", "0-yellow-1", "drop", why="the same skill as 0-yellow-0"); o("U8-L9", "m", "0-yellow-2", "dep", d=1, why="the next value shows the pattern was understood")
o("U8-L9", "m", "1-yellow-0", "each"); o("U8-L9", "m", "1-yellow-1", "each"); o("U8-L9", "m", "1-yellow-2", "drop", why="the same skill as Lesson 5's unitary method")
o("U8-L9", "h", "0-red-0", "drop", why="the same skill as Lesson 7's direct-or-inverse tables"); o("U8-L9", "h", "0-red-1", "dep", d=1, why="the constant justifies the type"); o("U8-L9", "h", "0-red-2", "dep", d=1, why="the corrected value justifies 'neither'")
o("U8-L9", "h", "1-red-0", "each"); o("U8-L9", "h", "1-red-1", "drop", why="the same skill as Lesson 8's taps"); o("U8-L9", "h", "1-red-2", "dep", d=1, why="the missing value shows the type was used")

# U8-L10 Generalising proportion
o("U8-L10", "*", "x-", "drop", why=DUP)
o("U8-L10", "e", "0-green-0", "drop", why="the same skill as Lesson 9's direct constant"); o("U8-L10", "e", "0-green-1", "drop", why="the same skill as Lesson 9's inverse constant"); o("U8-L10", "e", "0-green-2", "dep", d=1, why="k shows the form was chosen correctly")
o("U8-L10", "e", "1-green-0", "dep", d=1, why="the value shows the equation was used"); o("U8-L10", "e", "1-green-1", "drop", why="the same skill as 1-green-0"); o("U8-L10", "e", "1-green-2", "drop", why="the same skill as Lesson 7's graphs")
o("U8-L10", "m", "0-yellow-0", "drop", why="the same skill as Lesson 9's stepped direct question"); o("U8-L10", "m", "0-yellow-1", "drop", why="the same skill as Lesson 9's stepped inverse question"); o("U8-L10", "m", "0-yellow-2", "drop", why="the same skill as 0-green-2")
o("U8-L10", "m", "1-yellow-0", "dep", d=1, why="the value shows the equation was used"); o("U8-L10", "m", "1-yellow-1", "each"); o("U8-L10", "m", "1-yellow-2", "one", 1)
o("U8-L10", "h", "0-red-0", "each"); o("U8-L10", "h", "0-red-1", "each"); o("U8-L10", "h", "0-red-2", "drop", why="the same skill as 0-red-0")
o("U8-L10", "h", "1-red-0", "one", 2, why="solve with a decimal"); o("U8-L10", "h", "1-red-1", "one", 2, why="classify four equations"); o("U8-L10", "h", "1-red-2", "each")

# U8-L11 Speed, distance and time
o("U8-L11", "*", "x-", "drop", why=DUP)
o("U8-L11", "e", "0-green-0", "one", 1); o("U8-L11", "e", "0-green-1", "dep", d=1, why="the constant shows why it is direct"); o("U8-L11", "e", "0-green-2", "drop", why="the same skill as Lesson 4's gradient")
o("U8-L11", "e", "1-green-0", "one", 1); o("U8-L11", "e", "1-green-1", "one", 1); o("U8-L11", "e", "1-green-2", "drop", why="the same skill as 0-green-0")
o("U8-L11", "m", "0-yellow-0", "drop", why="the same skill as 0-green-0"); o("U8-L11", "m", "0-yellow-1", "drop", why="the same skill as Lesson 8's speed and time"); o("U8-L11", "m", "0-yellow-2", "dep", d=1, why="the distance shows why it is direct")
o("U8-L11", "m", "1-yellow-0", "one", 1); o("U8-L11", "m", "1-yellow-1", "each"); o("U8-L11", "m", "1-yellow-2", "one", 2, why="minutes into hours, then divide")
o("U8-L11", "h", "0-red-0", "dep", d=1, why="the constant justifies 'inverse'"); o("U8-L11", "h", "0-red-1", "each"); o("U8-L11", "h", "0-red-2", "one", 2, why="the distance first, then the speed")
o("U8-L11", "h", "1-red-0", "each"); o("U8-L11", "h", "1-red-1", "each"); o("U8-L11", "h", "1-red-2", "dep", d=1, why="the difference shows who is faster")

# U8-L12 Percentage change with speed, distance and time
o("U8-L12", "*", "x-", "drop", why=DUP)
o("U8-L12", "e", "0-green-0", "one", 1); o("U8-L12", "e", "0-green-1", "drop", why="the same skill as 0-green-0"); o("U8-L12", "e", "0-green-2", "one", 1)
o("U8-L12", "e", "1-green-0", "one", 1); o("U8-L12", "e", "1-green-1", "drop", why="the same skill as 1-yellow-0"); o("U8-L12", "e", "1-green-2", "drop", why="the same skill as Lesson 8's speed and time")
o("U8-L12", "m", "0-yellow-0", "each"); o("U8-L12", "m", "0-yellow-1", "drop", why="the same skill as 0-yellow-0"); o("U8-L12", "m", "0-yellow-2", "each")
o("U8-L12", "m", "1-yellow-0", "one", 1); o("U8-L12", "m", "1-yellow-1", "one", 2, why="the reciprocal, then compare with 100%"); o("U8-L12", "m", "1-yellow-2", "drop", why="the same skill as 1-yellow-1")
o("U8-L12", "h", "0-red-0", "each"); o("U8-L12", "h", "0-red-1", "drop", why="needs decimal × decimal"); o("U8-L12", "h", "0-red-2", "one", 2, why="the distance multiplier gives the speed change")
o("U8-L12", "h", "1-red-0", "one", 2, why="time multiplier, then its reciprocal"); o("U8-L12", "h", "1-red-1", "one", 2, why="hours to minutes, then the reciprocal"); o("U8-L12", "h", "1-red-2", "drop", why="a rounded answer")

# ================= Unit 9 Univariate data =================
# U9-L1 Types of data
o("U9-L1", "*", "x-", "drop", why=DUP)
o("U9-L1", "e", "0-green-0", "drop", why=CHO); o("U9-L1", "e", "0-green-1", "drop", why=CHO); o("U9-L1", "e", "0-green-2", "one", 1)
o("U9-L1", "e", "1-green-0", "drop", why=CHO); o("U9-L1", "e", "1-green-1", "drop", why=CHO); o("U9-L1", "e", "1-green-2", "one", 1)
o("U9-L1", "m", "0-yellow-0", "drop", why=CHO); o("U9-L1", "m", "0-yellow-1", "drop", why=CHO); o("U9-L1", "m", "0-yellow-2", "each")
o("U9-L1", "m", "1-yellow-0", "drop", why=CHO); o("U9-L1", "m", "1-yellow-1", "drop", why=CHO); o("U9-L1", "m", "1-yellow-2", "drop", why="the same skill as the easy missing-box question")
o("U9-L1", "h", "0-red-0", "dep", d=1, why="the count of amounts shows why it is discrete"); o("U9-L1", "h", "0-red-1", "drop", why=CHO); o("U9-L1", "h", "0-red-2", "drop", why=CHO)
o("U9-L1", "h", "1-red-0", "drop", why=YN); o("U9-L1", "h", "1-red-1", "drop", why=CHO); o("U9-L1", "h", "1-red-2", "drop", why=CHO)

# U9-L2 Data collection
o("U9-L2", "*", "x-", "drop", why=DUP)
o("U9-L2", "e", "0-green-0", "one", 1); o("U9-L2", "e", "0-green-1", "drop", why="the same skill as 0-green-0"); o("U9-L2", "e", "0-green-2", "one", 1)
o("U9-L2", "e", "1-green-0", "drop", why=CHO); o("U9-L2", "e", "1-green-1", "one", 1); o("U9-L2", "e", "1-green-2", "one", 1)
o("U9-L2", "m", "0-yellow-0", "each"); o("U9-L2", "m", "0-yellow-1", "one", 1); o("U9-L2", "m", "0-yellow-2", "one", 2, why="work out blue and green, then add")
o("U9-L2", "m", "1-yellow-0", "one", 1); o("U9-L2", "m", "1-yellow-1", "drop", why="the same skill as 1-green-2"); o("U9-L2", "m", "1-yellow-2", "drop", why="the same skill as 1-green-1")
o("U9-L2", "h", "0-red-0", "one", 2, why="the missing frequency, then a percentage"); o("U9-L2", "h", "0-red-1", "drop", why="the same skill as 0-green-0"); o("U9-L2", "h", "0-red-2", "one", 2, why="share what's left in a ratio")
o("U9-L2", "h", "1-red-0", "drop", why="replaced by the stepped grouped percentage question"); o("U9-L2", "h", "1-red-1", "drop", why=YN); o("U9-L2", "h", "1-red-2", "drop", why="the same skill as 1-green-1")

# U9-L3 Representing data
o("U9-L3", "*", "x-", "drop", why=DUP)
o("U9-L3", "e", "0-green-0", "drop", why="the same skill as 0-green-2"); o("U9-L3", "e", "0-green-1", "drop", why="the same skill as Lesson 2's tallies"); o("U9-L3", "e", "0-green-2", "one", 1)
o("U9-L3", "e", "1-green-0", "drop", why=CHO); o("U9-L3", "e", "1-green-1", "one", 1); o("U9-L3", "e", "1-green-2", "each")
o("U9-L3", "m", "0-yellow-0", "each"); o("U9-L3", "m", "0-yellow-1", "drop", why=REPL); o("U9-L3", "m", "0-yellow-2", "drop", why="the same skill as Lesson 2's grouped percentage")
o("U9-L3", "m", "1-yellow-0", "drop", why="the same skill as the stepped missing bar"); o("U9-L3", "m", "1-yellow-1", "one", 1); o("U9-L3", "m", "1-yellow-2", "drop", why="the same skill as 0-green-2")
o("U9-L3", "h", "0-red-0", "one", 2, why="read a scale part of the way between gridlines"); o("U9-L3", "h", "0-red-1", "one", 2, why="form and solve an equation from bar heights"); o("U9-L3", "h", "0-red-2", "one", 2, why="three related bars from a total")
o("U9-L3", "h", "1-red-0", "each"); o("U9-L3", "h", "1-red-1", "one", 2, why="overlapping groups count people twice"); o("U9-L3", "h", "1-red-2", "one", 2, why="a skipped number shifts the scale")

# U9-L4 Comparing representations
o("U9-L4", "*", "x-", "drop", why=DUP)
o("U9-L4", "e", "0-green-0", "drop", why="the same skill as 0-green-2"); o("U9-L4", "e", "0-green-1", "one", 1); o("U9-L4", "e", "0-green-2", "one", 1)
o("U9-L4", "e", "1-green-0", "one", 1); o("U9-L4", "e", "1-green-1", "drop", why=CHO); o("U9-L4", "e", "1-green-2", "drop", why="the same skill as 1-green-0")
o("U9-L4", "m", "0-yellow-0", "one", 1); o("U9-L4", "m", "0-yellow-1", "drop", why="the same skill as the stepped comparison"); o("U9-L4", "m", "0-yellow-2", "one", 1)
o("U9-L4", "m", "1-yellow-0", "drop", why="the same skill as 0-red-1"); o("U9-L4", "m", "1-yellow-1", "drop", why="the same skill as 1-green-0"); o("U9-L4", "m", "1-yellow-2", "each")
o("U9-L4", "h", "0-red-0", "drop", why=REPL); o("U9-L4", "h", "0-red-1", "one", 2, why="two sectors, then the rest"); o("U9-L4", "h", "0-red-2", "one", 2, why="from a non-unit fraction to the total, then another sector")
o("U9-L4", "h", "1-red-0", "one", 2, why="a total from a fraction, then a missing bar"); o("U9-L4", "h", "1-red-1", "one", 2, why="compare two sectors to scale a bar"); o("U9-L4", "h", "1-red-2", "drop", why="the same skill as the stepped comparison")

# U9-L5 The mean
o("U9-L5", "*", "x-", "drop", why=DUP)
o("U9-L5", "e", "0-green-0", "drop", why="the same skill as 0-green-2"); o("U9-L5", "e", "0-green-1", "drop", why="the same skill as 0-green-2"); o("U9-L5", "e", "0-green-2", "one", 1)
o("U9-L5", "e", "1-green-0", "one", 1); o("U9-L5", "e", "1-green-1", "drop", why=REPL); o("U9-L5", "e", "1-green-2", "drop", why="the same skill as the stepped missing value")
o("U9-L5", "m", "0-yellow-0", "one", 1); o("U9-L5", "m", "0-yellow-1", "one", 1); o("U9-L5", "m", "0-yellow-2", "drop", why="the same skill as 0-green-2")
o("U9-L5", "m", "1-yellow-0", "drop", why="the same skill as the stepped missing value"); o("U9-L5", "m", "1-yellow-1", "drop", why="the same skill as the stepped missing value"); o("U9-L5", "m", "1-yellow-2", "drop", why="the same skill as the stepped missing value")
o("U9-L5", "h", "0-red-0", "one", 2, why="find the level, then the cubes to move"); o("U9-L5", "h", "0-red-1", "one", 2, why="a total from two groups, then share"); o("U9-L5", "h", "0-red-2", "one", 2, why="reason about every value changing")
o("U9-L5", "h", "1-red-0", "one", 2, why="the total, then share between equal unknowns"); o("U9-L5", "h", "1-red-1", "drop", why="the same skill as 1-red-0"); o("U9-L5", "h", "1-red-2", "one", 2, why="two totals from two means")

# U9-L6 Using the mean
o("U9-L6", "*", "x-", "drop", why=DUP)
o("U9-L6", "e", "0-green-0", "one", 1); o("U9-L6", "e", "0-green-1", "drop", why="the same skill as 0-green-0"); o("U9-L6", "e", "0-green-2", "drop", why="the same skill as 0-green-0")
o("U9-L6", "e", "1-green-0", "one", 1); o("U9-L6", "e", "1-green-1", "drop", why="the same skill as 1-green-0"); o("U9-L6", "e", "1-green-2", "drop", why="the same skill as 1-green-0")
o("U9-L6", "m", "0-yellow-0", "drop", why=REPL); o("U9-L6", "m", "0-yellow-1", "one", 1); o("U9-L6", "m", "0-yellow-2", "drop", why="the same skill as the stepped comparison")
o("U9-L6", "m", "1-yellow-0", "drop", why=CHO); o("U9-L6", "m", "1-yellow-1", "drop", why="the same skill as 1-green-0"); o("U9-L6", "m", "1-yellow-2", "one", 1)
o("U9-L6", "h", "0-red-0", "one", 2, why="see that the total doesn't change, then share"); o("U9-L6", "h", "0-red-1", "one", 2, why="two totals, then the mean of what's left"); o("U9-L6", "h", "0-red-2", "drop", why="the same skill as 0-red-1")
o("U9-L6", "h", "1-red-0", "one", 2, why="reason about the smallest other values"); o("U9-L6", "h", "1-red-1", "drop", why="the same skill as 1-yellow-2"); o("U9-L6", "h", "1-red-2", "one", 2, why="a total from a decimal mean, then a missing value")

# U9-L7 A changing mean
o("U9-L7", "*", "x-", "drop", why=DUP)
o("U9-L7", "e", "0-green-0", "one", 1); o("U9-L7", "e", "0-green-1", "drop", why="the same skill as 0-green-0"); o("U9-L7", "e", "0-green-2", "drop", why="the same skill as 0-green-0")
o("U9-L7", "e", "1-green-0", "one", 1); o("U9-L7", "e", "1-green-1", "drop", why="the same skill as 1-green-0"); o("U9-L7", "e", "1-green-2", "drop", why="the same skill as 1-green-0")
o("U9-L7", "m", "0-yellow-0", "one", 1); o("U9-L7", "m", "0-yellow-1", "drop", why="the same skill as 0-green-0"); o("U9-L7", "m", "0-yellow-2", "one", 1)
o("U9-L7", "m", "1-yellow-0", "drop", why="the same skill as 1-green-0"); o("U9-L7", "m", "1-yellow-1", "drop", why="the same skill as 1-green-0"); o("U9-L7", "m", "1-yellow-2", "drop", why=REPL)
o("U9-L7", "h", "0-red-0", "one", 2, why="several new values change the total and the count"); o("U9-L7", "h", "0-red-1", "drop", why="the same skill as 0-green-0"); o("U9-L7", "h", "0-red-2", "one", 2, why="a replacement: same count, new total")
o("U9-L7", "h", "1-red-0", "one", 2, why="the change in total shared between two values"); o("U9-L7", "h", "1-red-1", "one", 2, why="a group's mean from the combined mean"); o("U9-L7", "h", "1-red-2", "one", 2, why="a changed value from the change in total")

# U9-L8 Means from frequency tables
o("U9-L8", "*", "x-", "drop", why=DUP)
o("U9-L8", "e", "0-green-0", "one", 1); o("U9-L8", "e", "0-green-1", "drop", why="the same skill as 0-green-0"); o("U9-L8", "e", "0-green-2", "drop", why="the same skill as 0-green-0")
o("U9-L8", "e", "1-green-0", "one", 1); o("U9-L8", "e", "1-green-1", "drop", why="the same skill as the stepped mean"); o("U9-L8", "e", "1-green-2", "drop", why=REPL)
o("U9-L8", "m", "0-yellow-0", "one", 1); o("U9-L8", "m", "0-yellow-1", "one", 1); o("U9-L8", "m", "0-yellow-2", "drop", why="the same skill as 0-green-0")
o("U9-L8", "m", "1-yellow-0", "drop", why="the same skill as the stepped mean"); o("U9-L8", "m", "1-yellow-1", "drop", why="the same skill as the stepped mean"); o("U9-L8", "m", "1-yellow-2", "drop", why="the same skill as the stepped mean")
o("U9-L8", "h", "0-red-0", "one", 2, why="a total from a percentage, then a missing frequency"); o("U9-L8", "h", "0-red-1", "one", 2, why="a frequency that is a fraction of a total that includes it"); o("U9-L8", "h", "0-red-2", "drop", why="the same skill as 0-yellow-2")
o("U9-L8", "h", "1-red-0", "one", 2, why="a missing frequency from the mean"); o("U9-L8", "h", "1-red-1", "one", 2, why="form and solve an equation from the mean"); o("U9-L8", "h", "1-red-2", "drop", why="the same skill as 1-red-1")

# U9-L9 Mode, median and range
o("U9-L9", "*", "x-", "drop", why=DUP)
o("U9-L9", "e", "0-green-0", "one", 1); o("U9-L9", "e", "0-green-1", "drop", why="the same skill as 0-yellow-1"); o("U9-L9", "e", "0-green-2", "drop", why="the same skill as the stepped median")
o("U9-L9", "e", "1-green-0", "one", 1); o("U9-L9", "e", "1-green-1", "drop", why="the same skill as Lesson 5"); o("U9-L9", "e", "1-green-2", "drop", why="the same skill as 1-green-0")
o("U9-L9", "m", "0-yellow-0", "drop", why=REPL); o("U9-L9", "m", "0-yellow-1", "one", 1); o("U9-L9", "m", "0-yellow-2", "drop", why="the same skill as the stepped median")
o("U9-L9", "m", "1-yellow-0", "drop", why="the same skill as Lesson 5"); o("U9-L9", "m", "1-yellow-1", "one", 1); o("U9-L9", "m", "1-yellow-2", "one", 1)
o("U9-L9", "h", "0-red-0", "one", 2, why="combine mode, median and range"); o("U9-L9", "h", "0-red-1", "one", 2, why="a missing value from the median"); o("U9-L9", "h", "0-red-2", "drop", why="the same skill as 0-yellow-1")
o("U9-L9", "h", "1-red-0", "one", 2, why="use the median and the mean together"); o("U9-L9", "h", "1-red-1", "one", 2, why="the mean from the median, then x"); o("U9-L9", "h", "1-red-2", "drop", why="the same skill as Lesson 7")

# U9-L10 Changing mean, median, mode and range
o("U9-L10", "*", "x-", "drop", why=DUP)
o("U9-L10", "e", "0-green-0", "one", 1); o("U9-L10", "e", "0-green-1", "one", 1); o("U9-L10", "e", "0-green-2", "drop", why="the same skill as 0-yellow-0")
o("U9-L10", "e", "1-green-0", "one", 1); o("U9-L10", "e", "1-green-1", "one", 1); o("U9-L10", "e", "1-green-2", "drop", why="the same skill as 1-green-0")
o("U9-L10", "m", "0-yellow-0", "one", 1); o("U9-L10", "m", "0-yellow-1", "one", 1); o("U9-L10", "m", "0-yellow-2", "drop", why="the same skill as 0-green-0")
o("U9-L10", "m", "1-yellow-0", "drop", why="the same skill as Lesson 9"); o("U9-L10", "m", "1-yellow-1", "drop", why=REPL); o("U9-L10", "m", "1-yellow-2", "drop", why="the same skill as Lesson 5")
o("U9-L10", "h", "0-red-0", "one", 2, why="two changes in a row"); o("U9-L10", "h", "0-red-1", "drop", why="the same skill as 0-red-0"); o("U9-L10", "h", "0-red-2", "one", 2, why="find the multiplier from the range, then use it")
o("U9-L10", "h", "1-red-0", "one", 2, why="build five numbers from four measures"); o("U9-L10", "h", "1-red-1", "one", 2, why="build four numbers from mode, median and mean"); o("U9-L10", "h", "1-red-2", "drop", why="the same skill as 1-green-0")

# U9-L11 Averages from bar charts and frequency tables
o("U9-L11", "*", "x-", "drop", why=DUP)
o("U9-L11", "e", "0-green-0", "drop", why="the same skill as 0-green-2"); o("U9-L11", "e", "0-green-1", "one", 1); o("U9-L11", "e", "0-green-2", "one", 1)
o("U9-L11", "e", "1-green-0", "drop", why="the same skill as 0-green-2"); o("U9-L11", "e", "1-green-1", "drop", why="the same skill as 0-green-1"); o("U9-L11", "e", "1-green-2", "drop", why=REPL)
o("U9-L11", "m", "0-yellow-0", "drop", why="the same skill as the stepped median"); o("U9-L11", "m", "0-yellow-1", "drop", why="the same skill as the stepped median"); o("U9-L11", "m", "0-yellow-2", "drop", why="the same skill as Lesson 8")
o("U9-L11", "m", "1-yellow-0", "drop", why="the same skill as the stepped median"); o("U9-L11", "m", "1-yellow-1", "drop", why="the same skill as the stepped median"); o("U9-L11", "m", "1-yellow-2", "drop", why="the same skill as Lesson 8")
o("U9-L11", "h", "0-red-0", "drop", why="the same skill as Lesson 8"); o("U9-L11", "h", "0-red-1", "one", 2, why="a frequency that makes a unique mode"); o("U9-L11", "h", "0-red-2", "one", 2, why="test values of k against the median")
o("U9-L11", "h", "1-red-0", "one", 2, why="satisfy the mode and the median together"); o("U9-L11", "h", "1-red-1", "one", 2, why="a new middle position after adding data"); o("U9-L11", "h", "1-red-2", "drop", why="the same skill as Lesson 8")

# U9-L12 The 'average' Year 8 student
o("U9-L12", "*", "x-", "drop", why=DUP)
o("U9-L12", "e", "0-green-0", "drop", why=CHO); o("U9-L12", "e", "0-green-1", "drop", why=CHO); o("U9-L12", "e", "0-green-2", "drop", why=CHO)
o("U9-L12", "e", "1-green-0", "drop", why="the same skill as Lesson 4"); o("U9-L12", "e", "1-green-1", "drop", why=CHO); o("U9-L12", "e", "1-green-2", "drop", why="the same skill as Lesson 4")
o("U9-L12", "m", "0-yellow-0", "drop", why="too simple for medium"); o("U9-L12", "m", "0-yellow-1", "drop", why=REPL); o("U9-L12", "m", "0-yellow-2", "drop", why="the same skill as Lesson 9")
o("U9-L12", "m", "1-yellow-0", "drop", why="the same skill as Lesson 8"); o("U9-L12", "m", "1-yellow-1", "drop", why="the same skill as Lesson 9"); o("U9-L12", "m", "1-yellow-2", "one", 1)
o("U9-L12", "h", "0-red-0", "drop", why="the same skill as Lesson 7"); o("U9-L12", "h", "0-red-1", "one", 2, why="make the mode, median and mean agree"); o("U9-L12", "h", "0-red-2", "drop", why="the same skill as Lesson 7")
o("U9-L12", "h", "1-red-0", "drop", why="the same skill as Lesson 11"); o("U9-L12", "h", "1-red-1", "drop", why="the same skill as Lesson 4"); o("U9-L12", "h", "1-red-2", "drop", why="the same skill as Lesson 7")

# ================= Unit 10 Bivariate data =================
# U10-L1 Univariate and bivariate data
o("U10-L1", "*", "x-", "drop", why=DUP)
o("U10-L1", "e", "0-green-0", "one", 1); o("U10-L1", "e", "0-green-1", "drop", why=CHO); o("U10-L1", "e", "0-green-2", "drop", why=CHO)
o("U10-L1", "e", "1-green-0", "one", 1); o("U10-L1", "e", "1-green-1", "one", 1); o("U10-L1", "e", "1-green-2", "drop", why=CHO)
o("U10-L1", "m", "0-yellow-0", "one", 1); o("U10-L1", "m", "0-yellow-1", "drop", why=CHO); o("U10-L1", "m", "0-yellow-2", "drop", why="one step: replaced by an easy version")
o("U10-L1", "m", "1-yellow-0", "drop", why=REPL); o("U10-L1", "m", "1-yellow-1", "drop", why=REPL); o("U10-L1", "m", "1-yellow-2", "one", 1)
o("U10-L1", "h", "0-red-0", "one", 2, why="count every pair of variables"); o("U10-L1", "h", "0-red-1", "drop", why=CHO); o("U10-L1", "h", "0-red-2", "drop", why=REPL)
o("U10-L1", "h", "1-red-0", "drop", why=REPL); o("U10-L1", "h", "1-red-1", "one", 2, why="find the counterexample"); o("U10-L1", "h", "1-red-2", "drop", why=REPL)
# U10-L2 Representing bivariate data
o("U10-L2", "*", "x-", "drop", why=DUP)
o("U10-L2", "e", "0-green-0", "drop", why="the same skill as 0-green-2: count crosses"); o("U10-L2", "e", "0-green-1", "one", 1); o("U10-L2", "e", "0-green-2", "one", 1)
o("U10-L2", "e", "1-green-0", "one", 1); o("U10-L2", "e", "1-green-1", "one", 1); o("U10-L2", "e", "1-green-2", "one", 1)
o("U10-L2", "m", "0-yellow-0", "one", 1); o("U10-L2", "m", "0-yellow-1", "one", 1); o("U10-L2", "m", "0-yellow-2", "drop", why="the same skill as 0-yellow-0: read across from one cross")
o("U10-L2", "m", "1-yellow-0", "drop", why=REPL); o("U10-L2", "m", "1-yellow-1", "drop", why=CHO); o("U10-L2", "m", "1-yellow-2", "drop", why="the same skill as the stepped scale question")
o("U10-L2", "h", "0-red-0", "one", 2, why="read the crosses, then find their mean"); o("U10-L2", "h", "0-red-1", "drop", why=CHO); o("U10-L2", "h", "0-red-2", "one", 2, why="two conditions on a graph")
o("U10-L2", "h", "1-red-0", "drop", why=REPL); o("U10-L2", "h", "1-red-1", "drop", why=CHO); o("U10-L2", "h", "1-red-2", "drop", why=CHO)
# U10-L3 Correlation (most of its questions are choices of type or strength, which can be guessed)
o("U10-L3", "*", "x-", "drop", why=DUP)
o("U10-L3", "e", "0-green-0", "one", 1); o("U10-L3", "e", "0-green-1", "drop", why=CHO); o("U10-L3", "e", "0-green-2", "drop", why=CHO)
o("U10-L3", "e", "1-green-0", "one", 1); o("U10-L3", "e", "1-green-1", "drop", why=CHO); o("U10-L3", "e", "1-green-2", "drop", why=CHO)
o("U10-L3", "m", "0-yellow-0", "drop", why=CHO); o("U10-L3", "m", "0-yellow-1", "drop", why="the same skill as 0-green-0: count graphs of one type"); o("U10-L3", "m", "0-yellow-2", "drop", why=CHO)
o("U10-L3", "m", "1-yellow-0", "one", 1); o("U10-L3", "m", "1-yellow-1", "drop", why=CHO); o("U10-L3", "m", "1-yellow-2", "drop", why=CHO)
o("U10-L3", "h", "0-red-0", "drop", why=CHO); o("U10-L3", "h", "0-red-1", "drop", why=CHO); o("U10-L3", "h", "0-red-2", "drop", why=CHO)
o("U10-L3", "h", "1-red-0", "drop", why=CHO); o("U10-L3", "h", "1-red-1", "drop", why=CHO); o("U10-L3", "h", "1-red-2", "one", 2, why="carry the trend on beyond the data")
# U10-L4 Lines of best fit
o("U10-L4", "*", "x-", "drop", why=DUP)
o("U10-L4", "e", "0-green-0", "all", 1, why="above and below together"); o("U10-L4", "e", "0-green-1", "drop", why="the mean: taught in Unit 9"); o("U10-L4", "e", "0-green-2", "each", 1)
o("U10-L4", "e", "1-green-0", "drop", why=CHO); o("U10-L4", "e", "1-green-1", "drop", why=CHO); o("U10-L4", "e", "1-green-2", "one", 1)
o("U10-L4", "m", "0-yellow-0", "drop", why=CHO); o("U10-L4", "m", "0-yellow-1", "drop", why="the same skill as 1-red-0: a point on a line through two points"); o("U10-L4", "m", "0-yellow-2", "drop", why=CHO)
o("U10-L4", "m", "1-yellow-0", "drop", why=CHO); o("U10-L4", "m", "1-yellow-1", "drop", why=REPL); o("U10-L4", "m", "1-yellow-2", "drop", why=CHO)
o("U10-L4", "h", "0-red-0", "drop", why=CHO); o("U10-L4", "h", "0-red-1", "drop", why="the same skill as 1-red-0"); o("U10-L4", "h", "0-red-2", "drop", why=CHO)
o("U10-L4", "h", "1-red-0", "one", 2, why="work back along the line to x = 0"); o("U10-L4", "h", "1-red-1", "drop", why=CHO); o("U10-L4", "h", "1-red-2", "drop", why="estimating from the line: Lesson 5")
# U10-L5 Using the line of best fit (estimates read from a graph accept a small square either way)
o("U10-L5", "*", "x-", "drop", why=DUP)
o("U10-L5", "e", "0-green-0", "drop", why="the same skill as 0-green-1: read the line"); o("U10-L5", "e", "0-green-1", "one", 1); o("U10-L5", "e", "0-green-2", "one", 1)
o("U10-L5", "e", "1-green-0", "drop", why=CHO); o("U10-L5", "e", "1-green-1", "drop", why=CHO); o("U10-L5", "e", "1-green-2", "drop", why="the same skill as 0-green-1")
o("U10-L5", "m", "0-yellow-0", "one", 1); o("U10-L5", "m", "0-yellow-1", "one", 1); o("U10-L5", "m", "0-yellow-2", "drop", why="the same skill as 0-yellow-1")
o("U10-L5", "m", "1-yellow-0", "drop", why=CHO); o("U10-L5", "m", "1-yellow-1", "one", 1); o("U10-L5", "m", "1-yellow-2", "drop", why=CHO)
o("U10-L5", "h", "0-red-0", "drop", why=CHO); o("U10-L5", "h", "0-red-1", "one", 2, why="the rise per hour from the line"); o("U10-L5", "h", "0-red-2", "drop", why="the same skill as 1-red-0")
o("U10-L5", "h", "1-red-0", "one", 2, why="extrapolate from two points"); o("U10-L5", "h", "1-red-1", "drop", why=CHO); o("U10-L5", "h", "1-red-2", "drop", why="the median: Lesson 6")
# U10-L6 Median and range from scatter graphs
o("U10-L6", "*", "x-", "drop", why=DUP)
o("U10-L6", "e", "0-green-0", "drop", why="a step of the median, not the skill"); o("U10-L6", "e", "0-green-1", "one", 1); o("U10-L6", "e", "0-green-2", "one", 1)
o("U10-L6", "e", "1-green-0", "drop", why="a step of the range"); o("U10-L6", "e", "1-green-1", "one", 1); o("U10-L6", "e", "1-green-2", "drop", why="the same skill as 1-green-1")
o("U10-L6", "m", "0-yellow-0", "each", 1); o("U10-L6", "m", "0-yellow-1", "drop", why=CHO); o("U10-L6", "m", "0-yellow-2", "one", 1)
o("U10-L6", "m", "1-yellow-0", "one", 1); o("U10-L6", "m", "1-yellow-1", "drop", why="the same skill as 1-yellow-0"); o("U10-L6", "m", "1-yellow-2", "drop", why=REPL)
o("U10-L6", "h", "0-red-0", "one", 2, why="work back from a median of 8 values"); o("U10-L6", "h", "0-red-1", "one", 2, why="the median after adding a value"); o("U10-L6", "h", "0-red-2", "drop", why="the same skill as 1-green-1")
o("U10-L6", "h", "1-red-0", "drop", why=CHO); o("U10-L6", "h", "1-red-1", "drop", why="the same skill as 1-yellow-0, with a distractor"); o("U10-L6", "h", "1-red-2", "drop", why="causation: Lesson 7")
# U10-L7 Correlation and causation
o("U10-L7", "*", "x-", "drop", why=DUP)
o("U10-L7", "e", "0-green-0", "drop", why=CHO); o("U10-L7", "e", "0-green-1", "drop", why=CHO); o("U10-L7", "e", "0-green-2", "one", 1)
o("U10-L7", "e", "1-green-0", "drop", why=CHO); o("U10-L7", "e", "1-green-1", "drop", why=CHO); o("U10-L7", "e", "1-green-2", "drop", why="reading one cross: Lesson 2")
o("U10-L7", "m", "0-yellow-0", "drop", why="the same skill as 0-green-2"); o("U10-L7", "m", "0-yellow-1", "drop", why=CHO); o("U10-L7", "m", "0-yellow-2", "one", 1)
o("U10-L7", "m", "1-yellow-0", "drop", why=CHO); o("U10-L7", "m", "1-yellow-1", "drop", why=CHO); o("U10-L7", "m", "1-yellow-2", "one", 1)
o("U10-L7", "h", "0-red-0", "one", 2, why="the change over several steps of x"); o("U10-L7", "h", "0-red-1", "one", 2, why="compare a value with the line's prediction"); o("U10-L7", "h", "0-red-2", "drop", why=CHO)
o("U10-L7", "h", "1-red-0", "drop", why="the same skill as 0-red-0"); o("U10-L7", "h", "1-red-1", "drop", why="the same skill as 0-green-2"); o("U10-L7", "h", "1-red-2", "drop", why=CHO)
# U10-L8 Tabulating bivariate data
o("U10-L8", "*", "x-", "drop", why=DUP)
o("U10-L8", "e", "0-green-0", "one", 1); o("U10-L8", "e", "0-green-1", "drop", why="the same skill as 0-green-0: read the table"); o("U10-L8", "e", "0-green-2", "drop", why="the same skill as 0-green-0: read the table")
o("U10-L8", "e", "1-green-0", "one", 1); o("U10-L8", "e", "1-green-1", "drop", why="the same skill as 0-green-0: read the table"); o("U10-L8", "e", "1-green-2", "drop", why="the same skill as 0-green-0: read the table")
o("U10-L8", "m", "0-yellow-0", "one", 1); o("U10-L8", "m", "0-yellow-1", "drop", why="two reads and a subtraction"); o("U10-L8", "m", "0-yellow-2", "drop", why="the same skill as 0-yellow-0: total minus a part")
o("U10-L8", "m", "1-yellow-0", "one", 1); o("U10-L8", "m", "1-yellow-1", "one", 1); o("U10-L8", "m", "1-yellow-2", "drop", why="the same skill as 1-yellow-1")
o("U10-L8", "h", "0-red-0", "one", 2, why="a missing total from the other totals"); o("U10-L8", "h", "0-red-1", "drop", why="the same skill as 1-yellow-1"); o("U10-L8", "h", "0-red-2", "drop", why="replaced by the Is it right? question")
o("U10-L8", "h", "1-red-0", "drop", why=CHO); o("U10-L8", "h", "1-red-1", "one", 2, why="a fraction of each group, then add"); o("U10-L8", "h", "1-red-2", "drop", why="the same skill as 0-red-0")
# U11-L1 Polygons
o("U11-L1", "*", "x-", "drop", why=DUP)
o("U11-L1", "e", "0-green-0", "one", 1); o("U11-L1", "e", "0-green-1", "one", 1); o("U11-L1", "e", "0-green-2", "drop", why=CHO)
o("U11-L1", "e", "1-green-0", "one", 1); o("U11-L1", "e", "1-green-1", "one", 1); o("U11-L1", "e", "1-green-2", "one", 1)
o("U11-L1", "m", "0-yellow-0", "drop", why=CHO); o("U11-L1", "m", "0-yellow-1", "drop", why=REPL); o("U11-L1", "m", "0-yellow-2", "one", 1)
o("U11-L1", "m", "1-yellow-0", "drop", why=CHO); o("U11-L1", "m", "1-yellow-1", "drop", why="the same skill as 1-green-2"); o("U11-L1", "m", "1-yellow-2", "one", 1)
o("U11-L1", "h", "0-red-0", "drop", why="inside the stepped perimeter question"); o("U11-L1", "h", "0-red-1", "drop", why=CHO); o("U11-L1", "h", "0-red-2", "drop", why=REPL)
o("U11-L1", "h", "1-red-0", "one", 2, why="work back from the diagonals to the sides"); o("U11-L1", "h", "1-red-1", "drop", why=CHO); o("U11-L1", "h", "1-red-2", "drop", why=REPL)
# U11-L2 Interior angles 1
o("U11-L2", "*", "x-", "drop", why=DUP)
o("U11-L2", "e", "0-green-0", "one", 1); o("U11-L2", "e", "0-green-1", "one", 1); o("U11-L2", "e", "0-green-2", "drop", why="the same skill as 0-green-1")
o("U11-L2", "e", "1-green-0", "drop", why="a step of 1-green-2"); o("U11-L2", "e", "1-green-1", "drop", why="a step of 1-green-2"); o("U11-L2", "e", "1-green-2", "one", 1)
o("U11-L2", "m", "0-yellow-0", "drop", why=CHO); o("U11-L2", "m", "0-yellow-1", "one", 1); o("U11-L2", "m", "0-yellow-2", "one", 1)
o("U11-L2", "m", "1-yellow-0", "drop", why=REPL); o("U11-L2", "m", "1-yellow-1", "one", 1); o("U11-L2", "m", "1-yellow-2", "drop", why="the same skill as the ratio question")
o("U11-L2", "h", "0-red-0", "one", 2, why="the interior angle first, then the straight line"); o("U11-L2", "h", "0-red-1", "drop", why=CHO); o("U11-L2", "h", "0-red-2", "one", 2, why="isosceles reasoning")
o("U11-L2", "h", "1-red-0", "one", 2, why="take off the known angle, then share in a ratio"); o("U11-L2", "h", "1-red-1", "drop", why=REPL); o("U11-L2", "h", "1-red-2", "drop", why="the same skill as the ratio question")
# U11-L3 Interior angles 2
o("U11-L3", "*", "x-", "drop", why=DUP)
o("U11-L3", "e", "0-green-0", "one", 1); o("U11-L3", "e", "0-green-1", "drop", why="the same skill as 0-green-0"); o("U11-L3", "e", "0-green-2", "one", 1)
o("U11-L3", "e", "1-green-0", "drop", why="a step of 1-green-1"); o("U11-L3", "e", "1-green-1", "one", 1); o("U11-L3", "e", "1-green-2", "drop", why="the same skill as 1-green-1")
o("U11-L3", "m", "0-yellow-0", "drop", why=REPL); o("U11-L3", "m", "0-yellow-1", "drop", why=REPL); o("U11-L3", "m", "0-yellow-2", "one", 1)
o("U11-L3", "m", "1-yellow-0", "one", 1); o("U11-L3", "m", "1-yellow-1", "one", 1); o("U11-L3", "m", "1-yellow-2", "one", 1)
o("U11-L3", "h", "0-red-0", "one", 2, why="count the triangles, then × 180"); o("U11-L3", "h", "0-red-1", "one", 2, why="form an equation from 'twice'"); o("U11-L3", "h", "0-red-2", "drop", why=CHO)
o("U11-L3", "h", "1-red-0", "drop", why=REPL); o("U11-L3", "h", "1-red-1", "one", 2, why="share the interior angle equally"); o("U11-L3", "h", "1-red-2", "drop", why="the same skill as 0-red-0")
# U11-L4 Compounding triangles
o("U11-L4", "*", "x-", "drop", why=DUP)
o("U11-L4", "e", "0-green-0", "one", 1); o("U11-L4", "e", "0-green-1", "one", 1); o("U11-L4", "e", "0-green-2", "drop", why="the answer is always 2")
o("U11-L4", "e", "1-green-0", "one", 1); o("U11-L4", "e", "1-green-1", "one", 1); o("U11-L4", "e", "1-green-2", "drop", why="the answer is always 180")
o("U11-L4", "m", "0-yellow-0", "one", 1); o("U11-L4", "m", "0-yellow-1", "drop", why="the answer is always 360"); o("U11-L4", "m", "0-yellow-2", "one", 1)
o("U11-L4", "m", "1-yellow-0", "drop", why=REPL); o("U11-L4", "m", "1-yellow-1", "drop", why="the same skill as 1-green-0"); o("U11-L4", "m", "1-yellow-2", "one", 1)
o("U11-L4", "h", "0-red-0", "one", 2, why="add the angles that meet"); o("U11-L4", "h", "0-red-1", "drop", why="the same skill as the stepped angle sum"); o("U11-L4", "h", "0-red-2", "drop", why="only three possible answers")
o("U11-L4", "h", "1-red-0", "drop", why="the answer is in the question"); o("U11-L4", "h", "1-red-1", "drop", why=REPL); o("U11-L4", "h", "1-red-2", "drop", why=CHO)
# U11-L5 Sum of interior angles of a polygon
L4S = "the same skill as Lesson 4's angle sum questions"
o("U11-L5", "*", "x-", "drop", why=DUP)
o("U11-L5", "e", "0-green-0", "drop", why=L4S); o("U11-L5", "e", "0-green-1", "drop", why=L4S); o("U11-L5", "e", "0-green-2", "drop", why=L4S)
o("U11-L5", "e", "1-green-0", "one", 1); o("U11-L5", "e", "1-green-1", "drop", why=CHO); o("U11-L5", "e", "1-green-2", "drop", why=L4S)
o("U11-L5", "m", "0-yellow-0", "drop", why=L4S); o("U11-L5", "m", "0-yellow-1", "one", 1); o("U11-L5", "m", "0-yellow-2", "drop", why=REPL)
o("U11-L5", "m", "1-yellow-0", "one", 1); o("U11-L5", "m", "1-yellow-1", "drop", why=REPL); o("U11-L5", "m", "1-yellow-2", "one", 1)
o("U11-L5", "h", "0-red-0", "one", 2, why="the angle sum, then a reflex angle"); o("U11-L5", "h", "0-red-1", "drop", why=CHO); o("U11-L5", "h", "0-red-2", "drop", why=L4S)
o("U11-L5", "h", "1-red-0", "drop", why="the same skill as 0-red-0"); o("U11-L5", "h", "1-red-1", "drop", why="the answer is always 270"); o("U11-L5", "h", "1-red-2", "drop", why=CHO)
# U11-L6 Sides, internal triangles and interior angles
o("U11-L6", "*", "x-", "drop", why=DUP)
o("U11-L6", "e", "0-green-0", "drop", why=L4S); o("U11-L6", "e", "0-green-1", "drop", why=L4S); o("U11-L6", "e", "0-green-2", "drop", why="diagonals from one vertex: Lesson 1")
o("U11-L6", "e", "1-green-0", "one", 1); o("U11-L6", "e", "1-green-1", "drop", why="the same skill as the stepped join question"); o("U11-L6", "e", "1-green-2", "one", 1)
o("U11-L6", "m", "0-yellow-0", "drop", why=L4S); o("U11-L6", "m", "0-yellow-1", "drop", why=L4S); o("U11-L6", "m", "0-yellow-2", "one", 1)
o("U11-L6", "m", "1-yellow-0", "one", 1); o("U11-L6", "m", "1-yellow-1", "drop", why="the answer is always 360"); o("U11-L6", "m", "1-yellow-2", "drop", why=REPL)
o("U11-L6", "h", "0-red-0", "drop", why=CHO); o("U11-L6", "h", "0-red-1", "one", 2, why="angle sum to sides to diagonals"); o("U11-L6", "h", "0-red-2", "one", 2, why="find the angle sum first")
o("U11-L6", "h", "1-red-0", "one", 2, why="count the corners of a compound shape"); o("U11-L6", "h", "1-red-1", "one", 2, why="spot the straight angles"); o("U11-L6", "h", "1-red-2", "drop", why=CHO)
# U11-L7 Generalising the sum of interior angles of polygons
o("U11-L7", "*", "x-", "drop", why=DUP)
o("U11-L7", "e", "0-green-0", "one", 1); o("U11-L7", "e", "0-green-1", "drop", why="the same skill as the stepped point-inside question"); o("U11-L7", "e", "0-green-2", "drop", why="the answer is always 360 or 180")
o("U11-L7", "e", "1-green-0", "drop", why="the same skill as 1-green-1"); o("U11-L7", "e", "1-green-1", "one", 1); o("U11-L7", "e", "1-green-2", "one", 1)
o("U11-L7", "m", "0-yellow-0", "drop", why="the same skill as the stepped point-inside question"); o("U11-L7", "m", "0-yellow-1", "drop", why="the same skill as the point-on-a-side justify question"); o("U11-L7", "m", "0-yellow-2", "drop", why="the same skill as the point-on-a-side justify question")
o("U11-L7", "m", "1-yellow-0", "drop", why="compound shapes on a grid: Lesson 6"); o("U11-L7", "m", "1-yellow-1", "drop", why="compound shapes on a grid: Lesson 6"); o("U11-L7", "m", "1-yellow-2", "drop", why="the same skill as the stepped star question")
o("U11-L7", "h", "0-red-0", "drop", why="the same skill as the stepped point-inside question"); o("U11-L7", "h", "0-red-1", "drop", why="the same skill as the point-on-a-side justify question"); o("U11-L7", "h", "0-red-2", "drop", why=CHO)
o("U11-L7", "h", "1-red-0", "one", 2, why="find the sides from the pattern first"); o("U11-L7", "h", "1-red-1", "drop", why="the same skill as the stepped star question"); o("U11-L7", "h", "1-red-2", "drop", why=CHO)
# U11-L8 Finding missing angles in polygons
o("U11-L8", "*", "x-", "drop", why=DUP)
o("U11-L8", "e", "0-green-0", "drop", why="angle sum only: Lessons 5 and 6"); o("U11-L8", "e", "0-green-1", "drop", why="a step of the working"); o("U11-L8", "e", "0-green-2", "one", 1)
o("U11-L8", "e", "1-green-0", "drop", why="a step of the working"); o("U11-L8", "e", "1-green-1", "drop", why="a step of the working"); o("U11-L8", "e", "1-green-2", "drop", why="the same skill as the stepped x question")
o("U11-L8", "m", "0-yellow-0", "drop", why="the same skill as 0-green-2"); o("U11-L8", "m", "0-yellow-1", "one", 1); o("U11-L8", "m", "0-yellow-2", "one", 1)
o("U11-L8", "m", "1-yellow-0", "drop", why="the same skill as the stepped x question"); o("U11-L8", "m", "1-yellow-1", "drop", why="the same skill as 0-yellow-2"); o("U11-L8", "m", "1-yellow-2", "drop", why="the same skill as the stepped x question")
o("U11-L8", "h", "0-red-0", "drop", why="the same skill as 0-yellow-2"); o("U11-L8", "h", "0-red-1", "one", 2, why="angle sum, then take off all the equal angles"); o("U11-L8", "h", "0-red-2", "drop", why="the same skill as 0-green-2")
o("U11-L8", "h", "1-red-0", "drop", why="the same skill as the guess justify question"); o("U11-L8", "h", "1-red-1", "one", 2, why="count the x's, then solve"); o("U11-L8", "h", "1-red-2", "one", 2, why="a sum and a difference")
# U11-L9 Exterior angles
o("U11-L9", "*", "x-", "drop", why=DUP)
o("U11-L9", "e", "0-green-0", "one", 1); o("U11-L9", "e", "0-green-1", "drop", why="the same skill as 0-yellow-0"); o("U11-L9", "e", "0-green-2", "drop", why="the same skill as 0-green-0")
o("U11-L9", "e", "1-green-0", "drop", why="the answer is always 360"); o("U11-L9", "e", "1-green-1", "drop", why="a step of the working"); o("U11-L9", "e", "1-green-2", "one", 1)
o("U11-L9", "m", "0-yellow-0", "one", 1); o("U11-L9", "m", "0-yellow-1", "one", 1); o("U11-L9", "m", "0-yellow-2", "drop", why="the same skill as 0-red-0")
o("U11-L9", "m", "1-yellow-0", "drop", why="the same skill as 1-green-2"); o("U11-L9", "m", "1-yellow-1", "drop", why="the same skill as the stepped question"); o("U11-L9", "m", "1-yellow-2", "drop", why="the same skill as the justify question")
o("U11-L9", "h", "0-red-0", "one", 2, why="the two angles add to 180°"); o("U11-L9", "h", "0-red-1", "drop", why="the same skill as 0-yellow-1"); o("U11-L9", "h", "0-red-2", "drop", why="the same skill as 0-red-0")
o("U11-L9", "h", "1-red-0", "one", 2, why="the exterior angles make 360°"); o("U11-L9", "h", "1-red-1", "drop", why="the same skill as the stepped question"); o("U11-L9", "h", "1-red-2", "drop", why="regular polygons: Lesson 10")
# U11-L10 Interior and exterior angles of regular polygons
o("U11-L10", "*", "x-", "drop", why=DUP)
o("U11-L10", "e", "0-green-0", "drop", why="angle sum only: Lessons 5 and 6"); o("U11-L10", "e", "0-green-1", "one", 1); o("U11-L10", "e", "0-green-2", "drop", why="the same skill as 0-yellow-0")
o("U11-L10", "e", "1-green-0", "one", 1); o("U11-L10", "e", "1-green-1", "drop", why="interior from exterior: Lesson 9"); o("U11-L10", "e", "1-green-2", "drop", why="the same skill as the stepped question")
o("U11-L10", "m", "0-yellow-0", "one", 1); o("U11-L10", "m", "0-yellow-1", "drop", why="the same skill as 0-green-1"); o("U11-L10", "m", "0-yellow-2", "one", 1)
o("U11-L10", "m", "1-yellow-0", "drop", why="the same skill as 1-green-0"); o("U11-L10", "m", "1-yellow-1", "drop", why="the same skill as the stepped question"); o("U11-L10", "m", "1-yellow-2", "drop", why="the same skill as 0-yellow-0")
o("U11-L10", "h", "0-red-0", "drop", why="the same skill as 0-yellow-0"); o("U11-L10", "h", "0-red-1", "one", 2, why="180 − the mean gives the exterior angle"); o("U11-L10", "h", "0-red-2", "one", 2, why="split 180° in a ratio first")
o("U11-L10", "h", "1-red-0", "drop", why=CHO); o("U11-L10", "h", "1-red-1", "drop", why="the same skill as 0-red-2"); o("U11-L10", "h", "1-red-2", "drop", why="the same skill as the stepped question")
# U11-L11 Interior and exterior angles (consolidation)
o("U11-L11", "*", "x-", "drop", why=DUP)
o("U11-L11", "e", "0-green-0", "drop", why="regular polygon angles: Lesson 10"); o("U11-L11", "e", "0-green-1", "drop", why="the answer is always 90"); o("U11-L11", "e", "0-green-2", "one", 1)
o("U11-L11", "e", "1-green-0", "drop", why="a step of the working"); o("U11-L11", "e", "1-green-1", "drop", why="angle sum: Lesson 5"); o("U11-L11", "e", "1-green-2", "drop", why="sides from the angle sum: Lesson 6")
o("U11-L11", "m", "0-yellow-0", "one", 1); o("U11-L11", "m", "0-yellow-1", "drop", why="the same skill as 0-green-2"); o("U11-L11", "m", "0-yellow-2", "one", 1)
o("U11-L11", "m", "1-yellow-0", "one", 1); o("U11-L11", "m", "1-yellow-1", "drop", why="a missing exterior angle: Lesson 9"); o("U11-L11", "m", "1-yellow-2", "drop", why="the same skill as 1-yellow-0")
o("U11-L11", "h", "0-red-0", "drop", why="the same skill as the stepped question"); o("U11-L11", "h", "0-red-1", "one", 2, why="360 − the angles you know, then which regular polygon"); o("U11-L11", "h", "0-red-2", "drop", why="the same skill as 0-yellow-0")
o("U11-L11", "h", "1-red-0", "one", 2, why="total of all five − 360"); o("U11-L11", "h", "1-red-1", "one", 2, why="set up an equation for n"); o("U11-L11", "h", "1-red-2", "drop", why="the same skill as 1-red-0")
# U11-L12 Angle notation
o("U11-L12", "*", "x-", "drop", why=DUP)
o("U11-L12", "e", "0-green-0", "drop", why="reading a labelled angle"); o("U11-L12", "e", "0-green-1", "one", 1); o("U11-L12", "e", "0-green-2", "drop", why="the same skill as 0-green-1")
o("U11-L12", "e", "1-green-0", "drop", why="the same skill as 1-yellow-0"); o("U11-L12", "e", "1-green-1", "one", 1); o("U11-L12", "e", "1-green-2", "drop", why="the same skill as the stepped question")
o("U11-L12", "m", "0-yellow-0", "drop", why="the same skill as 0-red-1"); o("U11-L12", "m", "0-yellow-1", "drop", why="the same skill as 0-green-1"); o("U11-L12", "m", "0-yellow-2", "drop", why=CHO)
o("U11-L12", "m", "1-yellow-0", "one", 1); o("U11-L12", "m", "1-yellow-1", "drop", why="the same skill as 1-green-1"); o("U11-L12", "m", "1-yellow-2", "drop", why="the same skill as the stepped question")
o("U11-L12", "h", "0-red-0", "drop", why="angles in a quadrilateral: Lesson 8"); o("U11-L12", "h", "0-red-1", "one", 2, why="two triangles, then add"); o("U11-L12", "h", "0-red-2", "one", 2, why="solve for x, then the named angle")
o("U11-L12", "h", "1-red-0", "one", 2, why="isosceles triangles at the edges"); o("U11-L12", "h", "1-red-1", "drop", why="the same skill as Lesson 11's stepped question"); o("U11-L12", "h", "1-red-2", "one", 2, why="work back from the centre angle")
# U12-L1 Introduction to bearings
o("U12-L1", "*", "x-", "drop", why=DUP)
o("U12-L1", "e", "0-green-0", "one", 1); o("U12-L1", "e", "0-green-1", "one", 1); o("U12-L1", "e", "0-green-2", "drop", why="the same skill as 0-green-0")
o("U12-L1", "e", "1-green-0", "one", 1); o("U12-L1", "e", "1-green-1", "one", 1); o("U12-L1", "e", "1-green-2", "one", 1)
o("U12-L1", "m", "0-yellow-0", "one", 1); o("U12-L1", "m", "0-yellow-1", "one", 1); o("U12-L1", "m", "0-yellow-2", "one", 1)
o("U12-L1", "m", "1-yellow-0", "drop", why="the same skill as the stepped question"); o("U12-L1", "m", "1-yellow-1", "drop", why="the same skill as the stepped question"); o("U12-L1", "m", "1-yellow-2", "drop", why="the same skill as the stepped question")
o("U12-L1", "h", "0-red-0", "drop", why="one step"); o("U12-L1", "h", "0-red-1", "drop", why=CHO); o("U12-L1", "h", "0-red-2", "one", 2, why="add, then past 360 take 360 off")
o("U12-L1", "h", "1-red-0", "one", 2, why="the change is the exterior angle"); o("U12-L1", "h", "1-red-1", "drop", why="the same skill as the stepped question"); o("U12-L1", "h", "1-red-2", "one", 2, why="which exterior angle fits")
# U12-L2 Bearings and the Cartesian plane
o("U12-L2", "*", "x-", "drop", why=DUP)
o("U12-L2", "e", "0-green-0", "one", 1); o("U12-L2", "e", "0-green-1", "drop", why="the same skill as 0-green-0"); o("U12-L2", "e", "0-green-2", "one", 1)
o("U12-L2", "e", "1-green-0", "drop", why="the same skill as 0-yellow-1"); o("U12-L2", "e", "1-green-1", "drop", why="the same skill as 0-yellow-1"); o("U12-L2", "e", "1-green-2", "drop", why="the same skill as 0-green-2")
o("U12-L2", "m", "0-yellow-0", "drop", why="the same skill as 0-yellow-1"); o("U12-L2", "m", "0-yellow-1", "one", 1); o("U12-L2", "m", "0-yellow-2", "one", 1)
o("U12-L2", "m", "1-yellow-0", "drop", why=CHO); o("U12-L2", "m", "1-yellow-1", "one", 1); o("U12-L2", "m", "1-yellow-2", "all", 1, why="both coordinates")
o("U12-L2", "h", "0-red-0", "drop", why="the same skill as 0-yellow-1"); o("U12-L2", "h", "0-red-1", "drop", why=CHO); o("U12-L2", "h", "0-red-2", "one", 2, why="count the diagonal steps")
o("U12-L2", "h", "1-red-0", "drop", why="the same skill as 0-red-2"); o("U12-L2", "h", "1-red-1", "drop", why="the same skill as 1-yellow-1"); o("U12-L2", "h", "1-red-2", "drop", why="the same skill as the stepped route question")
# U12-L3 Bearings and polar grids
o("U12-L3", "*", "x-", "drop", why=DUP)
o("U12-L3", "e", "0-green-0", "one", 1); o("U12-L3", "e", "0-green-1", "one", 1); o("U12-L3", "e", "0-green-2", "drop", why="the same skill as 0-green-0")
o("U12-L3", "e", "1-green-0", "drop", why="the same skill as 0-green-0"); o("U12-L3", "e", "1-green-1", "drop", why="the same skill as 0-green-1"); o("U12-L3", "e", "1-green-2", "drop", why=CHO)
o("U12-L3", "m", "0-yellow-0", "drop", why="the same skill as 0-yellow-2"); o("U12-L3", "m", "0-yellow-1", "drop", why="the same skill as the U12-L1 halfway question"); o("U12-L3", "m", "0-yellow-2", "one", 1)
o("U12-L3", "m", "1-yellow-0", "one", 1); o("U12-L3", "m", "1-yellow-1", "drop", why="the same skill as the stepped rectangle question"); o("U12-L3", "m", "1-yellow-2", "drop", why=CHO)
o("U12-L3", "h", "0-red-0", "drop", why="the same skill as the stepped kite question"); o("U12-L3", "h", "0-red-1", "one", 2, why="see A, O and B are on one line, then add"); o("U12-L3", "h", "0-red-2", "drop", why="the same skill as 0-yellow-2")
o("U12-L3", "h", "1-red-0", "drop", why="the same skill as the stepped kite question"); o("U12-L3", "h", "1-red-1", "drop", why="the same skill as the stepped kite question"); o("U12-L3", "h", "1-red-2", "drop", why=CHO)
# U12-L4 Finding your bearings (journeys on an isometric grid)
o("U12-L4", "*", "x-", "drop", why=DUP)
o("U12-L4", "e", "0-green-0", "all", 1, why="distance and bearing of one leg"); o("U12-L4", "e", "0-green-1", "drop", why="the same skill as 0-green-0"); o("U12-L4", "e", "0-green-2", "drop", why="the same skill as 0-yellow-2")
o("U12-L4", "e", "1-green-0", "one", 1); o("U12-L4", "e", "1-green-1", "drop", why="the same skill as 1-green-0"); o("U12-L4", "e", "1-green-2", "drop", why="the same skill as 0-yellow-2")
o("U12-L4", "m", "0-yellow-0", "drop", why="the same skill as 0-yellow-2"); o("U12-L4", "m", "0-yellow-1", "one", 1); o("U12-L4", "m", "0-yellow-2", "one", 1)
o("U12-L4", "m", "1-yellow-0", "drop", why="the same skill as 1-green-0"); o("U12-L4", "m", "1-yellow-1", "drop", why="the same skill as the order judgement"); o("U12-L4", "m", "1-yellow-2", "drop", why="the same skill as the order judgement")
o("U12-L4", "h", "0-red-0", "drop", why="the same skill as the stepped closed journey"); o("U12-L4", "h", "0-red-1", "drop", why="a step of the stepped closed journey"); o("U12-L4", "h", "0-red-2", "one", 2, why="an equilateral triangle, then the bearing of the end")
o("U12-L4", "h", "1-red-0", "drop", why="the same skill as the stepped closed journey"); o("U12-L4", "h", "1-red-1", "drop", why="the same skill as the stepped closed journey"); o("U12-L4", "h", "1-red-2", "drop", why="the same skill as the order judgement")
# U12-L5 Bearings: finding missing angles
o("U12-L5", "*", "x-", "drop", why=DUP)
o("U12-L5", "e", "0-green-0", "drop", why="reading one angle off the diagram"); o("U12-L5", "e", "0-green-1", "one", 1); o("U12-L5", "e", "0-green-2", "drop", why="the same skill as 0-green-1")
o("U12-L5", "e", "1-green-0", "one", 1); o("U12-L5", "e", "1-green-1", "drop", why="the same skill as 1-yellow-0"); o("U12-L5", "e", "1-green-2", "drop", why="a step of the stepped turn question")
o("U12-L5", "m", "0-yellow-0", "one", 1); o("U12-L5", "m", "0-yellow-1", "drop", why="the same skill as 0-green-1"); o("U12-L5", "m", "0-yellow-2", "one", 1)
o("U12-L5", "m", "1-yellow-0", "drop", why="the same skill as the U12-L4 back bearings"); o("U12-L5", "m", "1-yellow-1", "drop", why="the same skill as 1-green-0"); o("U12-L5", "m", "1-yellow-2", "drop", why="the same skill as the stepped turn question")
o("U12-L5", "h", "0-red-0", "one", 2, why="go through north: two angles, then add"); o("U12-L5", "h", "0-red-1", "drop", why="the same skill as 0-yellow-0"); o("U12-L5", "h", "0-red-2", "drop", why="the same skill as the co-interior judgement")
o("U12-L5", "h", "1-red-0", "drop", why="the same skill as the U12-L4 back bearings"); o("U12-L5", "h", "1-red-1", "drop", why="the same skill as 0-yellow-0"); o("U12-L5", "h", "1-red-2", "one", 3, why="two back bearings, then the angle at C")
# U12-L6 Generalising A from B and B from A
o("U12-L6", "*", "x-", "drop", why=DUP)
o("U12-L6", "e", "0-green-0", "drop", why="the same skill as U12-L5 1-green-0"); o("U12-L6", "e", "0-green-1", "drop", why="the same skill as the U12-L4 back bearings"); o("U12-L6", "e", "0-green-2", "drop", why="always 180")
o("U12-L6", "e", "1-green-0", "one", 1); o("U12-L6", "e", "1-green-1", "one", 1); o("U12-L6", "e", "1-green-2", "drop", why="the same skill as the stepped total question")
o("U12-L6", "m", "0-yellow-0", "drop", why="the same skill as the U12-L4 back bearings"); o("U12-L6", "m", "0-yellow-1", "drop", why="the same skill as the U12-L4 back bearings"); o("U12-L6", "m", "0-yellow-2", "drop", why="a yes/no box on its own: it's in the pair judgement")
o("U12-L6", "m", "1-yellow-0", "one", 2, why="form the equation, then solve"); o("U12-L6", "m", "1-yellow-1", "drop", why="the same skill as the stepped total question"); o("U12-L6", "m", "1-yellow-2", "drop", why="the same skill as 1-yellow-0")
o("U12-L6", "h", "0-red-0", "drop", why="the same skill as the stepped total question"); o("U12-L6", "h", "0-red-1", "drop", why="the same skill as the U12-L4 back bearings"); o("U12-L6", "h", "0-red-2", "drop", why="the same skill as 1-red-0")
o("U12-L6", "h", "1-red-0", "one", 2, why="which is larger, then solve"); o("U12-L6", "h", "1-red-1", "all", 2, why="x and kx, then both bearings"); o("U12-L6", "h", "1-red-2", "one", 2, why="see one straight line, then the bearing back")
# U12-L7 Bearing intersections
o("U12-L7", "*", "x-", "drop", why=DUP)
o("U12-L7", "e", "0-green-0", "drop", why="a step of the stepped angle question"); o("U12-L7", "e", "0-green-1", "drop", why="a step of the stepped angle question"); o("U12-L7", "e", "0-green-2", "one", 1)
o("U12-L7", "e", "1-green-0", "all", 1); o("U12-L7", "e", "1-green-1", "drop", why="reading a compass point off the diagram"); o("U12-L7", "e", "1-green-2", "one", 1)
o("U12-L7", "m", "0-yellow-0", "one", 1); o("U12-L7", "m", "0-yellow-1", "drop", why="the same skill as the stepped angle question"); o("U12-L7", "m", "0-yellow-2", "drop", why="a yes/no box on its own: it's in the meeting judgement")
o("U12-L7", "m", "1-yellow-0", "all", 1); o("U12-L7", "m", "1-yellow-1", "all", 1); o("U12-L7", "m", "1-yellow-2", "all", 2, why="one straight line and one diagonal")
o("U12-L7", "h", "0-red-0", "one", 2, why="the angles at A and B, then C"); o("U12-L7", "h", "0-red-1", "one", 3, why="angle at B, then at A, then x"); o("U12-L7", "h", "0-red-2", "one", 2, why="AB points north: both angles, then C")
o("U12-L7", "h", "1-red-0", "all", 2, why="step along a diagonal to meet a straight line"); o("U12-L7", "h", "1-red-1", "one", 2, why="find C, then the bearing from D"); o("U12-L7", "h", "1-red-2", "drop", why="the same skill as 1-yellow-2")
# U12-L8 Bearings and loci
o("U12-L8", "*", "x-", "drop", why=DUP)
o("U12-L8", "e", "0-green-0", "one", 1); o("U12-L8", "e", "0-green-1", "all", 1); o("U12-L8", "e", "0-green-2", "drop", why="the same skill as 0-green-1")
o("U12-L8", "e", "1-green-0", "one", 1); o("U12-L8", "e", "1-green-1", "all", 1); o("U12-L8", "e", "1-green-2", "drop", why="the same skill as 1-green-1")
o("U12-L8", "m", "0-yellow-0", "all", 1, mv="easy", why="one step: a distance along a compass direction"); o("U12-L8", "m", "0-yellow-1", "one", 1); o("U12-L8", "m", "0-yellow-2", "one", 2, why="both crossings, then which way from P")
o("U12-L8", "m", "1-yellow-0", "drop", why="a yes/no style count: it's in the circles judgement"); o("U12-L8", "m", "1-yellow-1", "all", 2, why="both crossings, then the side"); o("U12-L8", "m", "1-yellow-2", "all", 1)
o("U12-L8", "h", "0-red-0", "all", 2, why="both crossings, then which side of P"); o("U12-L8", "h", "0-red-1", "all", 2, why="just touching: the top and bottom (or sides) of the circle"); o("U12-L8", "h", "0-red-2", "all", 3, why="both crossings, the bearing range, then pick one")
o("U12-L8", "h", "1-red-0", "one", 2, why="add the distances, compare with AB"); o("U12-L8", "h", "1-red-1", "all", 2, why="both crossings, then the bearing range"); o("U12-L8", "h", "1-red-2", "drop", why="the same skill as the stepped two-circle question")
# ================= Unit 13 Circles =================
# U13-L1 Anatomy of a circle
o("U13-L1", "*", "x-", "drop", why=DUP)
o("U13-L1", "e", "0-green-0", "one", 1); o("U13-L1", "e", "0-green-1", "one", 1); o("U13-L1", "e", "0-green-2", "drop", why="the same skill as 0-yellow-0")
o("U13-L1", "e", "1-green-0", "drop", why="the answer is always the two radii"); o("U13-L1", "e", "1-green-1", "drop", why="a step of the stepped angle question"); o("U13-L1", "e", "1-green-2", "one", 1)
o("U13-L1", "m", "0-yellow-0", "one", 1, mv="easy", why="one step: doubling"); o("U13-L1", "m", "0-yellow-1", "one", 1, mv="easy", why="one step: halving"); o("U13-L1", "m", "0-yellow-2", "drop", why="a yes/no box on its own: it's in the chord judgement")
o("U13-L1", "m", "1-yellow-0", "one", 1); o("U13-L1", "m", "1-yellow-1", "one", 2, why="the other base angle, then 180 − both"); o("U13-L1", "m", "1-yellow-2", "one", 1)
o("U13-L1", "h", "0-red-0", "one", 2, why="change a diameter to a radius, then subtract"); o("U13-L1", "h", "0-red-1", "one", 2, why="length and width in diameters, then the perimeter"); o("U13-L1", "h", "0-red-2", "one", 1, mv="medium", why="one idea: the longest chord is the diameter")
o("U13-L1", "h", "1-red-0", "one", 2, why="see six equilateral triangles, then the perimeter"); o("U13-L1", "h", "1-red-1", "one", 2, why="see that every side is a radius"); o("U13-L1", "h", "1-red-2", "drop", why="the same skill as the stepped angle question")
# U13-L2 Circle constructions
o("U13-L2", "*", "x-", "drop", why=DUP)
o("U13-L2", "e", "0-green-0", "one", 1); o("U13-L2", "e", "0-green-1", "drop", why="the same skill as 0-green-0"); o("U13-L2", "e", "0-green-2", "one", 1)
o("U13-L2", "e", "1-green-0", "one", 1); o("U13-L2", "e", "1-green-1", "one", 1); o("U13-L2", "e", "1-green-2", "drop", why="the same skill as 0-green-0")
o("U13-L2", "m", "0-yellow-0", "one", 1, mv="easy", why="one idea: every side is the radius"); o("U13-L2", "m", "0-yellow-1", "one", 1); o("U13-L2", "m", "0-yellow-2", "drop", why="a yes/no box on its own: it's in the triangle judgement")
o("U13-L2", "m", "1-yellow-0", "one", 1); o("U13-L2", "m", "1-yellow-1", "drop", why="the same skill as the stepped kite question"); o("U13-L2", "m", "1-yellow-2", "one", 1)
o("U13-L2", "h", "0-red-0", "one", 2, why="the circles must cross: compare with the sum and the difference"); o("U13-L2", "h", "0-red-1", "one", 2, why="see six steps of one radius"); o("U13-L2", "h", "0-red-2", "one", 2, why="see that all four sides are radii")
o("U13-L2", "h", "1-red-0", "drop", why="the same skill as the stepped missing-radius question"); o("U13-L2", "h", "1-red-1", "one", 2, why="two equilateral triangles, then halve or add"); o("U13-L2", "h", "1-red-2", "one", 2, why="see the equilateral triangle OPQ")
# U13-L3 Circumference
o("U13-L3", "*", "x-", "drop", why=DUP)
o("U13-L3", "e", "0-green-0", "one", 1); o("U13-L3", "e", "0-green-1", "drop", why="the same skill as 0-yellow-0"); o("U13-L3", "e", "0-green-2", "drop", why="the same skill as 0-yellow-1")
o("U13-L3", "e", "1-green-0", "one", 1); o("U13-L3", "e", "1-green-1", "one", 1); o("U13-L3", "e", "1-green-2", "drop", why="the same skill as the stepped semicircle question")
o("U13-L3", "m", "0-yellow-0", "one", 1, mv="easy", why="one step: π × d"); o("U13-L3", "m", "0-yellow-1", "one", 1); o("U13-L3", "m", "0-yellow-2", "one", 1, mv="easy", why="one step: 2 × r in front of π")
o("U13-L3", "m", "1-yellow-0", "one", 1); o("U13-L3", "m", "1-yellow-1", "drop", why="the same skill as the stepped semicircle question"); o("U13-L3", "m", "1-yellow-2", "one", 2, why="the diameter first, then half the circumference plus the diameter")
o("U13-L3", "h", "0-red-0", "one", 2, why="rearrange C = πd"); o("U13-L3", "h", "0-red-1", "one", 1, mv="medium", why="read the diameter from the π form"); o("U13-L3", "h", "0-red-2", "one", 2, why="two circumferences, then the difference")
o("U13-L3", "h", "1-red-0", "one", 2, why="a quarter of the circumference plus two radii"); o("U13-L3", "h", "1-red-1", "one", 1, mv="medium", why="work back from half the circumference"); o("U13-L3", "h", "1-red-2", "one", 3, why="three sides, the semicircle's curve, then add")
# U13-L4 Perimeter of compound shapes
o("U13-L4", "*", "x-", "drop", why=DUP)
o("U13-L4", "e", "0-green-0", "one", 1); o("U13-L4", "e", "0-green-1", "drop", why="the same skill as 0-green-0"); o("U13-L4", "e", "0-green-2", "drop", why="the same skill as the stepped L-shape question")
o("U13-L4", "e", "1-green-0", "one", 1); o("U13-L4", "e", "1-green-1", "one", 1); o("U13-L4", "e", "1-green-2", "drop", why="the same skill as the stepped semicircle question")
o("U13-L4", "m", "0-yellow-0", "one", 1, mv="easy", why="one idea: the join disappears"); o("U13-L4", "m", "0-yellow-1", "one", 1, mv="easy", why="one idea: five equal outside edges"); o("U13-L4", "m", "0-yellow-2", "one", 2, why="the hidden lengths, then add")
o("U13-L4", "m", "1-yellow-0", "one", 2, why="two semicircles make a circle, then add"); o("U13-L4", "m", "1-yellow-1", "drop", why="the same skill as the stepped cut-out question"); o("U13-L4", "m", "1-yellow-2", "one", 2, why="four straight edges, then a quarter of the circumference")
o("U13-L4", "h", "0-red-0", "one", 1, mv="medium", why="one idea: the same perimeter as the rectangle round it"); o("U13-L4", "h", "0-red-1", "one", 2, why="sketch it, then go round the outside"); o("U13-L4", "h", "0-red-2", "one", 2, why="halve the perimeter, then subtract the width")
o("U13-L4", "h", "1-red-0", "one", 2, why="no straight edges: four semicircles make two circles"); o("U13-L4", "h", "1-red-1", "one", 2, why="three curves, then add"); o("U13-L4", "h", "1-red-2", "one", 3, why="two shortened sides, the quarter circle, then add")
# U13-L5 Area of circles
o("U13-L5", "*", "x-", "drop", why=DUP)
o("U13-L5", "e", "0-green-0", "one", 1); o("U13-L5", "e", "0-green-1", "drop", why="the same skill as 0-yellow-0"); o("U13-L5", "e", "0-green-2", "one", 1)
o("U13-L5", "e", "1-green-0", "one", 1); o("U13-L5", "e", "1-green-1", "drop", why="the same skill as 1-green-0"); o("U13-L5", "e", "1-green-2", "drop", why="the same skill as the stepped ring question")
o("U13-L5", "m", "0-yellow-0", "one", 1, mv="easy", why="one step: π × r²"); o("U13-L5", "m", "0-yellow-1", "drop", why="the same skill as the stepped diameter question"); o("U13-L5", "m", "0-yellow-2", "one", 1)
o("U13-L5", "m", "1-yellow-0", "drop", why="the same skill as the stepped ring question"); o("U13-L5", "m", "1-yellow-1", "drop", why="the same skill as the stepped square question"); o("U13-L5", "m", "1-yellow-2", "one", 2, why="the whole circle, then halve")
o("U13-L5", "h", "0-red-0", "drop", why="the same skill as the stepped backwards question"); o("U13-L5", "h", "0-red-1", "one", 1, mv="medium", why="one idea: the number in front of π is r²"); o("U13-L5", "h", "0-red-2", "one", 2, why="both areas, then divide")
o("U13-L5", "h", "1-red-0", "one", 2, why="halve the diameters, then whole − hole"); o("U13-L5", "h", "1-red-1", "one", 2, why="the big circle, then take away two small ones"); o("U13-L5", "h", "1-red-2", "one", 2, why="add the small circle back, then square root")
# U13-L6 Area of sectors
o("U13-L6", "*", "x-", "drop", why=DUP)
o("U13-L6", "e", "0-green-0", "one", 1); o("U13-L6", "e", "0-green-1", "drop", why="a step of the stepped sector question"); o("U13-L6", "e", "0-green-2", "one", 1)
o("U13-L6", "e", "1-green-0", "drop", why="the area of a circle on its own: Lesson 5"); o("U13-L6", "e", "1-green-1", "one", 1); o("U13-L6", "e", "1-green-2", "drop", why="the same skill as the stepped major-sector question")
o("U13-L6", "m", "0-yellow-0", "one", 1, mv="easy", why="one step: a simple fraction of πr²"); o("U13-L6", "m", "0-yellow-1", "drop", why="the same skill as the stepped sector question"); o("U13-L6", "m", "0-yellow-2", "one", 1)
o("U13-L6", "m", "1-yellow-0", "one", 1); o("U13-L6", "m", "1-yellow-1", "drop", why="the same skill as 1-yellow-0"); o("U13-L6", "m", "1-yellow-2", "one", 1)
o("U13-L6", "h", "0-red-0", "drop", why="the same skill as the stepped major-sector question"); o("U13-L6", "h", "0-red-1", "one", 2, why="the fraction, then that fraction of the area"); o("U13-L6", "h", "0-red-2", "one", 2, why="the fraction of the circle, then × 360")
o("U13-L6", "h", "1-red-0", "drop", why="the same skill as 0-red-2"); o("U13-L6", "h", "1-red-1", "drop", why="the same skill as the stepped angle question"); o("U13-L6", "h", "1-red-2", "one", 1, mv="medium", why="one idea: how many sectors make 360°")
# U13-L7 Area and perimeter of compound shapes (1)
o("U13-L7", "*", "x-", "drop", why=DUP)
o("U13-L7", "e", "0-green-0", "one", 1); o("U13-L7", "e", "0-green-1", "one", 1); o("U13-L7", "e", "0-green-2", "drop", why="the same skill as the stepped rectangle-and-semicircle question")
o("U13-L7", "e", "1-green-0", "one", 1); o("U13-L7", "e", "1-green-1", "drop", why="the same skill as the stepped sector-perimeter question"); o("U13-L7", "e", "1-green-2", "drop", why="the area of a sector on its own: Lesson 6")
o("U13-L7", "m", "0-yellow-0", "one", 2, why="the square, then take away the quarter circle"); o("U13-L7", "m", "0-yellow-1", "one", 2, why="two semicircles make a circle, then add"); o("U13-L7", "m", "0-yellow-2", "drop", why="the same skill as 0-yellow-0")
o("U13-L7", "m", "1-yellow-0", "drop", why="the same skill as the stepped sector-perimeter question"); o("U13-L7", "m", "1-yellow-1", "one", 2, why="half the circumference, plus the diameter"); o("U13-L7", "m", "1-yellow-2", "one", 1)
o("U13-L7", "h", "0-red-0", "drop", why="the same skill as the stepped corners question"); o("U13-L7", "h", "0-red-1", "one", 2, why="the triangle, then the semicircle on the longest side"); o("U13-L7", "h", "0-red-2", "one", 2, why="four semicircles make two circles, then add the square")
o("U13-L7", "h", "1-red-0", "one", 2, why="the two short sides, then half of π × the longest side"); o("U13-L7", "h", "1-red-1", "one", 2, why="two quarter circles, then take away the square"); o("U13-L7", "h", "1-red-2", "one", 2, why="the arc as a fraction of 2πr, then × 360")
# U13-L8 Area and perimeter of compound shapes (2): running tracks
o("U13-L8", "*", "x-", "drop", why=DUP)
o("U13-L8", "e", "0-green-0", "one", 1); o("U13-L8", "e", "0-green-1", "one", 1); o("U13-L8", "e", "0-green-2", "drop", why="the same skill as the stepped lap question")
o("U13-L8", "e", "1-green-0", "one", 1); o("U13-L8", "e", "1-green-1", "drop", why="a step of the stepped area question"); o("U13-L8", "e", "1-green-2", "drop", why="the same skill as the stepped area question")
o("U13-L8", "m", "0-yellow-0", "drop", why="the same skill as the stepped lap question"); o("U13-L8", "m", "0-yellow-1", "one", 2, why="double the radius, then the lap"); o("U13-L8", "m", "0-yellow-2", "one", 1, mv="easy", why="one step: π × 2w")
o("U13-L8", "m", "1-yellow-0", "drop", why="the same skill as the stepped area question"); o("U13-L8", "m", "1-yellow-1", "drop", why="the same skill as the stepped lane question"); o("U13-L8", "m", "1-yellow-2", "one", 1, mv="easy", why="one idea: big circle − small circle")
o("U13-L8", "h", "0-red-0", "one", 2, why="take the circle off the lap, then halve"); o("U13-L8", "h", "0-red-1", "one", 2, why="count the lanes out, then π × 2w for each"); o("U13-L8", "h", "0-red-2", "one", 1, mv="medium", why="one idea: there are two straights")
o("U13-L8", "h", "1-red-0", "one", 3, why="the straight, the rectangle, then add the circle"); o("U13-L8", "h", "1-red-1", "one", 2, why="the area, then the cost"); o("U13-L8", "h", "1-red-2", "one", 2, why="both areas, then the difference")
# ================= Unit 14 Volume and surface area of prisms =================
# U1-L1 Number grid sequences
o("U1-L1", "*", "x-", "drop", why=DUP)
o("U1-L1", "e", "0-green-0", "drop", why="reading the first row is too small a step"); o("U1-L1", "e", "0-green-1", "drop", why="the same skill as 0-yellow-0"); o("U1-L1", "e", "0-green-2", "one", 1)
o("U1-L1", "e", "1-green-0", "one", 1); o("U1-L1", "e", "1-green-1", "drop", why="a step of the shifted-multiples question"); o("U1-L1", "e", "1-green-2", "drop", why="the same skill as 0-green-2")
o("U1-L1", "m", "0-yellow-0", "one", 1, mv="easy", why="one idea: the difference is the columns"); o("U1-L1", "m", "0-yellow-1", "drop", why="the same skill as the stepped column question"); o("U1-L1", "m", "0-yellow-2", "one", 1, mv="easy", why="one step: add the columns")
o("U1-L1", "m", "1-yellow-0", "all", 2); o("U1-L1", "m", "1-yellow-1", "one", 1, mv="easy", why="one multiple, then shift it"); o("U1-L1", "m", "1-yellow-2", "drop", why="a yes/no answer")
o("U1-L1", "h", "0-red-0", "one", 1, mv="medium", why="one step: the gap is the columns"); o("U1-L1", "h", "0-red-1", "drop", why="a yes/no answer"); o("U1-L1", "h", "0-red-2", "drop", why="the same skill as the stepped column question")
o("U1-L1", "h", "1-red-0", "one", 1, mv="medium", why="one multiple, then shift it"); o("U1-L1", "h", "1-red-1", "drop", why="the same skill as the stepped two-sequences question"); o("U1-L1", "h", "1-red-2", "drop", why="the same skill as the stepped which-column question")
# U1-L2 Tracking calculations
o("U1-L2", "*", "x-", "drop", why=DUP)
o("U1-L2", "e", "0-green-0", "drop", why="counting shaded rows is too small a step"); o("U1-L2", "e", "0-green-1", "all", 2); o("U1-L2", "e", "0-green-2", "drop", why="the same skill as 0-yellow-0")
o("U1-L2", "e", "1-green-0", "drop", why="too small a step"); o("U1-L2", "e", "1-green-1", "drop", why="a step of 1-green-2"); o("U1-L2", "e", "1-green-2", "all", 2)
o("U1-L2", "m", "0-yellow-0", "all", 2); o("U1-L2", "m", "0-yellow-1", "all", 2); o("U1-L2", "m", "0-yellow-2", "one", 1, mv="easy", why="one calculation")
o("U1-L2", "m", "1-yellow-0", "all", 2); o("U1-L2", "m", "1-yellow-1", "one", 1); o("U1-L2", "m", "1-yellow-2", "all", 2, mv="easy", why="substitute three times")
o("U1-L2", "h", "0-red-0", "one", 1, mv="medium", why="one step: take off the column, divide by the full rows"); o("U1-L2", "h", "0-red-1", "drop", why="a yes/no answer"); o("U1-L2", "h", "0-red-2", "all", 2, mv="easy", why="one multiplication")
o("U1-L2", "h", "1-red-0", "one", 1); o("U1-L2", "h", "1-red-1", "drop", why="a yes/no answer"); o("U1-L2", "h", "1-red-2", "all", 2, mv="medium", why="read the calculation: no working")
# U1-L3 Generalising linear sequences
o("U1-L3", "*", "x-", "drop", why=DUP)
o("U1-L3", "e", "0-green-0", "one", 1); o("U1-L3", "e", "0-green-1", "drop", why="a yes/no answer"); o("U1-L3", "e", "0-green-2", "all", 2)
o("U1-L3", "e", "1-green-0", "drop", why="too small a step"); o("U1-L3", "e", "1-green-1", "all", 2); o("U1-L3", "e", "1-green-2", "one", 1)
o("U1-L3", "m", "0-yellow-0", "all", 2); o("U1-L3", "m", "0-yellow-1", "all", 2); o("U1-L3", "m", "0-yellow-2", "all", 2)
o("U1-L3", "m", "1-yellow-0", "all", 2); o("U1-L3", "m", "1-yellow-1", "one", 1); o("U1-L3", "m", "1-yellow-2", "one", 1)
o("U1-L3", "h", "0-red-0", "one", 1); o("U1-L3", "h", "0-red-1", "all", 2, mv="medium", why="check the difference, then one division"); o("U1-L3", "h", "0-red-2", "one", 1, mv="medium", why="one step: change ÷ jumps")
o("U1-L3", "h", "1-red-0", "all", 2, mv="medium", why="substitute twice"); o("U1-L3", "h", "1-red-1", "drop", why="a yes/no answer"); o("U1-L3", "h", "1-red-2", "drop", why="a yes/no answer")
# U1-L4 Position-to-term rules
o("U1-L4", "*", "x-", "drop", why=DUP)
o("U1-L4", "e", "0-green-0", "one", 1); o("U1-L4", "e", "0-green-1", "drop", why="the same skill as 0-yellow-1"); o("U1-L4", "e", "0-green-2", "one", 1)
o("U1-L4", "e", "1-green-0", "drop", why="too small a step"); o("U1-L4", "e", "1-green-1", "one", 1); o("U1-L4", "e", "1-green-2", "one", 1)
o("U1-L4", "m", "0-yellow-0", "all", 2); o("U1-L4", "m", "0-yellow-1", "one", 1); o("U1-L4", "m", "0-yellow-2", "drop", why="the answer has a different number of parts when the number isn't in")
o("U1-L4", "m", "1-yellow-0", "all", 2); o("U1-L4", "m", "1-yellow-1", "one", 1); o("U1-L4", "m", "1-yellow-2", "all", 2)
o("U1-L4", "h", "0-red-0", "all", 2); o("U1-L4", "h", "0-red-1", "all", 2); o("U1-L4", "h", "0-red-2", "drop", why="a yes/no answer")
o("U1-L4", "h", "1-red-0", "all", 2, mv="medium", why="check n = 1, then one subtraction"); o("U1-L4", "h", "1-red-1", "all", 2); o("U1-L4", "h", "1-red-2", "one", 1)
# U1-L5 Number grid sequences (descending)
o("U1-L5", "*", "x-", "drop", why=DUP)
o("U1-L5", "e", "0-green-0", "all", 2); o("U1-L5", "e", "0-green-1", "drop", why="too small a step"); o("U1-L5", "e", "0-green-2", "all", 2)
o("U1-L5", "e", "1-green-0", "drop", why="too small a step"); o("U1-L5", "e", "1-green-1", "one", 1); o("U1-L5", "e", "1-green-2", "one", 1)
o("U1-L5", "m", "0-yellow-0", "all", 2); o("U1-L5", "m", "0-yellow-1", "all", 2); o("U1-L5", "m", "0-yellow-2", "all", 2)
o("U1-L5", "m", "1-yellow-0", "all", 2); o("U1-L5", "m", "1-yellow-1", "one", 1); o("U1-L5", "m", "1-yellow-2", "all", 2)
o("U1-L5", "h", "0-red-0", "all", 2); o("U1-L5", "h", "0-red-1", "one", 1, mv="medium", why="one step: change ÷ jumps"); o("U1-L5", "h", "0-red-2", "one", 1)
o("U1-L5", "h", "1-red-0", "all", 2); o("U1-L5", "h", "1-red-1", "all", 2, mv="medium", why="multiply two numbers"); o("U1-L5", "h", "1-red-2", "drop", why="the answer has a different number of parts when the number isn't in")
# U1-L6 Tracking calculations (dot chains)
o("U1-L6", "*", "x-", "drop", why=DUP)
o("U1-L6", "e", "0-green-0", "one", 1); o("U1-L6", "e", "0-green-1", "drop", why="too small a step"); o("U1-L6", "e", "0-green-2", "one", 1)
o("U1-L6", "e", "1-green-0", "drop", why="too small a step"); o("U1-L6", "e", "1-green-1", "one", 1); o("U1-L6", "e", "1-green-2", "one", 1)
o("U1-L6", "m", "0-yellow-0", "one", 1); o("U1-L6", "m", "0-yellow-1", "all", 2); o("U1-L6", "m", "0-yellow-2", "one", 1)
o("U1-L6", "m", "1-yellow-0", "one", 1); o("U1-L6", "m", "1-yellow-1", "one", 1); o("U1-L6", "m", "1-yellow-2", "all", 2)
o("U1-L6", "h", "0-red-0", "one", 1); o("U1-L6", "h", "0-red-1", "all", 2); o("U1-L6", "h", "0-red-2", "one", 1)
o("U1-L6", "h", "1-red-0", "drop", why="a yes/no answer"); o("U1-L6", "h", "1-red-1", "all", 2); o("U1-L6", "h", "1-red-2", "one", 1, mv="medium", why="one step back from a multiple")
# U1-L7 Generalising linear sequences (growing patterns)
o("U1-L7", "*", "x-", "drop", why=DUP)
o("U1-L7", "e", "0-green-0", "one", 1); o("U1-L7", "e", "0-green-1", "drop", why="too small a step"); o("U1-L7", "e", "0-green-2", "one", 1)
o("U1-L7", "e", "1-green-0", "drop", why="too small a step"); o("U1-L7", "e", "1-green-1", "one", 1); o("U1-L7", "e", "1-green-2", "one", 1)
o("U1-L7", "m", "0-yellow-0", "all", 2); o("U1-L7", "m", "0-yellow-1", "one", 1); o("U1-L7", "m", "0-yellow-2", "one", 1, mv="easy", why="one multiplication")
o("U1-L7", "m", "1-yellow-0", "all", 2); o("U1-L7", "m", "1-yellow-1", "all", 2); o("U1-L7", "m", "1-yellow-2", "one", 1)
o("U1-L7", "h", "0-red-0", "one", 1); o("U1-L7", "h", "0-red-1", "one", 1, mv="medium", why="one step: change ÷ steps"); o("U1-L7", "h", "0-red-2", "drop", why="a yes/no answer")
o("U1-L7", "h", "1-red-0", "all", 2); o("U1-L7", "h", "1-red-1", "all", 2); o("U1-L7", "h", "1-red-2", "one", 1)
# U1-L8 Position-to-term rules (term-to-term rules)
o("U1-L8", "*", "x-", "drop", why=DUP)
o("U1-L8", "e", "0-green-0", "one", 1); o("U1-L8", "e", "0-green-1", "all", 2); o("U1-L8", "e", "0-green-2", "one", 1)
o("U1-L8", "e", "1-green-0", "one", 1); o("U1-L8", "e", "1-green-1", "all", 2); o("U1-L8", "e", "1-green-2", "drop", why="a yes/no answer")
o("U1-L8", "m", "0-yellow-0", "all", 2); o("U1-L8", "m", "0-yellow-1", "all", 2); o("U1-L8", "m", "0-yellow-2", "all", 2)
o("U1-L8", "m", "1-yellow-0", "one", 1); o("U1-L8", "m", "1-yellow-1", "all", 2); o("U1-L8", "m", "1-yellow-2", "one", 1)
o("U1-L8", "h", "0-red-0", "all", 2); o("U1-L8", "h", "0-red-1", "one", 1, mv="medium", why="divide back step by step"); o("U1-L8", "h", "0-red-2", "one", 1)
o("U1-L8", "h", "1-red-0", "one", 1, mv="medium", why="one substitution"); o("U1-L8", "h", "1-red-1", "all", 2); o("U1-L8", "h", "1-red-2", "one", 1)
# U2-L1 Expressions and equations
o("U2-L1", "*", "x-", "drop", why=DUP)
o("U2-L1", "e", "0-green-0", "drop", why=HINT); o("U2-L1", "e", "0-green-1", "drop", why=HINT); o("U2-L1", "e", "0-green-2", "one", 1); o("U2-L1", "e", "0-green-3", "one", 1); o("U2-L1", "e", "0-green-4", "one", 1)
o("U2-L1", "e", "1-green-0", "drop", why=HINT); o("U2-L1", "e", "1-green-1", "one", 1); o("U2-L1", "e", "1-green-2", "drop", why=HINT); o("U2-L1", "e", "1-green-3", "drop", why=HINT); o("U2-L1", "e", "1-green-4", "drop", why=HINT)
o("U2-L1", "m", "0-yellow-0", "one", 1); o("U2-L1", "m", "0-yellow-1", "one", 1); o("U2-L1", "m", "0-yellow-2", "one", 1); o("U2-L1", "m", "0-yellow-3", "one", 1); o("U2-L1", "m", "0-yellow-4", "one", 1)
o("U2-L1", "m", "1-yellow-0", "one", 1); o("U2-L1", "m", "1-yellow-1", "one", 1); o("U2-L1", "m", "1-yellow-2", "one", 1); o("U2-L1", "m", "1-yellow-3", "one", 1); o("U2-L1", "m", "1-yellow-4", "one", 2, why="forms the equation, then solves it")
o("U2-L1", "h", "0-red-0", "all", 2); o("U2-L1", "h", "0-red-1", "one", 1, mv="medium", why="one substitution"); o("U2-L1", "h", "0-red-2", "one", 1, mv="medium", why="one substitution"); o("U2-L1", "h", "0-red-3", "one", 2, why="a square and a negative"); o("U2-L1", "h", "0-red-4", "one", 1)
o("U2-L1", "h", "1-red-0", "drop", why=YN); o("U2-L1", "h", "1-red-1", "one", 2, why="forms the equation, then solves it"); o("U2-L1", "h", "1-red-2", "one", 2, why="forms the equation, then solves it"); o("U2-L1", "h", "1-red-3", "one", 1); o("U2-L1", "h", "1-red-4", "drop", why=YN)
# U2-L2 Equations and identities
o("U2-L2", "*", "x-", "drop", why=DUP)
o("U2-L2", "e", "0-green-0", "one", 1); o("U2-L2", "e", "0-green-1", "one", 1); o("U2-L2", "e", "0-green-2", "drop", why=YN); o("U2-L2", "e", "0-green-3", "drop", why=CHO); o("U2-L2", "e", "0-green-4", "drop", why=CHO)
o("U2-L2", "e", "1-green-0", "one", 1); o("U2-L2", "e", "1-green-1", "one", 1); o("U2-L2", "e", "1-green-2", "drop", why=HINT); o("U2-L2", "e", "1-green-3", "one", 1); o("U2-L2", "e", "1-green-4", "drop", why=HINT)
o("U2-L2", "m", "0-yellow-0", "drop", why=CHO); o("U2-L2", "m", "0-yellow-1", "all", 2); o("U2-L2", "m", "0-yellow-2", "one", 1); o("U2-L2", "m", "0-yellow-3", "one", 1); o("U2-L2", "m", "0-yellow-4", "one", 1)
o("U2-L2", "m", "1-yellow-0", "one", 1); o("U2-L2", "m", "1-yellow-1", "one", 1); o("U2-L2", "m", "1-yellow-2", "one", 1); o("U2-L2", "m", "1-yellow-3", "one", 1); o("U2-L2", "m", "1-yellow-4", "one", 2, why="forms the equation, then solves it")
o("U2-L2", "h", "0-red-0", "dep", d=2); o("U2-L2", "h", "0-red-1", "all", 2); o("U2-L2", "h", "0-red-2", "one", 1, mv="medium", why="one step"); o("U2-L2", "h", "0-red-3", "one", 2, why="letters on both sides"); o("U2-L2", "h", "0-red-4", "all", 2)
o("U2-L2", "h", "1-red-0", "one", 2, why="two brackets to expand"); o("U2-L2", "h", "1-red-1", "one", 2, why="forms the equation, then solves it"); o("U2-L2", "h", "1-red-2", "one", 2, why="letters on both sides"); o("U2-L2", "h", "1-red-3", "one", 2, why="forms the equation, then solves it"); o("U2-L2", "h", "1-red-4", "drop", why=CHO)
# U2-L3 Perimeter equations
o("U2-L3", "*", "x-", "drop", why=DUP)
o("U2-L3", "e", "0-green-0", "one", 1); o("U2-L3", "e", "0-green-1", "drop", why=HINT); o("U2-L3", "e", "0-green-2", "drop", why=HINT); o("U2-L3", "e", "0-green-3", "drop", why=HINT); o("U2-L3", "e", "0-green-4", "one", 1)
o("U2-L3", "e", "1-green-0", "one", 1); o("U2-L3", "e", "1-green-1", "one", 1); o("U2-L3", "e", "1-green-2", "one", 1); o("U2-L3", "e", "1-green-3", "one", 1); o("U2-L3", "e", "1-green-4", "one", 1)
o("U2-L3", "m", "0-yellow-0", "one", 1); o("U2-L3", "m", "0-yellow-1", "one", 1); o("U2-L3", "m", "0-yellow-2", "one", 1); o("U2-L3", "m", "0-yellow-3", "one", 1); o("U2-L3", "m", "0-yellow-4", "one", 1)
o("U2-L3", "m", "1-yellow-0", "one", 2, why="forms the equation, then solves it"); o("U2-L3", "m", "1-yellow-1", "one", 2, why="forms the equation, then solves it"); o("U2-L3", "m", "1-yellow-2", "one", 2, why="forms the equation, then solves it"); o("U2-L3", "m", "1-yellow-3", "one", 2, why="forms the equation, then solves it"); o("U2-L3", "m", "1-yellow-4", "all", 2)
o("U2-L3", "h", "0-red-0", "one", 1, mv="medium", why="two steps with a decimal"); o("U2-L3", "h", "0-red-1", "drop", why=HINT); o("U2-L3", "h", "0-red-2", "one", 1, mv="medium", why="a two-step equation written the other way round"); o("U2-L3", "h", "0-red-3", "one", 2, why="undoes a ÷ by multiplying"); o("U2-L3", "h", "0-red-4", "one", 2, why="a negative solution")
o("U2-L3", "h", "1-red-0", "one", 2, why="forms the equation from words"); o("U2-L3", "h", "1-red-1", "all", 2); o("U2-L3", "h", "1-red-2", "one", 2, why="two perimeters to compare"); o("U2-L3", "h", "1-red-3", "one", 2, why="works back from one side"); o("U2-L3", "h", "1-red-4", "all", 2)
# U2-L4 Bar modelling
o("U2-L4", "*", "x-", "drop", why=DUP)
o("U2-L4", "e", "0-green-0", "one", 1); o("U2-L4", "e", "0-green-1", "one", 1); o("U2-L4", "e", "0-green-2", "one", 1); o("U2-L4", "e", "0-green-3", "one", 1); o("U2-L4", "e", "0-green-4", "one", 1)
o("U2-L4", "e", "1-green-0", "one", 1); o("U2-L4", "e", "1-green-1", "one", 1); o("U2-L4", "e", "1-green-2", "drop", why=HINT); o("U2-L4", "e", "1-green-3", "one", 1); o("U2-L4", "e", "1-green-4", "one", 1)
o("U2-L4", "m", "0-yellow-0", "one", 2, why="forms the equation, then solves it"); o("U2-L4", "m", "0-yellow-1", "one", 2, why="forms the equation, then solves it"); o("U2-L4", "m", "0-yellow-2", "one", 2, why="forms the equation, then solves it"); o("U2-L4", "m", "0-yellow-3", "one", 2, why="forms the equation, then solves it"); o("U2-L4", "m", "0-yellow-4", "one", 2, why="forms the equation, then solves it")
o("U2-L4", "m", "1-yellow-0", "one", 2, why="forms the equation, then solves it"); o("U2-L4", "m", "1-yellow-1", "one", 2, why="forms the equation, then solves it"); o("U2-L4", "m", "1-yellow-2", "one", 2, why="forms the equation, then solves it"); o("U2-L4", "m", "1-yellow-3", "one", 2, why="forms the equation, then solves it"); o("U2-L4", "m", "1-yellow-4", "one", 2, why="forms the equation, then solves it")
o("U2-L4", "h", "0-red-0", "one", 2, why="forms the equation, then solves it"); o("U2-L4", "h", "0-red-1", "one", 2, why="forms the equation, then solves it"); o("U2-L4", "h", "0-red-2", "one", 2, why="forms the equation, then solves it"); o("U2-L4", "h", "0-red-3", "one", 2, why="forms the equation, then solves it"); o("U2-L4", "h", "0-red-4", "one", 2, why="forms the equation, then solves it")
o("U2-L4", "h", "1-red-0", "one", 2, why="forms the equation, then solves it"); o("U2-L4", "h", "1-red-1", "one", 2, why="forms the equation, then solves it"); o("U2-L4", "h", "1-red-2", "one", 2, why="forms the equation, then solves it"); o("U2-L4", "h", "1-red-3", "one", 2, why="forms the equation, then solves it"); o("U2-L4", "h", "1-red-4", "one", 2, why="forms the equation, then solves it")
# U2-L5 Equating linear expressions
o("U2-L5", "*", "x-", "drop", why=DUP)
o("U2-L5", "e", "0-green-0", "one", 1); o("U2-L5", "e", "0-green-1", "one", 1); o("U2-L5", "e", "0-green-2", "drop", why=HINT); o("U2-L5", "e", "0-green-3", "one", 1); o("U2-L5", "e", "0-green-4", "one", 1)
o("U2-L5", "e", "1-green-0", "one", 1); o("U2-L5", "e", "1-green-1", "one", 1); o("U2-L5", "e", "1-green-2", "one", 1); o("U2-L5", "e", "1-green-3", "one", 1); o("U2-L5", "e", "1-green-4", "one", 1)
o("U2-L5", "m", "0-yellow-0", "one", 2, why="x on both sides"); o("U2-L5", "m", "0-yellow-1", "one", 2, why="x on both sides"); o("U2-L5", "m", "0-yellow-2", "one", 2, why="x on both sides"); o("U2-L5", "m", "0-yellow-3", "one", 2, why="x on both sides"); o("U2-L5", "m", "0-yellow-4", "one", 2, why="x on both sides")
o("U2-L5", "m", "1-yellow-0", "one", 2, why="forms the equation, then solves it"); o("U2-L5", "m", "1-yellow-1", "all", 2); o("U2-L5", "m", "1-yellow-2", "one", 2, why="forms the equation, then solves it"); o("U2-L5", "m", "1-yellow-3", "one", 2, why="forms the equation, then solves it"); o("U2-L5", "m", "1-yellow-4", "one", 2, why="forms the equation, then solves it")
o("U2-L5", "h", "0-red-0", "one", 2, why="a bracket, then x on both sides"); o("U2-L5", "h", "0-red-1", "one", 2, why="x on both sides, negative constant"); o("U2-L5", "h", "0-red-2", "one", 2, why="a decimal coefficient"); o("U2-L5", "h", "0-red-3", "one", 2, why="a negative solution"); o("U2-L5", "h", "0-red-4", "all", 2)
o("U2-L5", "h", "1-red-0", "one", 2, why="forms the equation, then solves it"); o("U2-L5", "h", "1-red-1", "one", 2, why="forms the equation, then solves it"); o("U2-L5", "h", "1-red-2", "one", 2, why="forms the equation, then solves it"); o("U2-L5", "h", "1-red-3", "one", 2, why="forms the equation, then solves it"); o("U2-L5", "h", "1-red-4", "one", 2, why="forms the equation, then solves it")
# U2-L6 Solving further linear equations
o("U2-L6", "*", "x-", "drop", why=DUP)
o("U2-L6", "e", "0-green-0", "drop", why=HINT); o("U2-L6", "e", "0-green-1", "one", 1); o("U2-L6", "e", "0-green-2", "one", 1); o("U2-L6", "e", "0-green-3", "one", 1); o("U2-L6", "e", "0-green-4", "one", 1)
o("U2-L6", "e", "1-green-0", "one", 1); o("U2-L6", "e", "1-green-1", "one", 1); o("U2-L6", "e", "1-green-2", "one", 1); o("U2-L6", "e", "1-green-3", "one", 1); o("U2-L6", "e", "1-green-4", "drop", why=HINT)
o("U2-L6", "m", "0-yellow-0", "one", 2, why="a negative x term or solution"); o("U2-L6", "m", "0-yellow-1", "one", 2, why="a negative x term or solution"); o("U2-L6", "m", "0-yellow-2", "one", 2, why="a negative x term or solution"); o("U2-L6", "m", "0-yellow-3", "one", 2, why="a negative x term or solution"); o("U2-L6", "m", "0-yellow-4", "one", 2, why="a negative x term or solution")
o("U2-L6", "m", "1-yellow-0", "one", 2, why="undoes a division"); o("U2-L6", "m", "1-yellow-1", "one", 2, why="undoes a division"); o("U2-L6", "m", "1-yellow-2", "one", 2, why="undoes a division"); o("U2-L6", "m", "1-yellow-3", "one", 2, why="undoes a division"); o("U2-L6", "m", "1-yellow-4", "one", 2, why="undoes a division")
o("U2-L6", "h", "0-red-0", "one", 2, why="several steps with negatives"); o("U2-L6", "h", "0-red-1", "one", 2, why="several steps with negatives"); o("U2-L6", "h", "0-red-2", "one", 2, why="several steps with negatives"); o("U2-L6", "h", "0-red-3", "one", 2, why="several steps with negatives"); o("U2-L6", "h", "0-red-4", "one", 2, why="several steps with negatives")
o("U2-L6", "h", "1-red-0", "one", 2, why="clears divisions, then solves"); o("U2-L6", "h", "1-red-1", "one", 2, why="clears divisions, then solves"); o("U2-L6", "h", "1-red-2", "one", 2, why="clears divisions, then solves"); o("U2-L6", "h", "1-red-3", "one", 2, why="clears divisions, then solves"); o("U2-L6", "h", "1-red-4", "one", 2, why="clears divisions, then solves")
# U2-L7 Solving geometric problems
o("U2-L7", "*", "x-", "drop", why=DUP)
o("U2-L7", "e", "0-green-0", "one", 1); o("U2-L7", "e", "0-green-1", "one", 1); o("U2-L7", "e", "0-green-2", "one", 1); o("U2-L7", "e", "0-green-3", "one", 1); o("U2-L7", "e", "0-green-4", "one", 1)
o("U2-L7", "e", "1-green-0", "one", 1); o("U2-L7", "e", "1-green-1", "one", 1); o("U2-L7", "e", "1-green-2", "one", 1); o("U2-L7", "e", "1-green-3", "one", 1); o("U2-L7", "e", "1-green-4", "one", 1)
o("U2-L7", "m", "0-yellow-0", "one", 2, why="forms the equation from an angle fact, then solves it"); o("U2-L7", "m", "0-yellow-1", "one", 2, why="forms the equation from an angle fact, then solves it"); o("U2-L7", "m", "0-yellow-2", "one", 2, why="forms the equation from an angle fact, then solves it"); o("U2-L7", "m", "0-yellow-3", "one", 2, why="forms the equation from an angle fact, then solves it"); o("U2-L7", "m", "0-yellow-4", "one", 2, why="forms the equation from an angle fact, then solves it")
o("U2-L7", "m", "1-yellow-0", "one", 2, why="forms the equation from a shape, then solves it"); o("U2-L7", "m", "1-yellow-1", "one", 2, why="forms the equation from a shape, then solves it"); o("U2-L7", "m", "1-yellow-2", "one", 2, why="forms the equation from a shape, then solves it"); o("U2-L7", "m", "1-yellow-3", "one", 2, why="forms the equation from a shape, then solves it"); o("U2-L7", "m", "1-yellow-4", "one", 2, why="forms the equation from a shape, then solves it")
o("U2-L7", "h", "0-red-0", "one", 2, why="a bracket, x on both sides or a final angle to find"); o("U2-L7", "h", "0-red-1", "one", 2, why="a bracket, x on both sides or a final angle to find"); o("U2-L7", "h", "0-red-2", "one", 2, why="a bracket, x on both sides or a final angle to find"); o("U2-L7", "h", "0-red-3", "one", 2, why="a bracket, x on both sides or a final angle to find"); o("U2-L7", "h", "0-red-4", "one", 2, why="a bracket, x on both sides or a final angle to find")
o("U2-L7", "h", "1-red-0", "one", 2, why="several angles in words, then an angle to find"); o("U2-L7", "h", "1-red-1", "one", 2, why="several angles in words, then an angle to find"); o("U2-L7", "h", "1-red-2", "one", 2, why="several angles in words, then an angle to find"); o("U2-L7", "h", "1-red-3", "one", 2, why="several angles in words, then an angle to find"); o("U2-L7", "h", "1-red-4", "one", 2, why="several angles in words, then an angle to find")
# U2-L8 Further forming and solving equations
o("U2-L8", "*", "x-", "drop", why=DUP)
o("U2-L8", "e", "0-green-0", "one", 1); o("U2-L8", "e", "0-green-1", "one", 1); o("U2-L8", "e", "0-green-2", "one", 1); o("U2-L8", "e", "0-green-3", "one", 1); o("U2-L8", "e", "0-green-4", "one", 1)
o("U2-L8", "e", "1-green-0", "one", 1); o("U2-L8", "e", "1-green-1", "one", 1); o("U2-L8", "e", "1-green-2", "one", 1); o("U2-L8", "e", "1-green-3", "one", 1); o("U2-L8", "e", "1-green-4", "one", 1)
o("U2-L8", "m", "0-yellow-0", "one", 2, why="forms the equation from a story, then answers the question asked"); o("U2-L8", "m", "0-yellow-1", "one", 2, why="forms the equation from a story, then answers the question asked"); o("U2-L8", "m", "0-yellow-2", "one", 2, why="forms the equation from a story, then answers the question asked"); o("U2-L8", "m", "0-yellow-3", "one", 2, why="forms the equation from a story, then answers the question asked"); o("U2-L8", "m", "0-yellow-4", "one", 2, why="forms the equation from a story, then answers the question asked")
o("U2-L8", "m", "1-yellow-0", "one", 2, why="two situations: x on both sides, then the amount asked for"); o("U2-L8", "m", "1-yellow-1", "one", 2, why="two situations: x on both sides, then the amount asked for"); o("U2-L8", "m", "1-yellow-2", "one", 2, why="two situations: x on both sides, then the amount asked for"); o("U2-L8", "m", "1-yellow-3", "one", 2, why="two situations: x on both sides, then the amount asked for"); o("U2-L8", "m", "1-yellow-4", "one", 2, why="two situations: x on both sides, then the amount asked for")
o("U2-L8", "h", "0-red-0", "one", 2, why="several people or numbers, brackets, or a later age"); o("U2-L8", "h", "0-red-1", "one", 2, why="several people or numbers, brackets, or a later age"); o("U2-L8", "h", "0-red-2", "one", 2, why="several people or numbers, brackets, or a later age"); o("U2-L8", "h", "0-red-3", "one", 2, why="several people or numbers, brackets, or a later age"); o("U2-L8", "h", "0-red-4", "one", 2, why="several people or numbers, brackets, or a later age")
o("U2-L8", "h", "1-red-0", "one", 2, why="x on both sides inside a longer context"); o("U2-L8", "h", "1-red-1", "one", 2, why="x on both sides inside a longer context"); o("U2-L8", "h", "1-red-2", "one", 2, why="x on both sides inside a longer context"); o("U2-L8", "h", "1-red-3", "one", 2, why="x on both sides inside a longer context"); o("U2-L8", "h", "1-red-4", "one", 2, why="x on both sides inside a longer context")
# U3-L1 Describing sets of numbers
o("U3-L1", "*", "x-", "drop", why=DUP)
o("U3-L1", "e", "0-green-0", "drop", why=HINT); o("U3-L1", "e", "0-green-1", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L1", "e", "0-green-2", "drop", why=YN); o("U3-L1", "e", "0-green-3", "one", 1); o("U3-L1", "e", "0-green-4", "drop", why=HINT)
o("U3-L1", "e", "1-green-0", "drop", why=CHO); o("U3-L1", "e", "1-green-1", "drop", why=CHO); o("U3-L1", "e", "1-green-2", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L1", "e", "1-green-3", "one", 1); o("U3-L1", "e", "1-green-4", "one", 1)
o("U3-L1", "m", "0-yellow-0", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L1", "m", "0-yellow-1", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L1", "m", "0-yellow-2", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L1", "m", "0-yellow-3", "one", 1); o("U3-L1", "m", "0-yellow-4", "one", 1)
o("U3-L1", "m", "1-yellow-0", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L1", "m", "1-yellow-1", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L1", "m", "1-yellow-2", "one", 1); o("U3-L1", "m", "1-yellow-3", "one", 1); o("U3-L1", "m", "1-yellow-4", "one", 1)
o("U3-L1", "h", "0-red-0", "one", 2, why="lists the integers, then adds them"); o("U3-L1", "h", "0-red-1", "one", 1, mv="medium", why="one idea: the next integer in the set"); o("U3-L1", "h", "0-red-2", "one", 2, why="lists the integers, then picks out the ones asked for"); o("U3-L1", "h", "0-red-3", "one", 2, why="words into a double inequality, then counts"); o("U3-L1", "h", "0-red-4", "one", 2, why="combines two sets, then counts")
o("U3-L1", "h", "1-red-0", "drop", why="the same skill as 0-red-4"); o("U3-L1", "h", "1-red-1", "one", 1, mv="medium", why="one idea: an open circle leaves its number out"); o("U3-L1", "h", "1-red-2", "each", why="each circle sits one step outside the integers"); o("U3-L1", "h", "1-red-3", "one", 2, why="counts from the end that's included"); o("U3-L1", "h", "1-red-4", "drop", why=YN)
# U3-L2 Inequalities and substitution
o("U3-L2", "*", "x-", "drop", why=DUP)
o("U3-L2", "e", "0-green-0", "drop", why="the table's other rows give the answer away"); o("U3-L2", "e", "0-green-1", "drop", why=YN); o("U3-L2", "e", "0-green-2", "drop", why=YN); o("U3-L2", "e", "0-green-3", "one", 1); o("U3-L2", "e", "0-green-4", "one", 1)
o("U3-L2", "e", "1-green-0", "drop", why="the boundary and the true side are given, so only the symbol is left"); o("U3-L2", "e", "1-green-1", "one", 1); o("U3-L2", "e", "1-green-2", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L2", "e", "1-green-3", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L2", "e", "1-green-4", "one", 1)
o("U3-L2", "m", "0-yellow-0", "drop", why=YN); o("U3-L2", "m", "0-yellow-1", "drop", why=YN); o("U3-L2", "m", "0-yellow-2", "all", 1, why="the yes/no can be guessed, so it only counts with both sides"); o("U3-L2", "m", "0-yellow-3", "all", 1, why="the yes/no can be guessed, so it only counts with the value"); o("U3-L2", "m", "0-yellow-4", "one", 1)
o("U3-L2", "m", "1-yellow-0", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L2", "m", "1-yellow-1", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L2", "m", "1-yellow-2", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L2", "m", "1-yellow-3", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L2", "m", "1-yellow-4", "one", 1)
o("U3-L2", "h", "0-red-0", "one", 1, mv="medium", why="one idea: try 0 or a negative"); o("U3-L2", "h", "0-red-1", "drop", why=YN); o("U3-L2", "h", "0-red-2", "one", 2, why="finds the boundary, then counts the whole numbers up to 10"); o("U3-L2", "h", "0-red-3", "one", 2, why="works out the x part, then the largest y that keeps it true"); o("U3-L2", "h", "0-red-4", "drop", why="the same skill as 1-green-2")
o("U3-L2", "h", "1-red-0", "all", 2, why="taking x away turns the set round, and the symbol only counts with the number"); o("U3-L2", "h", "1-red-1", "one", 2, why="finds the boundary, then the largest whole number that keeps it true"); o("U3-L2", "h", "1-red-2", "one", 2, why="puts the boundary into the left side, then solves for k"); o("U3-L2", "h", "1-red-3", "one", 2, why="two solution sets, then the integers in both"); o("U3-L2", "h", "1-red-4", "one", 2, why="forms the inequality from words, then the greatest whole number")
# U3-L3 Further inequalities
o("U3-L3", "*", "x-", "drop", why=DUP)
o("U3-L3", "e", "0-green-0", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L3", "e", "0-green-1", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L3", "e", "0-green-2", "all", 1, why="both ends together: one idea, done twice"); o("U3-L3", "e", "0-green-3", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L3", "e", "0-green-4", "one", 1)
o("U3-L3", "e", "1-green-0", "all", 1, why="both ends together: one idea, done twice"); o("U3-L3", "e", "1-green-1", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L3", "e", "1-green-2", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L3", "e", "1-green-3", "all", 1, why="both ends together: one idea, done twice"); o("U3-L3", "e", "1-green-4", "one", 1)
o("U3-L3", "m", "0-yellow-0", "all", 1, why="both ends together: one idea, done twice"); o("U3-L3", "m", "0-yellow-1", "all", 1, why="both ends together: one idea, done twice"); o("U3-L3", "m", "0-yellow-2", "all", 1, why="both ends together: one idea, done twice"); o("U3-L3", "m", "0-yellow-3", "one", 1); o("U3-L3", "m", "0-yellow-4", "drop", why="the same skill as 0-yellow-0")
o("U3-L3", "m", "1-yellow-0", "all", 1, why="both ends together: one idea, done twice"); o("U3-L3", "m", "1-yellow-1", "all", 1, why="both ends together: one idea, done twice"); o("U3-L3", "m", "1-yellow-2", "all", 2, mv="hard", why="scale, then translate, at both ends"); o("U3-L3", "m", "1-yellow-3", "all", 1, why="both ends together: one idea, done twice"); o("U3-L3", "m", "1-yellow-4", "one", 2, mv="hard", why="the integer at the end of the set, then the expression")
o("U3-L3", "h", "0-red-0", "one", 1, mv="medium", why="one idea: translating keeps the width"); o("U3-L3", "h", "0-red-1", "all", 1, mv="medium", why="one idea, at both ends"); o("U3-L3", "h", "0-red-2", "one", 1, mv="medium", why="one idea: the largest y comes from the largest x"); o("U3-L3", "h", "0-red-3", "all", 2, why="undoes two inequalities, then joins them"); o("U3-L3", "h", "0-red-4", "drop", why="the same skill as 0-red-1")
o("U3-L3", "h", "1-red-0", "all", 2, why="scale, then translate, at both ends"); o("U3-L3", "h", "1-red-1", "one", 2, why="scaling multiplies the width, translating doesn't change it"); o("U3-L3", "h", "1-red-2", "all", 2, why="two transformed widths, then the difference"); o("U3-L3", "h", "1-red-3", "all", 2, why="undo the translation, then the scaling, at both ends"); o("U3-L3", "h", "1-red-4", "one", 2, why="the scale factor from one end, checked with the other")
# U3-L4 Solving inequalities
o("U3-L4", "*", "x-", "drop", why=DUP)
o("U3-L4", "e", "0-green-0", "drop", why="the question gives the first step away"); o("U3-L4", "e", "0-green-1", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L4", "e", "0-green-2", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L4", "e", "0-green-3", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L4", "e", "0-green-4", "drop", why="the same skill as 0-green-3")
o("U3-L4", "e", "1-green-0", "drop", why="the table gives the steps away"); o("U3-L4", "e", "1-green-1", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L4", "e", "1-green-2", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L4", "e", "1-green-3", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L4", "e", "1-green-4", "one", 1)
o("U3-L4", "m", "0-yellow-0", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L4", "m", "0-yellow-1", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L4", "m", "0-yellow-2", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L4", "m", "0-yellow-3", "drop", why="the same skill as 0-yellow-0"); o("U3-L4", "m", "0-yellow-4", "one", 1)
o("U3-L4", "m", "1-yellow-0", "drop", why="the same skill as 0-yellow-0"); o("U3-L4", "m", "1-yellow-1", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L4", "m", "1-yellow-2", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L4", "m", "1-yellow-3", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L4", "m", "1-yellow-4", "all", 2, mv="hard", why="three steps: divide, subtract, divide")
o("U3-L4", "h", "0-red-0", "all", 1, mv="medium", why="one idea: the boundary is 0"); o("U3-L4", "h", "0-red-1", "all", 2, why="words into a symbol, then solve"); o("U3-L4", "h", "0-red-2", "all", 1, mv="medium", why="two steps with a negative boundary"); o("U3-L4", "h", "0-red-3", "one", 2, why="solve, then the largest whole number that keeps it true"); o("U3-L4", "h", "0-red-4", "all", 2, why="forms the inequality from a story, then solves it")
o("U3-L4", "h", "1-red-0", "all", 2, why="three steps with a bracket"); o("U3-L4", "h", "1-red-1", "all", 2, why="undo the division, then the adding"); o("U3-L4", "h", "1-red-2", "one", 2, why="two inequalities, then the integers in both"); o("U3-L4", "h", "1-red-3", "drop", why="the same skill as 0-red-2"); o("U3-L4", "h", "1-red-4", "all", 2, why="forms the inequality from an area, then solves it")
# U3-L5 Forming inequalities
o("U3-L5", "*", "x-", "drop", why=DUP)
o("U3-L5", "e", "0-green-0", "drop", why="a four-option choice on its own"); o("U3-L5", "e", "0-green-1", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L5", "e", "0-green-2", "drop", why="the question gives the inequality away"); o("U3-L5", "e", "0-green-3", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L5", "e", "0-green-4", "all", 1, why="the symbol is a four-option choice, so it only counts with the number")
o("U3-L5", "e", "1-green-0", "drop", why="a four-option choice on its own"); o("U3-L5", "e", "1-green-1", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L5", "e", "1-green-2", "one", 1); o("U3-L5", "e", "1-green-3", "drop", why="the same skill as 0-green-3"); o("U3-L5", "e", "1-green-4", "all", 1, why="the symbol is a four-option choice, so it only counts with the number")
o("U3-L5", "m", "0-yellow-0", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L5", "m", "0-yellow-1", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L5", "m", "0-yellow-2", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L5", "m", "0-yellow-3", "one", 1); o("U3-L5", "m", "0-yellow-4", "drop", why="the same skill as 0-yellow-1")
o("U3-L5", "m", "1-yellow-0", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L5", "m", "1-yellow-1", "one", 1); o("U3-L5", "m", "1-yellow-2", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L5", "m", "1-yellow-3", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L5", "m", "1-yellow-4", "drop", why="the same skill as 1-yellow-2")
o("U3-L5", "h", "0-red-0", "one", 2, why="the perimeter from words, solve, then the greatest whole number"); o("U3-L5", "h", "0-red-1", "all", 2, why="two brackets into a perimeter, then solve"); o("U3-L5", "h", "0-red-2", "all", 1, mv="medium", why="one idea: three equal sides"); o("U3-L5", "h", "0-red-3", "drop", why="the same skill as 0-red-2"); o("U3-L5", "h", "0-red-4", "one", 2, why="the perimeter, then the cost, then the greatest whole number")
o("U3-L5", "h", "1-red-0", "all", 2, why="two facts give the two ends"); o("U3-L5", "h", "1-red-1", "one", 2, why="the other angle, solve, then the smallest whole number"); o("U3-L5", "h", "1-red-2", "all", 2, why="half of what is left, then solve"); o("U3-L5", "h", "1-red-3", "all", 2, why="the third angle is obtuse, and x is more than 0"); o("U3-L5", "h", "1-red-4", "all", 2, why="angles around a point, then solve")
# U3-L6 Forming and solving inequalities
o("U3-L6", "*", "x-", "drop", why=DUP)
o("U3-L6", "e", "0-green-0", "drop", why="the bar model gives the first step away"); o("U3-L6", "e", "0-green-1", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L6", "e", "0-green-2", "drop", why="the same skill as 0-green-1"); o("U3-L6", "e", "0-green-3", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L6", "e", "0-green-4", "all", 1, why="the symbol is a four-option choice, so it only counts with the number")
o("U3-L6", "e", "1-green-0", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L6", "e", "1-green-1", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L6", "e", "1-green-2", "drop", why="the inequality is given, so it is the same skill as 0-green-1"); o("U3-L6", "e", "1-green-3", "drop", why="the inequality is given"); o("U3-L6", "e", "1-green-4", "drop", why="the inequality is given")
o("U3-L6", "m", "0-yellow-0", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L6", "m", "0-yellow-1", "drop", why="the same skill as 0-yellow-0"); o("U3-L6", "m", "0-yellow-2", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L6", "m", "0-yellow-3", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L6", "m", "0-yellow-4", "all", 1, why="the symbol is a four-option choice, so it only counts with the number")
o("U3-L6", "m", "1-yellow-0", "one", 1); o("U3-L6", "m", "1-yellow-1", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L6", "m", "1-yellow-2", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L6", "m", "1-yellow-3", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L6", "m", "1-yellow-4", "all", 1, why="the symbol is a four-option choice, so it only counts with the number")
o("U3-L6", "h", "0-red-0", "all", 1, mv="medium", why="one idea: a decimal boundary"); o("U3-L6", "h", "0-red-1", "all", 2, why="expand the bracket, then x on both sides"); o("U3-L6", "h", "0-red-2", "all", 2, why="expand the bracket, then more x's on the right"); o("U3-L6", "h", "0-red-3", "one", 2, why="solve, then the nearest whole number that keeps it true"); o("U3-L6", "h", "0-red-4", "drop", why="the same skill as 0-red-1")
o("U3-L6", "h", "1-red-0", "one", 2, why="form the costs, solve, then the greatest whole number"); o("U3-L6", "h", "1-red-1", "all", 1, mv="medium", why="one idea: the first angle is bigger"); o("U3-L6", "h", "1-red-2", "one", 2, why="form both amounts, solve, then the first whole week"); o("U3-L6", "h", "1-red-3", "all", 2, why="two perimeters, then x on both sides"); o("U3-L6", "h", "1-red-4", "all", 2, why="two costs with fixed charges, then solve")
# U3-L7 Bar model inequalities
o("U3-L7", "*", "x-", "drop", why=DUP)
o("U3-L7", "e", "0-green-0", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L7", "e", "0-green-1", "drop", why="a four-option choice on its own"); o("U3-L7", "e", "0-green-2", "drop", why="a four-option choice on its own"); o("U3-L7", "e", "0-green-3", "drop", why="a four-option choice on its own"); o("U3-L7", "e", "0-green-4", "all", 1, why="the symbol is a four-option choice, so it only counts with the number")
o("U3-L7", "e", "1-green-0", "drop", why="a three-option choice on its own"); o("U3-L7", "e", "1-green-1", "drop", why="a three-option choice on its own"); o("U3-L7", "e", "1-green-2", "drop", why="a three-option choice on its own"); o("U3-L7", "e", "1-green-3", "drop", why="a three-option choice on its own"); o("U3-L7", "e", "1-green-4", "drop", why="a three-option choice on its own")
o("U3-L7", "m", "0-yellow-0", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L7", "m", "0-yellow-1", "one", 1); o("U3-L7", "m", "0-yellow-2", "one", 1); o("U3-L7", "m", "0-yellow-3", "one", 1); o("U3-L7", "m", "0-yellow-4", "drop", why="the same skill as 0-yellow-2")
o("U3-L7", "m", "1-yellow-0", "drop", why="a three-option choice on its own"); o("U3-L7", "m", "1-yellow-1", "drop", why="a three-option choice on its own"); o("U3-L7", "m", "1-yellow-2", "drop", why="a three-option choice on its own"); o("U3-L7", "m", "1-yellow-3", "drop", why="a three-option choice on its own"); o("U3-L7", "m", "1-yellow-4", "drop", why="a three-option choice on its own")
o("U3-L7", "h", "0-red-0", "one", 1, mv="medium", why="one step: take the same from both sides"); o("U3-L7", "h", "0-red-1", "one", 2, why="spot the scale factor on every term, then scale the other side"); o("U3-L7", "h", "0-red-2", "one", 2, why="add two inequalities"); o("U3-L7", "h", "0-red-3", "drop", why="the same skill as 0-red-2"); o("U3-L7", "h", "0-red-4", "one", 2, why="spot the scale factor, then divide the other side")
o("U3-L7", "h", "1-red-0", "drop", why="a three-option choice on its own"); o("U3-L7", "h", "1-red-1", "drop", why="a three-option choice on its own"); o("U3-L7", "h", "1-red-2", "drop", why="a three-option choice on its own"); o("U3-L7", "h", "1-red-3", "drop", why="a three-option choice on its own"); o("U3-L7", "h", "1-red-4", "drop", why="a three-option choice on its own")
# U3-L8 Manipulating inequalities and equations
o("U3-L8", "*", "x-", "drop", why=DUP)
o("U3-L8", "e", "0-green-0", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L8", "e", "0-green-1", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L8", "e", "0-green-3", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L8", "e", "0-green-2", "all", 1, why="the equation and the inequality only count together"); o("U3-L8", "e", "0-green-4", "drop", why="the same skill as 0-green-1")
o("U3-L8", "e", "1-green-0", "drop", why="a four-option choice on its own"); o("U3-L8", "e", "1-green-1", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L8", "e", "1-green-2", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L8", "e", "1-green-3", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L8", "e", "1-green-4", "all", 1, why="the symbol is a four-option choice, so it only counts with the number")
o("U3-L8", "m", "0-yellow-0", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L8", "m", "0-yellow-1", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L8", "m", "0-yellow-2", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L8", "m", "0-yellow-3", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L8", "m", "0-yellow-4", "all", 1, why="the symbol is a four-option choice, so it only counts with the number")
o("U3-L8", "m", "1-yellow-0", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L8", "m", "1-yellow-1", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L8", "m", "1-yellow-2", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L8", "m", "1-yellow-3", "all", 1, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L8", "m", "1-yellow-4", "all", 1, why="the symbol is a four-option choice, so it only counts with the number")
o("U3-L8", "h", "0-red-0", "all", 2, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L8", "h", "0-red-1", "all", 2, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L8", "h", "0-red-3", "all", 2, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L8", "h", "0-red-4", "all", 2, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L8", "h", "0-red-2", "one", 2, why="solve two inequalities, then count the integers")
o("U3-L8", "h", "1-red-0", "all", 2, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L8", "h", "1-red-1", "all", 2, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L8", "h", "1-red-2", "all", 2, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L8", "h", "1-red-4", "all", 2, why="the symbol is a four-option choice, so it only counts with the number"); o("U3-L8", "h", "1-red-3", "one", 2, why="divide by a negative, reverse, then pick the largest integer")
# U4-L1 Coordinate grids
o("U4-L1", "e", "x-", "one", 1, why="move a point: the new x-coordinate"); o("U4-L1", "m", "x-", "drop", why="the same skill as 1-green-4"); o("U4-L1", "h", "x-", "one", 2, why="a point that fits two rules")
o("U4-L1", "e", "0-green-0", "drop", why="a typed coordinate: the unit test page cannot mark coordinates yet"); o("U4-L1", "e", "0-green-1", "drop", why="a typed coordinate: the unit test page cannot mark coordinates yet"); o("U4-L1", "e", "0-green-2", "drop", why="a typed coordinate: the unit test page cannot mark coordinates yet"); o("U4-L1", "e", "0-green-3", "drop", why="a typed coordinate: the unit test page cannot mark coordinates yet"); o("U4-L1", "e", "0-green-4", "drop", why="a typed coordinate: the unit test page cannot mark coordinates yet")
o("U4-L1", "e", "1-green-0", "drop", why="a typed coordinate: the unit test page cannot mark coordinates yet"); o("U4-L1", "e", "1-green-1", "drop", why="a typed coordinate: the unit test page cannot mark coordinates yet"); o("U4-L1", "e", "1-green-3", "drop", why="a typed coordinate: the unit test page cannot mark coordinates yet"); o("U4-L1", "e", "1-green-2", "drop", why="a four-option choice on its own"); o("U4-L1", "e", "1-green-4", "one", 1)
o("U4-L1", "m", "0-yellow-0", "drop", why="a typed coordinate: the unit test page cannot mark coordinates yet"); o("U4-L1", "m", "0-yellow-1", "drop", why="a typed coordinate: the unit test page cannot mark coordinates yet"); o("U4-L1", "m", "0-yellow-3", "drop", why="a typed coordinate: the unit test page cannot mark coordinates yet"); o("U4-L1", "m", "0-yellow-2", "drop", why="a four-option choice on its own"); o("U4-L1", "m", "0-yellow-4", "one", 1)
o("U4-L1", "m", "1-yellow-0", "drop", why="a typed coordinate: the unit test page cannot mark coordinates yet"); o("U4-L1", "m", "1-yellow-1", "drop", why="a typed coordinate: the unit test page cannot mark coordinates yet"); o("U4-L1", "m", "1-yellow-2", "drop", why="a typed coordinate: the unit test page cannot mark coordinates yet"); o("U4-L1", "m", "1-yellow-3", "drop", why="a four-option choice on its own"); o("U4-L1", "m", "1-yellow-4", "one", 1)
o("U4-L1", "h", "0-red-0", "drop", why="a typed coordinate: the unit test page cannot mark coordinates yet"); o("U4-L1", "h", "0-red-1", "drop", why="a typed coordinate: the unit test page cannot mark coordinates yet"); o("U4-L1", "h", "0-red-3", "drop", why="a typed coordinate: the unit test page cannot mark coordinates yet"); o("U4-L1", "h", "0-red-4", "drop", why="a typed coordinate: the unit test page cannot mark coordinates yet"); o("U4-L1", "h", "0-red-2", "one", 2, why="on an axis one coordinate is 0: set the expression to 0 and solve")
o("U4-L1", "h", "1-red-0", "drop", why="a typed coordinate: the unit test page cannot mark coordinates yet"); o("U4-L1", "h", "1-red-1", "drop", why="a typed coordinate: the unit test page cannot mark coordinates yet"); o("U4-L1", "h", "1-red-4", "drop", why="a typed coordinate: the unit test page cannot mark coordinates yet"); o("U4-L1", "h", "1-red-2", "one", 2, why="list the whole-number points, then count"); o("U4-L1", "h", "1-red-3", "one", 2, why="find the rule from three points, then use it")
# U4-L2 Coordinate grid geometry
o("U4-L2", "e", "x-", "one", 1, why="the line halfway between two lines"); o("U4-L2", "m", "x-", "drop", why="the same skill as 1-yellow-1"); o("U4-L2", "h", "x-", "drop", why="the same skill as 1-red-0")
o("U4-L2", "e", "0-green-0", "drop", why="an equation or a typed coordinate: the unit test page cannot mark these yet"); o("U4-L2", "e", "0-green-1", "drop", why="an equation or a typed coordinate: the unit test page cannot mark these yet"); o("U4-L2", "e", "0-green-2", "drop", why="an equation or a typed coordinate: the unit test page cannot mark these yet"); o("U4-L2", "e", "0-green-3", "drop", why="an equation or a typed coordinate: the unit test page cannot mark these yet"); o("U4-L2", "e", "0-green-4", "drop", why="an equation or a typed coordinate: the unit test page cannot mark these yet")
o("U4-L2", "e", "1-green-0", "drop", why="an equation or a typed coordinate: the unit test page cannot mark these yet"); o("U4-L2", "e", "1-green-1", "drop", why="an equation or a typed coordinate: the unit test page cannot mark these yet"); o("U4-L2", "e", "1-green-2", "drop", why="a yes/no on its own"); o("U4-L2", "e", "1-green-3", "drop", why="a yes/no on its own"); o("U4-L2", "e", "1-green-4", "drop", why="a three-option choice on its own")
o("U4-L2", "m", "0-yellow-0", "drop", why="an equation or a typed coordinate: the unit test page cannot mark these yet"); o("U4-L2", "m", "0-yellow-1", "drop", why="an equation or a typed coordinate: the unit test page cannot mark these yet"); o("U4-L2", "m", "0-yellow-2", "drop", why="an equation or a typed coordinate: the unit test page cannot mark these yet"); o("U4-L2", "m", "0-yellow-4", "drop", why="an equation or a typed coordinate: the unit test page cannot mark these yet"); o("U4-L2", "m", "0-yellow-3", "one", 1)
o("U4-L2", "m", "1-yellow-0", "drop", why="an equation or a typed coordinate: the unit test page cannot mark these yet"); o("U4-L2", "m", "1-yellow-3", "drop", why="an equation or a typed coordinate: the unit test page cannot mark these yet"); o("U4-L2", "m", "1-yellow-1", "one", 1); o("U4-L2", "m", "1-yellow-2", "one", 1); o("U4-L2", "m", "1-yellow-4", "one", 1)
o("U4-L2", "h", "0-red-0", "drop", why="an equation or a typed coordinate: the unit test page cannot mark these yet"); o("U4-L2", "h", "0-red-2", "drop", why="an equation or a typed coordinate: the unit test page cannot mark these yet"); o("U4-L2", "h", "0-red-3", "drop", why="an equation or a typed coordinate: the unit test page cannot mark these yet"); o("U4-L2", "h", "0-red-1", "one", 2, why="the coordinate equals a: form and solve an equation"); o("U4-L2", "h", "0-red-4", "one", 2, why="count whole-number points between two ends")
o("U4-L2", "h", "1-red-1", "drop", why="an equation or a typed coordinate: the unit test page cannot mark these yet"); o("U4-L2", "h", "1-red-2", "drop", why="an equation or a typed coordinate: the unit test page cannot mark these yet"); o("U4-L2", "h", "1-red-4", "drop", why="an equation or a typed coordinate: the unit test page cannot mark these yet"); o("U4-L2", "h", "1-red-0", "one", 2, why="the height from the area, then the line"); o("U4-L2", "h", "1-red-3", "each", why="two areas, each worth a mark")
# U4-L3 Coordinate grid inequalities
o("U4-L3", "e", "x-", "drop", why="the same skill as 1-yellow-3"); o("U4-L3", "m", "x-", "one", 1, why="whole numbers in a strip"); o("U4-L3", "h", "x-", "drop", why="the same skill as 1-red-0")
o("U4-L3", "e", "0-green-0", "all", 1, why="an eight-option choice, so it only counts with the number"); o("U4-L3", "e", "0-green-1", "drop", why="a two-option choice on its own"); o("U4-L3", "e", "0-green-2", "drop", why="a yes/no on its own"); o("U4-L3", "e", "0-green-3", "drop", why="a yes/no on its own"); o("U4-L3", "e", "0-green-4", "drop", why="a four-option choice on its own")
o("U4-L3", "m", "0-yellow-0", "all", 1, why="an eight-option choice, so it only counts with the number"); o("U4-L3", "m", "0-yellow-1", "all", 1, why="an eight-option choice, so it only counts with the number"); o("U4-L3", "m", "0-yellow-2", "one", 1); o("U4-L3", "m", "0-yellow-3", "drop", why="a four-option choice on its own"); o("U4-L3", "m", "0-yellow-4", "one", 1, why="any value in the range scores")
o("U4-L3", "h", "0-red-0", "one", 2, why="two conditions on k, then count"); o("U4-L3", "h", "0-red-1", "all", 2, why="an eight-option choice, so it only counts with the number"); o("U4-L3", "h", "0-red-2", "one", 2, why="the largest whole number that fits"); o("U4-L3", "h", "0-red-3", "all", 2, why="an eight-option choice, so it only counts with the number"); o("U4-L3", "h", "0-red-4", "one", 2, why="the smallest whole number that fits")
o("U4-L3", "e", "1-green-0", "drop", why="a yes/no on its own"); o("U4-L3", "e", "1-green-1", "drop", why="a yes/no on its own"); o("U4-L3", "e", "1-green-2", "all", 1, why="an eight-option choice, so it only counts with the number"); o("U4-L3", "e", "1-green-3", "drop", why="a four-option choice on its own"); o("U4-L3", "e", "1-green-4", "all", 1, why="an eight-option choice, so it only counts with the number")
o("U4-L3", "m", "1-yellow-0", "one", 1); o("U4-L3", "m", "1-yellow-1", "drop", why="a yes/no on its own"); o("U4-L3", "m", "1-yellow-2", "all", 1, why="an eight-option choice, so it only counts with the number"); o("U4-L3", "m", "1-yellow-3", "one", 1); o("U4-L3", "m", "1-yellow-4", "all", 1, why="an eight-option choice, so it only counts with the number")
o("U4-L3", "h", "1-red-0", "one", 2, why="whole numbers for x and for y, then multiply"); o("U4-L3", "h", "1-red-1", "one", 2, why="a square: height equals width"); o("U4-L3", "h", "1-red-2", "one", 2, why="any value in the range scores"); o("U4-L3", "h", "1-red-3", "all", 2, why="an eight-option choice, so it only counts with the number"); o("U4-L3", "h", "1-red-4", "one", 2, why="the new width or height, then the area")
# U4-L4 Lattice points (lists of lattice points are coordinate answers, so the test leaves them out)
o("U4-L4", "e", "x-", "drop", why="the same skill as 0-yellow-1"); o("U4-L4", "m", "x-", "drop", why="the same skill as 0-yellow-4"); o("U4-L4", "h", "x-", "drop", why="the same skill as 0-red-1")
o("U4-L4", "e", "0-green-0", "drop", why="a yes/no on its own"); o("U4-L4", "e", "0-green-1", "drop", why="a yes/no on its own"); o("U4-L4", "e", "0-green-2", "one", 1); o("U4-L4", "e", "0-green-4", "one", 1, why="the x values times the y values")
o("U4-L4", "m", "0-yellow-1", "one", 1); o("U4-L4", "m", "0-yellow-2", "one", 1); o("U4-L4", "m", "0-yellow-3", "drop", why="a four-option choice on its own"); o("U4-L4", "m", "0-yellow-4", "one", 1, why="all the points, take away the ones inside")
o("U4-L4", "h", "0-red-0", "one", 2, why="< and ≤ at each end, then multiply"); o("U4-L4", "h", "0-red-1", "one", 2, why="divide by the number of x values, then find the top limit"); o("U4-L4", "h", "0-red-2", "one", 2, why="leave out both ends each way, then multiply"); o("U4-L4", "h", "0-red-3", "one", 2, why="the number of x values, then the limit"); o("U4-L4", "h", "0-red-4", "one", 2, why="the overlap is a rectangle, then count")
o("U4-L4", "e", "1-green-0", "all", 1, why="eight-option choices, so they only count with the numbers"); o("U4-L4", "e", "1-green-1", "all", 1, why="eight-option choices, so they only count with the numbers"); o("U4-L4", "e", "1-green-2", "all", 1, why="eight-option choices, so they only count with the numbers"); o("U4-L4", "e", "1-green-3", "all", 1, why="an eight-option choice, so it only counts with the numbers"); o("U4-L4", "e", "1-green-4", "all", 1, why="an eight-option choice, so it only counts with the numbers")
o("U4-L4", "m", "1-yellow-0", "all", 1, why="eight-option choices, so they only count with the numbers"); o("U4-L4", "m", "1-yellow-1", "all", 1, why="eight-option choices, so they only count with the numbers"); o("U4-L4", "m", "1-yellow-2", "all", 1, why="eight-option choices, so they only count with the numbers"); o("U4-L4", "m", "1-yellow-3", "all", 1, why="eight-option choices, so they only count with the numbers"); o("U4-L4", "m", "1-yellow-4", "all", 1, why="eight-option choices, so they only count with the numbers")
o("U4-L4", "h", "1-red-0", "all", 2, why="eight-option choices, so they only count with the numbers"); o("U4-L4", "h", "1-red-1", "one", 2, why="a square: the width equals the height"); o("U4-L4", "h", "1-red-2", "all", 2, why="eight-option choices, so they only count with the numbers"); o("U4-L4", "h", "1-red-3", "all", 2, why="eight-option choices, so they only count with the numbers"); o("U4-L4", "h", "1-red-4", "all", 2, why="eight-option choices, so they only count with the numbers")
# U4-L5 Relating ordinates (coordinate, equation and drawing answers are left out of the test)
o("U4-L5", "e", "x-", "drop", why="the same skill as 0-yellow-0"); o("U4-L5", "m", "x-", "drop", why="the same skill as 0-red-1"); o("U4-L5", "h", "x-", "one", 2, why="where two lines cross: set the rules equal")
o("U4-L5", "e", "0-green-0", "one", 1); o("U4-L5", "e", "0-green-1", "one", 1); o("U4-L5", "e", "0-green-2", "all", 1, why="a table: all three values"); o("U4-L5", "e", "0-green-3", "drop", why="a yes/no on its own"); o("U4-L5", "e", "0-green-4", "one", 1)
o("U4-L5", "e", "1-green-0", "drop", why="it needs the line, and the test draws no grids"); o("U4-L5", "e", "1-green-1", "drop", why="a yes/no on its own"); o("U4-L5", "e", "1-green-2", "one", 1); o("U4-L5", "e", "1-green-3", "drop", why="a four-option choice on its own")
o("U4-L5", "m", "0-yellow-0", "all", 1, why="a table: all three values"); o("U4-L5", "m", "0-yellow-1", "one", 1); o("U4-L5", "m", "0-yellow-3", "drop", why="a yes/no on its own"); o("U4-L5", "m", "0-yellow-4", "one", 1, why="work backwards")
o("U4-L5", "m", "1-yellow-0", "drop", why="a four-option choice on its own"); o("U4-L5", "m", "1-yellow-1", "one", 1)
o("U4-L5", "h", "0-red-0", "one", 2, why="multiply a negative, then add or subtract"); o("U4-L5", "h", "0-red-1", "one", 2, why="work backwards through two steps"); o("U4-L5", "h", "0-red-2", "one", 2, why="work backwards through two steps"); o("U4-L5", "h", "0-red-3", "one", 1, mv="medium", why=EASYM); o("U4-L5", "h", "0-red-4", "drop", why="a four-option choice on its own")
o("U4-L5", "h", "1-red-2", "one", 2, why="put the point in, then solve for c"); o("U4-L5", "h", "1-red-4", "drop", why="a yes/no on its own")
# U4-L6 Linear graphs (lists of meeting points are coordinate answers, so the test leaves them out)
o("U4-L6", "e", "x-", "drop", why="the same skill as 1-yellow-4"); o("U4-L6", "m", "x-", "drop", why="the same skill as 1-red-1"); o("U4-L6", "h", "x-", "one", 2, why="where y = x² meets a straight line")
o("U4-L6", "e", "0-green-0", "drop", why="it needs the graph, and the test draws no grids"); o("U4-L6", "e", "0-green-1", "drop", why="a yes/no on its own"); o("U4-L6", "e", "0-green-2", "drop", why="a yes/no on its own"); o("U4-L6", "e", "0-green-3", "drop", why="a yes/no on its own"); o("U4-L6", "e", "0-green-4", "one", 1)
o("U4-L6", "e", "1-green-0", "one", 1); o("U4-L6", "e", "1-green-1", "drop", why="a yes/no on its own"); o("U4-L6", "e", "1-green-2", "one", 1); o("U4-L6", "e", "1-green-3", "one", 1); o("U4-L6", "e", "1-green-4", "drop", why="a yes/no on its own")
o("U4-L6", "m", "0-yellow-0", "all", 1, why="a table: all three values"); o("U4-L6", "m", "0-yellow-1", "drop", why="a yes/no on its own"); o("U4-L6", "m", "0-yellow-2", "drop", why="a four-option choice on its own"); o("U4-L6", "m", "0-yellow-4", "drop", why="a yes/no on its own")
o("U4-L6", "m", "1-yellow-0", "one", 1); o("U4-L6", "m", "1-yellow-1", "one", 1, why="count the steps"); o("U4-L6", "m", "1-yellow-2", "one", 1, why="halve the step"); o("U4-L6", "m", "1-yellow-3", "drop", why="a yes/no on its own"); o("U4-L6", "m", "1-yellow-4", "one", 1, why="find the step, then count the steps")
o("U4-L6", "h", "0-red-0", "one", 2, why="square a negative, then add the other term"); o("U4-L6", "h", "0-red-2", "drop", why="a four-option choice on its own"); o("U4-L6", "h", "0-red-4", "one", 1, mv="medium", why=EASYM)
o("U4-L6", "h", "1-red-0", "one", 2, why="share the step out, then use it"); o("U4-L6", "h", "1-red-1", "one", 2, why="share the step out, then go back to x = 0"); o("U4-L6", "h", "1-red-2", "one", 1, mv="medium", why=EASYM); o("U4-L6", "h", "1-red-3", "one", 2, why="the starting value plus the step, many times"); o("U4-L6", "h", "1-red-4", "one", 2, why="equal steps in x give equal steps in y")
# U4-L7 Gradient (equation answers are left out of the test)
o("U4-L7", "e", "x-", "drop", why="the same skill as 0-green-0"); o("U4-L7", "m", "x-", "drop", why="the same skill as 1-yellow-0"); o("U4-L7", "h", "x-", "drop", why="the same skill as 1-red-0")
o("U4-L7", "e", "0-green-0", "one", 1); o("U4-L7", "e", "0-green-1", "one", 1); o("U4-L7", "e", "0-green-2", "drop", why="it needs the graph, and the test draws no grids"); o("U4-L7", "e", "0-green-3", "drop", why="a two-option choice on its own"); o("U4-L7", "e", "0-green-4", "drop", why="a two-option choice on its own")
o("U4-L7", "e", "1-green-0", "one", 1); o("U4-L7", "e", "1-green-1", "one", 1); o("U4-L7", "e", "1-green-2", "one", 1); o("U4-L7", "e", "1-green-3", "one", 1); o("U4-L7", "e", "1-green-4", "one", 1, why="divide, then simplify")
o("U4-L7", "m", "0-yellow-0", "one", 1); o("U4-L7", "m", "0-yellow-1", "one", 1); o("U4-L7", "m", "0-yellow-2", "one", 1); o("U4-L7", "m", "0-yellow-3", "drop", why="a two-option choice on its own"); o("U4-L7", "m", "0-yellow-4", "one", 1)
o("U4-L7", "m", "1-yellow-0", "one", 1); o("U4-L7", "m", "1-yellow-1", "one", 1); o("U4-L7", "m", "1-yellow-2", "one", 1, why="the coefficient of x, with its sign"); o("U4-L7", "m", "1-yellow-3", "one", 1, why="a fraction gradient"); o("U4-L7", "m", "1-yellow-4", "drop", why="a two-option choice on its own")
o("U4-L7", "h", "0-red-0", "one", 2, why="the gradient times the steps across, then add to y"); o("U4-L7", "h", "0-red-1", "one", 2, why="x goes up 2, so divide the step in y by 2"); o("U4-L7", "h", "0-red-2", "one", 2, why="go back to x = 0: take off the gradient times the steps"); o("U4-L7", "h", "0-red-3", "drop", why="a yes/no on its own"); o("U4-L7", "h", "0-red-4", "one", 1, mv="medium", why=EASYM)
o("U4-L7", "h", "1-red-0", "one", 2, why="a negative change in y, then simplify the fraction"); o("U4-L7", "h", "1-red-1", "one", 2, why="the gradient times the change in x, then add to the first y"); o("U4-L7", "h", "1-red-2", "one", 2, why="the change in y divided by the gradient, then add to the first x"); o("U4-L7", "h", "1-red-3", "drop", why="an equation answer"); o("U4-L7", "h", "1-red-4", "drop", why="a yes/no on its own")
# U4-L8 Equation of a line (1) (yes/no and choice questions on their own, graph and equation answers are left out of the test)
o("U4-L8", "e", "x-", "one", 1, why="a missing y-coordinate, with negatives"); o("U4-L8", "m", "x-", "drop", why="the same skill as 0-yellow-2"); o("U4-L8", "h", "x-", "one", 2, why="find the gradient, then go back to x = 0")
o("U4-L8", "e", "0-green-0", "drop", why="a yes/no on its own"); o("U4-L8", "e", "0-green-1", "one", 1); o("U4-L8", "e", "0-green-2", "one", 1); o("U4-L8", "e", "0-green-3", "drop", why="a two-option choice on its own"); o("U4-L8", "e", "0-green-4", "drop", why="a three-option choice on its own")
o("U4-L8", "e", "1-green-0", "drop", why="it needs the graph, and the test draws no grids"); o("U4-L8", "e", "1-green-1", "drop", why="a yes/no on its own"); o("U4-L8", "e", "1-green-2", "drop", why="a two-option choice on its own"); o("U4-L8", "e", "1-green-3", "drop", why="a two-option choice on its own"); o("U4-L8", "e", "1-green-4", "drop", why="a yes/no on its own")
o("U4-L8", "m", "0-yellow-0", "drop", why="a yes/no on its own"); o("U4-L8", "m", "0-yellow-1", "drop", why="a yes/no on its own"); o("U4-L8", "m", "0-yellow-2", "one", 1, why="put y in, then solve"); o("U4-L8", "m", "0-yellow-3", "one", 1, why="put y in, then solve: a negative answer"); o("U4-L8", "m", "0-yellow-4", "drop", why="a two-option choice on its own")
o("U4-L8", "m", "1-yellow-0", "one", 1); o("U4-L8", "m", "1-yellow-1", "drop", why="a three-option choice on its own"); o("U4-L8", "m", "1-yellow-2", "drop", why="a yes/no on its own"); o("U4-L8", "m", "1-yellow-3", "drop", why="a three-option choice on its own"); o("U4-L8", "m", "1-yellow-4", "one", 1, why="find the gradient, then step on to x")
o("U4-L8", "h", "0-red-0", "one", 2, why="put y in, then solve when the x term is taken away"); o("U4-L8", "h", "0-red-1", "one", 2, why="k for both coordinates, then collect the k terms"); o("U4-L8", "h", "0-red-2", "one", 2, why="put the point in, then solve for m"); o("U4-L8", "h", "0-red-3", "one", 2, why="put the point in, then solve for c"); o("U4-L8", "h", "0-red-4", "drop", why="a yes/no on its own")
o("U4-L8", "h", "1-red-0", "one", 2, why="go back to x = 0: take off the gradient times the steps"); o("U4-L8", "h", "1-red-1", "one", 2, why="a negative x-coordinate, then solve for c"); o("U4-L8", "h", "1-red-2", "one", 2, why="put the point in, then solve for a negative m"); o("U4-L8", "h", "1-red-3", "drop", why="an equation answer"); o("U4-L8", "h", "1-red-4", "drop", why="a yes/no on its own")
# U4-L9 Parallel and perpendicular line graphs (yes/no and choice questions on their own and equation answers are left out of the test)
o("U4-L9", "e", "x-", "one", 1, why="the gradient from two points"); o("U4-L9", "m", "x-", "drop", why="the same skill as 1-yellow-3"); o("U4-L9", "h", "x-", "drop", why="the same skill as 1-red-3")
o("U4-L9", "e", "0-green-0", "drop", why="a yes/no on its own"); o("U4-L9", "e", "0-green-1", "drop", why="a yes/no on its own"); o("U4-L9", "e", "0-green-2", "drop", why="a yes/no on its own"); o("U4-L9", "e", "0-green-3", "one", 1); o("U4-L9", "e", "0-green-4", "drop", why="a yes/no on its own")
o("U4-L9", "e", "1-green-0", "one", 1); o("U4-L9", "e", "1-green-1", "drop", why="a yes/no on its own"); o("U4-L9", "e", "1-green-2", "one", 1); o("U4-L9", "e", "1-green-3", "drop", why="a yes/no on its own"); o("U4-L9", "e", "1-green-4", "one", 1, why="flip a fraction and change the sign")
o("U4-L9", "m", "0-yellow-0", "drop", why="a three-option choice on its own"); o("U4-L9", "m", "0-yellow-1", "drop", why="a yes/no on its own"); o("U4-L9", "m", "0-yellow-2", "one", 1, why="a fraction gradient"); o("U4-L9", "m", "0-yellow-3", "drop", why="a yes/no on its own"); o("U4-L9", "m", "0-yellow-4", "drop", why="a yes/no on its own")
o("U4-L9", "m", "1-yellow-0", "one", 1, why="flip a negative fraction and change the sign"); o("U4-L9", "m", "1-yellow-1", "drop", why="a yes/no on its own"); o("U4-L9", "m", "1-yellow-2", "drop", why="a yes/no on its own"); o("U4-L9", "m", "1-yellow-3", "one", 1, why="the gradient from two points, then the perpendicular gradient"); o("U4-L9", "m", "1-yellow-4", "drop", why="a three-option choice on its own")
o("U4-L9", "h", "0-red-0", "drop", why="an equation answer"); o("U4-L9", "h", "0-red-1", "one", 2, why="the same gradient, then go back to x = 0"); o("U4-L9", "h", "0-red-2", "drop", why="a three-option choice on its own"); o("U4-L9", "h", "0-red-3", "one", 2, why="the gradient times the change in x, then work back to k"); o("U4-L9", "h", "0-red-4", "drop", why="a yes/no on its own")
o("U4-L9", "h", "1-red-0", "drop", why="a yes/no on its own"); o("U4-L9", "h", "1-red-1", "drop", why="an equation answer"); o("U4-L9", "h", "1-red-2", "one", 2, why="flip and change the sign twice"); o("U4-L9", "h", "1-red-3", "one", 2, why="the perpendicular gradient, then go back to x = 0"); o("U4-L9", "h", "1-red-4", "one", 1, mv="medium", why=EASYM)
# U4-L10 Equation of a line (2) (coordinate, equation, graph, yes/no and choice answers are left out of the test)
o("U4-L10", "e", "x-", "one", 1, why="the gradient, whatever order the terms are in"); o("U4-L10", "m", "x-", "one", 1, why="the gradient, then back to x = 0"); o("U4-L10", "h", "x-", "one", 2, why="a fraction gradient, then back to x = 0")
o("U4-L10", "e", "0-green-0", "all", 1, why="m and c together"); o("U4-L10", "e", "0-green-1", "all", 1, why="m and c together, signs included"); o("U4-L10", "e", "0-green-2", "drop", why="a coordinate answer"); o("U4-L10", "e", "0-green-3", "drop", why="an equation answer"); o("U4-L10", "e", "0-green-4", "drop", why="a two-option choice on its own")
o("U4-L10", "e", "1-green-0", "drop", why="a coordinate answer"); o("U4-L10", "e", "1-green-1", "drop", why="a coordinate answer"); o("U4-L10", "e", "1-green-2", "drop", why="a coordinate answer"); o("U4-L10", "e", "1-green-3", "one", 1); o("U4-L10", "e", "1-green-4", "drop", why="a coordinate answer")
o("U4-L10", "m", "0-yellow-0", "all", 1, why="m and c when the x-term comes second"); o("U4-L10", "m", "0-yellow-1", "drop", why="it needs the graph, and the test draws no grids"); o("U4-L10", "m", "0-yellow-2", "drop", why="an equation answer"); o("U4-L10", "m", "0-yellow-3", "all", 1, why="m and c when the number comes first"); o("U4-L10", "m", "0-yellow-4", "drop", why="a two-option choice on its own")
o("U4-L10", "m", "1-yellow-0", "drop", why="a coordinate answer"); o("U4-L10", "m", "1-yellow-1", "drop", why="a coordinate answer"); o("U4-L10", "m", "1-yellow-2", "drop", why="a coordinate answer"); o("U4-L10", "m", "1-yellow-3", "drop", why="a two-option choice on its own"); o("U4-L10", "m", "1-yellow-4", "all", 1, why="up ÷ across for m, and where it starts for c")
o("U4-L10", "h", "0-red-0", "drop", why="a yes/no on its own"); o("U4-L10", "h", "0-red-1", "drop", why="an equation answer"); o("U4-L10", "h", "0-red-2", "one", 1, mv="medium", why=EASYM); o("U4-L10", "h", "0-red-3", "drop", why="an equation answer"); o("U4-L10", "h", "0-red-4", "one", 2, why="from (0, c) to the point: change in y ÷ change in x")
o("U4-L10", "h", "1-red-0", "one", 2, why="read Sam's points, then his gradient"); o("U4-L10", "h", "1-red-1", "drop", why="a yes/no on its own"); o("U4-L10", "h", "1-red-2", "drop", why="a coordinate answer"); o("U4-L10", "h", "1-red-3", "drop", why="a coordinate answer"); o("U4-L10", "h", "1-red-4", "one", 2, why="the drop from (0, c) to the x-axis, then divide")
# U4-L11 Equation of a line (3) (coordinate, equation, graph, yes/no and two-option answers are left out of the test)
o("U4-L11", "e", "x-", "one", 1, why="the perimeter from the gaps between the lines"); o("U4-L11", "m", "x-", "one", 1, why="a real-life cost from y = mx + c"); o("U4-L11", "h", "x-", "one", 2, why="set the two plans equal and solve")
o("U4-L11", "e", "0-green-0", "drop", why="an equation answer"); o("U4-L11", "e", "0-green-1", "drop", why="an equation answer"); o("U4-L11", "e", "0-green-2", "one", 1, why="a horizontal line has gradient 0"); o("U4-L11", "e", "0-green-3", "drop", why="a two-option choice on its own"); o("U4-L11", "e", "0-green-4", "drop", why="an equation answer")
o("U4-L11", "e", "1-green-0", "drop", why="a two-option choice on its own"); o("U4-L11", "e", "1-green-1", "one", 1, why="the rate is the number multiplying d"); o("U4-L11", "e", "1-green-2", "one", 1, why="substitute the miles"); o("U4-L11", "e", "1-green-3", "one", 1, why="the fixed charge is the number on its own"); o("U4-L11", "e", "1-green-4", "drop", why="a two-option choice on its own")
o("U4-L11", "m", "0-yellow-0", "drop", why="an equation answer"); o("U4-L11", "m", "0-yellow-1", "drop", why="an equation answer"); o("U4-L11", "m", "0-yellow-2", "drop", why="it needs the graph, and the test draws no grids"); o("U4-L11", "m", "0-yellow-3", "one", 1, why="0 or undefined from the two points"); o("U4-L11", "m", "0-yellow-4", "drop", why="a coordinate answer")
o("U4-L11", "m", "1-yellow-0", "one", 1, why="compare the sizes of the gradients, ignoring the signs"); o("U4-L11", "m", "1-yellow-1", "drop", why="it needs the graph, and the test draws no grids"); o("U4-L11", "m", "1-yellow-2", "one", 1, why="the fee paid once is the number on its own"); o("U4-L11", "m", "1-yellow-3", "one", 1, why="the rate is the number multiplying n"); o("U4-L11", "m", "1-yellow-4", "one", 1, why="substitute the minutes")
o("U4-L11", "h", "0-red-0", "drop", why="an equation answer"); o("U4-L11", "h", "0-red-1", "drop", why="an equation answer"); o("U4-L11", "h", "0-red-2", "drop", why="an equation answer"); o("U4-L11", "h", "0-red-3", "drop", why="a two-option choice on its own"); o("U4-L11", "h", "0-red-4", "one", 2, why="the width and height from the lines, then multiply")
o("U4-L11", "h", "1-red-0", "drop", why="a yes/no on its own"); o("U4-L11", "h", "1-red-1", "one", 2, why="take off the monthly charge, then divide by the price of a text"); o("U4-L11", "h", "1-red-2", "drop", why="a two-option choice on its own"); o("U4-L11", "h", "1-red-3", "one", 2, why="set the two costs equal and solve"); o("U4-L11", "h", "1-red-4", "one", 1, mv="medium", why=EASYM)
# U4-L12 Shared coordinates (coordinate, equation, graph, yes/no and two-option answers are left out of the test; the extension is J's Venn sorter, which has no number answers)
o("U4-L12", "e", "0-green-0", "drop", why="a yes/no on its own"); o("U4-L12", "e", "0-green-1", "drop", why="a yes/no on its own"); o("U4-L12", "e", "0-green-2", "drop", why="a yes/no on its own"); o("U4-L12", "e", "0-green-3", "drop", why="a yes/no on its own"); o("U4-L12", "e", "0-green-4", "one", 1, why="substitute x to find y")
o("U4-L12", "e", "1-green-0", "one", 1, why="test the point in both equations"); o("U4-L12", "e", "1-green-1", "one", 1, why="test the point in both equations"); o("U4-L12", "e", "1-green-2", "drop", why="a yes/no on its own"); o("U4-L12", "e", "1-green-3", "one", 1, why="test the point in both equations, one not in y = mx + c form"); o("U4-L12", "e", "1-green-4", "drop", why="a coordinate answer")
o("U4-L12", "m", "0-yellow-0", "drop", why="a yes/no on its own"); o("U4-L12", "m", "0-yellow-1", "drop", why="a yes/no on its own"); o("U4-L12", "m", "0-yellow-2", "all", 1, why="both intercepts: put x = 0, then y = 0"); o("U4-L12", "m", "0-yellow-3", "drop", why="a yes/no on its own"); o("U4-L12", "m", "0-yellow-4", "drop", why="a two-option choice on its own")
o("U4-L12", "m", "1-yellow-0", "all", 1, why="sort all three points"); o("U4-L12", "m", "1-yellow-1", "drop", why="a yes/no on its own"); o("U4-L12", "m", "1-yellow-2", "drop", why="a coordinate answer"); o("U4-L12", "m", "1-yellow-3", "drop", why="a coordinate answer"); o("U4-L12", "m", "1-yellow-4", "drop", why="a two-option choice on its own")
o("U4-L12", "h", "0-red-0", "drop", why="it needs the graph, and the test draws no grids"); o("U4-L12", "h", "0-red-1", "one", 2, why="substitute, then solve for k"); o("U4-L12", "h", "0-red-2", "drop", why="a coordinate answer"); o("U4-L12", "h", "0-red-3", "one", 2, why="substitute, then solve for k"); o("U4-L12", "h", "0-red-4", "one", 2, why="substitute both coordinates in terms of k, then solve")
o("U4-L12", "h", "1-red-0", "drop", why="a coordinate answer"); o("U4-L12", "h", "1-red-1", "drop", why="an equation answer"); o("U4-L12", "h", "1-red-2", "one", 1, mv="medium", why=EASYM); o("U4-L12", "h", "1-red-3", "drop", why="a coordinate answer"); o("U4-L12", "h", "1-red-4", "drop", why="a coordinate answer")
# Y7-U1-L1 Base 10 – integers (grids the test can't draw, two-option choices and questions that give the working are left out)
o("Y7-U1-L1", "e", "x-", "one", 1, why="the value of a digit"); o("Y7-U1-L1", "m", "x-", "one", 1, why="a grid with more than 9 in a column"); o("Y7-U1-L1", "h", "x-", "one", 2, why="four columns, several with more than 9")
o("Y7-U1-L1", "e", "0-green-0", "one", 1, why="the value of a digit"); o("Y7-U1-L1", "e", "0-green-1", "drop", why="it needs the place value grid, and the test draws no grids"); o("Y7-U1-L1", "e", "0-green-2", "one", 1, why="how many of one column make one of another"); o("Y7-U1-L1", "e", "0-green-3", "one", 1, why="the value of a digit in a 4-digit number"); o("Y7-U1-L1", "e", "0-green-4", "one", 1, why="a 0 holds an empty column")
o("Y7-U1-L1", "e", "1-green-0", "one", 1, why="1 ten is 10 ones"); o("Y7-U1-L1", "e", "1-green-1", "drop", why="the question gives the working"); o("Y7-U1-L1", "e", "1-green-2", "one", 1, why="1 hundred is 10 tens"); o("Y7-U1-L1", "e", "1-green-3", "one", 1, why="more than 9 ones"); o("Y7-U1-L1", "e", "1-green-4", "one", 1, why="the missing tens after an exchange")
o("Y7-U1-L1", "m", "0-yellow-0", "one", 1, why="the value of a digit in a big number"); o("Y7-U1-L1", "m", "0-yellow-1", "one", 1, why="a partition with an empty column"); o("Y7-U1-L1", "m", "0-yellow-2", "all", 1, why="all four parts, including the 0"); o("Y7-U1-L1", "m", "0-yellow-3", "one", 1, why="which digit is in a column"); o("Y7-U1-L1", "m", "0-yellow-4", "one", 1, why="compare two digits' values")
o("Y7-U1-L1", "m", "1-yellow-0", "one", 1, why="read a grid with more than 9 in a column"); o("Y7-U1-L1", "m", "1-yellow-1", "one", 1, why="1 thousand is 10 hundreds"); o("Y7-U1-L1", "m", "1-yellow-2", "all", 1, why="tens and ones with a set number of hundreds"); o("Y7-U1-L1", "m", "1-yellow-3", "one", 1, why="thousands, hundreds and tens, two of them over 9"); o("Y7-U1-L1", "m", "1-yellow-4", "drop", why="a two-option choice on its own")
o("Y7-U1-L1", "h", "0-red-0", "one", 2, why="the largest number from four digits"); o("Y7-U1-L1", "h", "0-red-1", "one", 2, why="the smallest number from four digits: it can't start with 0"); o("Y7-U1-L1", "h", "0-red-2", "dep", d=1, why="is the claim right, justified by how many times (not in the question)"); o("Y7-U1-L1", "h", "0-red-3", "one", 2, why="a digit's value, then times 10"); o("Y7-U1-L1", "h", "0-red-4", "one", 1, mv="medium", why=EASYM)
o("Y7-U1-L1", "h", "1-red-0", "one", 2, why="all the tens, not just the tens digit"); o("Y7-U1-L1", "h", "1-red-1", "one", 2, why="the real number, not the digits side by side"); o("Y7-U1-L1", "h", "1-red-2", "one", 1, mv="medium", why=EASYM); o("Y7-U1-L1", "h", "1-red-3", "one", 2, why="four columns with 12 or more hundreds"); o("Y7-U1-L1", "h", "1-red-4", "drop", why="the question gives the working")
# Y7-U1-L2 Addition and subtraction (questions that give the working are left out)
o("Y7-U1-L2", "e", "x-", "one", 1, why="3-digit addition with carries"); o("Y7-U1-L2", "m", "x-", "one", 1, why="4-digit subtraction with exchanges"); o("Y7-U1-L2", "h", "x-", "drop", why=DUP)
o("Y7-U1-L2", "e", "0-green-0", "one", 1, why="add in columns"); o("Y7-U1-L2", "e", "0-green-1", "all", 1, why="the ten and the ones after an exchange"); o("Y7-U1-L2", "e", "0-green-2", "drop", why="the question gives the working"); o("Y7-U1-L2", "e", "0-green-3", "one", 1, why="one carry"); o("Y7-U1-L2", "e", "0-green-4", "one", 1, why="two carries")
o("Y7-U1-L2", "e", "1-green-0", "one", 1, why="subtract in columns"); o("Y7-U1-L2", "e", "1-green-1", "one", 1, why="exchange 1 ten for 10 ones"); o("Y7-U1-L2", "e", "1-green-2", "drop", why="the question gives the working"); o("Y7-U1-L2", "e", "1-green-3", "one", 1, why="one exchange"); o("Y7-U1-L2", "e", "1-green-4", "one", 1, why="two exchanges")
o("Y7-U1-L2", "m", "0-yellow-0", "one", 1, why="4-digit addition with carries"); o("Y7-U1-L2", "m", "0-yellow-1", "one", 1, why="a carry in most columns"); o("Y7-U1-L2", "m", "0-yellow-2", "one", 1, why="numbers with different numbers of digits"); o("Y7-U1-L2", "m", "0-yellow-3", "one", 1, why="carries into a new column"); o("Y7-U1-L2", "m", "0-yellow-4", "one", 1, why="three numbers")
o("Y7-U1-L2", "m", "1-yellow-0", "one", 1, why="4-digit subtraction with exchanges"); o("Y7-U1-L2", "m", "1-yellow-1", "one", 1, why="exchange across zeros"); o("Y7-U1-L2", "m", "1-yellow-2", "one", 1, why="exchange across three zeros"); o("Y7-U1-L2", "m", "1-yellow-3", "one", 1, why="numbers with different numbers of digits"); o("Y7-U1-L2", "m", "1-yellow-4", "one", 1, why="subtract, then check by adding")
o("Y7-U1-L2", "h", "0-red-0", "one", 2, why="work back from the total to the missing digit"); o("Y7-U1-L2", "h", "0-red-1", "one", 2, why="spot the misaligned number, then add by place value"); o("Y7-U1-L2", "h", "0-red-2", "one", 2, why="place the digits, then compare totals near 1,000"); o("Y7-U1-L2", "h", "0-red-3", "one", 2, why="add, then count the exchanges"); o("Y7-U1-L2", "h", "0-red-4", "one", 1, mv="medium", why=EASYM)
o("Y7-U1-L2", "h", "1-red-0", "one", 2, why="work back through the exchanges to the missing digit"); o("Y7-U1-L2", "h", "1-red-1", "one", 2, why="spot bigger minus smaller, then subtract properly"); o("Y7-U1-L2", "h", "1-red-2", "one", 2, why="choose the subtraction, then exchange across zeros"); o("Y7-U1-L2", "h", "1-red-3", "one", 1, mv="medium", why=EASYM); o("Y7-U1-L2", "h", "1-red-4", "one", 2, why="change to tenths, add, then back to a decimal")
# Y7-U1-L3 Base 10 – decimals (grids the test can't draw and questions that give the working are left out)
o("Y7-U1-L3", "e", "x-", "one", 1, why="the value of a digit in a decimal"); o("Y7-U1-L3", "m", "x-", "one", 1, why="a decimal grid with more than 9 in a column"); o("Y7-U1-L3", "h", "x-", "drop", why=DUP)
o("Y7-U1-L3", "e", "0-green-0", "one", 1, why="the value of a tenths or hundredths digit"); o("Y7-U1-L3", "e", "0-green-1", "drop", why="it needs the place value grid, and the test draws no grids"); o("Y7-U1-L3", "e", "0-green-2", "one", 1, why="how many of one column make one of another"); o("Y7-U1-L3", "e", "0-green-3", "one", 1, why="the value of a digit with three decimal places"); o("Y7-U1-L3", "e", "0-green-4", "one", 1, why="a 0 holds an empty column")
o("Y7-U1-L3", "e", "1-green-0", "one", 1, why="add decimals in columns"); o("Y7-U1-L3", "e", "1-green-1", "all", 1, why="both columns after an exchange"); o("Y7-U1-L3", "e", "1-green-2", "drop", why="the question gives the working"); o("Y7-U1-L3", "e", "1-green-3", "one", 1, why="one exchange"); o("Y7-U1-L3", "e", "1-green-4", "one", 1, why="subtract decimals in columns")
o("Y7-U1-L3", "m", "0-yellow-0", "one", 1, why="hundredths and thousandths"); o("Y7-U1-L3", "m", "0-yellow-1", "one", 1, why="a sum of place values with an empty column"); o("Y7-U1-L3", "m", "0-yellow-2", "all", 1, why="all four parts, including the 0"); o("Y7-U1-L3", "m", "0-yellow-3", "one", 1, why="which digit is in a column"); o("Y7-U1-L3", "m", "0-yellow-4", "one", 1, why="compare two digits' values")
o("Y7-U1-L3", "m", "1-yellow-0", "one", 1, why="different numbers of decimal places, with carries"); o("Y7-U1-L3", "m", "1-yellow-1", "one", 1, why="line up the points, not the right-hand digits"); o("Y7-U1-L3", "m", "1-yellow-2", "one", 1, why="two exchanges"); o("Y7-U1-L3", "m", "1-yellow-3", "one", 1, why="fill a gap with 0, then exchange"); o("Y7-U1-L3", "m", "1-yellow-4", "one", 1, why="subtract from a whole number")
o("Y7-U1-L3", "h", "0-red-0", "one", 2, why="the largest number with two decimal places: no leading 0"); o("Y7-U1-L3", "h", "0-red-1", "dep", d=1, why="is the claim right, justified by hundredths"); o("Y7-U1-L3", "h", "0-red-2", "one", 2, why="more than 9 in two columns"); o("Y7-U1-L3", "h", "0-red-3", "one", 2, why="a digit's value, then times 10"); o("Y7-U1-L3", "h", "0-red-4", "one", 1, mv="medium", why=EASYM)
o("Y7-U1-L3", "h", "1-red-0", "one", 2, why="work back through the carry to the missing digit"); o("Y7-U1-L3", "h", "1-red-1", "one", 2, why="spot the misaligned points, then add properly"); o("Y7-U1-L3", "h", "1-red-2", "one", 2, why="a subtraction in context, from a whole number"); o("Y7-U1-L3", "h", "1-red-3", "one", 1, mv="medium", why=EASYM); o("Y7-U1-L3", "h", "1-red-4", "one", 2, why="three numbers with different numbers of decimal places")
# Y7-U1-L4 Multiplying and dividing by 10 and 100 (questions that give the working are left out)
o("Y7-U1-L4", "e", "x-", "one", 1, why="× or ÷ by 10 or 100"); o("Y7-U1-L4", "m", "x-", "one", 1, why="answers that need placeholder zeros"); o("Y7-U1-L4", "h", "x-", "one", 2, why="a related calculation where both numbers change")
o("Y7-U1-L4", "e", "0-green-0", "one", 1, why="× 10 or × 100 of a whole number"); o("Y7-U1-L4", "e", "0-green-1", "one", 1, why="× 10 of a decimal"); o("Y7-U1-L4", "e", "0-green-2", "one", 1, why="÷ 10 of a whole number"); o("Y7-U1-L4", "e", "0-green-3", "one", 1, why="× 100 of a decimal"); o("Y7-U1-L4", "e", "0-green-4", "one", 1, why="÷ 10 of a multiple of 10")
o("Y7-U1-L4", "e", "1-green-0", "one", 1, why="one number × 10"); o("Y7-U1-L4", "e", "1-green-1", "one", 1, why="one number ÷ 10"); o("Y7-U1-L4", "e", "1-green-2", "drop", why="the question gives the working"); o("Y7-U1-L4", "e", "1-green-3", "one", 1, why="a related division"); o("Y7-U1-L4", "e", "1-green-4", "one", 1, why="a single digit ÷ 10")
o("Y7-U1-L4", "m", "0-yellow-0", "one", 1, why="hundredths × 100"); o("Y7-U1-L4", "m", "0-yellow-1", "one", 1, why="a 0 digit moves too"); o("Y7-U1-L4", "m", "0-yellow-2", "one", 1, why="÷ 100 with two placeholder zeros"); o("Y7-U1-L4", "m", "0-yellow-3", "one", 1, why="tenths ÷ 10"); o("Y7-U1-L4", "m", "0-yellow-4", "one", 1, why="÷ 100 to thousandths")
o("Y7-U1-L4", "m", "1-yellow-0", "one", 1, why="changes that cancel out"); o("Y7-U1-L4", "m", "1-yellow-1", "one", 1, why="both numbers ÷ 10"); o("Y7-U1-L4", "m", "1-yellow-2", "one", 1, why="a related division ÷ 10"); o("Y7-U1-L4", "m", "1-yellow-3", "one", 1, why="÷ 10 and × 100 combined"); o("Y7-U1-L4", "m", "1-yellow-4", "one", 1, why="a related division × 100")
o("Y7-U1-L4", "h", "0-red-0", "one", 2, why="undo × or ÷ to find the start"); o("Y7-U1-L4", "h", "0-red-1", "one", 2, why="work out the multiplier from the move"); o("Y7-U1-L4", "h", "0-red-2", "dep", d=1, why="is adding a 0 right, justified by the real answer"); o("Y7-U1-L4", "h", "0-red-3", "one", 1, mv="medium", why=EASYM); o("Y7-U1-L4", "h", "0-red-4", "one", 2, why="two moves combined")
o("Y7-U1-L4", "h", "1-red-0", "one", 2, why="work back from the changed answer"); o("Y7-U1-L4", "h", "1-red-1", "dep", d=1, why="is the claim right, justified by the real answer"); o("Y7-U1-L4", "h", "1-red-2", "one", 1, mv="medium", why=EASYM); o("Y7-U1-L4", "h", "1-red-3", "one", 2, why="both 2-digit numbers ÷ 10"); o("Y7-U1-L4", "h", "1-red-4", "one", 2, why="dividing by a number 10 times smaller")
# U14-L1 Faces, edges and vertices
o("U14-L1", "*", "x-", "drop", why=DUP)
o("U14-L1", "e", "0-green-0", "one", 1); o("U14-L1", "e", "0-green-1", "one", 1); o("U14-L1", "e", "0-green-2", "one", 1)
o("U14-L1", "e", "1-green-0", "drop", why="the answer is always triangle"); o("U14-L1", "e", "1-green-1", "drop", why="the same skill as 1-green-2"); o("U14-L1", "e", "1-green-2", "one", 1)
o("U14-L1", "m", "0-yellow-0", "drop", why="the same skill as 0-green-0"); o("U14-L1", "m", "0-yellow-1", "one", 1); o("U14-L1", "m", "0-yellow-2", "one", 1)
o("U14-L1", "m", "1-yellow-0", "one", 1, mv="easy", why="one idea: one rectangle per side"); o("U14-L1", "m", "1-yellow-1", "one", 1); o("U14-L1", "m", "1-yellow-2", "one", 1)
o("U14-L1", "h", "0-red-0", "one", 2, why="find the number of sides, then the edges"); o("U14-L1", "h", "0-red-1", "one", 2, why="find the number of sides, then the vertices"); o("U14-L1", "h", "0-red-2", "drop", why="the same skill as the stepped prism question")
o("U14-L1", "h", "1-red-0", "drop", why="the same skill as 0-red-0"); o("U14-L1", "h", "1-red-1", "one", 2, why="faces − 1 sides, then name the polygon"); o("U14-L1", "h", "1-red-2", "one", 2, why="substitute into F + V − E = 2, then solve")
# U14-L2 Nets of cubes
o("U14-L2", "*", "x-", "drop", why=DUP)
o("U14-L2", "e", "0-green-0", "one", 1); o("U14-L2", "e", "0-green-1", "drop", why="the same skill as 0-green-0"); o("U14-L2", "e", "0-green-2", "drop", why="the same skill as 0-green-0")
o("U14-L2", "e", "1-green-0", "one", 1); o("U14-L2", "e", "1-green-1", "drop", why="the same skill as 1-green-0"); o("U14-L2", "e", "1-green-2", "one", 1)
o("U14-L2", "m", "0-yellow-0", "one", 1, mv="easy", why="one step: edge × edge"); o("U14-L2", "m", "0-yellow-1", "drop", why="the same skill as the stepped net-area question"); o("U14-L2", "m", "0-yellow-2", "one", 1)
o("U14-L2", "m", "1-yellow-0", "one", 1, mv="easy", why="one step: 7 − n"); o("U14-L2", "m", "1-yellow-1", "drop", why="a fact to recall, not a skill"); o("U14-L2", "m", "1-yellow-2", "one", 1)
o("U14-L2", "h", "0-red-0", "drop", why="the same skill as the stepped net-area question"); o("U14-L2", "h", "0-red-1", "drop", why="the same skill as the stepped edge question"); o("U14-L2", "h", "0-red-2", "drop", why="the same skill as the stepped card question")
o("U14-L2", "h", "1-red-0", "one", 2, why="24 square edges, 10 used by the folds, then pair up the rest"); o("U14-L2", "h", "1-red-1", "one", 1, mv="medium", why="one idea: the two flaps are opposite"); o("U14-L2", "h", "1-red-2", "one", 2, why="find the opposite square, then 7 − it")
# U14-L3 Nets of cuboids
o("U14-L3", "*", "x-", "drop", why=DUP)
o("U14-L3", "e", "0-green-0", "one", 1); o("U14-L3", "e", "0-green-1", "one", 1); o("U14-L3", "e", "0-green-2", "one", 1)
o("U14-L3", "e", "1-green-0", "drop", why="the same skill as 0-green-1"); o("U14-L3", "e", "1-green-1", "one", 1); o("U14-L3", "e", "1-green-2", "drop", why="the same skill as the stepped card question")
o("U14-L3", "m", "0-yellow-0", "drop", why="the same skill as 0-green-1"); o("U14-L3", "m", "0-yellow-1", "one", 1, mv="easy", why="one idea: 4 edges of each length"); o("U14-L3", "m", "0-yellow-2", "one", 1)
o("U14-L3", "m", "1-yellow-0", "drop", why="the same skill as 0-green-1"); o("U14-L3", "m", "1-yellow-1", "drop", why="the same skill as the stepped squares question"); o("U14-L3", "m", "1-yellow-2", "one", 1)
o("U14-L3", "h", "0-red-0", "drop", why="the same skill as the stepped edges question"); o("U14-L3", "h", "0-red-1", "one", 2, why="divide by 4, then take away two dimensions"); o("U14-L3", "h", "0-red-2", "one", 2, why="find the three dimensions, then the other face")
o("U14-L3", "h", "1-red-0", "one", 1, mv="medium", why="one step: side + base + side"); o("U14-L3", "h", "1-red-1", "one", 2, why="lid + back + base + front"); o("U14-L3", "h", "1-red-2", "drop", why="the same skill as the stepped squares question")
# U14-L4 Surface area of cuboids
o("U14-L4", "*", "x-", "drop", why=DUP)
o("U14-L4", "e", "0-green-0", "one", 1); o("U14-L4", "e", "0-green-1", "drop", why="the same skill as 0-green-0"); o("U14-L4", "e", "0-green-2", "drop", why="the same skill as the stepped surface-area question")
o("U14-L4", "e", "1-green-0", "one", 1); o("U14-L4", "e", "1-green-1", "one", 1); o("U14-L4", "e", "1-green-2", "one", 1)
o("U14-L4", "m", "0-yellow-0", "one", 1, mv="easy", why="one idea: 6 equal faces"); o("U14-L4", "m", "0-yellow-1", "drop", why="the same skill as the stepped surface-area question"); o("U14-L4", "m", "0-yellow-2", "drop", why="the same skill as the stepped surface-area question")
o("U14-L4", "m", "1-yellow-0", "one", 1, mv="easy", why="one step: ÷ 6"); o("U14-L4", "m", "1-yellow-1", "drop", why="the same skill as the stepped cube question"); o("U14-L4", "m", "1-yellow-2", "one", 1)
o("U14-L4", "h", "0-red-0", "one", 2, why="three face areas with a decimal, then double"); o("U14-L4", "h", "0-red-1", "one", 2, why="spot that one face is missing"); o("U14-L4", "h", "0-red-2", "one", 2, why="change the units, then the surface area")
o("U14-L4", "h", "1-red-0", "drop", why="the same skill as the stepped height question"); o("U14-L4", "h", "1-red-1", "one", 2, why="find the dimensions from the face areas"); o("U14-L4", "h", "1-red-2", "one", 2, why="write the surface area in terms of the edge, then solve")
# U14-L5 Prisms
o("U14-L5", "*", "x-", "drop", why=DUP)
o("U14-L5", "e", "0-green-0", "one", 1); o("U14-L5", "e", "0-green-1", "one", 1); o("U14-L5", "e", "0-green-2", "drop", why="the same skill as 0-green-0")
o("U14-L5", "e", "1-green-0", "one", 1); o("U14-L5", "e", "1-green-1", "drop", why="counting faces is L1's skill"); o("U14-L5", "e", "1-green-2", "one", 1)
o("U14-L5", "m", "0-yellow-0", "one", 1, mv="easy", why="one idea: a rectangle per side"); o("U14-L5", "m", "0-yellow-1", "one", 1, mv="easy", why="one idea: congruent slices have the same area"); o("U14-L5", "m", "0-yellow-2", "one", 1)
o("U14-L5", "m", "1-yellow-0", "drop", why="the same skill as 1-green-0"); o("U14-L5", "m", "1-yellow-1", "one", 1); o("U14-L5", "m", "1-yellow-2", "one", 1)
o("U14-L5", "h", "0-red-0", "one", 1, mv="medium", why="one idea: the slice has the same sides"); o("U14-L5", "h", "0-red-1", "drop", why="counting edges is L1's skill"); o("U14-L5", "h", "0-red-2", "one", 1, mv="medium", why="one idea: the slice matches those faces")
o("U14-L5", "h", "1-red-0", "one", 2, why="compare the three kinds of slice"); o("U14-L5", "h", "1-red-1", "one", 2, why="find the dimensions from the slices"); o("U14-L5", "h", "1-red-2", "drop", why="the same skill as the stepped cuts question")
# U14-L6 Nets of prisms
o("U14-L6", "*", "x-", "drop", why=DUP)
o("U14-L6", "e", "0-green-0", "one", 1); o("U14-L6", "e", "0-green-1", "drop", why="counting faces is L1's skill"); o("U14-L6", "e", "0-green-2", "one", 1)
o("U14-L6", "e", "1-green-0", "one", 1); o("U14-L6", "e", "1-green-1", "drop", why="counting faces is L1's skill"); o("U14-L6", "e", "1-green-2", "one", 1)
o("U14-L6", "m", "0-yellow-0", "one", 1, mv="easy", why="one idea: a rectangle per side"); o("U14-L6", "m", "0-yellow-1", "drop", why="the same skill as 0-green-2"); o("U14-L6", "m", "0-yellow-2", "one", 1)
o("U14-L6", "m", "1-yellow-0", "one", 1); o("U14-L6", "m", "1-yellow-1", "one", 1); o("U14-L6", "m", "1-yellow-2", "one", 1, mv="easy", why="one idea: the ends go on opposite sides")
o("U14-L6", "h", "0-red-0", "one", 1, mv="medium", why="one step: faces − 2"); o("U14-L6", "h", "0-red-1", "one", 1, mv="medium", why="one step: faces − 1"); o("U14-L6", "h", "0-red-2", "drop", why="the same skill as the stepped rectangles question")
o("U14-L6", "h", "1-red-0", "one", 1, mv="medium", why="one idea: the widths are the sides"); o("U14-L6", "h", "1-red-1", "drop", why="the same net as 1-red-0"); o("U14-L6", "h", "1-red-2", "one", 2, why="see that the strip's width is the perimeter of the cross-section")
# U14-L7 Surface area of prisms
o("U14-L7", "*", "x-", "drop", why=DUP)
o("U14-L7", "e", "0-green-0", "one", 1); o("U14-L7", "e", "0-green-1", "one", 1); o("U14-L7", "e", "0-green-2", "drop", why="the same skill as the stepped triangle question")
o("U14-L7", "e", "1-green-0", "one", 1); o("U14-L7", "e", "1-green-1", "one", 1); o("U14-L7", "e", "1-green-2", "drop", why="the same skill as the stepped 2A + PL question")
o("U14-L7", "m", "0-yellow-0", "one", 1); o("U14-L7", "m", "0-yellow-1", "one", 1, mv="easy", why="one step: ½ × base × height"); o("U14-L7", "m", "0-yellow-2", "drop", why="the same skill as the stepped triangle question")
o("U14-L7", "m", "1-yellow-0", "one", 1, mv="easy", why="one step: perimeter × length"); o("U14-L7", "m", "1-yellow-1", "drop", why="the same skill as the stepped 2A + PL question"); o("U14-L7", "m", "1-yellow-2", "one", 1)
o("U14-L7", "h", "0-red-0", "one", 2, why="the trapezium's area, then the strip"); o("U14-L7", "h", "0-red-1", "one", 2, why="decimal ends, then the strip"); o("U14-L7", "h", "0-red-2", "drop", why="the same skill as the stepped length question")
o("U14-L7", "h", "1-red-0", "drop", why="the same skill as the stepped length question"); o("U14-L7", "h", "1-red-1", "one", 2, why="take away the strip, then halve"); o("U14-L7", "h", "1-red-2", "one", 2, why="see the cubes as one prism")
# U14-L8 Cylinders
o("U14-L8", "*", "x-", "drop", why=DUP)
o("U14-L8", "e", "0-green-0", "one", 1); o("U14-L8", "e", "0-green-1", "one", 1); o("U14-L8", "e", "0-green-2", "drop", why="area of a circle is U13's skill")
o("U14-L8", "e", "1-green-0", "one", 1); o("U14-L8", "e", "1-green-1", "one", 1); o("U14-L8", "e", "1-green-2", "drop", why="the same skill as the stepped surface-area question")
o("U14-L8", "m", "0-yellow-0", "one", 1, mv="easy", why="one idea: flat faces"); o("U14-L8", "m", "0-yellow-1", "drop", why="the same skill as 0-green-1"); o("U14-L8", "m", "0-yellow-2", "one", 1)
o("U14-L8", "m", "1-yellow-0", "drop", why="the same skill as the stepped π question"); o("U14-L8", "m", "1-yellow-1", "drop", why="the same skill as the stepped surface-area question"); o("U14-L8", "m", "1-yellow-2", "one", 1)
o("U14-L8", "h", "0-red-0", "one", 2, why="the circumference, then × the height"); o("U14-L8", "h", "0-red-1", "one", 1, mv="medium", why="one step: ÷ 2π"); o("U14-L8", "h", "0-red-2", "one", 1, mv="medium", why="one idea: the label is 2πrh")
o("U14-L8", "h", "1-red-0", "one", 2, why="one end only, then the curve"); o("U14-L8", "h", "1-red-1", "drop", why="the same skill as the stepped height question"); o("U14-L8", "h", "1-red-2", "one", 2, why="change the units, then 2πrh")
# U14-L9 Volume by counting cubes
o("U14-L9", "*", "x-", "drop", why=DUP)
o("U14-L9", "e", "0-green-0", "one", 1); o("U14-L9", "e", "0-green-1", "drop", why="counting layers on its own is too small a step"); o("U14-L9", "e", "0-green-2", "drop", why="the same skill as the stepped layers question")
o("U14-L9", "e", "1-green-0", "drop", why="counting one column is too small a step"); o("U14-L9", "e", "1-green-1", "one", 1); o("U14-L9", "e", "1-green-2", "one", 1)
o("U14-L9", "m", "0-yellow-0", "drop", why="the same skill as the stepped layers question"); o("U14-L9", "m", "0-yellow-1", "one", 1, mv="easy", why="one step: layer × layers"); o("U14-L9", "m", "0-yellow-2", "one", 1, mv="easy", why="one layer")
o("U14-L9", "m", "1-yellow-0", "one", 1, mv="easy", why="one idea: dimensions and units"); o("U14-L9", "m", "1-yellow-1", "drop", why="the same skill as the stepped cube question"); o("U14-L9", "m", "1-yellow-2", "one", 1)
o("U14-L9", "h", "0-red-0", "one", 2, why="the full cube, then take away the corners"); o("U14-L9", "h", "0-red-1", "one", 1, mv="medium", why="one step: total ÷ layer"); o("U14-L9", "h", "0-red-2", "one", 2, why="add the columns, then × the depth")
o("U14-L9", "h", "1-red-0", "one", 2, why="the full cube, then the tunnel"); o("U14-L9", "h", "1-red-1", "one", 2, why="whole 2 cm cubes along each edge"); o("U14-L9", "h", "1-red-2", "drop", why="the same skill as the stepped painted-cube question")
# U14-L10 Volume of cuboids
o("U14-L10", "*", "x-", "drop", why=DUP)
o("U14-L10", "e", "0-green-0", "drop", why="one layer on its own is too small a step"); o("U14-L10", "e", "0-green-1", "drop", why="counting layers is Lesson 9"); o("U14-L10", "e", "0-green-2", "one", 1)
o("U14-L10", "e", "1-green-0", "drop", why="a step of the missing-length question"); o("U14-L10", "e", "1-green-1", "one", 1); o("U14-L10", "e", "1-green-2", "drop", why="a check, not a new skill")
o("U14-L10", "m", "0-yellow-0", "drop", why="the same skill as the stepped volume question"); o("U14-L10", "m", "0-yellow-1", "one", 1, mv="easy", why="one step: edge × edge × edge"); o("U14-L10", "m", "0-yellow-2", "one", 1)
o("U14-L10", "m", "1-yellow-0", "drop", why="the same skill as the stepped missing-length question"); o("U14-L10", "m", "1-yellow-1", "one", 1); o("U14-L10", "m", "1-yellow-2", "drop", why="the same skill as the stepped mixed-units question")
o("U14-L10", "h", "0-red-0", "one", 2, why="the volume, then the scale"); o("U14-L10", "h", "0-red-1", "one", 1, mv="medium", why="one idea: every dimension is multiplied"); o("U14-L10", "h", "0-red-2", "one", 2, why="two volumes, then the difference")
o("U14-L10", "h", "1-red-0", "one", 2, why="two volumes, then add"); o("U14-L10", "h", "1-red-1", "one", 2, why="the volume, then ÷ 1000"); o("U14-L10", "h", "1-red-2", "one", 2, why="the base area, then its side")
# U14-L11 Volume of prisms
o("U14-L11", "*", "x-", "drop", why=DUP)
o("U14-L11", "e", "0-green-0", "drop", why="the area of a triangle is a prerequisite"); o("U14-L11", "e", "0-green-1", "drop", why="counting slices is too small a step"); o("U14-L11", "e", "0-green-2", "one", 1)
o("U14-L11", "e", "1-green-0", "drop", why="the same skill as 0-green-0"); o("U14-L11", "e", "1-green-1", "one", 1); o("U14-L11", "e", "1-green-2", "drop", why="the same skill as 1-green-1")
o("U14-L11", "m", "0-yellow-0", "one", 1, mv="easy", why="one step: area × length"); o("U14-L11", "m", "0-yellow-1", "drop", why="the same skill as the stepped triangular prism"); o("U14-L11", "m", "0-yellow-2", "drop", why="the same skill as 0-yellow-0")
o("U14-L11", "m", "1-yellow-0", "drop", why="the same skill as the stepped cylinder"); o("U14-L11", "m", "1-yellow-1", "one", 1); o("U14-L11", "m", "1-yellow-2", "one", 1)
o("U14-L11", "h", "0-red-0", "one", 1, mv="medium", why="one idea: which face is the cross-section"); o("U14-L11", "h", "0-red-1", "one", 2, why="two volumes, then subtract"); o("U14-L11", "h", "0-red-2", "drop", why="the same skill as the stepped triangular prism")
o("U14-L11", "h", "1-red-0", "drop", why="the same skill as the stepped working-back question"); o("U14-L11", "h", "1-red-1", "one", 2, why="r² first, then divide"); o("U14-L11", "h", "1-red-2", "one", 2, why="the area, then its side")
# U14-L12 Volume and surface area
o("U14-L12", "*", "x-", "drop", why=DUP)
o("U14-L12", "e", "0-green-0", "drop", why="counting cubes is Lesson 9"); o("U14-L12", "e", "0-green-1", "drop", why="one face is too small a step"); o("U14-L12", "e", "0-green-2", "one", 1)
o("U14-L12", "e", "1-green-0", "drop", why="the same skill as Lesson 10"); o("U14-L12", "e", "1-green-1", "one", 1); o("U14-L12", "e", "1-green-2", "drop", why="the same skill as the stepped rearranging question")
o("U14-L12", "m", "0-yellow-0", "drop", why="the same skill as the stepped surface area question"); o("U14-L12", "m", "0-yellow-1", "drop", why="the same skill as 1-green-1"); o("U14-L12", "m", "0-yellow-2", "one", 1, mv="easy", why="one idea: inside or outside")
o("U14-L12", "m", "1-yellow-0", "one", 1); o("U14-L12", "m", "1-yellow-1", "one", 1); o("U14-L12", "m", "1-yellow-2", "one", 1, mv="easy", why="one step: 6 × edge²")
o("U14-L12", "h", "0-red-0", "drop", why="the same skill as 1-green-1"); o("U14-L12", "h", "0-red-1", "one", 2, why="a face, the edge, then cube it"); o("U14-L12", "h", "0-red-2", "one", 2, why="the height, then the surface area")
o("U14-L12", "h", "1-red-0", "one", 1, mv="medium", why="one idea: area scales by m²"); o("U14-L12", "h", "1-red-1", "drop", why="the same idea as 1-red-0"); o("U14-L12", "h", "1-red-2", "drop", why="the same skill as 1-yellow-1")

def ruling(lid, lv, s):
    for r in OVR + R:
        if r[0] == lid and r[1] in ("*", lv[0]) and s.startswith(r[2]): return r
    raise SystemExit(f"no rule for {lid} {lv} {s}")

NUM = re.compile(r"\d[\d,]*(?:\.\d+)?")
def nums_in(q): return {float(x.replace(",", "")) for x in NUM.findall(q)}
def copyable(q, parts, d):  # a justification number that's already in the question could just be copied
    there = nums_in(q); return any(p["t"] == "num" and any(abs(p["v"] - x) < 1e-9 for x in there) for i, p in enumerate(parts) if i != d)

def apply(lid, lv, q, r):
    act, m, o = r[3], r[4], r[5]; q = dict(q); p = [dict(x) for x in q["p"]]
    for a, b in o.get("q", []): q["q"] = re.sub(a, b, q["q"])
    if q.get("svg"): q["svg"] = re.sub(r"<text\b[^>]*>\s*[≈~][^<]*</text>", "", q["svg"])  # a diagram may show the measurements, never a step (no "≈ 50")
    for i, l in o.get("label", {}).items(): p[i]["l"] = l
    if act == "last": p = p[-1:]; act = "one"
    if act == "one": assert len(p) == 1, (lid, q["s"]); q.update(p=p, mk="all", m=m)
    elif act == "all": q.update(p=p, mk="all", m=m)
    elif act == "each": w = o.get("w") or [1] * len(p); q.update(p=p, mk="each", pw=w, m=sum(w))
    elif act == "dep":
        d = o["d"]; q.update(p=p, mk="dep", d=d, m=len(p))  # 1 per justification box, +1 for the decision
        if copyable(q["q"], p, d): return None
    if o.get("calc"): q["calc"] = True
    for x in q["p"]:
        if x["t"] == "yn" and q["mk"] != "dep": raise SystemExit(f"yes/no left in {lid} {q['s']}")
    return q

# ---------------- "Is X right? Justify" questions written for the test ----------------
rng = random.Random(20261204)
def f(n, dp=None):
    if dp is not None: s = f"{n:,.{dp}f}"
    else: s = f"{n:,}" if isinstance(n, int) or float(n).is_integer() else f"{n:,}".rstrip("0")
    if dp is None and isinstance(n, float) and n.is_integer(): s = f"{int(n):,}"
    return s
NAMES = ["Leo", "Mia", "Ava", "Ben", "Zara", "Sam", "Isla", "Kai", "Amir", "Ruby", "Tom", "Noor"]
def sf1(x):  # round to 1 significant figure
    from math import floor, log10
    if x == 0: return 0
    e = floor(log10(abs(x))); v = round(x / 10 ** e) * 10 ** e; return round(v, max(0, -e))
def J(slot, lo, q, yes, lab, v, a, h, k=None, extra=None):
    who = next((n for n in NAMES if q.startswith(n) or f" {n} " in q or f"{n}'s" in q), "it")
    p = [{"t": "yn", "v": yes, "l": f"Is {who} right?"}, {"t": "num", "v": v, "l": lab}]
    if k: p[1]["k"] = k
    if extra: p[1].update(extra)
    return {"s": slot, "lo": lo, "q": q, "p": p, "a": a, "h": h, "mk": "dep", "d": 0, "m": 2, "j": 1}
NAMES_G = {"Leo": "m", "Mia": "f", "Ava": "f", "Ben": "m", "Zara": "f", "Sam": "m", "Isla": "f", "Kai": "m", "Amir": "m", "Ruby": "f", "Tom": "m", "Noor": "f"}

def gen_L1():
    n = rng.choice(NAMES); u = rng.choice([10, 100, 1000]); R_ = rng.randint(2, 9) * u * rng.choice([1, 1, 10]) if u < 1000 else rng.randint(2, 30) * u
    big = R_ + u // 2 - 1; yes = rng.random() < 0.5; c = R_ + u // 2 if yes else R_ + u // 2 - rng.choice([u // 5, 2 * u // 5])
    q = f"{n} says every whole number that rounds to {f(R_)} to the nearest {f(u)} is less than {f(c)}. Is {n} right? Give the largest whole number that rounds to {f(R_)} to the nearest {f(u)}."
    return J("j-L1-largest", 2, q, yes, "Largest whole number", big, f"The largest is {f(big)} ({f(R_ + u // 2)} would round up). {f(big)} {'is' if big < c else 'is not'} less than {f(c)}, so {n} is {'right' if yes else 'wrong'}.", f"Half of {f(u)} is {f(u // 2)}. Numbers from {f(R_ - u // 2)} up to {f(big)} round to {f(R_)}.")
def gen_L1b():
    n = rng.choice(NAMES); y = rng.randint(5, 60); yes = rng.random() < 0.5
    x = round(y - 0.5 + rng.randint(0, 99) / 100, 2) if yes else round(y - 0.5 - rng.randint(1, 30) / 100, 2)
    q = f"{n} says £{x:.2f} rounds to £{y} to the nearest £1. Is {n} right? Give the smallest amount that rounds to £{y} to the nearest £1."
    return J("j-L1-money", 1, q, yes, "Smallest amount (£)", y - 0.5, f"The smallest is £{y - 0.5:.2f}. £{x:.2f} is {'at least' if yes else 'less than'} that, so {n} is {'right' if yes else 'wrong'}.", f"Halfway between £{y - 1} and £{y} is £{y - 0.5:.2f}: from there up it rounds to £{y}.")
def gen_L2():
    n = rng.choice(NAMES); u = rng.choice([10, 10, 100]); thing, unit = rng.choice([("A length", "cm"), ("A mass", "kg"), ("A distance", "m")])
    L = rng.randint(3, 40) * u; lo, hi = L - u // 2, L + u // 2; yes = rng.random() < 0.5
    c = rng.choice([v for v in range(lo + 1, hi) if v != L]) if yes else rng.choice([lo - rng.randint(1, u // 2), hi, hi + rng.randint(1, u // 2)])
    ask_lower = (c >= L) if yes else (c >= hi)
    b, nm = (lo, "lower") if ask_lower else (hi, "upper")
    q = f"{thing} is {f(L)} {unit}, to the nearest {f(u)} {unit}. {n} says it could really be {f(c)} {unit}. Is {n} right? Give the {nm} bound."
    return J("j-L2-bound", 2, q, yes, f"{nm.capitalize()} bound ({unit})", b, f"The bounds are {f(lo)} {unit} and {f(hi)} {unit}: {f(lo)} ≤ x < {f(hi)}. {f(c)} {'is' if yes else 'is not'} in that range, so {n} is {'right' if yes else 'wrong'}.", f"Half of {f(u)} is {f(u // 2)}: go {f(u // 2)} down and {f(u // 2)} up from {f(L)}.")
def gen_L3():
    n = rng.choice(NAMES); dp = rng.choice([1, 1, 2]); st = 10 ** -dp; x = round(rng.randint(10, 999) * st + (rng.randint(1, 9) if dp == 1 else 0), dp)
    lo, hi = round(x - st / 2, dp + 1), round(x + st / 2, dp + 1); yes = rng.random() < 0.5
    if yes: c = round(rng.choice([lo + st / 10 * k for k in range(1, 10)]), dp + 1)
    else: c = rng.choice([hi, round(hi + st / 10, dp + 1), round(lo - st / 10, dp + 1)])
    if yes: b, nm = ((lo, "lower") if c >= x else (hi, "upper"))
    else: b, nm = ((lo, "lower") if c >= hi else (hi, "upper"))
    if abs(c - b) < 1e-9 or abs(c - x) < 1e-9: return None
    q = f"x = {x:.{dp}f}, to {dp} d.p. {n} says x could be {c:.{dp + 1}f}. Is {n} right? Give the {nm} bound for x."
    return J("j-L3-bound", 2, q, yes, f"{nm.capitalize()} bound", b, f"{lo:.{dp + 1}f} ≤ x < {hi:.{dp + 1}f}. {c:.{dp + 1}f} {'is' if yes else 'is not'} in that range, so {n} is {'right' if yes else 'wrong'}.", f"Half a step at {dp} d.p. is {st / 2:.{dp + 1}f}: go that far down and up from {x:.{dp}f}.")
def gen_L4():
    n = rng.choice(NAMES); up = rng.random() < 0.5
    def pick(up):
        while True:
            t = rng.randint(2, 9) * 10; d = rng.randint(1, 4); v = t - d if up else t + d
            if 11 <= v <= 99: return v, t
    (a, ra), (b, rb) = pick(up), pick(up); est = ra * rb; claim_over = rng.random() < 0.5; yes = claim_over == up
    q = f"{n} rounds both numbers to 1 significant figure to estimate {a} × {b}. {n} says the estimate is an {'overestimate' if claim_over else 'underestimate'}. Is {n} right? Give {n}'s estimate."
    return J("j-L4-overunder", 2, q, yes, "Estimate", est, f"{a} ≈ {ra} and {b} ≈ {rb}, so the estimate is {f(est)}. Both numbers were rounded {'up' if up else 'down'}, so it's an {'overestimate' if up else 'underestimate'}: {n} is {'right' if yes else 'wrong'}.", "Round each number to 1 s.f. If both go up, the estimate is too big; if both go down, too small.")
def gen_L4b():
    n = rng.choice(NAMES); a = round(rng.randint(21, 98) / 10, 1); b = rng.randint(12, 89); ex = round(a * b, 2); yes = rng.random() < 0.5
    shown = ex if yes else round(ex / rng.choice([10, 100]), 4) if rng.random() < 0.6 else round(ex * 10, 2)
    est = sf1(a) * sf1(b); est = int(est) if float(est).is_integer() else est
    q = f"{n}'s calculator says {a} × {b} = {f(shown)}. Is that sensible? Estimate {a} × {b}."
    p = J("j-L4-sensible", 2, q, yes, "Estimate", est, f"{a} ≈ {f(sf1(a))} and {b} ≈ {f(sf1(b))}, so about {f(est)}. {f(shown)} is {'close to' if yes else 'nowhere near'} that, so it is {'sensible' if yes else 'not sensible'}.", "Round each number to 1 s.f. and multiply, then compare.")
    p["p"][0]["l"] = "Is it sensible?"; return p
def gen_L5():
    n = rng.choice(NAMES); e = rng.randint(2, 5); digits = [rng.randint(1, 9), rng.randint(0, 9), rng.randint(1, 9)]
    x = sum(dd * 10 ** -(e + i) for i, dd in enumerate(digits)); s = f"{x:.{e + 2}f}"
    cols = {1: "tenths", 2: "hundredths", 3: "thousandths", 4: "ten thousandths", 5: "hundred thousandths"}
    yes = rng.random() < 0.5; claim = e if yes else rng.choice([c for c in (e - 1, e + 1) if c in cols])
    val = round(digits[0] * 10 ** -e, e)
    q = f"{n} says the first significant figure of {s} is in the {cols[claim]} column. Is {n} right? Give the value of the first significant figure."
    return J("j-L5-column", 1, q, yes, "Value", val, f"Skip the zeros: the first significant figure is {digits[0]}, in the {cols[e]} column, so its value is {val:.{e}f}. {n} is {'right' if yes else 'wrong'}.", "Skip the zeros at the start. Count the places after the decimal point to the first digit that isn't zero.", k=f"{val:.{e}f}")
def gen_L6():
    n = rng.choice(NAMES); e = rng.choice([2, 3]); R_ = rng.randint(2, 9) * 10 ** e; h = 10 ** e // 2; lo, hi = R_ - h, R_ + h; yes = rng.random() < 0.5
    c = rng.choice([v for v in range(lo + 1, hi, max(1, h // 5)) if v != R_]) if yes else rng.choice([hi, hi + h // 5, lo - h // 5])
    b, nm = (lo, "lower") if (c >= R_ if yes else c >= hi) else (hi, "upper")
    if c == b: return None
    q = f"A number is {f(R_)} to 1 significant figure. {n} says the number could have been {f(c)}. Is {n} right? Give the {nm} bound."
    return J("j-L6-bound", 2, q, yes, f"{nm.capitalize()} bound", b, f"To 1 s.f., {f(R_)} was rounded to the nearest {f(10 ** e)}, so {f(lo)} ≤ x < {f(hi)}. {f(c)} {'is' if yes else 'is not'} in that range, so {n} is {'right' if yes else 'wrong'}.", f"The first significant figure is in the {['', '', 'hundreds', 'thousands'][e]} column, so the step is {f(10 ** e)}. Half of it is {f(h)}.")
def gen_L7():
    n = rng.choice(NAMES)
    while True:
        a = round(rng.randint(15, 95) / 10, 1); b = rng.randint(21, 89); c = round(rng.randint(11, 49) / 10, 1)
        ra, rb, rc = sf1(a), sf1(b), sf1(c); est = ra * rb / rc
        if abs(est - round(est)) < 1e-9: est = int(round(est)); break
    ex = round(a * b / c, 2); yes = rng.random() < 0.5; shown = ex if yes else round(ex * rng.choice([10, 100]), 2) if rng.random() < 0.5 else round(ex / 10, 3)
    q = f"{n}'s calculator says {a} × {b} ÷ {c} = {f(shown)}. Is that sensible? Round each number to 1 significant figure and estimate."
    p = J("j-L7-sensible", 2, q, yes, "Estimate", est, f"{f(ra)} × {f(rb)} ÷ {f(rc)} = {f(est)}. {f(shown)} is {'close to' if yes else 'nowhere near'} that, so it is {'sensible' if yes else 'not sensible'}.", "Round each number to 1 s.f., then work it out.")
    p["p"][0]["l"] = "Is it sensible?"; return p
def gen_L8():
    n = rng.choice(NAMES); l = rng.randint(3, 12); w = rng.choice([2.5, 3.5, 4.5, 1.5]); area = l * w; c = rng.choice([4, 5, 6]); yes = rng.random() < 0.5
    need = -(-Fraction(area).limit_denominator() // c); k = int(need) if yes else int(need) - 1
    if k < 1: return None
    q = f"A floor is {l} metres by {w} metres. One pack of tiles covers {c} square metres. {n} says {k} pack{'' if k == 1 else 's'} will be enough. Is {n} right? Work out the area of the floor."
    return J("j-L8-packs", 1, q, yes, "Area (square metres)", area, f"{l} × {w} = {f(area)} square metres. {k} pack{'' if k == 1 else 's'} cover{'s' if k == 1 else ''} {k * c} square metres, which is {'enough' if yes else 'not enough'}: {n} is {'right' if yes else 'wrong'}.", "Find the area, then see how much the packs cover.")
GENS = {"U5-L1": [(gen_L1, "medium"), (gen_L1b, "medium")], "U5-L2": [(gen_L2, "medium")], "U5-L3": [(gen_L3, "hard")], "U5-L4": [(gen_L4, "medium"), (gen_L4b, "hard")],
        "U5-L5": [(gen_L5, "hard")], "U5-L6": [(gen_L6, "hard")], "U5-L7": [(gen_L7, "hard")], "U5-L8": [(gen_L8, "medium")]}


# ---------------- question types with a stepped and a plain version ----------------
# sp: the stepped version's boxes (steps, then the final answer); p: the plain version (final answer only).
# Both are worth one mark per box of the stepped version. fx works the final answer out from the student's own steps (follow-through).
import math
def STP(slot, lo, q, steps, final, fx, h, a, wd=1, ao="F", xt=0, needs=None):
    sp = [dict({"t": "num", "v": x[1], "l": x[0], "sk": x[2]}, **({"k": x[3]} if len(x) > 3 and x[3] else {})) for x in steps]
    fl, fv = final[0], final[1]; fp = dict({"t": "num", "v": fv, "l": fl}, **({"k": final[2]} if len(final) > 2 and final[2] else {}))
    it = {"s": slot, "lo": lo, "q": q, "p": [fp], "sp": sp + [dict(fp)], "fx": fx, "mk": "all", "m": len(sp) + 1, "h": h, "a": a, "ao": ao, "wd": wd}
    if xt: it.update(xt=1, needs=needs or [])
    return it
def r1(x): v = sf1(x); return int(v) if float(v).is_integer() else v
def dec(lo, hi, dp=1):
    while True:
        x = round(rng.randint(int(lo * 10 ** dp), int(hi * 10 ** dp)) / 10 ** dp, dp)
        if not float(x).is_integer(): return x
def off_round(target, spread, dp):  # a number that rounds to target at 1 s.f. but isn't target itself
    while True:
        x = round(target + rng.uniform(-spread, spread), dp)
        if x != target and r1(x) == target and x > 0: return x

def s_L2_total():
    n = rng.randint(2, 9); w = rng.randint(2, 15); up = rng.random() < 0.5; one, many = rng.choice([("box", "boxes"), ("bag", "bags"), ("parcel", "parcels")])
    b = w + 0.5 if up else w - 0.5; nm = "upper" if up else "lower"
    return STP("st-L2-total", 2, f"{n} {many} each weigh {w} kg, to the nearest kg. What is the {nm} bound of their total weight?",
        [(f"{nm.capitalize()} bound of one {one} (kg)", b, "bound of one item")], ("Total (kg)", round(n * b, 2)), f"s[0]*{n}",
        "Find the bound for one, then multiply by how many there are.", f"One {one}: {f(b)} kg. {n} × {f(b)} = {f(round(n * b, 2))} kg.")
def s_L2_perim():
    side = rng.randint(4, 25); name, k = rng.choice([("square", 4), ("equilateral triangle", 3), ("regular pentagon", 5)])
    return STP("st-L2-perim", 2, f"A {name} has sides of {side} cm, to the nearest cm. What is the upper bound of its perimeter?",
        [("Upper bound of one side (cm)", side + 0.5, "bound of one side")], ("Upper bound of the perimeter (cm)", round(k * (side + 0.5), 1)), f"s[0]*{k}",
        f"Find the upper bound of one side. A {name} has {k} equal sides.", f"{side} + 0.5 = {f(side + 0.5)} cm. {k} × {f(side + 0.5)} = {f(round(k * (side + 0.5), 1))} cm.")
def s_L3_total():
    m = dec(2.1, 9.9); n = rng.randint(2, 9); up = rng.random() < 0.5; b = round(m + 0.05 if up else m - 0.05, 2); nm = "upper" if up else "lower"; t = round(n * b, 2)
    return STP("st-L3-total", 2, f"A coin has a mass of {m:.1f} g, to 1 decimal place. What is the {nm} bound for the total mass of {n} coins?",
        [(f"{nm.capitalize()} bound of one coin (g)", b, "bound of one item")], ("Total (g)", t), f"s[0]*{n}",
        "Half a step at 1 d.p. is 0.05. Find the bound for one coin, then multiply.", f"One coin: {b:.2f} g. {n} × {b:.2f} = {f(t)} g.")
def s_L4_mul():
    while True:
        a = rng.choice([rng.randint(12, 98), rng.randint(112, 980)]); b = rng.randint(12, 98)
        if a % 10 and b % 10 and r1(a) != a: break
    ra, rb = r1(a), r1(b)
    return STP("st-L4-mul", 1, f"Estimate {f(a)} × {f(b)}.", [(f"{f(a)} to 1 s.f.", ra, "round the first number"), (f"{f(b)} to 1 s.f.", rb, "round the second number")],
        ("Estimate", ra * rb), "s[0]*s[1]", "Round each number to 1 significant figure, then multiply.", f"{f(a)} ≈ {f(ra)} and {f(b)} ≈ {f(rb)}, so {f(ra)} × {f(rb)} = {f(ra * rb)}.", wd=0)
def s_L4_cafe():
    while True:
        n = rng.randint(21, 89); p_ = rng.choice([1.95, 2.10, 2.95, 3.10, 3.95, 4.05, 1.05, 4.90, 2.05, 5.10])
        if n % 10: break
    rn, rp = r1(n), r1(p_); est = round(rn * rp, 2); est = int(est) if float(est).is_integer() else est
    thing = rng.choice(["drinks", "sandwiches", "slices of cake", "cookies"])
    return STP("st-L4-cafe", 1, f"A café sells {n} {thing} at £{p_:.2f} each. Estimate how much money it takes.",
        [(f"{n} to 1 s.f.", rn, "round the first number"), (f"£{p_:.2f} to 1 s.f. (£)", rp, "round the second number")], ("Estimate (£)", est), "s[0]*s[1]",
        "Round the number sold and the price to 1 significant figure, then multiply.", f"{n} ≈ {rn} and £{p_:.2f} ≈ £{f(rp)}, so {rn} × {f(rp)} = £{f(est)}.")
def s_L4_mixed():
    while True:
        a = rng.randint(21, 98); b = rng.randint(21, 98); c = rng.choice([1.9, 2.1, 2.2, 3.9, 4.1, 4.8, 5.2, 1.8])
        ra, rb, rc = r1(a), r1(b), r1(c)
        if a % 10 and b % 10 and (ra * rb) % rc == 0: break
    est = int(ra * rb / rc)
    return STP("st-L4-mixed", 1, f"Estimate {a} × {b} ÷ {c}.", [(f"{a} to 1 s.f.", ra, "round the first number"), (f"{b} to 1 s.f.", rb, "round the second number"), (f"{c} to 1 s.f.", rc, "round the third number")],
        ("Estimate", est), "s[0]*s[1]/s[2]", "Round each number to 1 significant figure, then work it out.", f"{a} ≈ {ra}, {b} ≈ {rb}, {c} ≈ {f(rc)}: {ra} × {rb} ÷ {f(rc)} = {est}.", wd=0)
ORD = {2: "2nd", 3: "3rd"}
def s_L5_value():
    while True:
        e = rng.randint(1, 3); ds = [rng.randint(1, 9)] + [rng.randint(0, 9) for _ in range(3)]; k = rng.choice([2, 3])
        if ds[k - 1]: break
    x = "0." + "0" * (e - 1) + "".join(map(str, ds)); pos = e + k - 1; val = round(ds[k - 1] * 10 ** -pos, pos)
    return STP("st-L5-value", 2, f"What is the value of the {ORD[k]} significant figure of {x}?", [(f"The {ORD[k]} significant figure", ds[k - 1], "find the significant figure")],
        ("Its value", val, f"{val:.{pos}f}"), f"s[0]*{10 ** -pos!r}", "Skip the zeros at the start to find the figure, then use its column to give its value.",
        f"The {ORD[k]} significant figure is {ds[k - 1]}; it is {pos} places after the point, so its value is {val:.{pos}f}.", wd=0)
def s_L6_crowd():
    while True:
        acc = rng.choice([10, 100, 1000]); N = rng.randint(11, 99) * acc
        if (N // acc) % 10: break
    small = rng.random() < 0.5; v = N - acc // 2 if small else N + acc // 2 - 1
    return STP("st-L6-crowd", 2, f"A crowd is {f(N)} people, to 2 significant figures. What is the {'smallest' if small else 'largest'} number of people it could have been?",
        [("It was rounded to the nearest", acc, "degree of accuracy")], (f"{'Smallest' if small else 'Largest'} number", v), (f"{N}-s[0]/2" if small else f"{N}+s[0]/2-1"),
        "Find the column of the 2nd significant figure: that's what it was rounded to. Then go half of that down (or up, less one for whole people).",
        f"To 2 s.f., {f(N)} was rounded to the nearest {f(acc)}. Half of {f(acc)} is {f(acc // 2)}, so the {'smallest is ' + f(v) if small else 'largest whole number is ' + f(v)}.")
def s_L6_area():  # one side to 1 s.f. (whole-number bounds), so the area is whole-number multiplication
    side = rng.randint(2, 9) * 10; w = rng.choice([2, 3, 4, 5]); up = rng.random() < 0.5; b = side + 5 if up else side - 5; nm = "upper" if up else "lower"
    if rng.random() < 0.5:
        return STP("st-L6-area", 2, f"A square has sides of {side} cm, to 1 significant figure. What is the {nm} bound of its area?",
            [(f"{nm.capitalize()} bound of one side (cm)", b, "bound of one side")], (f"{nm.capitalize()} bound of the area (cm²)", b * b), "s[0]*s[0]",
            f"To 1 s.f., {side} was rounded to the nearest 10. Find the {nm} bound of a side, then square it.", f"{side} {'+' if up else '−'} 5 = {b} cm. {b} × {b} = {f(b * b)} cm².")
    return STP("st-L6-area", 2, f"A rectangle is {side} cm long, to 1 significant figure, and exactly {w} cm wide. What is the {nm} bound of its area?",
        [(f"{nm.capitalize()} bound of the length (cm)", b, "bound of one side")], (f"{nm.capitalize()} bound of the area (cm²)", b * w), f"s[0]*{w}",
        f"To 1 s.f., {side} was rounded to the nearest 10. Find the {nm} bound of the length, then multiply by the width.", f"{side} {'+' if up else '−'} 5 = {b} cm. {b} × {w} = {f(b * w)} cm².")
def s_L7_mixed():
    while True:
        ra = rng.randint(2, 9); rb = rng.randint(2, 9) * 10; rc = rng.choice([2, 3, 4, 5])
        if (ra * rb) % rc == 0: break
    a = off_round(ra, 0.45, 2); b = off_round(rb, 4.5, 1); c = off_round(rc, 0.3, 1); est = ra * rb // rc
    return STP("st-L7-mixed", 2, f"Estimate {a} × {b} ÷ {c}.", [(f"{a} to 1 s.f.", ra, "round the first number"), (f"{b} to 1 s.f.", rb, "round the second number"), (f"{c} to 1 s.f.", rc, "round the third number")],
        ("Estimate", est), "s[0]*s[1]/s[2]", "Round each number to 1 significant figure, then work it out.", f"{ra} × {rb} ÷ {rc} = {est}.", wd=0)
def s_L8_rect():
    rl = rng.randint(2, 9) * rng.choice([1, 10]); rw = rng.randint(2, 9); l = off_round(rl, 0.4 * (rl // 9 + 1) if rl < 10 else 4, 1); w = off_round(rw, 0.4, 1)
    thing = rng.choice(["A garden", "A car park", "A playground", "A field"] if rl >= 10 else ["A rug", "A flower bed", "A sandpit", "A patio"])
    return STP("st-L8-rect", 1, f"{thing} is a rectangle {l} m by {w} m. Estimate its area.", [(f"{l} m to 1 s.f.", rl, "round the length"), (f"{w} m to 1 s.f.", rw, "round the width")],
        ("Estimate (m²)", rl * rw), "s[0]*s[1]", "Round each length to 1 significant figure, then multiply.", f"{rl} × {rw} = {rl * rw} m².")
def s_L8_tri():
    while True:
        rb = rng.randint(2, 9); rh = rng.randint(2, 9)
        if (rb * rh) % 2 == 0: break
    b = off_round(rb, 0.4, 1); hh = off_round(rh, 0.4, 1)
    thing = rng.choice(["A sail", "A garden bed", "The end of a barn roof", "A section of a roof"])
    return STP("st-L8-tri", 1, f"{thing} is a triangle with a base of {b} m and a height of {hh} m. Estimate its area.", [(f"{b} m to 1 s.f.", rb, "round the base"), (f"{hh} m to 1 s.f.", rh, "round the height")],
        ("Estimate (m²)", rb * rh // 2), "s[0]*s[1]/2", "Round the base and height to 1 s.f., multiply, then halve.", f"{rb} × {rh} ÷ 2 = {rb * rh // 2} m².")
def s_L8_L():
    d = [rng.randint(2, 9) for _ in range(4)]; x = [off_round(v, 0.4, 1) for v in d]; e1, e2 = d[0] * d[1], d[2] * d[3]
    return STP("st-L8-L", 1, f"An L-shaped patio is made of a {x[0]} m by {x[1]} m rectangle and a {x[2]} m by {x[3]} m rectangle. Estimate its area.",
        [("Area of the first rectangle ≈ (m²)", e1, "area of the first part"), ("Area of the second rectangle ≈ (m²)", e2, "area of the second part")], ("Estimate of the total (m²)", e1 + e2), "s[0]+s[1]",
        "Split it into its two rectangles. Estimate each area (round each length to 1 s.f.), then add.", f"{d[0]} × {d[1]} = {e1} and {d[2]} × {d[3]} = {e2}; {e1} + {e2} = {e1 + e2} m².")
def s_L8_tins():
    while True:
        l = rng.randint(3, 8); w = dec(2.1, 3.9); c = rng.choice([4, 5, 6]); area = round(l * w, 2)
        if abs(area / c - round(area / c)) > 1e-9: break
    t = math.ceil(area / c)
    return STP("st-L8-tins", 1, f"A wall is {l} m by {w} m. One tin of paint covers {c} square metres. How many tins must you buy?",
        [("Area of the wall (m²)", area, "area")], ("Tins", t), f"Math.ceil(s[0]/{c})", "Find the area of the wall, divide by what one tin covers, then round up: you can't buy part of a tin.",
        f"{l} × {w} = {f(area)} m². {f(area)} ÷ {c} = {round(area / c, 2)}, so you need {t} tins.")
def s_L8_bounds():  # non-calculator: one length rounded, the other exact
    l = rng.randint(4, 15); w = rng.choice([2, 3, 4, 5, 10]); small = rng.random() < 0.5; a_ = l - 0.5 if small else l + 0.5; nm = "Lower" if small else "Upper"
    thing = rng.choice(["A room", "A garden", "A hall floor", "A playground"])
    return STP("st-L8-bounds", 2, f"{thing} is {l} m long, to the nearest metre, and exactly {w} m wide. What is the {'smallest' if small else 'largest'} its area could be?",
        [(f"{nm} bound of the length (m)", a_, "bound of the length")], (f"{'Smallest' if small else 'Largest'} area (m²)", a_ * w), f"s[0]*{w}",
        f"Only the length was rounded: use its {nm.lower()} bound, then multiply by the width.", f"{f(a_)} × {w} = {f(a_ * w)} m².")
STEPS = {"U5-L2": [(s_L2_total, "medium"), (s_L2_perim, "hard")], "U5-L3": [(s_L3_total, "hard")], "U5-L4": [(s_L4_mul, "medium"), (s_L4_cafe, "medium"), (s_L4_mixed, "hard")],
         "U5-L5": [(s_L5_value, "hard")], "U5-L6": [(s_L6_crowd, "hard"), (s_L6_area, "hard")], "U5-L7": [(s_L7_mixed, "medium")],
         "U5-L8": [(s_L8_rect, "medium"), (s_L8_tri, "medium"), (s_L8_L, "hard"), (s_L8_tins, "hard"), (s_L8_bounds, "hard")]}


# ---------------- new types (5 Dec): ideas from the limits-of-accuracy question types, written from scratch; all non-calculator ----------------
def s_L2_mixed():  # a container and several identical items, rounded to different accuracies
    up = rng.random() < 0.5; n = rng.choice([2, 3, 4, 5, 6, 10])
    cont, item, items, cacc, w0, w1, c0, c1 = rng.choice([("crate", "melon", "melons", 1, 1, 4, 2, 8), ("trolley", "bag of cement", "bags of cement", 5, 20, 30, 15, 40),
                                                         ("basket", "pumpkin", "pumpkins", 1, 2, 6, 1, 4), ("cart", "sack of potatoes", "sacks of potatoes", 5, 10, 25, 20, 60)])
    w = rng.randint(w0, w1); c = rng.randint(c0 // cacc, c1 // cacc) * cacc
    bw = w + 0.5 if up else w - 0.5; bc = c + cacc / 2 if up else c - cacc / 2; bc = int(bc) if float(bc).is_integer() else bc; tot = bc + n * bw; nm = "Upper" if up else "Lower"
    q = f"An empty {cont} weighs {c} kg, to the nearest {'kg' if cacc == 1 else str(cacc) + ' kg'}. It holds {n} {items}, each weighing {w} kg, to the nearest kg. What is the {'most' if up else 'least'} the full {cont} could weigh?"
    return STP("st-L2-mixed", 2, q, [(f"{nm} bound of one {item} (kg)", bw, "bound of one item"), (f"{nm} bound of the empty {cont} (kg)", bc, "bound of the container")],
        (f"{'Most' if up else 'Least'} the full {cont} could weigh (kg)", tot), f"s[1]+{n}*s[0]",
        f"Find the {nm.lower()} bound of one {item} and of the {cont} (they were rounded differently), then add the {cont} to {n} {items}.", f"{f(bc)} + {n} × {f(bw)} = {f(tot)} kg.")
def s_L2_sum():  # two counts of whole things, rounded to different accuracies
    most = rng.random() < 0.5
    while True:
        A = rng.randint(11, 99) * 10; B = rng.randint(11, 99) * 100
        if A % 100 and B % 1000: break
    d1, d2, thing = rng.choice([("on Friday", "on Saturday", "tickets"), ("on Saturday", "on Sunday", "visitors"), ("in the morning", "in the afternoon", "cars"), ("in May", "in June", "books")])
    a, b = (A + 4, B + 49) if most else (A - 5, B - 50)
    verb = {"tickets": "were sold", "visitors": "came", "cars": "used the car park", "books": "were borrowed"}[thing]
    q = f"{f(A)} {thing} {verb} {d1}, to the nearest 10, and {f(B)} {d2}, to the nearest 100. What is the {'greatest' if most else 'smallest'} number of {thing} there could have been altogether?"
    w = "Most" if most else "Fewest"
    return STP("st-L2-sum", 2, q, [(f"{w} {d1}", a, "bound of the first amount"), (f"{w} {d2}", b, "bound of the second amount")], (f"{w} altogether", a + b), "s[0]+s[1]",
        "Find the bound of each amount. They are whole numbers, so the largest is one less than the upper bound.", f"{f(a)} + {f(b)} = {f(a + b)}.")
DIFF = [("A jug holds {J} ml of juice", "ml", 50, 10, (600, 950), (150, 400), "poured out", "ml"), ("A fuel tank holds {J} litres of fuel", "litres", 10, 1, (60, 90), (12, 35), "used", "litre"),
        ("A roll of fabric is {J} cm long", "cm", 100, 10, (700, 1500), (150, 450), "cut off", "cm")]
def acc_txt(a, unit, single): return f"to the nearest {single}" if a == 1 else f"to the nearest {a} {unit}"
def diff_nums():
    thing, unit, a1, a2, (j0, j1), (p0, p1), verb, single = rng.choice(DIFF); what = single
    J_ = rng.randint(j0 // a1, j1 // a1) * a1; P_ = rng.randint(p0 // a2, p1 // a2) * a2
    if P_ % a1 == 0: P_ += a2
    least = (J_ - a1 / 2) - (P_ + a2 / 2); least = int(least) if float(least).is_integer() else least
    return thing, unit, a1, a2, what, J_, P_, verb, least
def s_L2_diff():  # the least that could be left: lower bound minus upper bound
    thing, unit, a1, a2, what, J_, P_, verb, least = diff_nums(); jl = J_ - a1 / 2; pu = P_ + a2 / 2
    jl, pu = (int(x) if float(x).is_integer() else x for x in (jl, pu))
    q = f"{thing.format(J=f(J_))}, {acc_txt(a1, unit, what)}. {f(P_)} {unit} {'are' if unit != 'cm' and P_ != 1 else 'is'} {verb}, {acc_txt(a2, unit, what)}. What is the least that could be left?"
    return STP("st-L2-diff", 2, q, [(f"Lower bound of what it held ({unit})", jl, "lower bound of the start"), (f"Upper bound of what was {verb} ({unit})", pu, "upper bound of what was taken")],
        (f"Least left ({unit})", least), "s[0]-s[1]", "Least left = least to start with − most taken away: lower bound minus upper bound.", f"{f(jl)} − {f(pu)} = {f(least)} {unit}.")
def j_L2_diff():
    thing, unit, a1, a2, what, J_, P_, verb, least = diff_nums(); n = rng.choice(NAMES)
    yes = rng.random() < 0.5; T = least - rng.choice([5, 10, 20]) * (1 if a1 >= 50 else 0.1 if a1 == 10 else 1) if yes else least + rng.choice([5, 10, 20]) * (1 if a1 >= 50 else 0.1 if a1 == 10 else 1)
    T = round(T); T = T if T != least else T - 1
    q = f"{thing.format(J=f(J_))}, {acc_txt(a1, unit, what)}. {f(P_)} {unit} {'are' if unit != 'cm' and P_ != 1 else 'is'} {verb}, {acc_txt(a2, unit, what)}. {n} says at least {f(T)} {unit} must be left. Is {n} right? Give the least that could be left."
    return J("j-L2-diff", 2, q, T <= least, f"Least left ({unit})", least, f"Least left = {f(J_ - a1 / 2)} − {f(P_ + a2 / 2)} = {f(least)} {unit}, which is {'at least' if T <= least else 'less than'} {f(T)}: {n} is {'right' if T <= least else 'wrong'}.",
        "Least left = lower bound of what it held − upper bound of what was taken.")
def s_L8_perim():  # perimeter, sides rounded to different accuracies
    up = rng.random() < 0.5; L_ = rng.randint(21, 89); W_ = rng.randint(2, 6) * 10
    if L_ % 10 == 0: L_ += 3
    bl, bw = (L_ + 0.5, W_ + 5) if up else (L_ - 0.5, W_ - 5); P_ = 2 * (bl + bw); nm = "Upper" if up else "Lower"; thing = rng.choice(["A playground", "A car park", "A field", "A sports hall floor"])
    q = f"{thing} is a rectangle {L_} m long, to the nearest metre, and {W_} m wide, to the nearest 10 m. What is the {nm.lower()} bound of its perimeter?"
    return STP("st-L8-perim", 2, q, [(f"{nm} bound of the length (m)", bl, "bound of the length"), (f"{nm} bound of the width (m)", bw, "bound of the width")], (f"{nm} bound of the perimeter (m)", P_), "2*(s[0]+s[1])",
        "The sides were rounded differently: find each bound, then add all four sides.", f"2 × ({f(bl)} + {f(bw)}) = {f(P_)} m.")
def s_L8_area_mix():  # area, both sides rounded (to different accuracies) with whole-ish sums
    up = rng.random() < 0.5; L_ = rng.randint(1, 5) * 10; W_ = rng.randint(2, 6)
    bl, bw = (L_ + 5, W_ + 0.5) if up else (L_ - 5, W_ - 0.5); A_ = bl * bw; nm = "largest" if up else "smallest"; b_ = "Upper" if up else "Lower"
    thing = rng.choice(["A strip of card", "A label", "A wooden plank", "A strip of tape"])
    q = f"{thing} is {L_} cm long, to the nearest 10 cm, and {W_} cm wide, to the nearest cm. What is the {nm} its area could be?"
    return STP("st-L8-areamix", 2, q, [(f"{b_} bound of the length (cm)", bl, "bound of the length"), (f"{b_} bound of the width (cm)", bw, "bound of the width")], (f"{nm.capitalize()} area (cm²)", A_), "s[0]*s[1]",
        f"Use the {b_.lower()} bound of both sides, then multiply.", f"{f(bl)} × {f(bw)} = {f(A_)} cm².")
def s_L8_product():  # least or most number of whole things: rows × things per row (whole-number multiplication only)
    R = rng.choice([20, 30, 40, 50]); S = rng.choice([20, 30, 40]); most = rng.random() < 0.5; a, b = (R + 4, S + 4) if most else (R - 5, S - 5)
    rows, per, total = rng.choice([("rows of seats", "seats in each row", "seats"), ("rows of parking spaces", "spaces in each row", "parking spaces"), ("rows of trees", "trees in each row", "trees"), ("boxes", "pens in each box", "pens")])
    place = {"seats": "A hall", "parking spaces": "A car park", "trees": "An orchard", "pens": "A delivery"}[total]
    w = "Most" if most else "Fewest"; first = rows.split(" of ")[0] if " of " in rows else rows
    q = f"{place} has {R} {rows}, to the nearest 10, with {S} {per}, to the nearest 10. What is the {'greatest' if most else 'least'} number of {total} there could be?"
    return STP("st-L8-product", 2, q, [(f"{w} {first}", a, "bound of the first number"), (f"{w} {per}", b, "bound of the second number")], (f"{'Greatest' if most else 'Least'} number of {total}", a * b), "s[0]*s[1]",
        "These are whole things: the fewest is the lower bound, the most is one less than the upper bound. Then multiply.", f"{a} × {b} = {f(a * b)}.")
FIT = [("A water tank", "holds", "litres", "bucket", "buckets", "holds", "fill"), ("A lift", "can carry", "kg", "box", "boxes", "weighs", "carry"), ("A roll of ribbon", "is", "cm", "piece", "pieces", "is", "make"), ("A van", "can carry", "kg", "crate", "crates", "weighs", "carry")]
def fit_nums(mx):
    while True:
        thing, verb, unit, one, many, v2, does = rng.choice(FIT); acc = rng.choice([50, 100]); A_ = rng.randint(4, 12) * acc; B_ = rng.choice([20, 30, 40])
        ab = A_ + acc / 2 if mx else A_ - acc / 2; bb = B_ - 5 if mx else B_ + 5; qv = ab / bb
        if abs(qv - round(qv)) > 1e-9 and qv >= 3 and A_ % (2 * acc) != acc * 0 or (abs(qv - round(qv)) > 1e-9 and qv >= 3): break
    ab = int(ab) if float(ab).is_integer() else ab
    return thing, verb, unit, one, many, v2, does, acc, A_, B_, ab, bb, math.floor(qv)
def s_L8_fit():  # how many fit: maximum = upper ÷ lower, minimum = lower ÷ upper, then round down
    mx = rng.random() < 0.5; thing, verb, unit, one, many, v2, does, acc, A_, B_, ab, bb, n = fit_nums(mx)
    q = f"{thing} {verb} {f(A_)} {unit}, to the nearest {acc} {unit}. One {one} {v2} {B_} {unit}, to the nearest 10 {unit}. What is the {'maximum' if mx else 'minimum'} number of {many} it could {does}?"
    return STP("st-L8-fit", 2, q, [(f"{'Upper' if mx else 'Lower'} bound of the {thing.split()[-1]} ({unit})", ab, "bound of the container"), (f"{'Lower' if mx else 'Upper'} bound of one {one} ({unit})", bb, "bound of one item")],
        (f"{'Maximum' if mx else 'Minimum'} number of {many}", n), "Math.floor(s[0]/s[1])",
        ("Most: the biggest it could be ÷ the smallest one could be." if mx else "Least: the smallest it could be ÷ the biggest one could be.") + " Then round down: you can't have part of one.",
        f"{f(ab)} ÷ {f(bb)} = {round(ab / bb, 2)}, so {n} {many}.")
def j_L8_fit():
    thing, verb, unit, one, many, v2, does, acc, A_, B_, ab, bb, n = fit_nums(True); who = rng.choice(NAMES)
    k = n + rng.choice([-4, -2, 1, 3]); yes = n > k
    q = f"{thing} {verb} {f(A_)} {unit}, to the nearest {acc} {unit}. One {one} {v2} {B_} {unit}, to the nearest 10 {unit}. {who} says it could {does} more than {k} {many}. Is {who} right? Give the maximum number of {many} it could {does}."
    return J("j-L8-fit", 2, q, yes, f"Maximum number of {many}", n, f"Most = {f(ab)} ÷ {f(bb)} = {round(ab / bb, 2)}, so {n}. {n} is {'more' if yes else 'not more'} than {k}: {who} is {'right' if yes else 'wrong'}.",
        "Most: the biggest it could be ÷ the smallest one could be, then round down.")
def e_L6_big():  # bounds of a large measurement to 2 s.f. (one mark per box)
    kind = rng.choice(["road", "mountain", "town", "river"])
    if kind == "town":
        N = rng.randint(11, 99) * 1000
        if (N // 1000) % 10 == 0: N += 1000
        q = f"A town has a population of {f(N)}, to 2 significant figures. What are the smallest and largest populations it could have?"
        p = [{"t": "num", "v": N - 500, "l": "Smallest population"}, {"t": "num", "v": N + 499, "l": "Largest population"}]; a = f"Rounded to the nearest 1,000: from {f(N - 500)} to {f(N + 499)} people."
    else:
        unit = "m" if kind == "mountain" else "km"; acc = 100 if kind == "mountain" else 10; N = rng.randint(11, 99) * acc
        if (N // acc) % 10 == 0: N += acc
        txt = {"road": f"The road distance between two cities is {f(N)} km", "mountain": f"A mountain is {f(N)} m high", "river": f"A river is {f(N)} km long"}[kind]
        q = f"{txt}, to 2 significant figures. Write its lower and upper bounds."
        p = [{"t": "num", "v": N - acc // 2, "l": f"Lower bound ({unit})"}, {"t": "num", "v": N + acc // 2, "l": f"Upper bound ({unit})"}]; a = f"To 2 s.f. it was rounded to the nearest {acc}: {f(N - acc // 2)} {unit} to {f(N + acc // 2)} {unit}."
    return {"s": "nb-L6-big", "lo": 2, "q": q, "p": p, "a": a, "h": "Find the column of the 2nd significant figure: that's what it was rounded to. Then go half of that down and up.", "mk": "each", "pw": [1, 1], "m": 2, "ao": "F", "wd": 1}
STEPS2 = {"U5-L2": [(s_L2_mixed, "hard"), (s_L2_sum, "medium"), (s_L2_diff, "hard")], "U5-L6": [(e_L6_big, "medium")], "U5-L8": [(s_L8_perim, "medium"), (s_L8_area_mix, "hard"), (s_L8_product, "medium"), (s_L8_fit, "hard")]}
GENS2 = {"U5-L2": [(j_L2_diff, "hard")], "U5-L8": [(j_L8_fit, "hard")]}


# ---- Unit 6 Lesson 1: stepped and "Is X right?" types ----
def s_U6L1_total():  # one part, the other part, the whole
    while True:
        a, b = rng.sample(range(2, 8), 2)
        if math.gcd(a, b) == 1: break
    k = rng.randint(3, 9); place, x, y, g = rng.choice([("In a school club", "boys", "girls", "students"), ("At a show", "adults", "children", "people"), ("In a car park", "red cars", "blue cars", "cars")])
    q = f"{place}, {x} : {y} = {a} : {b}. There are {a * k} {x}. How many {g} are there altogether?"
    return STP("st-U6L1-total", 2, q, [(f"{g.capitalize()} in one part", k, "one part"), (f"Number of {y}", b * k, "the other part")], (f"{g.capitalize()} altogether", (a + b) * k), f"s[0]*{a + b}",
        f"{a} parts are {a * k} {x}, so find one part. Then use the {a + b} parts in the whole.", f"One part: {a * k} ÷ {a} = {k}. {y.capitalize()}: {b} × {k} = {b * k}. Altogether: {(a + b) * k}.")
def s_U6L1_pct():  # parts in the whole, fraction, percentage
    a, b = rng.choice([(1, 1), (1, 3), (3, 1), (1, 4), (2, 3), (3, 2), (4, 1), (1, 9), (3, 7), (7, 3), (9, 1), (1, 19), (3, 17), (7, 13), (1, 24), (6, 19), (2, 8), (11, 9)])
    x, y, w = rng.choice([("squash", "water", "drink"), ("cement", "sand", "mix"), ("juice", "water", "punch"), ("blue paint", "white paint", "paint")])
    t = a + b; pc = a * 100 // t
    q = f"A {w} is made with {x} : {y} = {a} : {b}. What percentage of the {w} is {x}?"
    return STP("st-U6L1-pct", 1, q, [("Parts in the whole", t, "parts in the whole"), (f"{x.capitalize()} as a fraction of the {w}", a / t, "fraction of the whole")], (f"Percentage that is {x} (%)", pc), "s[1]*100",
        "Add the parts for the whole, write the part as a fraction of the whole, then change it to a percentage.", f"{a} + {b} = {t} parts. {a}/{t} = {pc}%.")
def j_U6L1_half():
    a, b = rng.sample(range(1, 10), 2); intro, x, y, g = rng.choice([("In a class", "boys", "girls", "class"), ("In an audience", "adults", "children", "audience"), ("At a rescue centre", "cats", "dogs", "animals")])
    who = rng.choice(NAMES); more = a > b
    q = f"{intro}, {x} : {y} = {a} : {b}. {who} says more than half of the {g} are {x}. Is {who} right? Give the fraction of the {g} that are {x}."
    it = J("j-U6L1-half", 1, q, more, f"Fraction that are {x}", a / (a + b), f"{a} + {b} = {a + b} parts, so {x} are {a}/{a + b}, which is {'more' if more else 'less'} than a half: {who} is {'right' if more else 'wrong'}.",
        "Find the fraction of the whole first: the part over all the parts.")
    return it
def j_U6L1_total():
    a, b = rng.sample(range(1, 8), 2); w = a + b; yes = rng.random() < 0.5; who = rng.choice(NAMES)
    N = w * rng.randint(3, 9) if yes else w * rng.randint(3, 9) + rng.randint(1, w - 1)
    if N in (a, b, w): return None
    q = f"A bag has red and blue counters in the ratio {a} : {b}. {who} says there could be {N} counters in the bag. Is {who} right? Give the number of parts in the whole."
    return J("j-U6L1-total", 1, q, yes, "Parts in the whole", w, f"The whole is {a} + {b} = {w} parts, so the total must be a multiple of {w}. {N} {'is' if yes else 'is not'}: {who} is {'right' if yes else 'wrong'}.",
        "How many parts make the whole? The total has to fill whole parts.")
SUP = str.maketrans("0123456789", "⁰¹²³⁴⁵⁶⁷⁸⁹"); SUB = str.maketrans("0123456789", "₀₁₂₃₄₅₆₇₈₉")
def fg(n, d): return f"{str(n).translate(SUP)}⁄{str(d).translate(SUB)}"
def s_U6L1_compare():  # two ratios → two fractions of the whole → the difference
    while True:
        (a1, b1), (a2, b2) = rng.sample([(1, 3), (3, 1), (1, 4), (2, 3), (3, 2), (1, 5), (1, 7), (3, 5), (5, 3), (3, 7), (1, 9), (2, 5), (4, 1), (5, 7), (7, 5), (1, 2), (2, 1)], 2)
        d1, d2 = a1 + b1, a2 + b2
        if d1 != d2 and d1 * d2 // math.gcd(d1, d2) <= 24 and a1 * d2 != a2 * d1: break
    q = f"Bag A has red and blue counters in the ratio {a1} : {b1}. Bag B has red and blue counters in the ratio {a2} : {b2}. What is the difference between the fraction of bag A that is red and the fraction of bag B that is red?"
    return STP("st-U6L1-compare", 2, q, [("Fraction of bag A that is red", a1 / d1, "fraction of bag A"), ("Fraction of bag B that is red", a2 / d2, "fraction of bag B")], ("Difference between the fractions", abs(a1 / d1 - a2 / d2)), "Math.abs(s[0]-s[1])",
        "Write each part over its whole, then subtract using a common denominator.", f"A: {a1}/{d1}. B: {a2}/{d2}. Difference: {abs(Fraction(a1, d1) - Fraction(a2, d2))}.")
def s_U6L1_frac():  # a fraction of the whole and one group's size → the other group
    d = rng.choice([5, 7, 8, 9, 11]); n = rng.choice([x for x in range(1, d) if math.gcd(x, d) == 1 and x != d - x]); k = rng.randint(3, 9)
    x, y, g = rng.choice([("juniors", "seniors", "members of a club"), ("cats", "dogs", "animals at a rescue centre"), ("fiction books", "non-fiction books", "books on a shelf")])
    q = f"{fg(n, d)} of the {g} are {x}. The rest are {y}. There are {(d - n) * k} {y}. How many {x} are there?"
    return STP("st-U6L1-frac", 2, q, [(f"Fraction that are {y}", (d - n) / d, "the other fraction"), (f"Number in {fg(1, d)} of the {g.split(' ')[0]}", k, "one part")], (f"Number of {x}", n * k), f"s[1]*{n}",
        "Find the fraction that are the other group. That group gives you the size of one part.", f"{y.capitalize()} are {d - n}/{d}, so {fg(1, d)} is {(d - n) * k} ÷ {d - n} = {k}. {x.capitalize()}: {n} × {k} = {n * k}.")
def j_U6L1_strong():  # which jug is stronger: compare two fractions of the whole
    while True:
        (a1, b1), (a2, b2) = rng.sample([(1, 3), (2, 5), (3, 5), (2, 3), (3, 7), (4, 7), (1, 2), (3, 4), (2, 7), (4, 5), (3, 8), (5, 7)], 2)
        if a1 * (a2 + b2) != a2 * (a1 + b1) and abs(a1 / (a1 + b1) - a2 / (a2 + b2)) < 0.12: break
    who = rng.choice(NAMES); yes = a1 * (a2 + b2) > a2 * (a1 + b1)
    q = f"Jug A is made with squash and water in the ratio {a1} : {b1}. Jug B is made with squash and water in the ratio {a2} : {b2}. {who} says jug A is stronger because a greater fraction of it is squash. Is {who} right? Give the fraction of jug A that is squash."
    return J("j-U6L1-strong", 2, q, yes, "Fraction of jug A that is squash", a1 / (a1 + b1), f"A: {a1}/{a1 + b1}. B: {a2}/{a2 + b2}. With a common denominator, jug {'A' if yes else 'B'} has the greater fraction of squash: {who} is {'right' if yes else 'wrong'}.",
        "Compare the fraction of each jug that is squash, not the numbers in the ratios.")
def s_U6L1_more():  # one group → one part → the other group → how many more
    while True:
        a, b = sorted(rng.sample(range(2, 10), 2))
        if math.gcd(a, b) == 1: break
    k = rng.randint(3, 9); intro, x, y = rng.choice([("At a concert", "adults", "children"), ("In a garden", "roses", "tulips"), ("In a library", "fiction books", "non-fiction books")])
    q = f"{intro}, {x} : {y} = {a} : {b}. There are {a * k} {x}. How many more {y} are there than {x}?"
    return STP("st-U6L1-more", 2, q, [(f"Number in one part", k, "one part"), (f"Number of {y}", b * k, "the other group")], (f"How many more {y}", (b - a) * k), f"s[1]-{a * k}",
        "Find one part from the group you know, then find the other group.", f"One part: {a * k} ÷ {a} = {k}. {y.capitalize()}: {b} × {k} = {b * k}. {b * k} − {a * k} = {(b - a) * k}.")
STEPS2.update({"U6-L1": [(s_U6L1_total, "hard"), (s_U6L1_pct, "medium"), (s_U6L1_compare, "medium"), (s_U6L1_more, "medium"), (s_U6L1_frac, "hard")]})
GENS2.update({"U6-L1": [(j_U6L1_half, "medium"), (j_U6L1_total, "medium"), (j_U6L1_strong, "hard")]})
# cross-topic: ratio with perimeter and area (Year 7)
def x_line_est():  # a linear relationship (Unit 7) with estimating by rounding to 1 s.f. (Unit 5)
    f = rng.choice([2, 3, 4, 5]); m = rng.choice([2, 3, 4]); n = rng.choice([20, 30, 40, 50])
    F = off_round(f, 0.35, 2); M = off_round(m, 0.35, 2); N = off_round(n, 3, 1)
    return STP("xt-line-est", 1, f"A taxi charges £{F:.2f} plus £{M:.2f} per mile. Round each number to 1 significant figure to estimate the cost of a {N}-mile journey.",
        [("Rate per mile to 1 s.f. (£)", m, "round the rate"), ("Miles to 1 s.f.", n, "round the miles")], ("Estimate of the cost (£)", f + m * n), f"{f}+s[0]*s[1]",
        "Round every number to 1 significant figure, then fixed charge + rate × miles.", f"£{F:.2f} ≈ £{f}, £{M:.2f} ≈ £{m}, {N} ≈ {n}. £{f} + {n} × £{m} = £{f + m * n}.", wd=1, ao="P", xt=1, needs=["U7-L1"])
def x_ratio_est():  # sharing in a ratio (Unit 6) with estimating by rounding to 1 s.f. (Unit 5)
    a, b = rng.choice([(1, 4), (3, 7), (1, 9), (2, 3), (3, 2), (1, 3), (2, 8)]); w = a + b; tot = w * rng.choice([10, 20, 30, 50, 100]) if w in (4, 5, 10) else 10 * w * rng.choice([1, 2, 5])
    if r1(tot) != tot: tot = 100
    T = off_round(tot, tot * 0.04, 1); x, y, thing = rng.choice([("red paint", "white paint", "litres of paint"), ("cement", "sand", "kg of mortar"), ("squash", "water", "litres of drink")])
    one = tot / w
    return STP("xt-ratio-est", 1, f"A mix is made with {x} : {y} = {a} : {b}. Ella needs {T} {thing}. Round to 1 significant figure to estimate how much {x} she needs.",
        [(f"{T} to 1 s.f.", tot, "round the amount"), ("One part (estimate)", one, "one part")], (f"Estimate of the {x}", a * one), f"s[1]*{a}",
        "Round the amount first, then share it in the ratio.", f"{T} ≈ {tot}. {w} parts, so 1 part ≈ {f(one)}. {x.capitalize()}: {a} × {f(one)} = {f(a * one)}.", wd=1, ao="P", xt=1, needs=["U6-L3"])
def x_ratio_rect():
    while True:
        a, b = rng.sample(range(1, 8), 2)
        if math.gcd(a, b) == 1: break
    a, b = max(a, b), min(a, b); k = rng.randint(2, 6); P = 2 * (a + b) * k
    return STP("xt-ratio-rect", 1, f"The length and width of a rectangle are in the ratio {a} : {b}. The perimeter of the rectangle is {P} cm. What is the area of the rectangle?",
        [("Length + width (cm)", (a + b) * k, "half the perimeter"), ("Width (cm)", b * k, "one side")], ("Area (cm²)", a * k * b * k), f"s[1]*s[1]*{a}/{b}",
        "Half the perimeter is the length and width together. Share it in the ratio, then multiply.", f"{P} ÷ 2 = {(a + b) * k}. One part: {(a + b) * k} ÷ {a + b} = {k}. {a * k} × {b * k} = {a * k * b * k} cm².", ao="P", xt=1, needs=["U6-L1"])


# ---- Unit 6 Lessons 2 to 4: stepped and "Is X right?" types ----
def s_U6L2_recipe():
    p = rng.choice([2, 4, 6]); g = rng.choice([60, 90, 120, 150, 180]) // 2 * 2; w = rng.choice([x for x in (3, 5, 7, 9) if x % p]); half = g // 2
    q = f"A recipe for {p} people uses {half * p} g of pasta. How much pasta is needed for {w} people?"
    return STP("st-U6L2-recipe", 2, q, [("Pasta for 1 person (g)", half, "the amount for one")], ("Pasta (g)", half * w), f"s[0]*{w}",
        "Find the pasta for one person, then multiply.", f"{half * p} ÷ {p} = {half} g each. {w} × {half} = {half * w} g.")
def s_U6L3_diff():
    while True:
        a, b = rng.sample(range(1, 10), 2)
        if math.gcd(a, b) == 1 and abs(a - b) >= 2: break
    lo, hi = min(a, b), max(a, b); k = rng.randint(3, 9); p_, q_ = rng.choice([("Ali", "Bea"), ("Cat", "Dan"), ("Eve", "Fay"), ("Gus", "Hal")])
    q = f"{p_} and {q_} share sweets in the ratio {lo} : {hi}. {q_} gets {(hi - lo) * k} more sweets than {p_}. How many sweets are there altogether?"
    return STP("st-U6L3-diff", 1, q, [("Extra parts in the bigger share", hi - lo, "the parts that make the difference"), ("Sweets in one part", k, "one part")], ("Sweets altogether", (lo + hi) * k), f"s[1]*{lo + hi}",
        "The difference fills the extra parts. Find one part, then all the parts.", f"{hi} − {lo} = {hi - lo} parts = {(hi - lo) * k}, so 1 part = {k}. {lo + hi} × {k} = {(lo + hi) * k}.")
def s_U6L3_rect():
    l, w = rng.choice([(3, 2), (4, 1), (5, 3), (2, 1), (5, 2), (4, 3), (7, 3)]); k = rng.randint(2, 6); P = 2 * (l + w) * k
    q = f"A rectangle has length : width = {l} : {w}. Its perimeter is {P} cm. What is its area?"
    return STP("st-U6L3-rect", 2, q, [("Length + width (cm)", (l + w) * k, "half the perimeter"), ("Length (cm)", l * k, "one side"), ("Width (cm)", w * k, "the other side")], ("Area (cm²)", l * w * k * k), "s[1]*s[2]",
        "Half the perimeter is one length plus one width. Share it in the ratio, then multiply.", f"{P} ÷ 2 = {(l + w) * k}. {l + w} parts of {k} cm: {l * k} cm by {w * k} cm, area {l * w * k * k} cm².")
def s_U6L4_cost():
    unit = rng.choice([150, 250, 125, 175, 120, 80]); m = rng.choice([4, 5, 6, 8]); n = rng.choice([x for x in (3, 7, 9, 10, 12) if x != m])
    def pounds(pn): return f"£{pn / 100:.2f}" if pn % 100 else f"£{pn // 100}"
    q = f"{m} metres of ribbon costs {pounds(unit * m)}. How much do {n} metres cost?"
    return STP("st-U6L4-cost", 1, q, [("Cost of 1 metre (£)", unit / 100, "the cost of one")], ("Cost (£)", unit * n / 100), f"s[0]*{n}",
        "Find the cost of one metre, then multiply.", f"{pounds(unit * m)} ÷ {m} = {pounds(unit)}. {n} × {pounds(unit)} = {pounds(unit * n)}.")
def s_U6L4_rice():
    while True:
        p = rng.choice([4, 5, 6, 8]); g = rng.choice([60, 70, 75, 80, 90, 120]); have = rng.choice([1000, 1500, 2000])
        if have % g: break
    q = f"A recipe for {p} people needs {p * g} g of rice. Kim has {have // 1000 if have % 1000 == 0 else have / 1000} kg of rice. What is the largest number of people she can feed?"
    return STP("st-U6L4-rice", 1, q, [("Rice for 1 person (g)", g, "the amount for one")], ("Largest number of people", have // g), f"Math.floor({have}/s[0])",
        "Find the rice for one person. You can't feed part of a person.", f"{p * g} ÷ {p} = {g} g each. {have} ÷ {g} = {have / g:.1f}, so {have // g} people.")
def j_U6L4_value():
    while True:
        a = rng.randint(3, 6); b = rng.randint(a + 1, 10); pa = rng.choice([60, 65, 70, 75, 80, 85, 90]); pb = rng.choice([60, 65, 70, 75, 80, 85, 90])
        if pa != pb and pa not in (a, b, a * pa, b * pb): break
    who = rng.choice(NAMES); yes = pa < pb
    def pounds(pn): return f"£{pn / 100:.2f}" if pn % 100 else f"£{pn // 100}"
    q = f"Shop A sells {a} cans for {pounds(a * pa)}. Shop B sells {b} cans for {pounds(b * pb)}. {who} says Shop A is better value. Is {who} right? Give the cost of one can at Shop A, in pence."
    return J("j-U6L4-value", 1, q, yes, "One can at Shop A (p)", pa, f"A: {pa}p a can. B: {pb}p a can. Shop {'A' if yes else 'B'} is better value, so {who} is {'right' if yes else 'wrong'}.", "Find the cost of one can at each shop.")
def j_U6L4_line():
    while True:
        a, b = rng.sample(range(2, 10), 2)
        if math.gcd(a, b) == 1 and b % a: break
    k = rng.randint(2, 5); yes = rng.random() < 0.5; P = (a * k, b * k if yes else b * k + rng.choice([-2, -1, 1, 2])); who = rng.choice(NAMES)
    q = f"A line through the origin shows the ratio x : y = {a} : {b}. {who} says the point ({P[0]}, {P[1]}) is on the line. Is {who} right? Give the gradient of the line."
    return J("j-U6L4-line", 2, q, yes, "Gradient", b / a, f"The gradient is {b} ÷ {a}. At x = {P[0]}, y = {b} × {k} = {b * k}, so ({P[0]}, {P[1]}) {'is' if yes else 'is not'} on the line: {who} is {'right' if yes else 'wrong'}.", "Find the multiplier from x, then check y.")
STEPS2.update({"U6-L2": [(s_U6L2_recipe, "medium")], "U6-L3": [(s_U6L3_diff, "hard"), (s_U6L3_rect, "hard")], "U6-L4": [(s_U6L4_cost, "medium"), (s_U6L4_rice, "hard")]})
GENS2.update({"U6-L4": [(j_U6L4_value, "medium"), (j_U6L4_line, "medium")]})


# ---- Unit 7 Lesson 1: stepped and "Is X right?" types ----
def _plans():
    while True:
        fa = rng.randint(1, 8) * 5; ra = rng.randint(3, 9); fb = rng.randint(1, 8) * 5; rb = rng.randint(1, ra - 1)
        if fb > fa and (fb - fa) % (ra - rb) == 0: return fa, ra, fb, rb, (fb - fa) // (ra - rb)
def s_U7L1_budget():
    f = rng.randint(2, 8) * 5; m = rng.randint(3, 12); h = rng.randint(3, 12)
    q = f"Bike hire costs £{f} plus £{m} per hour. Kai paid £{f + m * h}. How many hours did he hire the bike for?"
    return STP("st-U7L1-budget", 1, q, [("Money spent on the hours (£)", m * h, "take off the fixed charge")], ("Hours", h), f"s[0]/{m}",
        "Take off the fixed charge first. What's left is the hours times the rate.", f"£{f + m * h} − £{f} = £{m * h}. {m * h} ÷ {m} = {h} hours.")
def s_U7L1_rate():
    c = rng.randint(2, 8) * 5; m = rng.randint(3, 12); n = rng.choice([2, 4, 5]); k = rng.choice([x for x in range(3, 13) if x != n])
    q = f"A graph of the cost of hiring a canoe goes through (0, {c}) and ({n}, {c + m * n}), where x is hours and y is £. What does it cost to hire the canoe for {k} hours?"
    return STP("st-U7L1-rate", 2, q, [("Fixed charge (£)", c, "the y-intercept"), ("Cost per hour (£)", m, "the gradient")], ("Cost (£)", c + m * k), f"s[0]+s[1]*{k}",
        "Find the fixed charge and the cost per hour from the graph, then use them.", f"Fixed charge £{c}. Rate: {m * n} ÷ {n} = £{m} per hour. £{c} + {k} × £{m} = £{c + m * k}.")
def s_U7L1_compare():
    fa, ra, fb, rb, x = _plans(); n = x + rng.randint(2, 6); A, B = fa + ra * n, fb + rb * n
    q = f"Plan A costs £{fa} plus £{ra} per hour. Plan B costs £{fb} plus £{rb} per hour. How much cheaper is Plan B than Plan A for {n} hours?"
    return STP("st-U7L1-compare", 2, q, [("Plan A for that time (£)", A, "cost of A"), ("Plan B for that time (£)", B, "cost of B")], ("How much cheaper (£)", A - B), "s[0]-s[1]",
        "Work out both costs for that many hours, then subtract.", f"A: £{fa} + {n} × £{ra} = £{A}. B: £{fb} + {n} × £{rb} = £{B}. £{A} − £{B} = £{A - B}.")
def j_U7L1_cheaper():
    fa, ra, fb, rb, x = _plans(); n = rng.choice([rng.randint(1, max(1, x - 1)), x + rng.randint(1, 5)]); A, B = fa + ra * n, fb + rb * n
    if A == B: return None
    who = rng.choice(NAMES); yes = A < B
    q = f"Plan A costs £{fa} plus £{ra} per hour. Plan B costs £{fb} plus £{rb} per hour. {who} says Plan A is cheaper for {n} hour{'s' if n != 1 else ''}. Is {who} right? Give the cost of Plan A for {n} hour{'s' if n != 1 else ''}."
    if A in nums_in(q): return None
    return J("j-U7L1-cheaper", 2, q, yes, "Plan A (£)", A, f"A: £{A}. B: £{B}. Plan {'A' if yes else 'B'} is cheaper, so {who} is {'right' if yes else 'wrong'}.", "Work out both costs for that many hours.")
def s_U7L1_back():
    m = rng.randint(2, 9); c = rng.randint(2, 15); x1 = rng.randint(1, 3); x2 = x1 + rng.choice([2, 3, 4])
    q = f"A straight-line graph of cost (£) against time (hours) goes through ({x1}, {c + m * x1}) and ({x2}, {c + m * x2}). What is the fixed charge?"
    return STP("st-U7L1-back", 2, q, [("Cost per hour (£)", m, "the gradient")], ("Fixed charge (£)", c), f"{c + m * x1}-s[0]*{x1}",
        "Find the rate first. Then go back from the first point to 0 hours.", f"Rate: {m * (x2 - x1)} ÷ {x2 - x1} = £{m} per hour. Fixed charge: {c + m * x1} − {x1} × {m} = £{c}.")
def j_U7L1_rate():
    c = rng.randint(2, 8) * 5; m = rng.randint(3, 12); n = rng.choice([2, 4, 5]); k = m + rng.choice([-2, -1, 1, 2]); who = rng.choice(NAMES); yes = m > k
    q = f"A graph of the cost of hiring a boat goes through (0, {c}) and ({n}, {c + m * n}), where x is hours and y is £. {who} says it costs more than £{k} per hour. Is {who} right? Give the cost per hour."
    if m in nums_in(q): return None
    return J("j-U7L1-rate", 2, q, yes, "Cost per hour (£)", m, f"Rise {m * n}, run {n}: £{m} per hour, which is {'more' if yes else 'not more'} than £{k}, so {who} is {'right' if yes else 'wrong'}.", "Gradient = rise ÷ run, from (0, c) to the other point.")
def j_U7L1_cross():
    fa, ra, fb, rb, x = _plans(); yes = rng.random() < 0.5; n = x if yes else x + rng.choice([-2, -1, 1, 2]); who = rng.choice(NAMES); cost = fa + ra * x
    if n <= 0: return None
    q = f"Plan A costs £{fa} plus £{ra} per hour. Plan B costs £{fb} plus £{rb} per hour. {who} says they cost the same for {n} hour{'s' if n != 1 else ''}. Is {who} right? Give the cost when the two plans cost the same."
    if cost in nums_in(q): return None
    return J("j-U7L1-cross", 3, q, yes, "Cost when equal (£)", cost, f"{fa} + {ra}h = {fb} + {rb}h gives h = {x}, when both cost £{cost}. So {who} is {'right' if yes else 'wrong'}.", "Make the two rules equal and solve.")
STEPS2.update({"U7-L1": [(s_U7L1_budget, "medium"), (s_U7L1_rate, "medium"), (s_U7L1_back, "medium"), (s_U7L1_compare, "hard")]})
GENS2.update({"U7-L1": [(j_U7L1_cheaper, "medium"), (j_U7L1_rate, "medium"), (j_U7L1_cross, "hard")]})


# ---- Unit 7 Lesson 2 ----
def s_U7L2_reach():
    r1 = rng.randint(6, 15); t1 = rng.randint(3, 6); V1 = r1 * t1; r2 = rng.randint(2, 5); t2 = rng.randint(3, 10); V2 = V1 + r2 * t2
    q = f"A tank fills at {r1} litres per minute until it holds {V1} litres, then at {r2} litres per minute. How long does it take to hold {V2} litres?"
    return STP("st-U7L2-reach", 1, q, [("Minutes for the first section", t1, "the first section"), ("Litres still needed after that", V2 - V1, "what's left")], ("Total minutes", t1 + t2), f"s[0]+s[1]/{r2}",
        "How long does the first section take? Then how long does the rest take at the new rate?", f"{V1} ÷ {r1} = {t1} minutes. {V2 - V1} ÷ {r2} = {t2} more. {t1 + t2} minutes.")
def j_U7L2_fast():
    while True:
        r1 = rng.randint(3, 15); r2 = rng.randint(3, 15); t1 = rng.randint(2, 5); t2 = rng.randint(2, 5)
        if r1 != r2: break
    A = r1 * t1; B = A + r2 * t2; who = rng.choice(NAMES); yes = r2 > r1
    q = f"A tank graph goes (0, 0) → ({t1}, {A}) → ({t1 + t2}, {B}). {who} says the tank fills faster in the second section. Is {who} right? Give the rate in the second section, in litres per minute."
    if r2 in nums_in(q): return None
    return J("j-U7L2-fast", 2, q, yes, "Second section (litres/min)", r2, f"First: {A} ÷ {t1} = {r1}. Second: {B - A} ÷ {t2} = {r2}. So {who} is {'right' if yes else 'wrong'}.", "Rate = change in litres ÷ change in minutes, for each section.")
STEPS2.update({"U7-L2": [(s_U7L2_reach, "hard")]})
GENS2.update({"U7-L2": [(j_U7L2_fast, "medium")]})

# ---- Unit 7 Lesson 3 ----
def s_U7L3_empty():
    f = rng.randint(8, 20); t1 = rng.randint(2, 6); w = rng.randint(2, 5); V = f * t1
    ks = [k for k in range(2, 9) if V % k == 0 and V // k != f]
    if not ks: return None
    k = rng.choice(ks); d = V // k
    q = f"A bath fills at {f} litres a minute for {t1} minutes. It is left for {w} minutes, then drains at {d} litres a minute. How many minutes after it started filling is the bath empty?"
    return STP("st-U7L3-empty", 1, q, [("Litres in the bath when full", V, "the full amount"), ("Minutes to drain", k, "the draining time")], ("Minutes until empty", t1 + w + k), f"{t1 + w}+s[1]",
        "How much is in the bath? How long does that take to drain? Add up all the times.", f"{f} × {t1} = {V} litres. {V} ÷ {d} = {k} minutes to drain. {t1} + {w} + {k} = {t1 + w + k} minutes.")
def j_U7L3_faster():
    while True:
        f = rng.randint(6, 15); t1 = rng.randint(2, 5); w = rng.randint(1, 3); V = f * t1
        ks = [k for k in range(2, 9) if V % k == 0 and V // k != f]
        if ks: break
    k = rng.choice(ks); d = V // k; who = rng.choice(NAMES); yes = d > f
    q = f"A tank graph goes (0, 0) → ({t1}, {V}) → ({t1 + w}, {V}) → ({t1 + w + k}, 0). {who} says the tank empties faster than it fills. Is {who} right? Give the rate of the last section, in litres per minute."
    if d in nums_in(q): return None
    return J("j-U7L3-faster", 2, q, yes, "Rate of the last section (litres/min)", -d, f"Filling: {V} ÷ {t1} = {f}. Emptying: −{V} ÷ {k} = −{d}. {d} litres a minute is {'faster' if yes else 'slower'} than {f}, so {who} is {'right' if yes else 'wrong'}.", "Rate = change in litres ÷ change in minutes. Compare the sizes.")
def j_U7L3_net():
    out = rng.randint(6, 15); inn = rng.randint(1, out - 2); net = out - inn; k = rng.randint(3, 10); V = net * k
    yes = rng.random() < 0.4; n = k if yes else rng.choice([V // out if V // out != k else k + 1, k + rng.choice([-2, -1, 1, 2])]); who = rng.choice(NAMES)
    if n <= 0 or (not yes and n == k): return None
    q = f"A tank has {V} litres. Water flows in at {inn} litres a minute and out at {out} litres a minute at the same time. {who} says the tank is empty after {n} minutes. Is {who} right? Give the overall rate of change of the water, in litres per minute."
    if net in nums_in(q): return None
    return J("j-U7L3-net", 1, q, yes, "Overall rate (litres/min)", -net, f"Overall rate: {inn} − {out} = −{net} litres a minute. {V} ÷ {net} = {k} minutes, so {who} is {'right' if yes else 'wrong'}.", "Some comes in and some goes out. What is the overall rate?")
STEPS2.update({"U7-L3": [(s_U7L3_empty, "medium")]})
GENS2.update({"U7-L3": [(j_U7L3_faster, "medium"), (j_U7L3_net, "hard")]})

# ---- Unit 7 Lesson 4 ----
def _two_cyl():
    while True:
        Q = rng.choice([20, 30, 40, 50, 60]); A1 = rng.choice([5, 10, 15, 20]); h1 = rng.randint(4, 12); A2 = rng.choice([10, 15, 20, 25, 30]); h2 = rng.randint(4, 12)
        if (A1 * h1) % Q == 0 and (A2 * h2) % Q == 0 and A1 != A2: return Q, A1, h1, A2, h2, A1 * h1 // Q, A2 * h2 // Q
def s_U7L4_fill():
    Q, A1, h1, A2, h2, t1, t2 = _two_cyl()
    q = f"Water pours at {Q} cm³ a second into a container made of two cylinders. The bottom cylinder has a cross-section of {A1} cm² and is {h1} cm tall. The top cylinder has a cross-section of {A2} cm² and is {h2} cm tall. How many seconds does it take to fill the container?"
    return STP("st-U7L4-fill", 1, q, [("Seconds to fill the bottom cylinder", t1, "the bottom part"), ("Seconds to fill the top cylinder", t2, "the top part")], ("Total seconds", t1 + t2), "s[0]+s[1]",
        "Volume = area × height for each part. Volume ÷ rate gives the time.", f"{A1} × {h1} = {A1 * h1} cm³: {t1} s. {A2} × {h2} = {A2 * h2} cm³: {t2} s. {t1 + t2} seconds.")
def s_U7L4_rise():
    while True:
        A = rng.choice([5, 10, 12, 15, 20, 25]); Q = rng.choice([30, 40, 60, 75, 100, 120]); h = rng.randint(6, 30)
        if Q % A == 0 and h % (Q // A) == 0 and Q // A > 1 and h // (Q // A) > 1: break
    r = Q // A
    q = f"Water pours at {Q} cm³ a second into a cylinder with a cross-section of {A} cm². How many seconds does it take for the water level to rise by {h} cm?"
    return STP("st-U7L4-rise", 1, q, [("How fast the level rises (cm a second)", r, "the rate the level rises")], ("Seconds", h // r), f"{h}/s[0]",
        "How many cm does the level rise each second? Then how many seconds for the full height?", f"{Q} ÷ {A} = {r} cm a second. {h} ÷ {r} = {h // r} seconds.")
def j_U7L4_carpark():
    up = rng.random() < 0.5
    g0 = rng.randint(5, 15) if up else rng.randint(40, 70)
    g1 = g0 + rng.randint(10, 20) if up else g0 - rng.randint(10, 20)
    g2 = g1 + rng.randint(10, 20) if up else g1 - rng.randint(5, 15)
    c = [g0, g0 + g1, g0 + g1 + g2]; who = rng.choice(NAMES); says_flat = rng.random() < 0.5; yes = says_flat != up
    q = f"A car park has 0 cars at 7 am, {c[0]} at 8 am, {c[1]} at 9 am and {c[2]} at 10 am. {who} says the graph of the number of cars gets {'flatter' if says_flat else 'steeper'}. Is {who} right? Give the number of cars that arrive between 9 am and 10 am."
    if g2 in nums_in(q): return None
    return J("j-U7L4-carpark", 2, q, yes, "Cars arriving 9–10 am", g2, f"Each hour: {g0}, {g1}, {g2}. {'More' if up else 'Fewer'} each hour, so the graph gets {'steeper' if up else 'flatter'}: {who} is {'right' if yes else 'wrong'}.", "Subtract to find how many arrive each hour.")
def j_U7L4_faster():
    while True:
        a = rng.randint(1, 6); b = rng.randint(1, 6); t1 = rng.randint(2, 6); t2 = rng.randint(2, 6)
        if a != b: break
    y1 = a * t1; y2 = y1 + b * t2; who = rng.choice(NAMES); yes = b > a
    q = f"A curve of height (cm) against time (seconds) goes through (0, 0), ({t1}, {y1}) and ({t1 + t2}, {y2}). {who} says the water rises faster between {t1} and {t1 + t2} seconds than in the first {t1} seconds. Is {who} right? Give the average rate between {t1} and {t1 + t2} seconds."
    if b in nums_in(q): return None
    return J("j-U7L4-faster", 2, q, yes, "Average rate (cm per second)", b, f"First: {y1} ÷ {t1} = {a}. Then: {y2 - y1} ÷ {t2} = {b}. So {who} is {'right' if yes else 'wrong'}.", "Change in height ÷ change in time, for each interval.")
STEPS2.update({"U7-L4": [(s_U7L4_rise, "medium"), (s_U7L4_fill, "hard")]})
GENS2.update({"U7-L4": [(j_U7L4_carpark, "medium"), (j_U7L4_faster, "hard")]})

# ---- Unit 7 Lesson 5 ----
def s_U7L5_time():
    k = rng.choice([18, 36, 54, 72, 90, 108]); v = k * 5 // 18; t = rng.randint(4, 30); D = v * t
    q = f"A car drives at {k} km/h. How many seconds does it take to travel {D:,} m?"
    return STP("st-U7L5-time", 2, q, [("Speed in m/s", v, "the speed in m/s")], ("Seconds", t), f"{D}/s[0]",
        "Change the speed into m/s first, then time = distance ÷ speed.", f"{k} km/h = {k * 1000:,} m ÷ 3600 s = {v} m/s. {D:,} ÷ {v} = {t} seconds.")
def s_U7L5_minutes():
    m = rng.choice([15, 20, 30, 45]); sp = rng.choice([12, 16, 20, 24, 36, 48]); d = sp * m // 60; h = rng.randint(2, 5)
    if sp * m % 60: return None
    q = f"A cyclist rides {d} km in {m} minutes. At the same speed, how far will she ride in {h} hours?"
    return STP("st-U7L5-minutes", 1, q, [("Speed (km/h)", sp, "the speed in km/h")], ("Distance (km)", sp * h), f"s[0]*{h}",
        "Find the speed in km/h first: how far in a whole hour?", f"{m} minutes is {m}/60 of an hour, so {d} km in {m} minutes is {sp} km/h. {sp} × {h} = {sp * h} km.")
def j_U7L5_line():
    while True:
        a = rng.randint(6, 20) * 5; b = rng.randint(6, 20) * 5; ta = rng.randint(2, 4); tb = rng.randint(2, 4)
        if a != b: break
    who = rng.choice(NAMES); yes = b > a
    q = f"Two distance-time graphs are in km against hours. Line A goes from (0, 0) to ({ta}, {a * ta}). Line B goes from (0, 0) to ({tb}, {b * tb}). {who} says B is faster. Is {who} right? Give the speed of line B in km/h."
    if b in nums_in(q): return None
    return J("j-U7L5-line", 2, q, yes, "Speed of B (km/h)", b, f"A: {a * ta} ÷ {ta} = {a} km/h. B: {b * tb} ÷ {tb} = {b} km/h. So {who} is {'right' if yes else 'wrong'}.", "Speed = distance ÷ time for each line.")
def j_U7L5_compare():
    m = rng.choice([20, 30, 40]); sp = rng.choice([72, 90, 108, 126, 144]); d = sp * m // 60; v = rng.choice([20, 25, 30, 35, 40]); who = rng.choice(NAMES)
    if sp * m % 60 or sp == round(v * 3.6): return None
    yes = sp > v * 3.6
    q = f"A train travels {d} km in {m} minutes. {who} says the train is faster than {v} m/s. Is {who} right? Give the train's speed in km/h."
    if sp in nums_in(q): return None
    return J("j-U7L5-compare", 2, q, yes, "Train's speed (km/h)", sp, f"{m} minutes is {m}/60 of an hour: {sp} km/h. {v} m/s = {round(v * 3.6)} km/h. So {who} is {'right' if yes else 'wrong'}.", "Find the train's speed in km/h, then change the m/s into km/h too.")
STEPS2.update({"U7-L5": [(s_U7L5_minutes, "medium"), (s_U7L5_time, "hard")]})
GENS2.update({"U7-L5": [(j_U7L5_line, "medium"), (j_U7L5_compare, "hard")]})

# ---- Unit 7 Lesson 6 ----
def s_U7L6_avg():
    while True:
        s1 = rng.randint(2, 10) * 5; t1 = rng.randint(1, 3); w = rng.randint(1, 2); d2 = rng.randint(2, 12) * 5; t2 = rng.randint(1, 3)
        D = s1 * t1 + d2; T = t1 + w + t2
        if D % T == 0: break
    who = rng.choice(NAMES)
    q = f"{who} cycles at {s1} km/h for {t1} hour{'s' if t1 > 1 else ''}, stops for {w} hour{'s' if w > 1 else ''}, then cycles {d2} km in {t2} hour{'s' if t2 > 1 else ''}. What is the average speed for the whole journey?"
    return STP("st-U7L6-avg", 2, q, [("Total distance (km)", D, "total distance"), ("Total time (hours)", T, "total time")], ("Average speed (km/h)", D // T), "s[0]/s[1]",
        "Average speed = total distance ÷ total time. The stop counts in the time.", f"{s1 * t1} + {d2} = {D} km. {t1} + {w} + {t2} = {T} hours. {D} ÷ {T} = {D // T} km/h.")
def j_U7L6_section():
    while True:
        s1 = rng.randint(2, 10) * 5; t1 = rng.randint(1, 3); w = rng.randint(1, 2); s2 = rng.randint(2, 10) * 5; t2 = rng.randint(1, 3)
        if s1 != s2: break
    d1 = s1 * t1; D = d1 + s2 * t2; who = rng.choice(NAMES); yes = s2 > s1
    q = f"A journey goes (0, 0) → ({t1}, {d1}) → ({t1 + w}, {d1}) → ({t1 + w + t2}, {D}), in hours and km. {who} says the last section is faster than the first. Is {who} right? Give the speed of the last section in km/h."
    if s2 in nums_in(q): return None
    return J("j-U7L6-section", 1, q, yes, "Speed of the last section (km/h)", s2, f"First: {d1} ÷ {t1} = {s1}. Last: {D - d1} ÷ {t2} = {s2}. So {who} is {'right' if yes else 'wrong'}.", "Speed of a section = change in distance ÷ change in time.")
def j_U7L6_mean():
    while True:
        d = rng.choice([20, 30, 40, 60, 80, 120]); s1 = rng.choice([10, 15, 20, 30, 40, 60]); s2 = rng.choice([10, 15, 20, 30, 40, 60])
        if s1 != s2 and d % s1 == 0 and d % s2 == 0 and (2 * d) % (d // s1 + d // s2) == 0 and (s1 + s2) % 2 == 0: break
    T = d // s1 + d // s2; avg = 2 * d // T; mean = (s1 + s2) // 2; yes = rng.random() < 0.45; claim = avg if yes else mean; who = rng.choice(NAMES)
    if avg == mean: return None
    q = f"A car goes {d} km at {s1} km/h, then {d} km at {s2} km/h. {who} says its average speed is {claim} km/h. Is {who} right? Give the total time for the journey, in hours."
    if T in nums_in(q): return None
    return J("j-U7L6-mean", 2, q, yes, "Total time (hours)", T, f"{d // s1} h + {d // s2} h = {T} h. {2 * d} ÷ {T} = {avg} km/h, so {who} is {'right' if yes else 'wrong'}.", "Find the time for each part. Average speed = total distance ÷ total time.")
STEPS2.update({"U7-L6": [(s_U7L6_avg, "medium")]})
GENS2.update({"U7-L6": [(j_U7L6_section, "medium"), (j_U7L6_mean, "hard")]})

# ---- Unit 7 Lesson 7 ----
def s_U7L7_round():
    while True:
        D = rng.choice([12, 18, 24, 30, 36, 48, 60]); a = rng.choice([6, 8, 12, 15, 20, 24]); b = rng.choice([6, 8, 12, 15, 20, 24])
        if a != b and (D * 2) % a == 0 and (D * 2) % b == 0: break
    ta = D / a; tb = D / b; f = lambda x: int(x) if x == int(x) else x
    q = f"A boat sails {D} km out at {a} km/h, then straight back at {b} km/h. How many hours does the round trip take?"
    return STP("st-U7L7-round", 1, q, [("Hours out", f(ta), "the time out"), ("Hours back", f(tb), "the time back")], ("Total hours", f(ta + tb)), "s[0]+s[1]",
        "Time = distance ÷ speed, each way. Then add.", f"{D} ÷ {a} = {f(ta)} h. {D} ÷ {b} = {f(tb)} h. {f(ta + tb)} hours.")
def j_U7L7_back():
    while True:
        s1 = rng.randint(2, 8) * 5; t1 = rng.choice([1, 2, 3]); w = rng.choice([0.5, 1]); d = s1 * t1; t2 = rng.choice([1, 2, 3, 4])
        if d % t2 == 0 and d // t2 != s1: break
    s2 = d // t2; who = rng.choice(NAMES); yes = s2 > s1; g = lambda x: int(x) if x == int(x) else x
    q = f"A journey goes (0, 0) → ({t1}, {d}) → ({g(t1 + w)}, {d}) → ({g(t1 + w + t2)}, 0), in hours and km. {who} says the traveller came back faster than they went out. Is {who} right? Give the speed on the way back, in km/h."
    if s2 in nums_in(q): return None
    return J("j-U7L7-back", 2, q, yes, "Speed back (km/h)", s2, f"Out: {d} ÷ {t1} = {s1} km/h. Back: {d} ÷ {t2} = {s2} km/h. So {who} is {'right' if yes else 'wrong'}.", "Speed = distance ÷ time, each way.")
def j_U7L7_avg():
    while True:
        D = rng.randint(3, 15); T = rng.randint(2, 6)
        if (2 * D) % T == 0 and D % T == 0: break
    who = rng.choice(NAMES); yes = rng.random() < 0.45; avg = 2 * D // T; claim = avg if yes else D // T
    q = f"{who} walks {D} km out and comes straight back home. The whole walk takes {T} hours. {who} says the average speed was {claim} km/h. Is {who} right? Give the distance travelled, in km."
    if 2 * D in nums_in(q): return None
    return J("j-U7L7-avg", 2, q, yes, "Distance travelled (km)", 2 * D, f"Distance travelled {2 * D} km in {T} hours: {avg} km/h. So {who} is {'right' if yes else 'wrong'}.", "Average speed uses the distance travelled: out and back.")
STEPS2.update({"U7-L7": [(s_U7L7_round, "medium")]})
GENS2.update({"U7-L7": [(j_U7L7_back, "medium"), (j_U7L7_avg, "hard")]})

# ---- Unit 7 Lesson 8 ----
def s_U7L8_far():
    while True:
        k = rng.choice([2, 3, 4, 5, 6, 8, 10, 20]); a, b, c = (3 * k, 4 * k, 5 * k) if rng.random() < 0.5 else (4 * k, 3 * k, 5 * k); v = rng.choice([1, 2, 5])
        if (a + b) % v == 0: break
    q = f"A runner goes round a {a} m by {b} m field at {v} m/s, starting at a corner and running along a {a} m side first. The diagonal is {c} m. When she is furthest from the start, how much bigger is her distance travelled than her displacement?"
    return STP("st-U7L8-far", 2, q, [("Distance travelled to the furthest point (m)", a + b, "the distance travelled")], ("How much bigger (m)", a + b - c), f"s[0]-{c}",
        "The furthest point is the opposite corner. How far has she run? Her displacement there is the diagonal.", f"Opposite corner: {a} + {b} = {a + b} m run. Displacement {c} m. {a + b} − {c} = {a + b - c} m.")
def j_U7L8_same():
    a = rng.randint(3, 12) * 2; v = rng.choice([1, 2]); t = rng.randint(1, (2 * a) // v); yes = v * t <= a; who = rng.choice(NAMES)
    q = f"A walker goes round a square with sides of {a} m at {v} m/s, starting at a corner. {who} says that after {t} seconds the walker's displacement is the same as the distance travelled. Is {who} right? Give the distance travelled after {t} seconds."
    if v * t in nums_in(q): return None
    return J("j-U7L8-same", 2, q, yes, "Distance travelled (m)", v * t, f"{v} × {t} = {v * t} m walked. {'That is still on the first side, so the displacement is the same.' if yes else f'That is past the first corner ({a} m), so the displacement is less.'} {who} is {'right' if yes else 'wrong'}.", "Distance travelled = speed × time. Is the walker still on the first side?")
STEPS2.update({"U7-L8": [(s_U7L8_far, "hard")]})
GENS2.update({"U7-L8": [(j_U7L8_same, "medium")]})

# ---- Unit 8 Lesson 1 ----
def s_U8L1_k():
    k = rng.randint(3, 12); a = rng.randint(2, 9); c = rng.randint(10, 15)
    q = f"y is directly proportional to x. When x = {a}, y = {k * a}. Find y when x = {c}."
    return STP("st-U8L1-k", 2, q, [("Constant of proportionality", k, "the constant")], ("y", k * c), f"s[0]*{c}",
        "Find the constant: y ÷ x. Then multiply the new x by it.", f"{k * a} ÷ {a} = {k}. {k} × {c} = {k * c}.")
def j_U8L1_prop():
    k = rng.randint(3, 9); xs = [rng.randint(2, 3), rng.randint(4, 6), rng.randint(7, 9)]; ys = [k * x for x in xs]; yes = rng.random() < 0.45
    if not yes: ys[2] += rng.choice([-2, -1, 1, 2])
    who = rng.choice(NAMES)
    q = f"x is {xs[0]}, {xs[1]}, {xs[2]} and y is {ys[0]}, {ys[1]}, {ys[2]}. {who} says y is directly proportional to x. Is {who} right? Give the constant of proportionality from the first pair."
    if k in nums_in(q): return None
    return J("j-U8L1-prop", 2, q, yes, "Constant from the first pair", k, f"{ys[0]} ÷ {xs[0]} = {k}. {xs[2]} × {k} = {k * xs[2]}{', which matches' if yes else f', not {ys[2]}'}. So {who} is {'right' if yes else 'wrong'}.", "Work out y ÷ x for each pair. Are they all the same?")
def j_U8L1_mix():
    while True:
        a, b = rng.choice([(1, 2), (2, 3), (1, 3), (3, 4), (2, 5), (3, 5), (1, 4)]); s_ = rng.choice([10, 20]); R, W = a * s_, b * s_
        add = rng.random() < 0.55; who = rng.choice(NAMES)
        if add:
            n = a * rng.randint(1, 3) * 5; R2 = R + n; need = R2 * b // a
            if R2 * b % a: continue
            q = f"A paint is {R} ml red and {W} ml white. {who} adds {n} ml of each and says the colour is the same. Is {who} right? Give the amount of white needed with {R2} ml of red to keep the same colour."
            yes = False
        else:
            k = rng.randint(2, 4); need = W * k
            q = f"A paint is {R} ml red and {W} ml white. {who} uses {k} times as much of each and says the colour is the same. Is {who} right? Give the amount of white {who} uses."
            yes = True
        if need in nums_in(q): continue
        break
    return J("j-U8L1-mix", 1, q, yes, "White (ml)", need, f"Red : white must stay {a} : {b}. {'Adding the same amount changes the ratio' if not yes else 'Multiplying both keeps it'}: {who} is {'right' if yes else 'wrong'}.", "Keep the ratio the same: multiply, don't add.")
def x_paint_area():  # direct proportion (Unit 8) with the area of a rectangle
    c = rng.choice([4, 5, 6, 8, 10, 12]); L_ = rng.randint(3, 9); H = rng.randint(2, 4); n = rng.randint(2, 5)
    if (L_ * H) % c: return None
    per = L_ * H // c
    return STP("xt-paint-area", 1, f"1 litre of paint covers {c} m². A wall is {L_} m long and {H} m high. How many litres of paint are needed for {n} walls like this?",
        [("Area of one wall (m²)", L_ * H, "area of one wall"), ("Litres for one wall", per, "litres for one wall")], ("Litres for all the walls", per * n), f"s[1]*{n}",
        "Find the area of one wall, then how many litres that needs, then scale up.", f"{L_} × {H} = {L_ * H} m². {L_ * H} ÷ {c} = {per} litres. {per} × {n} = {per * n} litres.", wd=1, ao="P", xt=1, needs=["U8-L1"])
def s_U8L1_recipe():
    p = rng.choice([2, 3, 4, 5, 6]); f_ = rng.randint(3, 6); g = rng.randint(2, 9) * 25; thing = rng.choice(["flour", "sugar", "butter", "rice"])
    q = f"A recipe for {p} people uses {g} g of {thing}. How much {thing} is needed for {p * f_} people?"
    return STP("st-U8L1-recipe", 1, q, [("Scale factor", f_, "the scale factor")], (f"{thing.capitalize()} (g)", g * f_), f"s[0]*{g}",
        "How many times more people? Multiply the amount by the same number.", f"{p * f_} ÷ {p} = {f_}. {g} × {f_} = {g * f_} g.")
def s_U8L1_back():
    k = rng.randint(3, 12); a = rng.randint(2, 9); c = rng.randint(10, 15)
    q = f"y is directly proportional to x. When x = {a}, y = {k * a}. Find x when y = {k * c}."
    return STP("st-U8L1-back", 2, q, [("Constant of proportionality", k, "the constant")], ("x", c), f"{k * c}/s[0]",
        "Find the constant: y ÷ x. Then divide the new y by it.", f"{k * a} ÷ {a} = {k}. {k * c} ÷ {k} = {c}.")
def e_U8L1_back():  # direct proportion backwards: how many for a given cost
    n = rng.randint(2, 5); c = n * rng.randint(2, 4); k = rng.randint(3, 8); thing = rng.choice([("pens", "£"), ("cans", "£"), ("tickets", "£")])
    q = f"{n} {thing[0]} cost £{c}. How many {thing[0]} can you buy for £{c * k}?"
    return {"s": "nb-U8L1-back", "lo": 1, "q": q, "p": [{"t": "num", "v": n * k, "l": thing[0].capitalize()}], "a": f"£{c} × {k} = £{c * k}, so {n} × {k} = {n * k} {thing[0]}.", "h": "What do you multiply the cost by? Do the same to the number.", "mk": "all", "m": 1, "ao": "F", "wd": 1}
STEPS2.update({"U8-L1": [(s_U8L1_k, "medium"), (s_U8L1_recipe, "medium"), (s_U8L1_back, "hard"), (e_U8L1_back, "easy")]})
GENS2.update({"U8-L1": [(j_U8L1_prop, "medium"), (j_U8L1_mix, "hard")]})

# ---- Unit 8 Lesson 2 ----
def s_U8L2_conv():
    a, b, cur = rng.choice([(4, 5, "euros"), (5, 6, "dollars"), (2, 3, "dollars"), (3, 4, "euros")]); m = rng.randint(3, 12); sym = "€" if cur == "euros" else "$"
    q = f"£{a} = {sym}{b}. How many pounds is {sym}{b * m}?"
    return STP("st-U8L2-conv", 2, q, [("Scale factor", m, "the scale factor")], ("Pounds", a * m), f"s[0]*{a}",
        f"How many times {sym}{b} is {sym}{b * m}? Do the same to £{a}.", f"{b * m} ÷ {b} = {m}. £{a} × {m} = £{a * m}.")
def j_U8L2_sf():
    k = rng.randint(3, 12); a = rng.randint(2, 5); m = rng.randint(2, 6); b = a * m; yes = rng.random() < 0.45; claim = m if yes else k; who = rng.choice(NAMES)
    if k == m: return None
    q = f"In a ratio table, x = {a} goes with y = {a * k}. The next row has x = {b}. {who} says the scale factor from the first row to the second is {claim}. Is {who} right? Give y in the second row."
    if a * m * k in nums_in(q): return None
    return J("j-U8L2-sf", 1, q, yes, "y in the second row", a * m * k, f"The scale factor goes down: {b} ÷ {a} = {m}. {who} {'is right' if yes else f'gave the constant ({k}), so is wrong'}. y = {a * k} × {m} = {a * m * k}.", "The scale factor compares two rows of the same quantity.")
def s_U8L2_each():
    n = rng.randint(3, 6); p_ = rng.randint(3, 12); q_ = rng.randint(7, 19)
    if q_ % n == 0: return None
    q = f"{n} cinema tickets cost £{n * p_}. Find the cost of {q_} tickets."
    return STP("st-U8L2-each", 2, q, [("Cost of one ticket (£)", p_, "the cost of one")], ("Cost (£)", q_ * p_), f"s[0]*{q_}",
        "There's no whole-number scale factor, so find the constant: the cost of one ticket.", f"£{n * p_} ÷ {n} = £{p_}. £{p_} × {q_} = £{q_ * p_}.")
def s_U8L2_eggs():
    e = rng.randint(2, 4); g = rng.choice([100, 150, 200, 250]); m = rng.randint(3, 8); F = g * m
    q = f"A recipe uses {e} eggs for every {g} g of flour. How many eggs are needed for {F / 1000:g} kg of flour?" if F % 1000 == 0 or F > 1000 and F % 500 == 0 else f"A recipe uses {e} eggs for every {g} g of flour. How many eggs are needed for {F} g of flour?"
    return STP("st-U8L2-eggs", 2, q, [(f"Lots of {g} g", m, "the scale factor")], ("Eggs", e * m), f"s[0]*{e}",
        f"How many lots of {g} g are there? Use that many lots of {e} eggs.", f"{F} ÷ {g} = {m}. {e} × {m} = {e * m} eggs.")
STEPS2.update({"U8-L2": [(s_U8L2_conv, "medium"), (s_U8L2_each, "medium"), (s_U8L2_eggs, "hard")]})
GENS2.update({"U8-L2": [(j_U8L2_sf, "medium")]})

# ---- Unit 8 Lesson 3 ----
def s_U8L3_beyond():
    A, B, u1, u2 = rng.choice([(50, 80, "miles", "km"), (50, 60, "pounds", "euros"), (40, 50, "pounds", "dollars"), (20, 30, "litres", "pounds")]); m = rng.randint(3, 12)
    q = f"A conversion graph is a straight line through (0, 0) and ({A}, {B}), with {u1} across and {u2} up. Convert {A * m} {u1} to {u2}."
    return STP("st-U8L3-beyond", 2, q, [("Scale factor", m, "the scale factor")], (u2.capitalize(), B * m), f"s[0]*{B}",
        "The value is off the graph. Use the point you know and a scale factor.", f"{A * m} ÷ {A} = {m}. {B} × {m} = {B * m}.")
def j_U8L3_origin():
    k = rng.randint(2, 6); c = rng.choice([0, 0, 2, 3, 4, 5]); x1 = rng.randint(1, 3); x2 = x1 + rng.randint(2, 4); who = rng.choice(NAMES)
    y1, y2 = k * x1 + c, k * x2 + c; yes = c == 0
    q = f"A straight line goes through ({x1}, {y1}) and ({x2}, {y2}). {who} says it shows direct proportion. Is {who} right? Give the value of y where the line meets the y-axis."
    if c != 0 and c in nums_in(q): return None
    return J("j-U8L3-origin", 1, q, yes, "y where it meets the y-axis", c, f"Gradient {k}: going back {x1} from ({x1}, {y1}) gives y = {c}. {'It goes through (0, 0)' if yes else 'It misses (0, 0)'}, so {who} is {'right' if yes else 'wrong'}.", "Direct proportion must go through (0, 0). Where does this line meet the y-axis?")
STEPS2.update({"U8-L3": [(s_U8L3_beyond, "medium")]})
GENS2.update({"U8-L3": [(j_U8L3_origin, "hard")]})

# ---- Unit 8 Lesson 4 ----
def s_U8L4_back():
    k = rng.choice([2.5, 1.5, 4, 6, 3.5]); a = 2 * rng.randint(1, 3); c = 2 * rng.randint(4, 12)
    q = f"A direct proportion line goes through (0, 0) and ({a}, {k * a:g}). Find x when y = {k * c:g}."
    return STP("st-U8L4-back", 1, q, [("Gradient", k, "the gradient")], ("x", c), f"{k * c}/s[0]",
        "Find the gradient: rise ÷ run. Then divide the y value by it.", f"{k * a:g} ÷ {a} = {k:g}. {k * c:g} ÷ {k:g} = {c}.")
def j_U8L4_recip():
    a, b, u1, u2 = rng.choice([(5, 8, "miles", "km"), (4, 5, "pounds", "euros"), (2, 5, "inches", "cm")]); N = b * rng.randint(3, 12); yes = rng.random() < 0.45; who = rng.choice(NAMES)
    k = b / a; claim = f"{a / b:g}" if yes else f"{k:g}"
    q = f"{a} {u1} = {b} {u2}, so {u2} = {k:g} × {u1}. {who} says that to change {u2} to {u1} you multiply by {claim}. Is {who} right? Give {N} {u2} in {u1}."
    ans = N * a / b
    if ans in nums_in(q): return None
    return J("j-U8L4-recip", 2, q, yes, u1.capitalize(), ans, f"Going back needs the reciprocal, {a}/{b} = {a / b:g}. {who} is {'right' if yes else 'wrong'}. {N} × {a / b:g} = {ans:g}.", "From b back to a, multiply by the reciprocal of the constant.")
STEPS2.update({"U8-L4": [(s_U8L4_back, "medium")]})
GENS2.update({"U8-L4": [(j_U8L4_recip, "medium")]})

# ---- Unit 8 Lesson 5 ----
def _gbp(p): return f"{p // 100}" if p % 100 == 0 else f"{p / 100:.2f}"
def s_U8L5_unit():
    it = rng.choice(["notebooks", "cakes", "tickets", "pens", "bottles"]); n = rng.randint(3, 8); p = 10 * rng.randint(3, 18); m = rng.randint(4, 15)
    while m % n == 0 or n % m == 0: m = rng.randint(4, 15)
    q = f"{n} {it} cost £{_gbp(n * p)}. Find the cost of {m} {it}."
    return STP("st-U8L5-unit", 1, q, [("Cost of 1 (£)", p / 100, f"the cost of one")], ("Cost (£)", m * p / 100), f"{m}*s[0]",
        "Divide to find the cost of 1. Then multiply.", f"£{_gbp(n * p)} ÷ {n} = £{_gbp(p)}. × {m} = £{_gbp(m * p)}.")
def s_U8L5_frac():
    x, y = rng.choice([(2, 3), (4, 5), (2, 5), (4, 7), (5, 8), (4, 3)]); g = rng.randint(2, 4); a, b = x * g, y * g; pk = rng.choice([4, 6, 8, 10, 12])
    W = a * pk
    q = f"A recipe for {a} people uses {W} g of pasta. Use a single fraction to find how much pasta is needed for {b} people."
    return STP("st-U8L5-frac", 2, q, [("Scale factor", y / x, "the single fraction")], ("Pasta (g)", b * pk), f"{W}*s[0]",
        "The scale factor from a to b is b/a. Simplify it.", f"{b}/{a} = {y}/{x}. {W} × {y}/{x} = {b * pk} g.")
def j_U8L5_best():
    a = rng.randint(3, 8); b = rng.randint(4, 12)
    while b % a == 0 or a % b == 0: b = rng.randint(4, 12)
    pa, pb = 5 * rng.randint(10, 30), 5 * rng.randint(10, 30)
    while pa == pb: pb = 5 * rng.randint(10, 30)
    who = rng.choice(NAMES); say = rng.choice(["A", "B"]); best = "A" if pa < pb else "B"; yes = say == best
    q = f"Pack A has {a} cans for £{_gbp(a * pa)}. Pack B has {b} cans for £{_gbp(b * pb)}. {who} says pack {say} is better value. Is {who} right? Give the cost of one can in the better pack."
    v = min(pa, pb) / 100
    if v in nums_in(q): return None
    return J("j-U8L5-best", 1, q, yes, "One can (£)", v, f"A: £{_gbp(pa)} a can. B: £{_gbp(pb)} a can. {best} is better value, so {who} is {'right' if yes else 'wrong'}.", "Find the cost of one can in each pack.")
STEPS2.update({"U8-L5": [(s_U8L5_unit, "medium"), (s_U8L5_frac, "hard")]})
GENS2.update({"U8-L5": [(j_U8L5_best, "medium")]})

# ---- Unit 8 Lesson 6 ----
def _d(x): x = round(x, 3); return f"{int(x)}" if float(x).is_integer() else f"{x}"
def s_U8L6_chain():
    k1, k2, c1, c2, c3 = rng.choice([(1.2, 1.5, "£", "€", "zloty"), (1.25, 1.2, "£", "€", "francs"), (1.5, 1.2, "£", "€", "lira")]); P = 20 * rng.randint(1, 5)
    q = f"£1 = €{k1:.2f} and €1 = {k2:.2f} {c3}. How many {c3} is £{P}?"
    return STP("st-U8L6-chain", 1, q, [("Euros", round(P * k1, 3), "the amount in euros")], (c3.capitalize(), round(P * k1 * k2, 3)), f"{k2}*s[0]",
        "Change to euros first, then to the next currency.", f"£{P} × {k1} = €{_d(P * k1)}. × {k2} = {_d(P * k1 * k2)} {c3}.")
def s_U8L6_back():
    k, rk, step = rng.choice([(1.25, 0.8, 4), (2.5, 0.4, 2), (1.6, 0.625, 5), (0.8, 1.25, 5), (0.4, 2.5, 5)]); x = step * rng.randint(2, 9)
    q = f"y = {k}x. Find x when y = {_d(k * x)}."
    return STP("st-U8L6-back", 2, q, [("Reciprocal of " + str(k), rk, "the reciprocal of the constant")], ("x", x), f"{_d(k * x)}*s[0]",
        "Write the constant as a fraction and flip it. Multiply y by it.", f"1 ÷ {k} = {rk}. {_d(k * x)} × {rk} = {x}.")
def j_U8L6_k():
    x, k = rng.choice([(2.5, 4), (1.5, 6), (0.5, 7), (1.25, 4), (4, 1.5), (5, 2.5), (2, 3.5), (8, 1.25)]); y = round(x * k, 3); X = round(x * rng.randint(2, 4), 3); who = rng.choice(NAMES); yes = rng.random() < 0.45
    claim = k if yes else round(x / y, 3)
    q = f"y is directly proportional to x. When x = {_d(x)}, y = {_d(y)}. {who} says the constant of proportionality is {_d(claim)}. Is {who} right? Find y when x = {_d(X)}."
    v = round(X * k, 3)
    if v in nums_in(q): return None
    return J("j-U8L6-k", 1, q, yes, "y", v, f"k = y ÷ x = {_d(y)} ÷ {_d(x)} = {_d(k)}. {who} is {'right' if yes else 'wrong'}. {_d(X)} × {_d(k)} = {_d(v)}.", "k = y ÷ x, not x ÷ y.")
STEPS2.update({"U8-L6": [(s_U8L6_chain, "medium"), (s_U8L6_back, "hard")]})
GENS2.update({"U8-L6": [(j_U8L6_k, "medium")]})

# ---- Unit 8 Lesson 7 ----
def _facs(k): return [i for i in range(2, k) if k % i == 0]
def s_U8L7_prod():
    k = rng.choice([24, 36, 48, 60, 72]); a, b = rng.sample(_facs(k), 2)
    q = f"x = {a} goes with y = {k // a}. x and y are in inverse proportion. Find y when x = {b}."
    return STP("st-U8L7-prod", 1, q, [("x × y", k, "the product")], ("y", k // b), f"s[0]/{b}",
        "Multiply the pair you know. Divide by the new x.", f"{a} × {k // a} = {k}. {k} ÷ {b} = {k // b}.")
def s_U8L7_both():
    a, b, y = rng.choice([(4, 6, 12), (2, 6, 9), (4, 12, 6), (6, 9, 12), (2, 8, 8), (3, 12, 8), (5, 10, 6)])
    q = f"x = {a} goes with y = {y}. Find y when x = {b} if x and y are in inverse proportion."
    return STP("st-U8L7-both", 1, q, [("x × y", a * y, "the product")], ("y", round(a * y / b, 3)), f"s[0]/{b}",
        "Inverse: x × y stays the same.", f"{a} × {y} = {a * y}. {a * y} ÷ {b} = {round(a * y / b, 3):g}.")
def j_U8L7_kind():
    who = rng.choice(NAMES); k = rng.choice([12, 24, 36]); inv = rng.random() < 0.5
    k = rng.choice([24, 36, 48, 60]); xs = [2, 3, 4]
    if inv: ys = [k // 2, k // 3, k // 4]
    else:
        m = rng.randint(2, 4); ys = [6 + 2 * m, 6 + m, 6]
    yes = not inv
    q = f"x is {', '.join(map(str, xs))}. y is {', '.join(map(str, ys))}. {who} says this is not inverse proportion. Is {who} right? Give x × y for the last pair."
    v = xs[2] * ys[2]
    if v in nums_in(q): return None
    return J("j-U8L7-kind", 2, q, yes, "x × y", v, f"Products: {', '.join(str(a * b) for a, b in zip(xs, ys))}. {'They are all the same, so it is inverse' if inv else 'They change, so it is not inverse'}. {who} is {'right' if yes else 'wrong'}.", "Multiply each pair. Inverse means they are all the same.")
STEPS2.update({"U8-L7": [(s_U8L7_prod, "medium"), (s_U8L7_both, "medium")]})
GENS2.update({"U8-L7": [(j_U8L7_kind, "medium")]})

# ---- Unit 8 Lesson 8 ----
def s_U8L8_workers():
    w, u, wu = rng.choice([("builders", "days", "builder-days"), ("painters", "hours", "painter-hours"), ("cleaners", "hours", "cleaner-hours")])
    k = rng.choice([24, 36, 48, 60, 72]); a, b = rng.sample([f for f in _facs(k) if f <= 12], 2)
    q = f"{a} {w} take {k // a} {u} to finish a job. How long would {b} {w} take?"
    return STP("st-U8L8-workers", 1, q, [(wu.capitalize(), k, "the total work")], (u.capitalize(), k // b), f"s[0]/{b}",
        "Workers × time is the total work. Divide it by the new number of workers.", f"{a} × {k // a} = {k} {wu}. {k} ÷ {b} = {k // b} {u}.")
def s_U8L8_speed():
    D = rng.choice([60, 120, 180, 240]); sp = [x for x in _facs(D) if 20 <= x <= 120]; a, b = rng.sample(sp, 2)
    q = f"A journey takes {D // a} hours at {a} km/h. How long does it take at {b} km/h?"
    return STP("st-U8L8-speed", 1, q, [("Distance (km)", D, "the distance")], ("Hours", round(D / b, 3)), f"s[0]/{b}",
        "Distance = speed × time. Then time = distance ÷ new speed.", f"{a} × {D // a} = {D} km. {D} ÷ {b} = {round(D / b, 3):g} hours.")
def s_U8L8_sf():
    a, b = rng.choice([(6, 4), (9, 6), (4, 10), (10, 4), (4, 5), (5, 4), (8, 10), (10, 8)]); T = b * rng.randint(1, 4)  # a/b terminates, so a typed decimal is exact
    q = f"{a} workers take {T} days to finish a job. How long would {b} workers take?"
    return STP("st-U8L8-sf", 2, q, [("Days are multiplied by", a / b, "the reciprocal of the scale factor")], ("Days", a * T // b), f"{T}*s[0]",
        "Workers × b/a, so days × a/b.", f"Workers × {b}/{a}, so days × {a}/{b}: {T} × {a}/{b} = {a * T // b}.")
def j_U8L8_sf():
    a, b = rng.choice([(4, 6), (6, 9), (4, 10), (6, 8), (10, 4)]); T = b * rng.randint(2, 4); who = rng.choice(NAMES); yes = rng.random() < 0.45
    claim = f"{a}/{b}" if yes else f"{b}/{a}"
    q = f"{a} workers take {T} days. {who} says that for {b} workers you multiply the days by {claim}. Is {who} right? How many days do {b} workers take?"
    v = a * T // b
    if v in nums_in(q): return None
    return J("j-U8L8-sf", 2, q, yes, "Days", v, f"Workers × {b}/{a}, so days × the reciprocal, {a}/{b}. {who} is {'right' if yes else 'wrong'}. {T} × {a}/{b} = {v}.", "In inverse proportion, use the reciprocal of the scale factor.")
STEPS2.update({"U8-L8": [(s_U8L8_workers, "medium"), (s_U8L8_speed, "medium"), (s_U8L8_sf, "hard")]})
GENS2.update({"U8-L8": [(j_U8L8_sf, "hard")]})

# ---- Unit 8 Lesson 9 ----
def s_U8L9_dir():
    k = rng.choice([1.5, 2.5, 3.5, 4.5]); a = rng.choice([2, 4]); X = rng.choice([6, 10, 12, 14])
    q = f"y is directly proportional to x. y = {_d(k * a)} when x = {a}. Find y when x = {X}."
    return STP("st-U8L9-dir", 2, q, [("k", k, "the constant")], ("y", round(k * X, 3)), f"s[0]*{X}",
        "Direct: k = y ÷ x. Then y = k × x.", f"k = {_d(k * a)} ÷ {a} = {k}. y = {k} × {X} = {_d(k * X)}.")
def s_U8L9_inv():
    k = rng.choice([24, 36, 48, 60, 72]); a, X = rng.sample([f for f in _facs(k) if f <= 12], 2)
    q = f"y is inversely proportional to x. y = {k // a} when x = {a}. Find y when x = {X}."
    return STP("st-U8L9-inv", 2, q, [("k", k, "the constant")], ("y", k // X), f"s[0]/{X}",
        "Inverse: k = x × y. Then y = k ÷ x.", f"k = {a} × {k // a} = {k}. y = {k} ÷ {X} = {k // X}.")
def j_U8L9_type():
    who = rng.choice(NAMES); kind = rng.choice(["dir", "inv"]); X = 12
    if kind == "dir":
        k = rng.choice([1.5, 2.5, 3]); xs = [2, 4, 6]; ys = [_d(k * x) for x in xs]; v = round(k * X, 3)
    else:
        k = rng.choice([24, 36, 48]); xs = [2, 3, 4]; ys = [str(k // x) for x in xs]; v = round(k / X, 3)
    say = rng.choice(["direct", "inverse"]); yes = say == ("direct" if kind == "dir" else "inverse")
    q = f"x is {', '.join(map(str, xs))}. y is {', '.join(ys)}. {who} says this is {say} proportion. Is {who} right? Find y when x = {X}."
    if v in nums_in(q): return None
    return J("j-U8L9-type", 1, q, yes, "y", v, f"{'y ÷ x' if kind == 'dir' else 'x × y'} is {_d(k)} every time, so it is {'direct' if kind == 'dir' else 'inverse'}. {who} is {'right' if yes else 'wrong'}. y = {_d(v)}.", "Test y ÷ x and x × y.")
STEPS2.update({"U8-L9": [(s_U8L9_dir, "medium"), (s_U8L9_inv, "medium")]})
GENS2.update({"U8-L9": [(j_U8L9_type, "hard")]})

# ---- Unit 8 Lesson 10 ----
def s_U8L10_back():
    x0, y0, Y = rng.choice([(4, 7.5, 2.5), (2.5, 8, 4), (5, 4.8, 3), (1.5, 12, 2.5), (8, 2.5, 4), (2.5, 12, 5)]); k = round(x0 * y0, 3)
    q = f"The graph of xy = k goes through ({_d(x0)}, {_d(y0)}). Find x when y = {_d(Y)}."
    return STP("st-U8L10-back", 2, q, [("k", k, "the constant")], ("x", round(k / Y, 3)), f"s[0]/{Y}",
        "k = x × y at the point. Then x = k ÷ y.", f"k = {_d(x0)} × {_d(y0)} = {_d(k)}. x = {_d(k)} ÷ {_d(Y)} = {_d(k / Y)}.")
def j_U8L10_eq():
    who = rng.choice(NAMES); c = rng.choice([2, 3, 4, 5]); kind = rng.choice(["xc", "cx"])
    if kind == "xc": eq = f"y = x/{c}"; truth = "direct"; X = c * rng.randint(3, 9); v = X // c
    else: k = c * rng.choice([6, 12]); eq = f"y = {k}/x"; truth = "inverse"; X = rng.choice([f for f in _facs(k) if f <= 12]); v = k // X
    say = rng.choice(["direct", "inverse"]); yes = say == truth
    q = f"{who} says {eq} shows {say} proportion. Is {who} right? Find y when x = {X}."
    if v in nums_in(q): return None
    return J("j-U8L10-eq", 2, q, yes, "y", v, f"{eq} {'is y = (1/' + str(c) + ')x, so it is direct' if kind == 'xc' else 'is xy = k, so it is inverse'}. {who} is {'right' if yes else 'wrong'}. y = {v}.", "y = kx is direct, even if k is a fraction. xy = k is inverse.")
STEPS2.update({"U8-L10": [(s_U8L10_back, "hard")]})
GENS2.update({"U8-L10": [(j_U8L10_eq, "medium")]})

# ---- Unit 8 Lesson 11 ----
def s_U8L11_min():
    D, M = rng.choice([(20, 30), (15, 20), (6, 15), (10, 15), (12, 20), (9, 45), (5, 12), (14, 20)])
    q = f"A bus travels {D} km in {M} minutes. What is its speed in km/h?"
    h = round(M / 60, 3)
    if not float(h * 1000).is_integer() or abs(h * 60 - M) > 1e-9: return None
    return STP("st-U8L11-min", 2, q, [("Time in hours", h, "the time in hours")], ("Speed (km/h)", D * 60 // M), f"{D}/s[0]",
        "Change the minutes to hours (÷ 60). Then speed = distance ÷ time.", f"{M} ÷ 60 = {_d(h)} hours. {D} ÷ {_d(h)} = {D * 60 // M} km/h.")
def j_U8L11_bus():
    D, M, M2 = rng.choice([(20, 30, 45), (15, 20, 40), (10, 15, 45), (12, 20, 30), (6, 15, 30)]); S = D * 60 // M; who = rng.choice(NAMES); yes = rng.random() < 0.45
    claim = S if yes else round(D / M, 2)
    q = f"A bus travels {D} km in {M} minutes. {who} says its speed is {_d(claim)} km/h. Is {who} right? How far does the bus go in {M2} minutes at the same speed?"
    v = round(S * M2 / 60, 3)
    if v in nums_in(q): return None
    return J("j-U8L11-bus", 2, q, yes, "Distance (km)", v, f"{M} minutes = {_d(M / 60)} hours, so the speed is {D} ÷ {_d(M / 60)} = {S} km/h. {who} is {'right' if yes else 'wrong'}. {S} × {_d(M2 / 60)} = {_d(v)} km.", "Change the minutes to hours before dividing.")
STEPS2.update({"U8-L11": [(s_U8L11_min, "medium")]})
GENS2.update({"U8-L11": [(j_U8L11_bus, "hard")]})

# ---- Unit 8 Lesson 12 ----
def s_U8L12_time():
    p, rm = rng.choice([(25, 0.8), (100, 0.5), (60, 0.625), (-20, 1.25), (-50, 2)]); T = rng.choice([2, 4, 8])
    word = f"goes up by {p}%" if p > 0 else f"goes down by {-p}%"
    q = f"A journey takes {T} hours. The speed {word} for the same distance. What is the new time, in hours?"
    return STP("st-U8L12-time", 2, q, [("Time multiplier", rm, "the reciprocal multiplier")], ("Hours", round(T * rm, 3)), f"{T}*s[0]",
        "Speed multiplier, then its reciprocal for the time.", f"Speed × {_d(1 + p / 100)}, so time × {_d(rm)}. {T} × {_d(rm)} = {_d(T * rm)} hours.")
def s_U8L12_dir():
    s = rng.choice([40, 50, 60]); h = rng.choice([2, 3]); p = rng.choice([10, 20, 25, 30])
    q = f"A car drives at {s} km/h for {h} hours. For the same time, its speed goes up by {p}%. How far does it go now?"
    return STP("st-U8L12-dir", 1, q, [("Old distance (km)", s * h, "the old distance")], ("New distance (km)", round(s * h * (1 + p / 100), 3)), f"s[0]*{1 + p / 100}",
        "Old distance, then the same multiplier as the speed.", f"{s} × {h} = {s * h} km. × {_d(1 + p / 100)} = {_d(s * h * (1 + p / 100))} km.")
def j_U8L12_pct():
    p, q2 = rng.choice([(25, 20), (100, 50), (60, 37.5), (150, 60)]); who = rng.choice(NAMES); yes = rng.random() < 0.45; T = rng.choice([4, 8])
    claim = q2 if yes else p
    q = f"A journey takes {T} hours. {who} says that if the speed goes up by {p}% for the same distance, the time goes down by {_d(claim)}%. Is {who} right? Find the new time, in hours."
    v = round(T * (1 - q2 / 100), 3)
    if v in nums_in(q): return None
    return J("j-U8L12-pct", 2, q, yes, "Hours", v, f"Time × 1/{_d(1 + p / 100)} = × {_d(1 - q2 / 100)}: down {_d(q2)}%. {who} is {'right' if yes else 'wrong'}. {T} × {_d(1 - q2 / 100)} = {_d(v)}.", "In inverse proportion, use the reciprocal multiplier.")
STEPS2.update({"U8-L12": [(s_U8L12_time, "hard"), (s_U8L12_dir, "medium")]})
GENS2.update({"U8-L12": [(j_U8L12_pct, "hard")]})

# ---- Unit 9 Lesson 1 ----
_U9DATA = [("favourite colour", 0), ("eye colour", 0), ("type of pet", 0), ("favourite subject", 0), ("month of birth", 0), ("car make", 0),
  ("number of pets", 1), ("goals scored", 1), ("number of siblings", 1), ("shoe size", 1), ("cars in a car park", 1), ("pages in a book", 1),
  ("height", 2), ("mass of an apple", 2), ("time to run 100 metres", 2), ("temperature", 2), ("length of a leaf", 2), ("time on homework", 2)]
_U9T = ["qualitative", "discrete", "continuous"]
def _pm(p): return f"£{p // 100}.{p % 100:02d}"
def e_U9L1_values():
    a = rng.randint(2, 6); b = a + rng.randint(2, 4)
    q = f"Shoe sizes go up in half sizes. How many different shoe sizes are there from size {a} to size {b}, counting both?"
    return {"s": "nb-U9L1-values", "lo": 1, "q": q, "p": [{"t": "num", "v": 2 * (b - a) + 1, "l": "Sizes"}], "a": f"Two sizes for each whole size from {a} to {b - 1}, plus size {b}: {2 * (b - a) + 1}.", "h": "List them: 3, 3.5, 4, …", "mk": "all", "m": 1, "ao": "F", "wd": 1}
def e_U9L1_whichbox():
    w = rng.choice([5, 10]); n = 4; val = rng.randint(w, n * w - 1); box = val // w + 1
    boxes = ", ".join(f"{i * w}–{i * w + w - 1}" for i in range(n))
    q = f"The answer boxes for a question are {boxes}. Counting from the first box, which box does {val} go in? Give the box number."
    if box in nums_in(q): return None
    return {"s": "nb-U9L1-whichbox", "lo": 2, "q": q, "p": [{"t": "num", "v": box, "l": "Box number"}], "a": f"{val} is between {(box - 1) * w} and {box * w - 1}: box {box}.", "h": "Find the box whose ends are either side of the value.", "mk": "all", "m": 1, "ao": "F", "wd": 0}
def e_U9L1_missing():
    s0 = rng.randint(1, 2); w = rng.choice([2, 3])
    boxes = ", ".join(f"{s0 + i * w}–{s0 + i * w + w - 1}" for i in range(3)) + f" and {s0 + 3 * w} or more"
    q = f"The answer boxes for 'How many cousins do you have?' are {boxes}. Which number of cousins has no box?"
    return {"s": "nb-U9L1-missing", "lo": 2, "q": q, "p": [{"t": "num", "v": 0, "l": "Cousins"}], "a": "0: nobody with no cousins has a box to tick.", "h": "What is the smallest possible answer?", "mk": "all", "m": 1, "ao": "F", "wd": 1}
def m_U9L1_lead():
    L = ["Don't you agree school starts too early?", "Isn't chocolate the best snack?", "Wouldn't a longer lunch be better?", "Don't you think homework is pointless?", "Isn't football more fun than tennis?"]
    F = ["How many hours did you sleep last night?", "What is your favourite subject?", "How many books did you read last month?", "Which country were you born in?", "How long is your journey to school?"]
    k = rng.randint(1, 3); qs = rng.sample(L, k) + rng.sample(F, 5 - k); rng.shuffle(qs)
    q = "How many of these survey questions are leading? " + " ".join(f"'{x}'" for x in qs)
    return {"s": "nb-U9L1-lead", "lo": 2, "q": q, "p": [{"t": "num", "v": k, "l": "Leading"}], "a": f"{k}: " + " ".join(f"'{x}'" for x in qs if x in L), "h": "Does the question push you towards one answer?", "mk": "all", "m": 1, "ao": "R", "wd": 1}
def s_U9L1_money():
    a = rng.randint(150, 480); b = a + rng.choice([15, 20, 25, 30, 35])
    q = f"Money is discrete: it goes up in whole pence. How many different amounts of money are there from {_pm(a)} to {_pm(b)}, counting both?"
    return STP("st-U9L1-money", 1, q, [("Pence between them", b - a, "the difference in pence")], ("Amounts", b - a + 1), "s[0]+1",
        "Count the pence from one amount to the other, and include both ends.", f"{b - a} pence apart, plus 1 for the first amount: {b - a + 1}.", ao="R")
def s_U9L1_boxwidth():
    w = rng.choice([4, 5, 6]); n = rng.randint(5, 7); top = n * w - 1; val = rng.randint(w, top - 1); box = val // w + 1
    q = f"Equal answer boxes start 0–{w - 1}, {w}–{2 * w - 1} and carry on in the same way up to {top}. Which box does {val} go in?"
    if box in nums_in(q): return None
    return STP("st-U9L1-boxwidth", 2, q, [("Values in each box", w, "how many values one box holds")], ("Box number", box), f"Math.floor({val}/s[0])+1",
        "How many values does each box hold? Then count boxes up to the value.", f"Each box holds {w} values. {val} ÷ {w} = {val // w} remainder {val % w}, so box {box}.")
def s_U9L1_shoes():
    a = rng.randint(3, 5); b = a + rng.randint(5, 8); k = rng.randint(3, 6); n = 2 * (b - a) + 1
    q = f"A shop sells every shoe size from {a} to {b}, including half sizes, and keeps {k} pairs of each size. How many pairs does it keep?"
    return STP("st-U9L1-shoes", 1, q, [("Number of sizes", n, "the number of sizes")], ("Pairs", n * k), f"s[0]*{k}",
        "Shoe sizes are discrete: count the sizes, half sizes included.", f"{b - a} whole steps, each with a half size, plus 1: {n} sizes. {n} × {k} = {n * k} pairs.", ao="R")
def j_U9L1_time():
    who = rng.choice(NAMES)
    if rng.random() < 0.5:
        h = rng.randint(1, 3); m = rng.choice([15, 45])
        q = f"{who} says 'How long do you spend on homework each week?' gives discrete data. Is {who} right? One student spends {h} hours {m} minutes. Write this time in hours as a decimal."
        return J("j-U9L1-time", 2, q, False, "Hours", h + m / 60, f"Time is measured, so the data is continuous. {who} is wrong. {m} minutes = {m / 60:g} hours, so {h + m / 60:g} hours.", "Is time counted or measured?")
    h = rng.randint(1, 2); m = rng.randint(5, 50)
    q = f"{who} says 'How long is your journey to school?' gives continuous data. Is {who} right? One journey takes {h} hour {m} minutes. How many minutes is that?"
    return J("j-U9L1-time", 2, q, True, "Minutes", 60 * h + m, f"Time is measured, so the data is continuous. {who} is right. {h} × 60 + {m} = {60 * h + m} minutes.", "Is time counted or measured?")
def j_U9L1_boxes():
    w = rng.choice([5, 6]); who = rng.choice(NAMES); yes = rng.random() < 0.45
    ends = [(i * w, i * w + w - 1) for i in range(3)]; last = f"{3 * w} or more" if yes else f"{3 * w}–{4 * w - 1}"
    boxes = ", ".join(f"{a}–{b}" for a, b in ends) + f" and {last}"
    val = rng.randint(w, 3 * w - 1); box = val // w + 1
    q = f"The answer boxes for 'How many texts did you send today?' are {boxes}. {who} says every possible answer has a box. Is {who} right? Counting the boxes from the first one, which box does {val} texts go in? Give the box number."
    return J("j-U9L1-boxes", 2, q, yes, "Box number", box, f"{'The last box has no end, so every answer fits' if yes else f'Nothing above {4 * w - 1} has a box'}: {who} is {'right' if yes else 'wrong'}. {val} is in box {box}.", "Check the smallest and the largest possible answers.")
def j_U9L1_cont():
    who = rng.choice(NAMES)
    if rng.random() < 0.5:
        a = rng.randint(10, 14); b = a + rng.randint(5, 9)
        q = f"A coach records 100 m times to the nearest second, such as {a} s and {a + 1} s. {who} says this makes the times discrete data. Is {who} right? How many different recorded times are there from {a} s to {b} s, counting both?"
        return J("j-U9L1-cont", 1, q, False, "Times", b - a + 1, f"Time is measured, so it is continuous: rounding doesn't change that. {who} is wrong. {b} − {a} + 1 = {b - a + 1}.", "Is time counted or measured?")
    a = rng.randint(0, 2); b = a + rng.randint(5, 9)
    q = f"A team records the goals it scores in each match. {who} says this is discrete data. Is {who} right? How many different numbers of goals are there from {a} to {b}, counting both?"
    return J("j-U9L1-cont", 1, q, True, "Values", b - a + 1, f"Goals are counted, so the data is discrete. {who} is right. {b} − {a} + 1 = {b - a + 1}.", "Is it counted or measured?")
def x_U9_survey():
    n = rng.choice([40, 60, 80, 120]); pc = rng.choice([10, 25, 20]); f = rng.choice([(1, 4), (2, 5), (3, 8), (1, 2)])
    if (n * f[0]) % f[1] or (n * pc) % 100: return None
    a = n * pc // 100; b = n * f[0] // f[1]; c = n - a - b
    if c <= 0: return None
    q = f"{n} people answer 'How many pets do you have?'. {pc}% have no pets and {f[0]}/{f[1]} have one pet. How many people have two or more pets?"
    return STP("xt-U9-survey", 1, q, [("No pets", a, "the number with no pets"), ("One pet", b, "the number with one pet")], ("Two or more", c), f"{n}-s[0]-s[1]",
        "Find each group as a number of people first.", f"{pc}% of {n} = {a}. {f[0]}/{f[1]} of {n} = {b}. {n} − {a} − {b} = {c}.", ao="P", xt=1, needs=["U9-L1"])
STEPS2.update({"U9-L1": [(e_U9L1_values, "easy"), (e_U9L1_whichbox, "easy"), (e_U9L1_missing, "easy"), (m_U9L1_lead, "medium"), (s_U9L1_money, "medium"), (s_U9L1_boxwidth, "medium"), (s_U9L1_shoes, "hard")]})
GENS2.update({"U9-L1": [(j_U9L1_boxes, "medium"), (j_U9L1_time, "medium"), (j_U9L1_cont, "hard")]})

# ---- Unit 9 Lesson 2 ----
def s_U9L2_missing():
    T = rng.choice([30, 40, 50]); a = rng.randint(7, 16); b = rng.randint(6, 14); c = T - a - b
    if c < 3: return None
    g = lambda n: f"{n // 5} gate{'s' if n // 5 != 1 else ''} and {n % 5} single mark{'s' if n % 5 != 1 else ''}"
    q = f"{T} people were asked about their pets. The tally for cat has {g(a)}. The tally for dog has {g(b)}. Everyone else chose fish. How many chose fish?"
    return STP("st-U9L2-missing", 1, q, [("Cat", a, "the frequency for cat"), ("Dog", b, "the frequency for dog")], ("Fish", c), f"{T}-s[0]-s[1]",
        "Each gate is 5. Then subtract both from the total.", f"Cat {a}, dog {b}. {T} − {a} − {b} = {c}.")
def s_U9L2_grouppct():
    while True:
        F = [rng.randint(2, 8), rng.randint(4, 12), rng.randint(2, 10), rng.randint(1, 6)]; T = sum(F)
        if (sum(F[2:]) * 100) % T == 0: break
    q = f"Times: 0–9 minutes {F[0]}, 10–19 minutes {F[1]}, 20–29 minutes {F[2]}, 30–39 minutes {F[3]}. What percentage took 20 minutes or more?"
    return STP("st-U9L2-grouppct", 2, q, [("Total people", T, "the total"), ("20 minutes or more", sum(F[2:]), "how many took 20 minutes or more")], ("Percentage", sum(F[2:]) * 100 // T), "s[1]/s[0]*100",
        "Add all the groups for the total, then the groups from 20 up.", f"Total {T}. {F[2]} + {F[3]} = {sum(F[2:])}. {sum(F[2:])} ÷ {T} × 100 = {sum(F[2:]) * 100 // T}%.", ao="F")
def j_U9L2_groups():
    who = rng.choice(NAMES); yes = rng.random() < 0.45; w = 10
    vals = rng.sample(range(1, 40), 7)
    if yes: groups = "0–9, 10–19, 20–29 and 30–39"; lo = rng.choice([10, 20]); v = sum(1 for x in vals if lo <= x <= lo + 9); extra = f"How many of these values go in {lo}–{lo + 9}: {', '.join(map(str, vals))}?"
    else:
        vals[:2] = rng.sample([10, 20, 30], 2); rng.shuffle(vals); groups = "0–10, 10–20, 20–30 and 30–40"; v = sum(1 for x in vals if x in (10, 20, 30)); extra = f"How many of these values would go in two groups: {', '.join(map(str, vals))}?"
    q = f"{who} sorts some scores into the groups {groups}, and says every value goes in exactly one group. Is {who} right? {extra}"
    if v == 0 or v in nums_in(q): return None
    return J("j-U9L2-groups", 2, q, yes, "Values", v, f"{'The groups have no gaps or overlaps' if yes else 'The groups overlap at 10, 20 and 30'}, so {who} is {'right' if yes else 'wrong'}. Answer: {v}.", "Check the numbers where two groups meet.")
STEPS2.update({"U9-L2": [(s_U9L2_missing, "medium"), (s_U9L2_grouppct, "hard")]})
GENS2.update({"U9-L2": [(j_U9L2_groups, "medium")]})

# ---- Unit 9 Lesson 3 ----
def s_U9L3_missingbar():
    while True:
        F = [rng.randint(3, 10), rng.randint(5, 14), rng.randint(3, 11)]; T = rng.choice([30, 35, 40, 45, 50])
        if 2 <= T - sum(F) <= 15: break
    q = f"{T} people took a test. The bars for 0–9, 10–19 and 20–29 are {F[0]}, {F[1]} and {F[2]}. How tall should the bar for 30–39 be?"
    return STP("st-U9L3-missingbar", 1, q, [("Three bars together", sum(F), "the total of the three bars")], ("30–39 bar", T - sum(F)), f"{T}-s[0]",
        "Add the bars you know, then subtract from the total.", f"{F[0]} + {F[1]} + {F[2]} = {sum(F)}. {T} − {sum(F)} = {T - sum(F)}.")
def j_U9L3_check():
    who = rng.choice(NAMES); yes = rng.random() < 0.45; G = ["0–9", "10–19", "20–29", "30–39"]
    F = [rng.randint(2, 12) for _ in G]; bars = F[:]
    if not yes: k = rng.randint(0, 3); bars[k] += rng.choice([-2, -1, 1, 2, 3]); bars[k] = max(1, bars[k])
    if bars == F and not yes: return None
    q = f"The tally chart says {', '.join(f'{g}: {f}' for g, f in zip(G, F))}. The bars are {', '.join(map(str, bars))}. {who} says the bar chart matches the tally chart. Is {who} right? What total does the bar chart show?"
    v = sum(bars)
    if v in nums_in(q): return None
    return J("j-U9L3-check", 2, q, yes, "Total shown", v, f"{'Every bar matches' if yes else 'One bar differs from the tally'}, so {who} is {'right' if yes else 'wrong'}. The bars add to {v}.", "Compare every bar with its tally frequency.")
STEPS2.update({"U9-L3": [(s_U9L3_missingbar, "medium")]})
GENS2.update({"U9-L3": [(j_U9L3_check, "medium")]})

# ---- Unit 9 Lesson 4 ----
def s_U9L4_compare():
    while True:
        a = rng.choice([2, 3]); b = rng.choice([4, 5, 8]); TA = a * rng.randint(4, 12); TB = b * rng.randint(4, 15)
        if TB // b > TA // a: break
    A, B = TA // a, TB // b
    q = f"Class A has {TA} students and 1/{a} of them chose football. Class B has {TB} students and 1/{b} of them chose football. How many more students chose football in Class B than in Class A?"
    return STP("st-U9L4-compare", 1, q, [("Class A football", A, f"1/{a} of {TA}"), ("Class B football", B, f"1/{b} of {TB}")], ("How many more", B - A), "s[1]-s[0]",
        "Find each number, then compare the numbers, not the fractions.", f"{TA} ÷ {a} = {A}. {TB} ÷ {b} = {B}. {B} − {A} = {B - A}.")
def j_U9L4_bigger():
    who = rng.choice(NAMES)
    n1, d1 = rng.choice([(1, 2), (1, 3), (2, 5), (3, 4), (3, 8)]); n2, d2 = rng.choice([(1, 4), (1, 5), (1, 6), (1, 8), (1, 10)])
    if n1 / d1 <= n2 / d2: return None
    T1 = d1 * rng.randint(3, 10); T2 = d2 * rng.randint(3, 20); X, Y = T1 * n1 // d1, T2 * n2 // d2
    if X == Y: return None
    yes = X > Y
    q = f"In Class X, {n1}/{d1} of the {T1} students chose tennis. In Class Y, {n2}/{d2} of the {T2} students chose tennis. {who} says: 'A bigger fraction of Class X chose tennis, so more Class X students chose tennis.' Is {who} right? How many Class X students chose tennis?"
    if X in nums_in(q): return None
    return J("j-U9L4-bigger", 1, q, yes, "Class X tennis", X, f"Class X: {X}. Class Y: {Y}. {who} is {'right' if yes else 'wrong'}: compare the numbers, not the fractions.", "Find how many in each class.")
STEPS2.update({"U9-L4": [(s_U9L4_compare, "medium")]})
GENS2.update({"U9-L4": [(j_U9L4_bigger, "medium")]})

# ---- Unit 9 Lesson 5 ----
def s_U9L5_missing():
    n = rng.randint(4, 5); m = rng.randint(8, 16)
    while True:
        K = [rng.randint(m - 6, m + 7) for _ in range(n - 1)]; x = n * m - sum(K)
        if 1 <= x <= 30 and x != m: break
    who = rng.choice(NAMES)
    q = f"{who}'s mean score over {n} tests is {m}. The first {n - 1} scores are {', '.join(map(str, K))}. What was the last score?"
    return STP("st-U9L5-missing", 2, q, [("Total of all the scores", n * m, f"{m} × {n}"), ("Total of the scores you know", sum(K), "add them")], ("Last score", x), "s[0]-s[1]",
        "Mean × how many gives the total.", f"{m} × {n} = {n * m}. {' + '.join(map(str, K))} = {sum(K)}. {n * m} − {sum(K)} = {x}.")
def j_U9L5_zero():
    who = rng.choice(NAMES); n = rng.randint(4, 5)
    while True:
        V = [rng.randint(1, 9) for _ in range(n - 1)] + [0]; rng.shuffle(V); t = sum(V)
        if t % n == 0 and t % (n - 1) == 0 and t // n != t // (n - 1): break
    yes = rng.random() < 0.45; claim = t // n if yes else t // (n - 1)
    q = f"A player scores {', '.join(map(str, V))} goals in {n} matches. {who} says the mean is {claim} goals. Is {who} right? What is the total number of goals?"
    if t in nums_in(q): return None
    return J("j-U9L5-zero", 1, q, yes, "Total goals", t, f"The total is {t}. There are {n} matches, the 0 included, so the mean is {t} ÷ {n} = {t // n}. {who} is {'right' if yes else 'wrong'}.", "Count every match, including the 0.")
STEPS2.update({"U9-L5": [(s_U9L5_missing, "medium")]})
GENS2.update({"U9-L5": [(j_U9L5_zero, "medium")]})

# ---- Unit 9 Lesson 6 ----
def s_U9L6_compare():
    while True:
        a, b = rng.randint(3, 7), rng.randint(3, 7); ma, mb = rng.randint(10, 19), rng.randint(10, 19)
        if a != b and ma != mb and a * ma != b * mb and (ma > mb) != (a * ma > b * mb): break
    A, B = a * ma, b * mb
    q = f"Team A has {a} players with a mean of {ma} points. Team B has {b} players with a mean of {mb} points. How many more points did the team with the bigger total score?"
    return STP("st-U9L6-compare", 1, q, [("Team A total", A, f"{ma} × {a}"), ("Team B total", B, f"{mb} × {b}")], ("How many more", abs(A - B)), "Math.abs(s[0]-s[1])",
        "Compare totals, not means.", f"{ma} × {a} = {A}. {mb} × {b} = {B}. Difference {abs(A - B)}.")
def j_U9L6_couldbe():
    who = rng.choice(NAMES); m = rng.randint(4, 12); yes = rng.random() < 0.45
    a, b = rng.randint(1, 2 * m), rng.randint(1, 2 * m); c = 3 * m - a - b + (0 if yes else rng.choice([-2, -1, 1, 2]))
    if c < 1 or len({a, b, c}) < 2: return None
    q = f"Three numbers have a mean of {m}. {who} says they could be {a}, {b} and {c}. Is {who} right? What must the three numbers add up to?"
    if 3 * m in nums_in(q): return None
    return J("j-U9L6-couldbe", 2, q, yes, "Total", 3 * m, f"They must total {m} × 3 = {3 * m}. {a} + {b} + {c} = {a + b + c}, so {who} is {'right' if yes else 'wrong'}.", "Mean × how many gives the total.")
STEPS2.update({"U9-L6": [(s_U9L6_compare, "medium")]})
GENS2.update({"U9-L6": [(j_U9L6_couldbe, "medium")]})

# ---- Unit 9 Lesson 7 ----
def s_U9L7_groups():
    while True:
        a, b = rng.randint(2, 9), rng.randint(2, 9); ma, mb = rng.randint(5, 20), rng.randint(5, 20)
        if a != b and ma != mb and (a * ma + b * mb) % (a + b) == 0: break
    C = (a * ma + b * mb) // (a + b)
    q = f"Group A has {a} people with a mean score of {ma}. Group B has {b} people with a mean score of {mb}. What is the mean score of all {a + b} people?"
    return STP("st-U9L7-groups", 2, q, [("Group A total", a * ma, f"{ma} × {a}"), ("Group B total", b * mb, f"{mb} × {b}")], ("Mean of everyone", C), f"(s[0]+s[1])/{a + b}",
        "Add the totals, then divide by everyone.", f"{a * ma} + {b * mb} = {a * ma + b * mb}. ÷ {a + b} = {C}.")
def j_U9L7_avg():
    who = rng.choice(NAMES); yes = rng.random() < 0.45
    while True:
        a = rng.randint(2, 9); b = a if yes else rng.randint(2, 9); ma, mb = rng.randint(5, 20), rng.randint(5, 20)
        if ma != mb and (ma + mb) % 2 == 0 and (yes or (a != b and (a * ma + b * mb) % (a + b) == 0)): break
    T = a * ma + b * mb
    q = f"Group A has {a} people with a mean of {ma}. Group B has {b} people with a mean of {mb}. {who} says the mean of everyone is ({ma} + {mb}) ÷ 2 = {(ma + mb) // 2}. Is {who} right? What is the total of everyone's scores?"
    if T in nums_in(q): return None
    return J("j-U9L7-avg", 2, q, yes, "Total", T, f"The total is {a * ma} + {b * mb} = {T}, and {T} ÷ {a + b} = {T / (a + b):g}. {who} is {'right: the groups are the same size' if yes else 'wrong: the groups are different sizes'}.", "Find each group's total.")
STEPS2.update({"U9-L7": [(s_U9L7_groups, "medium")]})
GENS2.update({"U9-L7": [(j_U9L7_avg, "medium")]})

# ---- Unit 9 Lesson 8 ----
def _u9l8_tab():
    while True:
        D = [(v, rng.randint(1, 9)) for v in range(4)]; n = sum(f for _, f in D); t = sum(v * f for v, f in D)
        if (t * 100) % n == 0: return D, n, t
def s_U9L8_mean():
    D, n, t = _u9l8_tab(); m = round(t / n, 2)
    txt = ", ".join(f"{v} goals: {f} matches" for v, f in D)
    q = f"A frequency table shows {txt}. What is the mean number of goals per match?"
    return STP("st-U9L8-mean", 2, q, [("Total number of goals", t, "goals × frequency, then add"), ("Total number of matches", n, "add the frequencies")], ("Mean", m), "s[0]/s[1]",
        "Multiply each value by its frequency, add, then divide by the total frequency.", f"{' + '.join(str(v * f) for v, f in D)} = {t}. {n} matches. {t} ÷ {n} = {m:g}.")
def j_U9L8_rows():
    who = rng.choice(NAMES); yes = rng.random() < 0.45
    D, n, t = _u9l8_tab(); m = round(t / n, 2); wrong = round(t / 4, 2)
    if wrong == m: return None
    claim = m if yes else wrong
    txt = ", ".join(f"{v}: {f}" for v, f in D)
    q = f"Pets: {txt}. {who} says the mean number of pets is {claim:g}. Is {who} right? How many pets are there altogether?"
    if t in nums_in(q): return None
    return J("j-U9L8-rows", 2, q, yes, "Total pets", t, f"There are {t} pets and {n} people, so the mean is {t} ÷ {n} = {m:g}. {who} is {'right' if yes else 'wrong: they divided by the 4 rows'}.", "Multiply each value by its frequency.")
STEPS2.update({"U9-L8": [(s_U9L8_mean, "medium")]})
GENS2.update({"U9-L8": [(j_U9L8_rows, "medium")]})

# ---- Unit 9 Lesson 9 ----
def s_U9L9_median():
    n = rng.choice([6, 8]); a = rng.sample(range(1, 40), n); srt = sorted(a); s2 = srt[n // 2 - 1] + srt[n // 2]
    q = f"Find the median of {', '.join(map(str, a))}."
    return STP("st-U9L9-median", 1, q, [("The smaller middle value", srt[n // 2 - 1], "order the data"), ("The larger middle value", srt[n // 2], "the next one")], ("Median", s2 / 2), "(s[0]+s[1])/2",
        "Order the data, find the middle two, then go halfway.", f"In order: {', '.join(map(str, srt))}. ({srt[n // 2 - 1]} + {srt[n // 2]}) ÷ 2 = {s2 / 2:g}.")
def j_U9L9_typical():
    who = rng.choice(NAMES); yes = rng.random() < 0.45
    a = rng.sample(range(10, 25), 5)
    if not yes: a[4] = max(a) + rng.randint(30, 60)
    if sum(a) % 5: return None
    m = sum(a) // 5; rg = max(a) - min(a)
    if not yes and m <= sorted(a)[3]: return None
    if yes and not (sorted(a)[1] <= m <= sorted(a)[3]): return None
    q = f"The data is {', '.join(map(str, a))}. {who} says the mean, {m}, is a typical value. Is {who} right? What is the range of the data?"
    if rg in nums_in(q): return None
    return J("j-U9L9-typical", 2, q, yes, "Range", rg, f"The range is {max(a)} − {min(a)} = {rg}. {'There is no outlier, so the mean is typical' if yes else f'{max(a)} is an outlier pulling the mean up: the median is more typical'}, so {who} is {'right' if yes else 'wrong'}.", "Look for an outlier.")
STEPS2.update({"U9-L9": [(s_U9L9_median, "medium")]})
GENS2.update({"U9-L9": [(j_U9L9_typical, "medium")]})

# ---- Unit 9 Lesson 10 ----
def s_U9L10_build():
    while True:
        a = rng.randint(1, 10); b = rng.randint(a + 1, 14); c = rng.randint(b + 1, 25)
        if (a + b + c) % 3 == 0: break
    m = (a + b + c) // 3
    q = f"Three numbers have a mean of {m}, a median of {b} and a range of {c - a}. What is the largest number?"
    return STP("st-U9L10-build", 2, q, [("Total of the three", a + b + c, f"{m} × 3"), ("Smallest + largest", a + c, f"total − {b}")], ("Largest", c), f"(s[1]+{c - a})/2",
        "Total, take away the median, then use the range.", f"{m} × 3 = {a + b + c}. {a + b + c} − {b} = {a + c}. The ends are {c - a} apart: {a} and {c}.")
def j_U9L10_range():
    who = rng.choice(NAMES); yes = rng.random() < 0.45; m = rng.randint(5, 20); rg = rng.randint(4, 15); k = rng.randint(2, 5); mult = rng.random() < 0.5
    new_rg = rg * k if mult else rg; wrong = rg if mult else rg + k
    claim = new_rg if yes else wrong; nm = m * k if mult else m + k
    q = f"Some data has a mean of {m} and a range of {rg}. Every value is {'multiplied by ' + str(k) if mult else 'increased by ' + str(k)}. {who} says the new range is {claim}. Is {who} right? What is the new mean?"
    if nm in nums_in(q): return None
    return J("j-U9L10-range", 1, q, yes, "New mean", nm, f"The new mean is {nm}. The new range is {new_rg}: {'multiplying stretches the range' if mult else 'adding moves both ends, so the range stays the same'}. {who} is {'right' if yes else 'wrong'}.", "Adding shifts; multiplying stretches.")
STEPS2.update({"U9-L10": [(s_U9L10_build, "medium")]})
GENS2.update({"U9-L10": [(j_U9L10_range, "medium")]})

# ---- Unit 9 Lesson 11 ----
def _u9l11_med(D):
    a = [v for v, f in D for _ in range(f)]; n = len(a)
    return a[(n - 1) // 2] if n % 2 else (a[n // 2 - 1] + a[n // 2]) / 2
def s_U9L11_median():
    D = [(v, rng.randint(1, 9)) for v in range(1, 5)]; n = sum(f for _, f in D); md = _u9l11_med(D)
    txt = ", ".join(f"score {v}: {f}" for v, f in D)
    q = f"A frequency table shows {txt}. What is the median score?"
    run, c = [], 0
    for _, f in D: c += f; run.append(c)
    return STP("st-U9L11-median", 2, q, [("Total frequency", n, "add the frequencies"), ("Middle position", (n + 1) / 2, "(n + 1) ÷ 2")], ("Median", md), "",
        "Add a running total and find where it reaches the middle position.", f"n = {n}, middle position {(n + 1) / 2:g}. Running total {', '.join(map(str, run))}, so the median is {md:g}.")
def j_U9L11_mode():
    who = rng.choice(NAMES); yes = rng.random() < 0.45
    while True:
        D = [(v, rng.randint(1, 9)) for v in range(5)]; F = [f for _, f in D]
        if F.count(max(F)) == 1 and F.index(max(F)) != max(F) and max(F) > 4: break
    mode = F.index(max(F)); claim = mode if yes else max(F); n = sum(F)
    txt = ", ".join(f"{v} pets: {f}" for v, f in D)
    q = f"A bar chart shows {txt}. {who} says the mode is {claim}. Is {who} right? How many people are in the chart?"
    if n in nums_in(q): return None
    return J("j-U9L11-mode", 1, q, yes, "People", n, f"There are {n} people. The tallest bar is {max(F)} people with {mode} pets, so the mode is {mode}. {who} is {'right' if yes else 'wrong: ' + str(max(F)) + ' is the frequency'}.", "The mode is a value, not a bar height.")
STEPS2.update({"U9-L11": [(s_U9L11_median, "medium")]})
GENS2.update({"U9-L11": [(j_U9L11_mode, "medium")]})

# ---- Unit 9 Lesson 12 ----
def s_U9L12_compare():
    while True:
        a = [rng.randint(6, 9) for _ in range(6)] + [rng.randint(1, 3)]
        srt = sorted(a); md = srt[3]
        if sum(a) % 7 == 0 and md > sum(a) // 7: break
    m = sum(a) // 7
    q = f"Hours of sleep for 7 students: {', '.join(map(str, a))}. How much bigger is the median than the mean?"
    return STP("st-U9L12-compare", 1, q, [("Mean", m, f"{sum(a)} ÷ 7"), ("Median", md, "the middle value in order")], ("How much bigger", md - m), "s[1]-s[0]",
        "Find both averages, then subtract. The small outlier pulls the mean down.", f"Mean {sum(a)} ÷ 7 = {m}. In order: {', '.join(map(str, srt))}, median {md}. {md} − {m} = {md - m}.")
def j_U9L12_consistent():
    who = rng.choice(NAMES); yes = rng.random() < 0.45
    ma, mb = rng.randint(50, 70), rng.randint(50, 70); ra, rb = rng.randint(5, 30), rng.randint(5, 30)
    if ma == mb or ra == rb: return None
    if yes != (ra < rb): ra, rb = rb, ra
    d = abs(ma - mb)
    q = f"Group A: mean {ma}, range {ra}. Group B: mean {mb}, range {rb}. {who} says Group A's scores are more consistent. Is {who} right? By how much is one group's mean bigger than the other's?"
    if d in nums_in(q): return None
    return J("j-U9L12-consistent", 1, q, yes, "Difference in means", d, f"Group A's range is {ra} and Group B's is {rb}: the smaller range is more consistent, so {who} is {'right' if yes else 'wrong'}. The means differ by {d}.", "Consistency: compare the ranges.")
STEPS2.update({"U9-L12": [(s_U9L12_compare, "medium")]})
GENS2.update({"U9-L12": [(j_U9L12_consistent, "medium")]})

# ---- Unit 10 Lesson 1 ----
def _rise(n, a, lo, hi):
    y = [a]
    for _ in range(n - 1): y.append(y[-1] + rng.randint(lo, hi))
    return y
def _ls(a): return ", ".join(f(x) for x in a)
def e_U10L1_reverse():
    a0 = rng.randint(2, 4); ages = [a0 + 2 * i for i in range(4)]; h = _rise(4, rng.randint(84, 96), 8, 14); i = rng.randint(0, 3)
    q = f"A child's age (years): {_ls(ages)}. Their height (cm): {_ls(h)}, in the same order. How old was the child when they were {h[i]} cm tall?"
    return {"s": "nb-U10L1-reverse", "lo": 2, "q": q, "p": [{"t": "num", "v": ages[i], "l": "Age (years)"}], "a": f"{h[i]} cm pairs with {ages[i]} years.", "h": "Find the height, then read across to the age that goes with it.", "mk": "all", "m": 1, "ao": "F", "wd": 1}
def e_U10L1_values():
    n = rng.randint(12, 35); thing, pair = rng.choice([("dogs", "age and mass"), ("students", "height and arm span"), ("cars", "age and price"), ("trees", "age and height")])
    q = f"A table records the {pair} of each of {n} {thing}. How many values are in the table altogether?"
    return {"s": "nb-U10L1-values", "lo": 1, "q": q, "p": [{"t": "num", "v": 2 * n, "l": "Values"}], "a": f"Bivariate data: 2 values for each of the {n} {thing}, so {2 * n}.", "h": "How many values does each one give?", "mk": "all", "m": 1, "ao": "F", "wd": 1}
def s_U10L1_rate():
    while True:
        s = _rise(5, rng.randint(20, 40), 6, 14)
        if (s[4] - s[0]) % 2 == 0: break
    r = (s[4] - s[0]) / 4; r = int(r) if r.is_integer() else r
    q = f"Hours revising: 1, 2, 3, 4, 5. Scores: {_ls(s)}, in the same order. From 1 hour to 5 hours, how many marks does each extra hour add on average?"
    return STP("st-U10L1-rate", 2, q, [("Increase from 1 hour to 5 hours", s[4] - s[0], "last score minus first score")], ("Marks per hour", r), "s[0]/4",
        "Find the whole increase, then share it between the 4 extra hours.", f"{s[4]} − {s[0]} = {s[4] - s[0]} marks over 4 extra hours: {f(r)} marks per hour.", ao="R")
def s_U10L1_diff():
    hrs = rng.sample(range(1, 10), 5); sc = [20 + 7 * h + rng.randint(-3, 3) for h in hrs]
    i, j = hrs.index(max(hrs)), hrs.index(min(hrs))
    q = f"Hours revising: {_ls(hrs)}. Scores: {_ls(sc)}, in the same order. What is the difference between the scores of the students who revised the most and the least?"
    return STP("st-U10L1-diff", 2, q, [("Score of the student who revised most", sc[i], "the score paired with the most hours"), ("Score of the student who revised least", sc[j], "the score paired with the fewest hours")],
        ("Difference", sc[i] - sc[j]), "s[0]-s[1]", "Find each student by their hours, then read across to their scores.", f"Most: {max(hrs)} hours, score {sc[i]}. Least: {min(hrs)} hours, score {sc[j]}. {sc[i]} − {sc[j]} = {sc[i] - sc[j]}.")
def s_U10L1_mean():
    while True:
        s = _rise(6, rng.randint(30, 40), 3, 9); k = rng.randint(2, 4); t = s[k:]
        if sum(t) % len(t) == 0: break
    M = sum(t) // len(t)
    q = f"Hours revising: 1, 2, 3, 4, 5, 6. Scores: {_ls(s)}, in the same order. What is the mean score of the students who revised for more than {k} hours?"
    return STP("st-U10L1-mean", 2, q, [("Total of their scores", sum(t), "add the scores for more than the given hours")], ("Mean score", M), f"s[0]/{len(t)}",
        f"Only the students who revised for {k + 1} hours or more count.", f"Scores {_ls(t)}: total {sum(t)}. {sum(t)} ÷ {len(t)} = {M}.")
def s_U10L1_predict():
    d = rng.randint(2, 4); a = rng.randint(2, 6); m = [a + d * j for j in range(5)]; at = rng.choice([14, 16, 18]); v = m[4] + d * (at - 10) // 2
    q = f"A puppy's age (months): 2, 4, 6, 8, 10. Its mass (kg): {_ls(m)}, in the same order. If the trend carries on, what will its mass be at {at} months?"
    if v in nums_in(q): return None
    return STP("st-U10L1-predict", 2, q, [("Increase every 2 months (kg)", d, "the step between masses")], ("Mass (kg)", v), f"{m[4]}+s[0]*{(at - 10) // 2}",
        "How much does the mass go up every 2 months? How many more 2-month steps to the age you want?", f"It goes up {d} kg every 2 months. {at} months is {(at - 10) // 2} steps after 10 months: {m[4]} + {(at - 10) // 2} × {d} = {v} kg.", ao="R")
def j_U10L1_type():
    who = rng.choice(NAMES); n = rng.randint(24, 32)
    if rng.random() < 0.5:
        q = f"Sam records the height and the arm span of each of the {n} students in 8T. {who} says this is univariate data. Is {who} right? How many values does Sam record altogether?"
        v, yes = 2 * n, False; a = f"Each student gives two connected values, so it's bivariate: {who} is wrong. 2 × {n} = {2 * n} values."
    else:
        m = rng.randint(24, 32)
        q = f"Sam records the heights of the {n} students in 8T and the heights of the {m} students in 8U. {who} says this is not bivariate data. Is {who} right? How many heights does Sam record altogether?"
        v, yes = n + m, True; a = f"The heights aren't paired: each comes from a different student, so it isn't bivariate. {who} is right. {n} + {m} = {n + m} heights."
    if v in nums_in(q): return None
    return J("j-U10L1-type", 1, q, yes, "Values" if not yes else "Heights", v, a, "Does each student give one value or two?")
def x_U10_cars():
    while True:
        n1 = rng.choice([4, 5]); n2 = rng.randint(1, n1 - 1); k = rng.randint(2, 4); P = rng.choice([4000, 5000, 6000])
        old = [rng.randint(k + 1, 10) for _ in range(n1)]; young = [rng.randint(1, k) for _ in range(8 - n1)]
        po = [P + rng.choice([500, 1000, 1500, 2000]) for _ in range(n2)] + [P - rng.choice([500, 1000, 1500, 2000]) for _ in range(n1 - n2)]
        py = [P + rng.choice([2500, 3000, 4000, 5000]) for _ in young]
        rows = list(zip(old, po)) + list(zip(young, py)); rng.shuffle(rows)
        if (100 * n2) % n1 == 0: break
    q = f"Car ages (years): {_ls([r[0] for r in rows])}. Prices (£): {_ls([r[1] for r in rows])}, in the same order. What percentage of the cars older than {k} years cost more than £{f(P)}?"
    return STP("xt-U10-cars", 2, q, [(f"Cars older than {k} years", n1, "count the ages over the limit"), (f"Of those, cars over £{f(P)}", n2, "check the price only for those cars")], ("Percentage", 100 * n2 // n1), "s[1]/s[0]*100",
        "Count the older cars first, then how many of them cost more, then write that as a percentage of the older cars.", f"{n1} cars are older than {k} years. {n2} of them cost more than £{f(P)}. {n2} out of {n1} = {100 * n2 // n1}%.", ao="P", xt=1, needs=["U10-L1"])
def s_U10L1_both():
    while True:
        x = _rise(6, rng.randint(1, 3), 1, 3); y = _rise(6, rng.randint(10, 20), 3, 12); j = rng.randint(2, 4); y[j] = y[j - 1] - rng.randint(2, 6)
        k = x[rng.randint(1, 2)]; c = y[rng.randint(2, 3)] - 1; n1 = sum(1 for v in x if v > k); n = sum(1 for v, w in zip(x, y) if v > k and w > c)
        if 1 <= n < n1: break
    q = f"Hours of sunlight: {_ls(x)}. Ice creams sold: {_ls(y)}, in the same order. On how many days were there more than {k} hours of sunlight and more than {c} ice creams sold?"
    return STP("st-U10L1-both", 2, q, [(f"Days with more than {k} hours of sunlight", n1, "the days that pass the first condition")], ("Days", n), "",
        "Find the days that pass the first condition, then check the second only on those days.", f"More than {k} hours: {n1} days. Of those, more than {c} ice creams: {n} days.")
STEPS2.update({"U10-L1": [(e_U10L1_reverse, "easy"), (e_U10L1_values, "easy"), (s_U10L1_rate, "medium"), (s_U10L1_diff, "medium"), (s_U10L1_both, "medium"), (s_U10L1_mean, "hard"), (s_U10L1_predict, "hard")]})
GENS2.update({"U10-L1": [(j_U10L1_type, "medium")]})

# ---- Unit 10 Lesson 2 ----
def s_U10L2_squares():
    lab, sq = rng.choice([(10, 2), (20, 4), (10, 5), (20, 2), (50, 5)]); per = lab // sq; n = rng.randint(3, 5 * sq - 1); v = n * per
    q = f"On a scatter graph the score axis starts at 0, with a label every {lab} and {sq} small squares between labels. A student scored {v}. How many small squares up from 0 should their cross go?"
    return STP("st-U10L2-squares", 2, q, [("One small square is worth", per, "the gap between labels ÷ the squares")], ("Squares up", n), f"{v}/s[0]",
        "Work out what one small square is worth first.", f"{lab} ÷ {sq} = {per} a square. {v} ÷ {per} = {n} squares.")
def s_U10L2_value():
    s0 = 10 * rng.randint(13, 16); lab, sq = rng.choice([(5, 5), (10, 5), (10, 2), (5, 2)]); per = lab / sq; per = int(per) if per == int(per) else per; L0 = s0 + lab * rng.randint(1, 3); n = rng.randint(1, sq - 1)
    q = f"The height axis of a scatter graph starts at {s0} cm, with a label every {lab} cm and {sq} small squares between labels. A cross is {n} small squares to the right of the {L0} cm label. What height does it show?"
    v = L0 + n * per; v = int(v) if v == int(v) else v
    return STP("st-U10L2-value", 2, q, [("One small square is worth (cm)", per, "the gap between labels ÷ the squares")], ("Height (cm)", v), f"{L0}+{n}*s[0]",
        "Work out what one small square is worth, then count on from the label.", f"{lab} ÷ {sq} = {f(per)} cm a square. {L0} + {n} × {f(per)} = {f(v)} cm.")
def s_U10L2_scale():
    while True:
        sq = rng.choice([5, 6, 8, 10]); s0 = 10 * rng.randint(10, 16); st = rng.choice([2, 5, 10]); top = s0 + st * sq - rng.randint(0, st - 1); lo = s0 + rng.randint(1, 3)
        best = next(x for x in (1, 2, 5, 10) if s0 + x * sq >= top); h = s0 + best * rng.randint(1, sq - 1)
        if best == st and lo < h < top: break
    q = f"Heights from {lo} cm to {top} cm go on an x-axis that starts at {s0} cm and has {sq} squares. Each square can be 1, 2, 5 or 10 cm: use the smallest that fits. How many squares from the start of the axis is the cross for {h} cm?"
    return STP("st-U10L2-scale", 2, q, [("Smallest step that fits (cm)", best, "start + squares × step must reach the tallest")], ("Squares", (h - s0) // best), f"({h}-{s0})/s[0]",
        "Find the smallest step that reaches the tallest height, then count squares from the start.", f"{s0} + {sq} × {best} = {s0 + sq * best} ≥ {top}, and a smaller step doesn't fit. ({h} − {s0}) ÷ {best} = {(h - s0) // best} squares.", ao="R")
STEPS2.update({"U10-L2": [(s_U10L2_squares, "medium"), (s_U10L2_value, "medium"), (s_U10L2_scale, "hard")]})

# ---- Unit 10 Lesson 4 ----
def s_U10L4_compare():
    while True:
        a = [rng.randint(0, 4) for _ in range(5)]; b = [rng.randint(0, 3) for _ in range(5)]
        if sum(a) != sum(b): break
    q = f"The distances from five crosses to line A are {_ls(a)} squares. To line B they are {_ls(b)} squares. How much smaller is the better line's total distance?"
    return STP("st-U10L4-compare", 2, q, [("Line A's total distance", sum(a), "add line A's distances"), ("Line B's total distance", sum(b), "add line B's distances")], ("How much smaller", abs(sum(a) - sum(b))), "Math.abs(s[0]-s[1])",
        "Add each line's distances, then find the difference.", f"Line A: {sum(a)}. Line B: {sum(b)}. The better line is {'A' if sum(a) < sum(b) else 'B'}: {abs(sum(a) - sum(b))} smaller.", ao="R")
def s_U10L4_line():
    while True:
        x = sorted(rng.sample(range(1, 10), 4)); d = rng.randint(1, 3); y = [d * v + rng.randint(2, 8) for v in x]
        if sum(x) % 4 == 0 and sum(y) % 4 == 0: break
    mx, my = sum(x) // 4, sum(y) // 4; c = my - d * mx
    if c <= 0: return None
    q = f"Crosses: {', '.join(f'({a}, {b})' for a, b in zip(x, y))}. A line of best fit passes through their mean point and through (0, {c}). What is its y value at x = {2 * mx}?"
    if (2 * my - c) in nums_in(q): return None
    return STP("st-U10L4-line", 2, q, [("Mean of the x values", mx, "add the x values, ÷ 4"), ("Mean of the y values", my, "add the y values, ÷ 4")], ("y at x = " + str(2 * mx), 2 * my - c), f"2*s[1]-{c}",
        "Find the mean point. The line rises the same amount from the mean point to double its x as from x = 0 to the mean point.", f"Mean point ({mx}, {my}). From (0, {c}) to ({mx}, {my}) the line rises {my - c}; another {my - c} gives {2 * my - c}.", ao="R")
STEPS2.update({"U10-L4": [(s_U10L4_compare, "medium"), (s_U10L4_line, "hard")]})

# ---- Unit 10 Lesson 6 ----
def s_U10L6_missing():
    while True:
        xs = sorted(rng.sample(range(1, 21), 6)); m2 = (xs[2] + xs[3]) / 2
        if m2 != int(m2): continue
        k = 3; miss = xs[k]; shown = [str(v) if i != k else "?" for i, v in enumerate(xs)]
        break
    q = f"Six crosses have x values {', '.join(shown)} in order. The median x is {f(m2)}. Find the missing value."
    return STP("st-U10L6-missing", 2, q, [("Sum of the middle two values", int(2 * m2), "median × 2")], ("Missing value", miss), f"s[0]-{xs[2]}",
        "The median is halfway between the 3rd and 4th values, so the 3rd + 4th = median × 2.", f"{f(m2)} × 2 = {int(2 * m2)}. {int(2 * m2)} − {xs[2]} = {miss}.", ao="R")
STEPS2.update({"U10-L6": [(s_U10L6_missing, "medium")]})

# ---- Unit 10 Lesson 8 ----
def j_U10L8_compare():
    who = rng.choice(NAMES)
    while True:
        t7, t8 = rng.sample([20, 25, 40, 50, 60, 80], 2); p7, p8 = rng.choice([20, 30, 40, 50, 60, 70]), rng.choice([20, 30, 40, 50, 60, 70])
        w7, w8 = p7 * t7 / 100, p8 * t8 / 100
        if w7 % 1 or w8 % 1 or w7 == w8 or p7 == p8: continue
        w7, w8 = int(w7), int(w8); big = 7 if w7 > w8 else 8
        yes = (p7 > p8) == (big == 7)
        q = (f"In a two-way table, {w7} of the {t7} Year 7 students walk to school, and {w8} of the {t8} Year 8 students walk. "
             f"{who} says Year {big} students are more likely to walk" + ("" if yes else f", because {max(w7, w8)} is more than {min(w7, w8)}") + f". Is {who} right? What percentage of Year {big} students walk?")
        v = p7 if big == 7 else p8
        if v in nums_in(q): continue
        a = f"Year 7: {w7} ÷ {t7} = {p7}%. Year 8: {w8} ÷ {t8} = {p8}%. " + (f"Year {big} is more likely, so {who} is right." if yes else f"Year {15 - big} is more likely, so {who} is wrong: the groups are different sizes.")
        return J("j-U10L8-compare", 2, q, yes, "Percentage", v, a, "The groups are different sizes: compare percentages.")
GENS2.update({"U10-L8": [(j_U10L8_compare, "hard")]})

# ---- Unit 11 Lesson 1 ----
_PN = {3: "triangle", 4: "quadrilateral", 5: "pentagon", 6: "hexagon", 7: "heptagon", 8: "octagon", 9: "nonagon", 10: "decagon"}
def _an(n): return ("an " if _PN[n][0] in "aeiou" else "a ") + _PN[n]
def s_U11L1_join():
    a, b = rng.sample([3, 4, 5, 6, 7, 8, 9, 10], 2)
    q = f"{_an(a)[0].upper() + _an(a)[1:]} and {_an(b)} are joined along one side, with no overlap and no sides in a straight line. How many sides does the new shape have?"
    return STP("st-U11L1-join", 1, q, [("Sides before joining", a + b, "add the sides of both shapes")], ("Sides of the new shape", a + b - 2), "s[0]-2",
        "Add up the sides, then take off the shared side from both shapes: it's now inside.", f"{a} + {b} = {a + b}. The shared side is lost from both shapes: {a + b} − 2 = {a + b - 2}.", ao="R")
def s_U11L1_diag():
    n = rng.choice([5, 6, 7, 8, 9, 10])
    q = f"How many diagonals does {_an(n)} have altogether?"
    return STP("st-U11L1-diag", 2, q, [("Diagonals from one vertex", n - 3, "n − 3"), ("Diagonals from every vertex, counted twice", n * (n - 3), "× the number of vertices")], ("Diagonals altogether", n * (n - 3) // 2), "s[1]/2",
        "n − 3 from each vertex, times n vertices, then halve: each diagonal was counted from both ends.", f"{n} − 3 = {n - 3}. {n} × {n - 3} = {n * (n - 3)}. ÷ 2 = {n * (n - 3) // 2}.")
def s_U11L1_perim():
    n = rng.randint(5, 12); sd = rng.randint(3, 9)
    q = f"A regular polygon has a perimeter of {n * sd} cm and sides of {sd} cm. How many diagonals can be drawn from one vertex?"
    return STP("st-U11L1-perim", 2, q, [("Number of sides", n, "perimeter ÷ one side")], ("Diagonals from one vertex", n - 3), "s[0]-3",
        "Find the number of sides first, then use n − 3.", f"{n * sd} ÷ {sd} = {n} sides. {n} − 3 = {n - 3}.")
def s_U11L1_back():
    n = rng.randint(6, 12); T = n * (n - 3) // 2
    q = f"A polygon has {T} diagonals altogether. How many diagonals can be drawn from one vertex?"
    return STP("st-U11L1-back", 2, q, [("n × (n − 3)", 2 * T, "undo the halving"), ("Number of sides, n", n, "try numbers: which n gives that?")], ("From one vertex", n - 3), "s[1]-3",
        "Double the total, then find n so that n × (n − 3) is that number.", f"{T} × 2 = {2 * T} = {n} × {n - 3}, so n = {n}. From one vertex: {n - 3}.", ao="R")
def j_U11L1_diag():
    who = rng.choice(NAMES); n = rng.choice([5, 6, 7, 8, 9, 10]); tot = n * (n - 3) // 2
    kind = rng.choice(["right", "one", "double"]); claim = {"right": tot, "one": n - 3, "double": n * (n - 3)}[kind]
    q = f"{who} says {_an(n)} has {claim} diagonals altogether. Is {who} right? How many diagonals can be drawn from one of its vertices?"
    if n - 3 in nums_in(q): return None
    a = f"From one vertex: {n} − 3 = {n - 3}. Altogether: {n} × {n - 3} ÷ 2 = {tot}, so {who} is {'right' if kind == 'right' else 'wrong'}."
    return J("j-U11L1-diag", 2, q, kind == "right", "From one vertex", n - 3, a, "n − 3 from each vertex; each diagonal gets counted from both ends.")
def x_U11_frame():
    s = rng.randint(3, 9); a, b = rng.sample([3, 4, 5, 6, 8], 2)
    rn = lambda n: {3: "an equilateral triangle", 4: "a square"}.get(n, "a regular " + _PN[n])
    q = f"{rn(a)[0].upper() + rn(a)[1:]} and {rn(b)} both have sides of {s} cm. They are joined along one side to make a new shape. What is the perimeter of the new shape?"
    return STP("xt-U11-frame", 1, q, [("Sides of the new shape", a + b - 2, "the shared side is no longer on the outside")], ("Perimeter (cm)", (a + b - 2) * s), f"s[0]*{s}",
        "Count the sides on the outside of the new shape, then multiply by the side length.", f"{a} + {b} − 2 = {a + b - 2} sides. {a + b - 2} × {s} = {(a + b - 2) * s} cm.", ao="P", xt=1, needs=["U11-L1"])
def s_U11L1_total():
    a, b = rng.sample([3, 4, 5, 6, 7, 8, 9, 10], 2); ka, kb = rng.randint(2, 4), rng.randint(2, 3); w = rng.choice(["sides", "vertices"])
    pl = lambda n: _PN[n] + "s"
    q = f"How many {w} do {ka} {pl(a)} and {kb} {pl(b)} have altogether?"
    return STP("st-U11L1-total", 1, q, [(f"{w.capitalize()} of the {pl(a)}", ka * a, f"{ka} × {a}")], (f"{w.capitalize()} altogether", ka * a + kb * b), f"s[0]+{kb * b}",
        "Multiply for each kind of shape, then add.", f"{ka} × {a} = {ka * a}. {kb} × {b} = {kb * b}. {ka * a} + {kb * b} = {ka * a + kb * b}.")
STEPS2.update({"U11-L1": [(s_U11L1_join, "medium"), (s_U11L1_diag, "medium"), (s_U11L1_total, "medium"), (s_U11L1_perim, "hard"), (s_U11L1_back, "hard")]})
GENS2.update({"U11-L1": [(j_U11L1_diag, "medium")]})

# ---- Unit 11 Lesson 2 ----
_RAT = [r for r in ([1, 2, 3], [2, 3, 4], [1, 1, 2], [2, 3, 5], [1, 3, 5], [3, 4, 5], [1, 2, 6], [4, 5, 6], [1, 4, 7], [2, 3, 7], [1, 5, 6], [2, 5, 8]) if 180 % sum(r) == 0]
def s_U11L2_ratio():
    r = list(rng.choice(_RAT)); rng.shuffle(r); S = sum(r); big = max(r)
    q = f"The angles of a triangle are in the ratio {r[0]} : {r[1]} : {r[2]}. Find the largest angle."
    return STP("st-U11L2-ratio", 2, q, [("Total number of parts", S, "add the parts"), ("One part (°)", 180 // S, "180 ÷ the total")], ("Largest angle (°)", 180 // S * big), f"s[1]*{big}",
        "The angles add to 180°: share 180 in the ratio.", f"{' + '.join(map(str, r))} = {S}. 180 ÷ {S} = {180 // S}. {big} × {180 // S} = {180 // S * big}°.")
def s_U11L2_expr():
    while True:
        k = rng.randint(2, 4); x = rng.randint(15, 40); c = 180 - (k + 2) * x
        if 5 <= c <= 60 and c % 5 == 0: break
    big = max(x, k * x, x + c)
    q = f"The angles of a triangle are x, {k}x and x + {c}. Find the largest angle."
    return STP("st-U11L2-expr", 2, q, [(f"{k + 2}x (°)", 180 - c, f"180 − {c}"), ("x (°)", x, f"÷ {k + 2}")], ("Largest angle (°)", big), f"Math.max(s[1], {k}*s[1], s[1]+{c})",
        "Add the angles: the x's and the number make 180°. Find x, then each angle.", f"{k + 2}x + {c} = 180, so {k + 2}x = {180 - c} and x = {x}. The angles are {x}°, {k * x}° and {x + c}°: the largest is {big}°.", ao="R")
def j_U11L2_set():
    who = rng.choice(NAMES)
    while True:
        a, b = rng.randint(30, 90), rng.randint(20, 80); good = rng.random() < 0.5; c = 180 - a - b if good else 180 - a - b + rng.choice([-10, -5, 5, 10, 15])
        if c > 5 and len({a, b, c}) == 3: break
    q = f"{who} says a triangle could have angles of {a}°, {b}° and {c}°. Is {who} right? What do the three angles add up to?"
    if a + b + c in nums_in(q): return None
    a_ = f"{a} + {b} + {c} = {a + b + c}°. " + ("That's 180°, so they could be a triangle's angles." if good else "A triangle's angles must add up to 180°, so they can't.")
    return J("j-U11L2-set", 1, q, good, "Total (°)", a + b + c, a_, "Add them up. What must a triangle's angles add up to?")
STEPS2.update({"U11-L2": [(s_U11L2_ratio, "medium"), (s_U11L2_expr, "hard")]})
GENS2.update({"U11-L2": [(j_U11L2_set, "medium")]})

# ---- Unit 11 Lesson 3 ----
def s_U11L3_whole():
    while True:
        a1, b = rng.randint(30, 55), rng.randint(85, 115); c1 = 180 - a1 - b; a2, d = rng.randint(40, 65), rng.randint(70, 95); c2 = 180 - a2 - d
        if c1 >= 20 and c2 >= 25: break
    q = f"In quadrilateral ABCD, the diagonal AC is drawn. Angle ABC is {b}° and angle BAC is {a1}°. Angle ADC is {d}° and angle DAC is {a2}°. Find the interior angle of the quadrilateral at C."
    return STP("st-U11L3-whole", 1, q, [("Angle BCA (°)", c1, "triangle ABC adds to 180°"), ("Angle ACD (°)", c2, "triangle ACD adds to 180°")], ("Interior angle at C (°)", c1 + c2), "s[0]+s[1]",
        "The diagonal splits the angle at C into two parts: find each one in its own triangle, then add.", f"180 − {b} − {a1} = {c1}. 180 − {d} − {a2} = {c2}. {c1} + {c2} = {c1 + c2}°.", ao="R")
def s_U11L3_expr():
    while True:
        x = rng.randint(30, 55); c = 5 * rng.randint(2, 7); b = 180 - 2 * x - c; c2 = rng.randint(35, 60)
        if 30 <= b <= 110: break
    q = f"In quadrilateral ABCD, the diagonal AC makes triangle ABC with angles BAC = x, BCA = x + {c} and ABC = {b}°. Angle ACD is {c2}°. Find the interior angle of the quadrilateral at C."
    return STP("st-U11L3-expr", 2, q, [("x (°)", x, f"2x + {c + b} = 180"), ("Angle BCA (°)", x + c, f"x + {c}")], ("Interior angle at C (°)", x + c + c2), f"s[1]+{c2}",
        "Solve for x in triangle ABC, find angle BCA, then add angle ACD.", f"2x + {c + b} = 180, so x = {x}. BCA = {x + c}. {x + c} + {c2} = {x + c + c2}°.")
def j_U11L3_part():
    who = rng.choice(NAMES); p1, p2 = rng.randint(25, 70), rng.randint(25, 70); claim = rng.choice([90, 100, 110, 120]); more = rng.random() < 0.5
    q = f"In a quadrilateral, a diagonal from A splits the interior angle at A into {p1}° and {p2}°. {who} says the interior angle at A is {'more' if more else 'less'} than {claim}°. Is {who} right? What is the interior angle at A?"
    v = p1 + p2
    if v in nums_in(q) or v == claim: return None
    right = (v > claim) if more else (v < claim)
    return J("j-U11L3-part", 1, q, right, "Angle at A (°)", v, f"{p1} + {p2} = {v}°, which is {'more' if v > claim else 'less'} than {claim}°, so {who} is {'right' if right else 'wrong'}.", "The whole angle is the sum of its parts.")
STEPS2.update({"U11-L3": [(s_U11L3_whole, "medium"), (s_U11L3_expr, "hard")]})
GENS2.update({"U11-L3": [(j_U11L3_part, "medium")]})

# ---- Unit 11 Lesson 4 ----
_PN2 = {5: "pentagon", 6: "hexagon", 7: "heptagon", 8: "octagon", 9: "nonagon", 10: "decagon"}
def _poly_name(n): return _PN2.get(n, f"{n}-sided polygon")
def _a(n): w = _poly_name(n); return ("an " if w[0] in "aeiou" else "a ") + w
def s_U11L4_sum():
    n = rng.randint(7, 15)
    q = f"What do the interior angles of {_a(n)} add up to?"
    return STP("st-U11L4-sum", 2, q, [("Triangles from one vertex", n - 2, "sides − 2")], ("Angle sum (°)", (n - 2) * 180), "s[0]*180",
        "Split it into triangles from one vertex, then multiply by 180.", f"{n} − 2 = {n - 2} triangles. {n - 2} × 180 = {(n - 2) * 180}°.")
def s_U11L4_back():
    n = rng.randint(7, 16); S = (n - 2) * 180
    q = f"The interior angles of a polygon add up to {f(S)}°. How many sides does it have?"
    return STP("st-U11L4-back", 2, q, [("Number of triangles", n - 2, "angle sum ÷ 180")], ("Sides", n), "s[0]+2",
        "Each triangle gives 180°: find how many triangles, then add 2.", f"{f(S)} ÷ 180 = {n - 2} triangles. {n - 2} + 2 = {n} sides.", ao="R")
def s_U11L4_inside():
    n = rng.randint(5, 12)
    q = f"A point inside {_a(n)} is joined to every vertex. Use the triangles to find the angle sum of the {_poly_name(n)}."
    return STP("st-U11L4-inside", 2, q, [("Number of triangles", n, "one for each side"), ("All the triangles' angles (°)", n * 180, "× 180")], ("Angle sum (°)", n * 180 - 360), "s[1]-360",
        "The angles round the point inside aren't interior angles: take off 360°.", f"{n} triangles. {n} × 180 = {n * 180}. {n * 180} − 360 = {n * 180 - 360}°.")
def j_U11L4_claim():
    who = rng.choice(NAMES); n = rng.randint(5, 10); right = rng.random() < 0.5; S = (n - 2) * 180 if right else rng.choice([n * 180, (n - 1) * 180, (n - 3) * 180])
    q = f"{who} says the interior angles of {_a(n)} add up to {f(S)}°. Is {who} right? How many triangles does it split into from one vertex?"
    if n - 2 in nums_in(q): return None
    return J("j-U11L4-claim", 2, q, right, "Triangles", n - 2, f"{n} − 2 = {n - 2} triangles, so the angle sum is {n - 2} × 180 = {(n - 2) * 180}°: {who} is {'right' if right else 'wrong'}.", "Triangles from one vertex: sides − 2.")
STEPS2.update({"U11-L4": [(s_U11L4_sum, "medium"), (s_U11L4_back, "hard"), (s_U11L4_inside, "hard")]})
GENS2.update({"U11-L4": [(j_U11L4_claim, "medium")]})

# ---- Unit 11 Lesson 5 ----
def s_U11L5_arrow():
    a = 5 * rng.randint(3, 8); b = 5 * rng.randint(4, 14)
    q = f"An arrowhead (a concave quadrilateral) has acute angles of {a}°, {b}° and {a}°. Find its reflex interior angle."
    return STP("st-U11L5-arrow", 1, q, [("Angle sum of a quadrilateral (°)", 360, "2 triangles × 180"), ("The three acute angles (°)", 2 * a + b, "add them")], ("Reflex angle (°)", 360 - 2 * a - b), "s[0]-s[1]",
        "The reflex angle is inside the shape, so it's an interior angle: take the others from 360°.", f"360 − ({a} + {b} + {a}) = 360 − {2 * a + b} = {360 - 2 * a - b}°.")
def s_U11L5_missing():
    while True:
        n = rng.choice([5, 6, 7]); S = (n - 2) * 180; A = [5 * rng.randint(18, 32) for _ in range(n - 1)]; v = S - sum(A)
        if 30 < v < 330 and v != 180: break
    nm = {5: "pentagon", 6: "hexagon", 7: "heptagon"}[n]
    q = f"A {nm} has angles of {', '.join(str(x) + '°' for x in A[:-1])} and {A[-1]}°, and one more angle. Find the missing angle."
    return STP("st-U11L5-missing", 2, q, [("Angle sum (°)", S, f"({n} − 2) × 180"), ("The angles you know (°)", sum(A), "add them")], ("Missing angle (°)", v), "s[0]-s[1]",
        "Find the angle sum from the number of sides, then take away the angles you know.", f"({n} − 2) × 180 = {S}. The others add to {sum(A)}. {S} − {sum(A)} = {v}°.", ao="R")
def j_U11L5_set():
    who = rng.choice(NAMES); n = rng.choice([5, 6]); S = (n - 2) * 180; nm = {5: "pentagon", 6: "hexagon"}[n]
    for _ in range(80):
        A = [5 * rng.randint(18, 30) for _ in range(n - 1)]; ok = rng.random() < 0.5; last = S - sum(A) + (0 if ok else rng.choice([-20, -10, 10, 20]))
        if 60 < last < 175: break
    else: return None
    A.append(last); T = sum(A)
    q = f"{who} says {', '.join(str(x) + '°' for x in A[:-1])} and {A[-1]}° could be the angles of a {nm}. Is {who} right? What do the angles add up to?"
    if T in nums_in(q): return None
    return J("j-U11L5-set", 1, q, ok, "Total (°)", T, f"They add up to {T}°. A {nm}'s angles add up to {S}°, so {who} is {'right' if ok else 'wrong'}.", f"Add them up and compare with the angle sum of a {nm}.")
STEPS2.update({"U11-L5": [(s_U11L5_arrow, "medium"), (s_U11L5_missing, "hard")]})
GENS2.update({"U11-L5": [(j_U11L5_set, "medium")]})

# ---- Unit 11 Lesson 6 ----
_RN6 = {3: "an equilateral triangle", 4: "a square", 5: "a regular pentagon", 6: "a regular hexagon", 8: "a regular octagon"}
_INT6 = {3: 60, 4: 90, 5: 108, 6: 120, 8: 135}
def s_U11L6_join():
    while True:
        a, b = rng.sample([3, 4, 5, 6, 8], 2)
        if _INT6[a] + _INT6[b] != 180: break
    n = a + b - 2
    q = f"{_RN6[a][0].upper() + _RN6[a][1:]} and {_RN6[b]} are joined along one side to make a new shape. What is the angle sum of the new shape?"
    return STP("st-U11L6-join", 1, q, [("Sides of the new shape", n, f"{a} + {b} − 2")], ("Angle sum (°)", (n - 2) * 180), "(s[0]-2)*180",
        "Count the sides of the new shape: the shared side is lost from both. No straight angles are made here.", f"{a} + {b} − 2 = {n} sides. ({n} − 2) × 180 = {(n - 2) * 180}°.")
def j_U11L6_sides():
    who = rng.choice(NAMES); n = rng.randint(7, 16); S = (n - 2) * 180; right = rng.random() < 0.5; claim = n if right else n + rng.choice([-1, 1, 3])
    q = f"{who} says a polygon with an angle sum of {f(S)}° has {claim} sides. Is {who} right? How many internal triangles does the polygon have?"
    if n - 2 in nums_in(q): return None
    return J("j-U11L6-sides", 2, q, right, "Triangles", n - 2, f"{f(S)} ÷ 180 = {n - 2} triangles, so it has {n} sides: {who} is {'right' if right else 'wrong'}.", "Angle sum ÷ 180 gives the triangles; sides are 2 more.")
STEPS2.update({"U11-L6": [(s_U11L6_join, "medium")]})
GENS2.update({"U11-L6": [(j_U11L6_sides, "medium")]})

# ---- Unit 11 Lesson 7 ----
_PN7 = {5: "pentagon", 6: "hexagon", 7: "heptagon", 8: "octagon", 9: "nonagon", 10: "decagon", 12: "dodecagon"}
def s_U11L7_inside():
    n = rng.choice([5, 6, 7, 8, 9, 10, 12]); S = (n - 2) * 180
    q = f"{'An' if _PN7[n][0] in 'aeiou' else 'A'} {_PN7[n]} is split into triangles by joining a point inside it to every vertex. Use this method to find the angle sum of the {_PN7[n]}."
    return STP("st-U11L7-inside", 1, q, [("Number of triangles", n, "one per side"), ("Total of the triangles' angles (°)", n * 180, f"{n} × 180")], ("Angle sum (°)", S), "s[1]-360",
        "Count the triangles, add up all their angles, then take off the 360° round the point.", f"{n} triangles: {n} × 180 = {f(n * 180)}. {f(n * 180)} − 360 = {f(S)}°.")
def s_U11L7_star():
    while True:
        k = rng.choice([4, 5, 6, 8, 9, 10, 12]); t = rng.choice([20, 24, 30, 36, 40, 45, 50, 60])
        inner = 360 - 360 // k - t
        if inner > 185 and (k * t) % 1 == 0: break
    S = (2 * k - 2) * 180
    q = f"A star has {k} points. Each point has an angle of {t}°, and all the inner corners are equal. Find the size of one inner corner."
    return STP("st-U11L7-star", 2, q, [("Number of sides", 2 * k, f"{k} points + {k} inner corners"), ("Angle sum (°)", S, f"({2 * k} − 2) × 180")], ("Inner corner (°)", inner), f"(s[1]-{k * t})/{k}",
        "Count the points and the inner corners. Find the angle sum, take off the points, then share what's left.", f"{2 * k} sides: {f(S)}°. {f(S)} − {k} × {t} = {f(S - k * t)}. {f(S - k * t)} ÷ {k} = {inner}°.")
def j_U11L7_side():
    who = rng.choice(NAMES); n = rng.randint(6, 15); right = rng.random() < 0.5
    claim = (n - 2) * 180 if right else (n - 1) * 180
    q = f"{who} splits a polygon with {n} sides into triangles from a point on one side. {who} says its angle sum is {f(claim)}°. Is {who} right? How many triangles are made?"
    if n - 1 in nums_in(q): return None
    return J("j-U11L7-side", 1, q, right, "Triangles", n - 1, f"{n - 1} triangles: {n - 1} × 180 = {f((n - 1) * 180)}, minus 180° on the straight line = {f((n - 2) * 180)}°. {who} is {'right' if right else 'wrong'}.", "Count the triangles, then take off the 180° on the straight line.")
STEPS2.update({"U11-L7": [(s_U11L7_inside, "medium"), (s_U11L7_star, "hard")]})
GENS2.update({"U11-L7": [(j_U11L7_side, "medium")]})

# ---- Unit 11 Lesson 8 ----
_PN8 = {4: "quadrilateral", 5: "pentagon", 6: "hexagon"}
def s_U11L8_x():
    while True:
        n = rng.choice([4, 5, 5, 6]); S = (n - 2) * 180
        ex = {4: [(1, 0), (2, 0)], 5: [(1, 0), (2, 0), (1, rng.choice([20, 30, 40]))], 6: [(1, 0), (1, 0), (2, 0), (1, rng.choice([10, 20]))]}[n]
        x = 5 * rng.randint(8, 18); vals = [k * x + c for k, c in ex]
        if any(v < 30 or v > 170 for v in vals): continue
        F = S - sum(vals); f1 = 5 * round((F / 2 - 20 + rng.random() * 40) / 5); f2 = F - f1
        if not (70 <= f1 <= 170 and 70 <= f2 <= 170): continue
        if vals.count(max(vals)) > 1 or max(vals) < max(f1, f2): continue
        break
    lab = lambda k, c: ("x" if k == 1 else f"{k}x") + (f" + {c}" if c else "")
    angs = [f"{f1}°", f"{f2}°"] + [lab(k, c) for k, c in ex]
    q = f"A {_PN8[n]} has angles {', '.join(angs[:-1])} and {angs[-1]}. Find the largest angle of the {_PN8[n]}."
    kx = sum(k for k, _ in ex); cs = sum(c for _, c in ex); big = max(vals); kb, cb = ex[vals.index(big)]
    return STP("st-U11L8-x", 2, q, [("x (°)", x, f"{kx}x + {f1 + f2 + cs} = {S}")], ("Largest angle (°)", big), f"{kb}*s[0]+{cb}",
        "Add all the angles and set them equal to the angle sum. Solve for x, then work out each angle.", f"{kx}x + {f1 + f2 + cs} = {S}, so {kx}x = {S - f1 - f2 - cs} and x = {x}. The largest angle is {lab(kb, cb)} = {big}°.")
def j_U11L8_guess():
    who = rng.choice(NAMES); n = rng.choice([5, 6, 7]); S = (n - 2) * 180; r = 5 * rng.randint(20, 32); g = r + rng.choice([-20, -15, -10, -5, 5, 10, 15, 20])
    small = rng.random() < 0.5; right = (g < r) == small
    pn = {5: "pentagon", 6: "hexagon", 7: "heptagon"}[n]
    q = f"{who} guesses the missing angle of a {pn} is {g}°. The other {n - 1} angles add up to {f(S - r)}°. {who} says the guess is too {'small' if small else 'big'}. Is {who} right? Find the missing angle."
    if r in nums_in(q): return None
    return J("j-U11L8-guess", 2, q, right, "Missing angle (°)", r, f"{f(S)} − {f(S - r)} = {r}°, so the guess of {g}° is too {'small' if g < r else 'big'}: {who} is {'right' if right else 'wrong'}.", "Find the real angle: angle sum − the others. Then compare.")
STEPS2.update({"U11-L8": [(s_U11L8_x, "medium")]})
GENS2.update({"U11-L8": [(j_U11L8_guess, "medium")]})

# ---- Unit 11 Lesson 9 ----
def s_U11L9_last():
    while True:
        n = rng.choice([4, 5, 6]); ex = [5 * rng.randint(9, 22) for _ in range(n - 1)]; last = 360 - sum(ex)
        if 25 <= last <= 120: break
    pn = {4: "quadrilateral", 5: "pentagon", 6: "hexagon"}[n]
    q = f"{n - 1} of the exterior angles of a {pn} are {', '.join(str(e) + '°' for e in ex[:-1])} and {ex[-1]}°. Find the interior angle at the last corner."
    return STP("st-U11L9-last", 2, q, [("Last exterior angle (°)", last, f"360 − {sum(ex)}")], ("Interior angle (°)", 180 - last), "180-s[0]",
        "The exterior angles add up to 360°. Find the last one, then use interior + exterior = 180°.", f"360 − {sum(ex)} = {last}°, so the interior angle is 180 − {last} = {180 - last}°.")
def j_U11L9_sum():
    who = rng.choice(NAMES); n = rng.randint(5, 12); right = rng.random() < 0.5; claim = 360 if right else (n - 2) * 180
    q = f"{who} says the exterior angles of a polygon with {n} sides add up to {f(claim)}°. Is {who} right? What do all its interior and exterior angles add up to together?"
    if 180 * n in nums_in(q): return None
    return J("j-U11L9-sum", 2, q, right, "Total (°)", 180 * n, f"Exterior angles always add up to 360°, so {who} is {'right' if right else 'wrong'}. Each corner gives 180°: {n} × 180 = {f(180 * n)}°.", "One lap is a full turn. Interior + exterior = 180° at every corner.")
STEPS2.update({"U11-L9": [(s_U11L9_last, "medium")]})
GENS2.update({"U11-L9": [(j_U11L9_sum, "medium")]})

# ---- Unit 11 Lesson 10 ----
def s_U11L10_sum():
    n = rng.choice([8, 9, 10, 12, 15, 18, 20, 24]); e = 360 // n; i = 180 - e
    q = f"Each interior angle of a regular polygon is {i}°. Find the sum of its interior angles."
    return STP("st-U11L10-sum", 2, q, [("Exterior angle (°)", e, f"180 − {i}"), ("Number of sides", n, f"360 ÷ {e}")], ("Angle sum (°)", (n - 2) * 180), "(s[1]-2)*180",
        "Exterior angle first, then 360 ÷ it for the number of sides, then (n − 2) × 180.", f"180 − {i} = {e}°; 360 ÷ {e} = {n} sides; ({n} − 2) × 180 = {f((n - 2) * 180)}°.")
def j_U11L10_possible():
    who = rng.choice(NAMES)
    right = rng.random() < 0.5
    e = rng.choice([8, 9, 10, 12, 15, 18, 20, 24, 30, 36, 40, 45, 60, 72] if right else [e for e in range(8, 73) if 360 % e])
    i = 180 - e
    q = f"{who} says a regular polygon can have interior angles of {i}°. Is {who} right? Find each exterior angle the polygon would have."
    if e in nums_in(q): return None
    why = f"180 − {i} = {e}°, and 360 ÷ {e} = {f(360 / e) if 360 % e else 360 // e}" + (f": a whole number, so {who} is right." if right else f", not a whole number, so {who} is wrong.")
    return J("j-U11L10-possible", 2, q, right, "Exterior angle (°)", e, why, "Exterior angle first, then 360 ÷ it: is it a whole number?")
STEPS2.update({"U11-L10": [(s_U11L10_sum, "medium")]})
GENS2.update({"U11-L10": [(j_U11L10_possible, "medium")]})

# ---- Unit 11 Lesson 11 ----
_RN11 = {5: "regular pentagon", 6: "regular hexagon", 8: "regular octagon", 10: "regular decagon", 12: "regular dodecagon"}
def s_U11L11_diag():
    n = rng.choice([5, 6, 8, 10, 12]); i = 180 - 360 // n; b = (180 - i) / 2; v = i - b
    nm = "".join(chr(65 + k) for k in range(n))
    q = f"{nm} is a {_RN11[n]}. Find angle ACD."
    fb = lambda x: f(x) if x == int(x) else str(x)
    return STP("st-U11L11-diag", 1, q, [("Each interior angle (°)", i, f"180 − 360 ÷ {n}"), ("Angle BCA (°)", b, f"(180 − {i}) ÷ 2")], ("Angle ACD (°)", v), "s[0]-s[1]",
        "Triangle ABC is isosceles. Find angle BCA, then take it from the interior angle at C.", f"Interior angle {i}°. Angle BCA = (180 − {i}) ÷ 2 = {fb(b)}°. Angle ACD = {i} − {fb(b)} = {fb(v)}°.")
def j_U11L11_set():
    who = rng.choice(NAMES); k = rng.choice([4, 5, 6]); S = (k - 2) * 180
    while True:
        A = [5 * rng.randint(14, 34) for _ in range(k - 1)]; last = S - sum(A)
        if 60 <= last <= 170 and last % 5 == 0: break
    A.append(last); right = rng.random() < 0.5
    if not right: A[rng.randrange(k)] += rng.choice([-15, -10, -5, 5, 10, 15])
    pn = {4: "quadrilateral", 5: "pentagon", 6: "hexagon"}[k]; T = sum(A)
    q = f"{who} says {', '.join(str(a) + '°' for a in A[:-1])} and {A[-1]}° could be the angles of a {pn}. Is {who} right? What do the angles add up to?"
    if T in nums_in(q): return None
    return J("j-U11L11-set", 2, q, right, "Total (°)", T, f"They add up to {f(T)}°. A {pn} needs ({k} − 2) × 180 = {f(S)}°, so {who} is {'right' if right else 'wrong'}.", "Add the angles and compare with (n − 2) × 180.")
STEPS2.update({"U11-L11": [(s_U11L11_diag, "medium")]})
GENS2.update({"U11-L11": [(j_U11L11_set, "medium")]})

# ---- Unit 11 Lesson 12 ----
_RN12 = {5: "regular pentagon", 6: "regular hexagon", 8: "regular octagon", 9: "regular nonagon", 10: "regular decagon", 12: "regular dodecagon"}
def s_U11L12_oab():
    n = rng.choice([5, 6, 8, 9, 10, 12]); c = 360 // n; v = (180 - c) / 2; nm = "".join(chr(65 + k) for k in range(n))
    fb = lambda x: f(x) if x == int(x) else str(x)
    q = f"{nm} is a {_RN12[n]} with centre O. Find ∠OAB."
    return STP("st-U11L12-oab", 2, q, [("∠AOB (°)", c, f"360 ÷ {n}")], ("∠OAB (°)", v), "(180-s[0])/2",
        "The angles round O share 360°. Triangle AOB is isosceles (OA = OB).", f"∠AOB = 360 ÷ {n} = {c}°. ∠OAB = (180 − {c}) ÷ 2 = {fb(v)}°.")
def j_U11L12_name():
    who = rng.choice(NAMES); L = rng.choice([["P", "Q", "R"], ["A", "B", "C"], ["X", "Y", "Z"], ["L", "M", "N"]])
    x = 5 * rng.randint(7, 16); y = 5 * rng.randint(7, 16); z = 180 - x - y
    if z < 20: return None
    right = rng.random() < 0.5
    nm = f"∠{L[1]}{L[0]}{L[2]}" if right else f"∠{L[0]}{L[1]}{L[2]}"
    q = f"In triangle {''.join(L)}, the angle at {L[0]} is {x}° and the angle at {L[1]} is {y}°. {who} says the angle at {L[0]} can be written {nm}. Is {who} right? Find ∠{L[0]}{L[2]}{L[1]}."
    if z in nums_in(q): return None
    return J("j-U11L12-name", 1, q, right, "Angle (°)", z, f"The vertex goes in the middle: the angle at {L[0]} is ∠{L[1]}{L[0]}{L[2]}, so {who} is {'right' if right else 'wrong'}. ∠{L[0]}{L[2]}{L[1]} is the angle at {L[2]}: 180 − {x} − {y} = {z}°.", "The middle letter is the vertex.")
STEPS2.update({"U11-L12": [(s_U11L12_oab, "medium")]})
GENS2.update({"U11-L12": [(j_U11L12_name, "medium")]})

# ---- Unit 12 Lesson 1 ----
_B3 = lambda b: f"{int(round(b)) % 360:03d}°"
_PG12 = {4: "square", 5: "regular pentagon", 6: "regular hexagon", 8: "regular octagon", 9: "regular nonagon", 10: "regular decagon"}
_ORD = ["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth"]
def s_U12L1_walk():
    n = rng.choice([4, 5, 6, 8, 9, 10]); s = 5 * rng.randint(0, 71); k = rng.randint(3, min(n, 6)); e = 360 // n; v = (s + (k - 1) * e) % 360
    q = f"A {_PG12[n]} is walked clockwise, starting on a bearing of {_B3(s)}. Find the bearing of the {_ORD[k - 1]} side."
    return STP("st-U12L1-walk", 2, q, [("Turn at each corner (°)", e, f"360 ÷ {n}")], ("Bearing (°)", v), f"({s}+{k - 1}*s[0])%360",
        "Each turn is the exterior angle, 360 ÷ n. Add it once for each corner; past 360, take 360 off.", f"360 ÷ {n} = {e}°. {s} + {k - 1} × {e} = {s + (k - 1) * e}" + (f" − 360 = {v}" if s + (k - 1) * e >= 360 else "") + f": {_B3(v)}.")
_CP = {"north": 0, "north-east": 45, "east": 90, "south-east": 135, "south": 180, "south-west": 225, "west": 270, "north-west": 315}
def j_U12L1_cp():
    who = rng.choice(NAMES); a = rng.choice([k for k in _CP if k != "north"]); right = rng.random() < 0.5
    claim = _CP[a] if right else rng.choice([(360 - _CP[a]) % 360, (_CP[a] + 90) % 360, (_CP[a] + 180) % 360])
    if claim == _CP[a] and not right: return None
    opp = [k for k, v in _CP.items() if v == (_CP[a] + 180) % 360][0]
    q = f"{who} says {a} is on a bearing of {_B3(claim)}. Is {who} right? What is the bearing of {opp}?"
    v = (_CP[a] + 180) % 360
    if v in nums_in(q): return None
    return J("j-U12L1-cp", 1, q, right, "Bearing (°)", v, f"{a[0].upper() + a[1:]} is {_B3(_CP[a])}, so {who} is {'right' if right else 'wrong'}. {opp[0].upper() + opp[1:]} is the opposite way: {_B3(v)}.", "Clockwise from north: N 000°, E 090°, S 180°, W 270°, and halfway between.")
def x_U12_drone():
    n = rng.choice([4, 5, 6, 8]); side = rng.choice([0.5, 0.8, 1.2, 1.5, 2, 2.5]); sp = rng.choice([20, 24, 30, 36, 40, 48, 60])
    D = round(n * side, 2); t = D / sp * 60
    if abs(t - round(t)) > 1e-9: return None
    pg = {4: "a square", 5: "a regular pentagon", 6: "a regular hexagon", 8: "a regular octagon"}[n]
    q = f"A drone flies once round {pg} with sides of {f(side)} km, turning clockwise at each corner. It flies at {sp} km/h. How many minutes does the flight take?"
    return STP("xt-U12-drone", 2, q, [("Total distance (km)", D, f"{n} × {f(side)}")], ("Time (minutes)", int(round(t))), f"s[0]/{sp}*60",
        "Find the total distance round the shape, then time = distance ÷ speed (in hours), then change to minutes.", f"{n} × {f(side)} = {f(D)} km. {f(D)} ÷ {sp} = {f(D / sp)} h = {int(round(t))} minutes.", ao="P", xt=1, needs=["U12-L1"])
def s_U12L1_turn():
    a = rng.choice([k for k in _CP]); t = 5 * rng.randint(8, 50); v = (_CP[a] + t) % 360
    q = f"A ship faces {a}. It turns {t}° clockwise. What bearing is it facing now?"
    return STP("st-U12L1-turn", 1, q, [(f"Bearing of {a} (°)", _CP[a], "clockwise from north")], ("New bearing (°)", v), f"(s[0]+{t})%360",
        "Write the compass point as a bearing, add the turn, and take off 360 if you go past it.", f"{a[0].upper() + a[1:]} is {_B3(_CP[a])}. {_CP[a]} + {t} = {_CP[a] + t}" + (" − 360" if _CP[a] + t >= 360 else "") + f": {_B3(v)}.")
def s_U12L1_last():
    n = rng.choice([5, 6, 8, 9, 10, 12]); e = 360 // n; s0 = rng.randint(1, 60)
    q = f"A regular polygon is walked clockwise. Its first two sides are on bearings {_B3(s0)} and {_B3(s0 + e)}. Find the bearing of its last side."
    v = (s0 + (n - 1) * e) % 360
    return STP("st-U12L1-last", 2, q, [("Turn at each corner (°)", e, f"{s0 + e} − {s0}"), ("Number of sides", n, f"360 ÷ {e}")], ("Bearing of the last side (°)", v), f"({s0}+(s[1]-1)*s[0])%360",
        "The change in bearing is the exterior angle: 360 ÷ it gives the sides. The last side comes (n − 1) turns after the first.", f"Turn {e}°; 360 ÷ {e} = {n} sides. {s0} + {n - 1} × {e} = {s0 + (n - 1) * e}" + (" − 360" if s0 + (n - 1) * e >= 360 else "") + f": {_B3(v)}.")
def s_U12L1_anti():
    b = 5 * rng.randint(2, 40); t = 5 * rng.randint(10, 50); v = (b - t) % 360
    if b - t >= 0: return None
    q = f"A plane flies on a bearing of {_B3(b)}. It turns {t}° anticlockwise. What is its new bearing?"
    return STP("st-U12L1-anti", 1, q, [("Bearing − turn", b - t, f"{b} − {t}")], ("New bearing (°)", v), "s[0]+360",
        "Anticlockwise takes the angle off. A negative answer means you went past north: add 360.", f"{b} − {t} = {b - t}; {b - t} + 360 = {v}: {_B3(v)}.")
def j_U12L1_hex():
    who = rng.choice(NAMES); n = rng.choice([4, 6, 8]); s0 = 5 * rng.randint(1, 60); e = 360 // n; last = (s0 + (n - 1) * e) % 360; right = rng.random() < 0.5
    claim = last if right else (s0 + n * e) % 360
    pg = {4: "square", 6: "regular hexagon", 8: "regular octagon"}[n]
    q = f"A {pg} is walked clockwise, starting on a bearing of {_B3(s0)}. {who} says the last side is on {_B3(claim)}. Is {who} right? What is the bearing of the second side?"
    v = (s0 + e) % 360
    if v in nums_in(q): return None
    return J("j-U12L1-hex", 2, q, right, "Bearing (°)", v, f"Each turn is {e}°, so the second side is {_B3(v)} and the last side is {n - 1} turns on: {_B3(last)}. {who} is {'right' if right else 'wrong'}.", "Turns: 360 ÷ n each. The last side is n − 1 turns after the first.")
def s_U12L1_half():
    ks = list(_CP); i = rng.randrange(8); a, b = ks[i], ks[(i + 1) % 8]; va, vb = _CP[a], _CP[b] or 360; v = (va + vb) / 2
    q = f"What bearing is exactly halfway between {a} and {b}?"
    return STP("st-U12L1-half", 1, q, [(f"Bearing of {a} (°)", va, "clockwise from north"), (f"Bearing of {b} (°)", vb, "clockwise from north")], ("Halfway bearing (°)", v), "(s[0]+s[1])/2",
        "Write both compass points as bearings, then find the number halfway between them.", f"{a[0].upper() + a[1:]} {_B3(va)}, {b} {vb}°: ({va} + {vb}) ÷ 2 = {v}°.")
def s_U12L1_kth():
    n = rng.choice([5, 6, 8, 9, 10, 12]); e = 360 // n; s0 = rng.randint(1, 40); k = rng.randint(4, min(n, 8)); v = (s0 + (k - 1) * e) % 360
    q = f"The sides of a regular polygon walked clockwise are on bearings {_B3(s0)}, {_B3(s0 + e)}, {_B3(s0 + 2 * e)}, … Find the bearing of the {_ORD[k - 1]} side."
    return STP("st-U12L1-kth", 2, q, [("Turn at each corner (°)", e, f"{s0 + e} − {s0}")], ("Bearing (°)", v), f"({s0}+{k - 1}*s[0])%360",
        "The bearings go up by the same amount each time. Count the turns from the first side.", f"Each turn {e}°. {s0} + {k - 1} × {e} = {s0 + (k - 1) * e}" + (" − 360" if s0 + (k - 1) * e >= 360 else "") + f": {_B3(v)}.")
STEPS2.update({"U12-L1": [(s_U12L1_walk, "medium"), (s_U12L1_turn, "medium"), (s_U12L1_half, "medium"), (s_U12L1_last, "hard"), (s_U12L1_anti, "hard"), (s_U12L1_kth, "hard")]})
GENS2.update({"U12-L1": [(j_U12L1_cp, "medium"), (j_U12L1_hex, "hard")]})

# ---- Unit 12 Lesson 2 ----
_DIR = {0: (0, 1), 45: (1, 1), 90: (1, 0), 135: (1, -1), 180: (0, -1), 225: (-1, -1), 270: (-1, 0), 315: (-1, 1)}
_co = lambda p: "(" + ", ".join(("−" + str(-v)) if v < 0 else str(v) for v in p) + ")"
def s_U12L2_back():
    b = rng.choice(list(_DIR)); k = rng.randint(2, 5); A = (rng.randint(-3, 3), rng.randint(-3, 3)); B = (A[0] + _DIR[b][0] * k, A[1] + _DIR[b][1] * k)
    q = f"A is at {_co(A)} and B is at {_co(B)}. Find the bearing of A from B."
    return STP("st-U12L2-back", 1, q, [("Bearing of B from A (°)", b, "how B moves from A")], ("Bearing of A from B (°)", (b + 180) % 360), "(s[0]+180)%360",
        "Find the bearing of B from A first. The way back is the opposite direction: 180° different.", f"B from A: {_B3(b)}. A from B: {_B3(b + 180)}.")
def s_U12L2_route():
    a, b = rng.choice([(90, 0), (90, 180), (270, 0), (270, 180), (0, 90), (0, 270), (180, 90), (180, 270)]); k = rng.randint(2, 6)
    R = (_DIR[a][0] * k + _DIR[b][0] * k, _DIR[a][1] * k + _DIR[b][1] * k); r = int(round(brg_of(R)))
    q = f"P is at (0, 0). Q is {k} squares from P on a bearing of {_B3(a)}. R is {k} squares from Q on a bearing of {_B3(b)}. Find the bearing of R from P."
    return STP("st-U12L2-route", 2, q, [("x-coordinate of R", R[0], "across"), ("y-coordinate of R", R[1], "up or down")], ("Bearing of R from P (°)", r), "{}".format(r),
        "Find where R is. Equal amounts across and up or down give a diagonal bearing.", f"R is at {_co(R)}: equal across and up/down, so {_B3(r)}.")
def brg_of(v):
    import math as _m
    return (_m.degrees(_m.atan2(v[0], v[1])) + 360) % 360
def j_U12L2_par():
    who = rng.choice(NAMES); a = 5 * rng.randint(1, 35); right = rng.random() < 0.5; b = (a + 180) % 360 if right else (a + rng.choice([90, 45, 135])) % 360
    q = f"{who} says lines on bearings {_B3(a)} and {_B3(b)} are parallel. Is {who} right? What is the difference between the two bearings?"
    d = abs(a - b)
    if d in nums_in(q): return None
    return J("j-U12L2-par", 2, q, right, "Difference (°)", d, f"The difference is {d}°. Parallel lines have the same bearing or bearings 180° apart, so {who} is {'right' if right else 'wrong'}.", "Parallel: the same bearing, or 180° apart.")
STEPS2.update({"U12-L2": [(s_U12L2_back, "medium"), (s_U12L2_route, "hard")]})
GENS2.update({"U12-L2": [(j_U12L2_par, "medium")]})
# ---- Unit 12 Lesson 3 ----
def s_U12L3_rect():
    t = 5 * rng.randint(1, 30); g = rng.choice([40, 50, 60, 70, 110, 120, 130, 140]); d = rng.randint(2, 7); b = (t + g) % 360; v = (b + 180) % 360
    q = f"Rectangle ABCD has its diagonals crossing at O, and each corner is {d} units from O. A is on a bearing of {_B3(t)} from O. Going clockwise, angle AOB is {g}°. Find the bearing of D from O."
    return STP("st-U12L3-rect", 1, q, [("Bearing of B from O (°)", b, f"{t} + {g}")], ("Bearing of D from O (°)", v), "(s[0]+180)%360",
        "Find B first. D is opposite B, so it is 180° round from B, through O.", f"B: {t} + {g} = {_B3(b)}. D: {b} + 180 = {_B3(v)}.")
def s_U12L3_kite():
    sb = 5 * rng.randint(0, 17); a = rng.randint(4, 7); b = rng.randint(1, 3); c = rng.randint(1, a - 1)
    q = f"Kite ABCD has AC as its line of symmetry. A is {a} units from O on a bearing of {_B3(sb)}, B is {b} units from O on {_B3(sb + 90)} and C is {c} unit{'s' if c > 1 else ''} from O on {_B3(sb + 180)}. Find the bearing of D from B."
    v = (sb + 270) % 360
    return STP("st-U12L3-kite", 2, q, [("Bearing of D from O (°)", v, "reflect B in the line AC")], ("Bearing of D from B (°)", v), "s[0]",
        "D is the reflection of B in AC, so B, O and D are on one straight line.", f"D is {b} units from O on {_B3(v)}. B, O and D are in a line, so D from B is also {_B3(v)}.")
def j_U12L3_shape():
    who = rng.choice(NAMES); a = 5 * rng.randint(0, 17); d = rng.randint(2, 6); right = rng.random() < 0.5; g = 90 if right else rng.choice([50, 60, 70, 80, 100, 110, 120, 130])
    bs = [a, a + g, a + 180, a + 180 + g]
    q = f"Four points are each {d} units from O, on bearings {', '.join(_B3(x) for x in bs[:3])} and {_B3(bs[3])}. {who} says they make a square. Is {who} right? What is the angle between the bearings of the first two points?"
    if g in nums_in(q): return None
    return J("j-U12L3-shape", 2, q, right, "Angle (°)", g, f"The angle is {g}°. Equal distances make the diagonals equal; they cross at right angles only if the angle is 90°, so {who} is {'right' if right else 'wrong'}{'' if right else ': it is a rectangle'}.", "Equal distances from O: a rectangle. Diagonals at 90° as well: a square.")
STEPS2.update({"U12-L3": [(s_U12L3_rect, "medium"), (s_U12L3_kite, "hard")]})
GENS2.update({"U12-L3": [(j_U12L3_shape, "medium")]})
def s_U12L4_back():
    while True:
        b1, b2 = rng.sample(range(0, 360, 30), 2); a, c = rng.randint(2, 6), rng.randint(2, 6)
        if abs(b1 - b2) != 180: break
    q = f"A journey goes {a} units on a bearing of {_B3(b1)}, then {c} units on {_B3(b2)}. Describe the second leg of the journey back to the start."
    return STP("st-U12L4-back", 2, q, [("Bearing of the first leg back (°)", (b2 + 180) % 360, "undo the last leg first")], ("Bearing of the second leg back (°)", (b1 + 180) % 360), "{}".format((b1 + 180) % 360),
        "Undo the legs in reverse order. Keep each distance and turn each bearing round by 180°.", f"First leg back: {c} units on {_B3((b2 + 180) % 360)}. Second leg back: {a} units on {_B3((b1 + 180) % 360)}.")
def s_U12L4_closed():
    b = rng.choice(range(30, 360, 60)); d = rng.randint(2, 7); v = (b + 240) % 360
    q = f"A journey on an isometric grid goes {d} units on a bearing of {_B3(b)}, then {d} units on {_B3(b + 120)}. One more leg takes it straight back to the start. On what bearing is that leg?"
    if v in nums_in(q) or 120 in nums_in(q): return None
    return STP("st-U12L4-closed", 2, q, [("Angle the journey turns at each corner (°)", 120, "equal legs on an isometric grid make an equilateral triangle")], ("Bearing of the last leg (°)", v), "({}+s[0])%360".format((b + 120) % 360),
        "The bearings go up by 120° at the first corner, so the journey is an equilateral triangle: it turns another 120° at the second corner.", f"{_B3((b + 120) % 360)} + 120° = {_B3(v)}.")
def j_U12L4_order():
    who = rng.choice(NAMES)
    while True:
        b1, b2 = rng.sample(range(30, 360, 60), 2); a, c = rng.sample(range(2, 7), 2)
        if abs(b1 - b2) != 180: break
    right = rng.random() < 0.5; r1, r2 = (b1 + 180) % 360, (b2 + 180) % 360
    plan = f"{c} units on {_B3(r2)}, then {a} units on {_B3(r1)}" if right else f"{a} units on {_B3(r1)}, then {c} units on {_B3(r2)}"
    q = f"A journey goes {a} units on a bearing of {_B3(b1)}, then {c} units on {_B3(b2)}. {who} says the journey back is {plan}. Is {who} right? What is the total distance of the journey back?"
    if a + c in nums_in(q): return None
    return J("j-U12L4-order", 2, q, right, "Total distance (units)", a + c, f"The journey back is {a + c} units. The legs are undone in reverse order, so the first leg back is {c} units on {_B3(r2)}: {who} is {'right' if right else 'wrong'}{'' if right else ', the legs are in the wrong order'}.", "Undo the last leg first: same distances, bearings turned round by 180°.")
STEPS2.update({"U12-L4": [(s_U12L4_closed, "hard")]})
GENS2.update({"U12-L4": [(j_U12L4_order, "medium")]})
def s_U12L5_turn():
    b = rng.choice(range(20, 160, 5)); abc = rng.choice(range(40, 135, 5)); c = (b + 180 - abc) % 360
    q = f"The bearing of B from A is {_B3(b)}. The bearing of C from B is {_B3(c)}. Find angle ABC."
    if abc in nums_in(q) or (b + 180) % 360 in nums_in(q): return None
    return STP("st-U12L5-turn", 2, q, [("Bearing of A from B (°)", (b + 180) % 360, "the back bearing of the first leg")], ("Angle ABC (°)", abc), "s[0]-{}".format(c),
        "Find the bearing of A from B first: add 180°. Angle ABC is the difference between the bearings of A and C from B.", f"The bearing of A from B is {_B3(b + 180)}. {b + 180} − {c} = {abc}°.")
def j_U12L5_co():
    who = rng.choice(NAMES); b = rng.choice(range(25, 160, 5)); right = rng.random() < 0.5
    claim = f"the angle at B between north and BA is {180 - b}°, because they are co-interior angles" if right else f"the angle at B between north and BA is also {b}°, because they are alternate angles"
    q = f"The bearing of B from A is {_B3(b)}. {who} says {claim}. Is {who} right? What is the bearing of A from B?"
    if b + 180 in nums_in(q): return None
    return J("j-U12L5-co", 2, q, right, "Bearing of A from B (°)", b + 180, f"The north lines at A and B are parallel, and the two angles make a C shape: they're co-interior, so they add up to 180°. The angle at B is {180 - b}°: {who} is {'right' if right else 'wrong'}. The bearing of A from B is 360 − {180 - b} = {_B3(b + 180)}.", "Sketch the two north lines: is it a Z shape or a C shape?")
STEPS2.update({"U12-L5": [(s_U12L5_turn, "hard")]})
GENS2.update({"U12-L5": [(j_U12L5_co, "medium")]})
def s_U12L6_total():
    x = rng.choice(range(10, 175, 5)); T = 2 * x + 180
    q = f"A pair of bearings add up to {T}°. Find the larger bearing."
    if x in nums_in(q) or x + 180 in nums_in(q): return None
    return STP("st-U12L6-total", 2, q, [("The smaller bearing (°)", x, "the pair is x and x + 180, so 2x + 180 is the total")], ("The larger bearing (°)", x + 180), "s[0]+180",
        "Call the smaller bearing x: the pair is x and x + 180, so x + x + 180 = the total.", f"2x + 180 = {T}, so 2x = {T - 180} and x = {x}. The larger bearing is {x} + 180 = {_B3(x + 180)}.", wd=1)
def j_U12L6_pair():
    who = rng.choice(NAMES); a = rng.choice(range(10, 175, 5)); right = rng.random() < 0.5; d = 180 if right else rng.choice([160, 170, 190, 200])
    b = a + d
    if b >= 360: return None
    q = f"{who} says {_B3(a)} and {_B3(b)} are a pair of bearings. Is {who} right? What is the difference between the two bearings?"
    if d in nums_in(q): return None
    return J("j-U12L6-pair", 1, q, right, "Difference (°)", d, f"{b} − {a} = {d}°. A pair of bearings differs by exactly 180°, so {who} is {'right' if right else 'wrong'}.", "A pair: there and back, a half turn apart.")
STEPS2.update({"U12-L6": [(s_U12L6_total, "medium")]})
GENS2.update({"U12-L6": [(j_U12L6_pair, "medium")]})
def s_U12L7_angle():
    a = rng.choice(range(10, 85, 5)); b = rng.choice(range(280, 355, 5)); c = a - b + 360
    if c < 20: return None
    q = f"B is due east of A. C is on a bearing of {_B3(a)} from A and {_B3(b)} from B. Find angle ACB."
    if c in nums_in(q) or 90 - a in nums_in(q) or b - 270 in nums_in(q): return None
    return STP("st-U12L7-angle", 1, q, [("Angle CAB (°)", 90 - a, "AB points east: 90 − the bearing from A"), ("Angle CBA (°)", b - 270, "BA points west: the bearing from B − 270")], ("Angle ACB (°)", c), "180-s[0]-s[1]",
        "Measure the triangle's angles from the line AB, not from north. Then use angles in a triangle.", f"Angle CAB = 90 − {a} = {90 - a}°. Angle CBA = {b} − 270 = {b - 270}°. Angle ACB = 180 − {90 - a} − {b - 270} = {c}°.", wd=1)
def j_U12L7_meet():
    who = rng.choice(NAMES); a = rng.choice(range(10, 85, 5)); right = rng.random() < 0.5; b = rng.choice(range(280, 355, 5)) if right else a
    q = f"B is due east of A. {who} says a line on {_B3(a)} from A and a line on {_B3(b)} from B meet. Is {who} right? What is the angle between AB and the line from A?"
    if 90 - a in nums_in(q): return None
    return J("j-U12L7-meet", 1, q, right, "Angle (°)", 90 - a, f"The angle between AB (east) and the line from A is 90 − {a} = {90 - a}°. " + (f"The line from B points back over AB, so the lines meet once: {who} is right." if right else f"The bearings are the same, so the lines are parallel and never meet: {who} is wrong."), "The same bearing from two points: what kind of lines?")
LAT8 = [((6, 0), 5, 4), ((8, 0), 5, 3), ((0, 6), 5, 4), ((0, 8), 5, 3)]
def s_U12L8_two():
    (B, r, h) = rng.choice(LAT8); k = rng.choice([1, 2]); B = (B[0] * k, B[1] * k); r *= k; h *= k
    vert = B[0] == 0; q = f"A is at (0, 0) and B is at ({B[0]}, {B[1]}). Two points are {r} km from A and {r} km from B. Find the distance between them."
    if 2 * h in nums_in(q) or h in nums_in(q): return None
    return STP("st-U12L8-two", 2, q, [(f"The {'x' if vert else 'y'}-coordinate of the point {'east' if vert else 'north'} of AB", h, "draw both circles and read where they cross")], ("Distance between the points (km)", 2 * h), "2*s[0]",
        "Draw both circles: they cross either side of AB, the same distance from it.", f"The points are {h} km either side of AB, so they are {h} + {h} = {2 * h} km apart.", wd=1)
def j_U12L8_two():
    who = rng.choice(NAMES); r = rng.choice(range(3, 9)); d = rng.choice([2 * r - 2, 2 * r - 1, 2 * r, 2 * r + 1, 2 * r + 2]); n = 2 if 2 * r > d else 1 if 2 * r == d else 0; right = n == 2
    q = f"A and B are {d} km apart. {who} says circles of radius {r} km round A and round B cross twice. Is {who} right? How many points are {r} km from both?"
    return J("j-U12L8-two", 2, q, right, "Number of points", n, f"{r} + {r} = {2 * r}, " + ("more than" if n == 2 else "the same as" if n == 1 else "less than") + f" {d}: " + ("they cross twice" if n == 2 else "they just touch once" if n == 1 else "they never meet") + f", so {who} is {'right' if right else 'wrong'}.", "Add the two radii and compare with AB.")
STEPS2.update({"U12-L7": [(s_U12L7_angle, "hard")], "U12-L8": [(s_U12L8_two, "hard")]})
GENS2.update({"U12-L7": [(j_U12L7_meet, "medium")], "U12-L8": [(j_U12L8_two, "medium")]})
def s_U13L1_abc():
    x = rng.choice(range(50, 170, 10)); y = rng.choice(range(50, 170, 10))
    if not 180 < x + y < 340: return None
    a, c = (180 - x) // 2, (180 - y) // 2
    q = f"O is the centre. A, B and C are on the circle, with O inside triangle ABC. Angle AOB = {x}° and angle BOC = {y}°. Find angle ABC."
    if a + c in nums_in(q) or a in nums_in(q) or c in nums_in(q): return None
    return STP("st-U13L1-abc", 2, q, [("Angle OBA (°)", a, "triangle OAB is isosceles: (180 − angle AOB) ÷ 2"), ("Angle OBC (°)", c, "triangle OBC is isosceles too")], ("Angle ABC (°)", a + c), "s[0]+s[1]",
        "OA = OB = OC: each triangle with two radii is isosceles. Find the base angle at B in each, then add.", f"Angle OBA = (180 − {x}) ÷ 2 = {a}°. Angle OBC = (180 − {y}) ÷ 2 = {c}°. Angle ABC = {a} + {c} = {a + c}°.", wd=1)
def j_U13L1_chord():
    who = rng.choice(NAMES); r = rng.choice([x / 2 for x in range(6, 31)]); d = 2 * r; c = rng.choice([d - 2, d - 1, d - 0.5, d + 0.5, d + 1, d + 2]); right = c <= d
    fr_ = lambda v: int(v) if float(v).is_integer() else v
    q = f"A circle has radius {fr_(r)} cm. {who} says it has a chord {fr_(c)} cm long. Could {who} be right? What is the length of the longest chord?"
    if d in nums_in(q): return None
    return J("j-U13L1-chord", 1, q, right, "Longest chord (cm)", fr_(d), f"The longest chord is the diameter: 2 × {fr_(r)} = {fr_(d)} cm. {fr_(c)} cm is {'not more than that, so ' + who + ' could be right' if right else 'longer than that, so ' + who + ' is wrong'}.", "What is the longest chord of any circle?")
def _cf(v): return int(v) if float(v).is_integer() else v
def s_U13L1_base():
    th = rng.choice(range(20, 170, 10)); q = f"O is the centre. A and B are on the circle. Angle AOB = {th}°. Find angle OAB."
    if (180 - th) // 2 in nums_in(q) or 180 - th in nums_in(q): return None
    return STP("st-U13L1-base", 2, q, [("The two base angles together (°)", 180 - th, f"180 − {th}")], ("Angle OAB (°)", (180 - th) // 2), "s[0]/2",
        "OA = OB (radii), so triangle OAB is isosceles: its base angles are equal.", f"180 − {th} = {180 - th}. The two base angles are equal: {180 - th} ÷ 2 = {(180 - th) // 2}°.", wd=1)
def s_U13L1_rect():
    n = rng.choice([2, 3, 4, 5]); r = rng.choice([1.5, 2, 2.5, 3, 3.5, 4, 5]); d = 2 * r; Lg = n * d; P_ = 2 * (Lg + d)
    q = f"{['', '', 'Two', 'Three', 'Four', 'Five'][n]} circles, each of radius {_cf(r)} cm, sit in a row, touching, inside a rectangle that fits them exactly. Find the perimeter of the rectangle."
    if _cf(P_) in nums_in(q) or _cf(Lg) in nums_in(q): return None
    return STP("st-U13L1-rect", 1, q, [("Length of the rectangle (cm)", _cf(Lg), f"{n} diameters of {_cf(d)} cm"), ("Width of the rectangle (cm)", _cf(d), "one diameter")], ("Perimeter (cm)", _cf(P_)), "2*(s[0]+s[1])",
        "Each circle takes up one diameter of the length. The width is one diameter.", f"Diameter = {_cf(d)} cm. Length = {n} × {_cf(d)} = {_cf(Lg)} cm, width = {_cf(d)} cm. Perimeter = 2 × ({_cf(Lg)} + {_cf(d)}) = {_cf(P_)} cm.", wd=1)
def s_U13L1_per():
    r = rng.choice(range(4, 16)); ab = rng.choice(range(2, 2 * r)); P_ = 2 * r + ab
    q = f"O is the centre. Triangle OAB has perimeter {P_} cm and the chord AB is {ab} cm. Find the radius."
    if r in nums_in(q) or 2 * r in nums_in(q): return None
    return STP("st-U13L1-per", 2, q, [("OA + OB (cm)", 2 * r, f"{P_} − {ab}")], ("Radius (cm)", r), "s[0]/2",
        "OA and OB are both radii, so they are equal.", f"OA + OB = {P_} − {ab} = {2 * r} cm. They are equal: {2 * r} ÷ 2 = {r} cm.", wd=1)
def s_U13L1_hex():
    d = rng.choice(range(5, 31)); r = d / 2; q = f"A regular hexagon has its six corners on a circle of diameter {d} cm. Find the perimeter of the hexagon."
    if _cf(6 * r) in nums_in(q): return None
    return STP("st-U13L1-hex", 2, q, [("Radius (cm)", _cf(r), f"{d} ÷ 2")], ("Perimeter (cm)", _cf(6 * r)), "6*s[0]",
        "Join the centre to the corners: six equilateral triangles, so each side of the hexagon is a radius.", f"Radius = {d} ÷ 2 = {_cf(r)} cm. Each side is a radius: 6 × {_cf(r)} = {_cf(6 * r)} cm.", wd=1)
def s_U13L1_ring():
    d1 = rng.choice(range(4, 14, 2)); d2 = rng.choice(range(d1 + 4, 31, 2)); g = (d2 - d1) // 2
    q = f"Two circles have the same centre. Their diameters are {d1} cm and {d2} cm. How far apart are the two circles?"
    if g in nums_in(q) or d2 - d1 in nums_in(q): return None
    return STP("st-U13L1-ring", 2, q, [("Radius of the small circle (cm)", d1 // 2, f"{d1} ÷ 2"), ("Radius of the big circle (cm)", d2 // 2, f"{d2} ÷ 2")], ("Distance apart (cm)", g), "s[1]-s[0]",
        "Both radii start at the centre, so the gap is the difference between the radii.", f"Radii: {d1 // 2} cm and {d2 // 2} cm. {d2 // 2} − {d1 // 2} = {g} cm.", wd=1)
def j_U13L1_equi():
    who = rng.choice(NAMES); r = rng.choice([x / 2 for x in range(4, 25)]); right = rng.random() < 0.5
    claim = "triangle ABC is equilateral" if right else "triangle ABC is isosceles but not equilateral"
    q = f"Two circles of radius {_cf(r)} cm pass through each other's centres A and B. They cross at C. {who} says {claim}. Is {who} right? What is the perimeter of triangle ABC?"
    if _cf(3 * r) in nums_in(q): return None
    return J("j-U13L1-equi", 2, q, right, "Perimeter (cm)", _cf(3 * r), f"AB, AC and BC are all radii of {_cf(r)} cm, so triangle ABC is equilateral: {who} is {'right' if right else 'wrong'}. Perimeter = 3 × {_cf(r)} = {_cf(3 * r)} cm.", "Which of AB, AC and BC are radii?")
def x_U13_ratio():
    a, b = rng.choice([(1, 2), (2, 3), (3, 4), (2, 5), (3, 5), (1, 3)]); k = rng.choice(range(1, 6)); R_ = b * k; D = 2 * R_
    q = f"The radii of two circles are in the ratio {a} : {b}. The bigger circle has diameter {D} cm. Find the radius of the smaller circle."
    if a * k in nums_in(q) or R_ in nums_in(q): return None
    return STP("xt-U13-ratio", 2, q, [("Radius of the bigger circle (cm)", R_, f"{D} ÷ 2"), ("One part (cm)", k, f"{R_} ÷ {b}")], ("Radius of the smaller circle (cm)", a * k), f"s[1]*{a}",
        "Halve the diameter to get the radius, then share it in the ratio.", f"Bigger radius = {D} ÷ 2 = {R_} cm = {b} parts, so one part = {k} cm. Smaller radius = {a} × {k} = {a * k} cm.", ao="P", xt=1, needs=["U13-L1"])
STEPS2.update({"U13-L1": [(s_U13L1_base, "medium"), (s_U13L1_rect, "medium"), (s_U13L1_per, "medium"), (s_U13L1_abc, "hard"), (s_U13L1_hex, "hard"), (s_U13L1_ring, "hard")]})
GENS2.update({"U13-L1": [(j_U13L1_chord, "medium"), (j_U13L1_equi, "hard")]})
def s_U13L2_kite():
    ra = rng.choice(range(2, 10)); rb = rng.choice(range(ra + 1, 15)); P_ = 2 * (ra + rb)
    q = f"A circle centre A radius {ra} cm and a circle centre B radius {rb} cm cross at C and D. Find the perimeter of ACBD."
    if P_ in nums_in(q) or 2 * ra in nums_in(q) or 2 * rb in nums_in(q): return None
    return STP("st-U13L2-kite", 2, q, [("AC + AD (cm)", 2 * ra, "both are radii of the circle centred on A"), ("BC + BD (cm)", 2 * rb, "both are radii of the circle centred on B")], ("Perimeter (cm)", P_), "s[0]+s[1]",
        "Each side of ACBD is a radius: two from each circle.", f"AC + AD = {ra} + {ra} = {2 * ra} cm. BC + BD = {rb} + {rb} = {2 * rb} cm. Perimeter = {P_} cm.", wd=1)
def s_U13L2_r():
    r = rng.choice(range(2, 9)); rb = rng.choice(range(r + 1, 15)); P_ = 2 * (r + rb)
    q = f"A kite ACBD is made from a circle centre A radius r cm and a circle centre B radius {rb} cm. Its perimeter is {P_} cm. Find r."
    if r in nums_in(q) or 2 * r in nums_in(q) or 2 * rb in nums_in(q): return None
    return STP("st-U13L2-r", 2, q, [("BC + BD (cm)", 2 * rb, f"{rb} + {rb}"), ("AC + AD (cm)", 2 * r, f"the rest of the perimeter")], ("r", r), "s[1]/2",
        "BC and BD are radii of the circle centred on B; AC and AD are radii of the circle centred on A.", f"BC + BD = {2 * rb} cm, so AC + AD = {P_} − {2 * rb} = {2 * r} cm, and r = {2 * r} ÷ 2 = {r}.", wd=1)
def j_U13L2_tri():
    who = rng.choice(NAMES); c = rng.choice(range(6, 16)); a = rng.choice(range(2, c - 1)); right = rng.random() < 0.5
    b = rng.choice(range(c - a + 1, c + 1)) if right else rng.choice(range(1, c - a)) if c - a > 1 else None
    if b is None or b < 1: return None
    q = f"{who} says a triangle with sides {min(a, b)} cm, {max(a, b)} cm and {c} cm can be constructed. Is {who} right? What do the two shorter sides add up to?"
    if a + b in nums_in(q): return None
    return J("j-U13L2-tri", 1, q, right, "Total of the two shorter sides (cm)", a + b, f"{a} + {b} = {a + b}, which is {'more' if right else 'less'} than {c}: the circles {'cross' if right else 'never meet'}, so {who} is {'right' if right else 'wrong'}.", "Do the two shorter sides reach across the longest one?")
STEPS2.update({"U13-L2": [(s_U13L2_kite, "medium"), (s_U13L2_r, "hard")]})
GENS2.update({"U13-L2": [(j_U13L2_tri, "medium")]})
def _d1(x): return round(x + 1e-9, 1)
def s_U13L3_semi():
    d = rng.choice(range(4, 31)); arc = _d1(math.pi * d / 2); per = _d1(arc + d)
    if abs(per - _d1(math.pi * d / 2 + d)) > 1e-9: return None
    q = f"A semicircle has diameter {d} cm. Find its perimeter to 1 d.p."
    return STP("st-U13L3-semi", 2, q, [("The curved edge, to 1 d.p. (cm)", arc, f"π × {d} ÷ 2")], ("Perimeter, to 1 d.p. (cm)", per), f"s[0]+{d}",
        "The curved edge is half the circumference. The perimeter adds the straight edge: the diameter.", f"Curved edge = π × {d} ÷ 2 = {arc} cm. Perimeter = {arc} + {d} = {per} cm.", wd=1)
def s_U13L3_wheel():
    d = rng.choice([40, 50, 55, 60, 64, 66, 70, 72]); L_ = rng.choice([50, 100, 200, 500]); C = _d1(math.pi * d); n = int(L_ * 100 // (math.pi * d))
    if int(L_ * 100 // C) != n: return None
    q = f"A wheel has diameter {d} cm. How many complete turns does it make in {L_} m?"
    return STP("st-U13L3-wheel", 1, q, [("Circumference, to 1 d.p. (cm)", C, f"π × {d}")], ("Complete turns", n), f"Math.floor({L_ * 100}/s[0])",
        "One turn moves the wheel one circumference. Change the distance to cm, then see how many whole circumferences fit.", f"C = π × {d} = {C} cm. {L_} m = {L_ * 100} cm. {L_ * 100} ÷ {C} = {round(L_ * 100 / C, 2)}…: {n} complete turns.", wd=1)
def j_U13L3_rad():
    who = rng.choice(NAMES); r = rng.choice([x / 2 for x in range(3, 31)]); right = rng.random() < 0.5; k = 2 * r if right else r
    fr_ = lambda v: int(v) if float(v).is_integer() else v
    q = f"A circle has radius {fr_(r)} cm. {who} says its circumference is {fr_(k)}π cm. Is {who} right? Find the circumference to 1 d.p."
    v = _d1(2 * math.pi * r)
    return J("j-U13L3-rad", 1, q, right, "Circumference, to 1 d.p. (cm)", v, f"C = πd and d = 2 × {fr_(r)} = {fr_(2 * r)} cm, so C = {fr_(2 * r)}π = {v} cm. {who} is {'right' if right else 'wrong: they used the radius as the diameter'}.", "Is the number in front of π the radius or the diameter?")
STEPS2.update({"U13-L3": [(s_U13L3_semi, "medium"), (s_U13L3_wheel, "hard")]})
GENS2.update({"U13-L3": [(j_U13L3_rad, "medium")]})
def s_U13L4_lsh():
    W = rng.randint(8, 16); H = rng.randint(6, 13); a = rng.randint(2, W - 3); b = rng.randint(2, H - 3)
    q = f"An L-shape is {W} cm wide and {H} cm tall. Its top edge is {a} cm long and its right-hand edge is {b} cm long. Find its perimeter."
    return STP("st-U13L4-lsh", 1, q, [("The missing length across (cm)", W - a, f"{W} − {a}"), ("The missing length up (cm)", H - b, f"{H} − {b}")], ("Perimeter (cm)", 2 * (W + H)), f"{W}+{b}+s[0]+s[1]+{a}+{H}",
        "The edges across the top add up to the full width, and the edges up the side add up to the full height. Then add all six sides.", f"Across: {W} − {a} = {W - a} cm. Up: {H} − {b} = {H - b} cm. Perimeter = {W} + {b} + {W - a} + {H - b} + {a} + {H} = {2 * (W + H)} cm.", wd=0)
def s_U13L4_rsemi():
    L_ = rng.randint(6, 25); w = rng.randint(3, 14)
    if w >= L_: return None
    st = 2 * L_ + w; arc = _d1(math.pi * w / 2); per = _d1(st + math.pi * w / 2)
    if abs(_d1(st + arc) - per) > 1e-9: return None
    q = f"A rectangle {L_} cm by {w} cm has a semicircle on one {w} cm end. Find the perimeter to 1 d.p."
    return STP("st-U13L4-rsemi", 2, q, [("The straight edges on the outside (cm)", st, f"{L_} + {w} + {L_}: the join is inside"), ("The curved edge, to 1 d.p. (cm)", arc, f"π × {w} ÷ 2")], ("Perimeter, to 1 d.p. (cm)", per), "s[0]+s[1]",
        "Leave out the edge under the semicircle: it's inside. Add the curve: half the circumference.", f"Straight: {L_} + {w} + {L_} = {st} cm. Curve: π × {w} ÷ 2 = {arc} cm. Perimeter = {per} cm.", wd=1)
def s_U13L4_cut():
    W = rng.randint(8, 20); H = rng.randint(5, 12); d = rng.randint(2, min(W - 2, 2 * H - 2))
    st = 2 * W + 2 * H - d; arc = _d1(math.pi * d / 2); per = _d1(st + math.pi * d / 2)
    if abs(_d1(st + arc) - per) > 1e-9: return None
    q = f"A semicircle of diameter {d} cm is cut from the middle of a {W} cm side of a {W} cm by {H} cm rectangle. Find the perimeter to 1 d.p."
    return STP("st-U13L4-cut", 2, q, [("The straight edges that are left (cm)", st, f"{W} + {H} + {H} + ({W} − {d})"), ("The curved edge, to 1 d.p. (cm)", arc, f"π × {d} ÷ 2")], ("Perimeter, to 1 d.p. (cm)", per), "s[0]+s[1]",
        "The gap isn't an edge any more, but the perimeter goes round the curve of the gap.", f"Straight: {W} + {H} + {H} + {W - d} = {st} cm. Curve: π × {d} ÷ 2 = {arc} cm. Perimeter = {per} cm.", wd=1)
def j_U13L4_join():
    who = rng.choice(NAMES); h = rng.randint(2, 8); a = rng.randint(3, 12); b = rng.randint(2, 10)
    if h in (a, b): return None
    right = rng.random() < 0.5; k = 2 * h if right else h
    q = f"A {a} cm by {h} cm rectangle and a {b} cm by {h} cm rectangle are joined along their {h} cm sides. {who} says the new perimeter is {k} cm less than the two separate perimeters added together. Is {who} right? Find the new perimeter."
    v = 2 * (a + b + h)
    if v in nums_in(q): return None
    return J("j-U13L4-join", 1, q, right, "Perimeter (cm)", v, f"The {h} cm join was in both perimeters and is now inside, so it comes off twice: {2 * h} cm less. {who} is {'right' if right else 'wrong'}. New perimeter = 2 × ({a} + {b} + {h}) = {v} cm.", "How many times was the join counted in the two separate perimeters?")
def j_U13L4_semi():
    who = rng.choice(NAMES); L_ = rng.randint(6, 20); w = 2 * rng.randint(2, 6)
    if w >= L_: return None
    right = rng.random() < 0.5; st = 2 * L_ + w if right else 2 * L_ + 2 * w
    q = f"A rectangle {L_} cm by {w} cm has a semicircle on one {w} cm end. {who} says its perimeter is {st} + {w // 2}π cm. Is {who} right? Find the perimeter to 1 d.p."
    v = _d1(2 * L_ + w + math.pi * w / 2)
    return J("j-U13L4-semi", 2, q, right, "Perimeter, to 1 d.p. (cm)", v, f"The straight edges on the outside are {L_} + {w} + {L_} = {2 * L_ + w} cm (the {w} cm join is inside), and the curve is π × {w} ÷ 2 = {w // 2}π. {who} is {'right' if right else 'wrong: they counted the join'}. Perimeter = {2 * L_ + w} + {w // 2}π = {v} cm.", "Is the edge under the semicircle on the outside?")
STEPS2.update({"U13-L4": [(s_U13L4_lsh, "medium"), (s_U13L4_rsemi, "medium"), (s_U13L4_cut, "hard")]})
GENS2.update({"U13-L4": [(j_U13L4_join, "medium"), (j_U13L4_semi, "hard")]})
def s_U13L5_d():
    d = rng.randint(3, 30); r = d / 2; A = _d1(math.pi * r * r)
    fr_ = lambda v: int(v) if float(v).is_integer() else v
    q = f"A circle has diameter {d} cm. Find its area to 1 d.p."
    return STP("st-U13L5-d", 1, q, [("Radius (cm)", fr_(r), f"{d} ÷ 2")], ("Area, to 1 d.p. (cm²)", A), "Math.PI*s[0]*s[0]",
        "Halve the diameter to get the radius, then A = π × r².", f"r = {d} ÷ 2 = {fr_(r)} cm. A = π × {fr_(r)}² = {A} cm².", wd=1)
def s_U13L5_ring():
    R_ = rng.randint(4, 15); r = rng.randint(1, R_ - 1); A = _d1(math.pi * (R_ * R_ - r * r))
    q = f"A ring has outer radius {R_} cm and inner radius {r} cm. Find its area to 1 d.p."
    return STP("st-U13L5-ring", 2, q, [("Big circle = __π (cm²)", R_ * R_, f"{R_}²"), ("Small circle = __π (cm²)", r * r, f"{r}²")], ("Area, to 1 d.p. (cm²)", A), "Math.PI*(s[0]-s[1])",
        "Whole − hole: the big circle's area minus the small circle's area.", f"π × {R_}² − π × {r}² = {R_ * R_}π − {r * r}π = {R_ * R_ - r * r}π = {A} cm².", wd=1)
def s_U13L5_back():
    A = rng.randint(20, 600); r2 = _d1(A / math.pi); r = _d1(math.sqrt(A / math.pi))
    if abs(_d1(math.sqrt(r2)) - r) > 1e-9: return None
    q = f"A circle has area {A} cm². Find its radius to 1 d.p."
    return STP("st-U13L5-back", 1, q, [("r², to 1 d.p.", r2, f"{A} ÷ π")], ("Radius, to 1 d.p. (cm)", r), "Math.sqrt(s[0])",
        "A = πr², so r² = A ÷ π. Then square root.", f"r² = {A} ÷ π = {r2}. r = √{r2} = {r} cm.", wd=1)
def s_U13L5_sq():
    sd = rng.randint(4, 24); c = _d1(math.pi * sd * sd / 4); A = _d1(sd * sd - math.pi * sd * sd / 4)
    if abs(_d1(sd * sd - c) - A) > 1e-9: return None
    q = f"A circle fits exactly inside a square of side {sd} cm. Find the area of the square not covered by the circle, to 1 d.p."
    return STP("st-U13L5-sq", 2, q, [("Area of the square (cm²)", sd * sd, f"{sd} × {sd}"), ("Area of the circle, to 1 d.p. (cm²)", c, f"π × {sd / 2 if sd % 2 else sd // 2}²")], ("Area not covered, to 1 d.p. (cm²)", A), "s[0]-s[1]",
        "The circle's radius is half the side. Whole − hole: the square minus the circle.", f"Square: {sd * sd} cm². Circle: π × {sd / 2 if sd % 2 else sd // 2}² = {c} cm². {sd * sd} − {c} = {A} cm².", wd=1)
def j_U13L5_sq():
    who = rng.choice(NAMES); r = rng.randint(3, 15); right = rng.random() < 0.5; k = r * r if right else 2 * r
    q = f"A circle has radius {r} cm. {who} says its area is {k}π cm². Is {who} right? Find the area to 1 d.p."
    v = _d1(math.pi * r * r)
    return J("j-U13L5-sq", 1, q, right, "Area, to 1 d.p. (cm²)", v, f"A = π × {r}² = {r * r}π = {v} cm². {who} is {'right' if right else 'wrong: they doubled the radius instead of squaring it'}.", "Is r² the same as 2 × r?")
def j_U13L5_ring():
    who = rng.choice(NAMES); R_ = rng.randint(4, 12); r = rng.randint(1, R_ - 1); right = rng.random() < 0.5; k = R_ * R_ - r * r if right else (R_ - r) ** 2
    q = f"A ring has outer radius {R_} cm and inner radius {r} cm. {who} says its area is {k}π cm². Is {who} right? Find the area to 1 d.p."
    v = _d1(math.pi * (R_ * R_ - r * r))
    return J("j-U13L5-ring", 2, q, right, "Area, to 1 d.p. (cm²)", v, f"Ring = π × {R_}² − π × {r}² = {R_ * R_ - r * r}π = {v} cm². {who} is {'right' if right else 'wrong: π × (' + str(R_) + ' − ' + str(r) + ')² is a small circle, not the ring'}.", "Whole − hole: areas, not radii.")
STEPS2.update({"U13-L5": [(s_U13L5_d, "medium"), (s_U13L5_ring, "medium"), (s_U13L5_back, "hard"), (s_U13L5_sq, "hard")]})
GENS2.update({"U13-L5": [(j_U13L5_sq, "medium"), (j_U13L5_ring, "hard")]})
def _nice2(v): return abs(v * 100 - round(v * 100)) < 1e-9
def _n2(v): v = round(v, 2); return int(v) if float(v).is_integer() else v
def s_U13L6_frac():
    th = rng.choice([90, 180, 120, 60, 45, 270, 30, 240]); r = rng.randint(2, 15); A = _d1(th / 360 * math.pi * r * r)
    q = f"A sector has angle {th}° and radius {r} cm. Find its area to 1 d.p."
    return STP("st-U13L6-frac", 1, q, [("Whole circle = __π (cm²)", r * r, f"{r}²")], ("Area, to 1 d.p. (cm²)", A), f"s[0]*{th}/360*Math.PI",
        "Angle ÷ 360 gives the fraction of the circle. Take that fraction of the circle's area.", f"Whole circle = π × {r}² = {r * r}π. {th}/360 × {r * r}π = {_n2(th / 360 * r * r)}π = {A} cm².", wd=1)
def s_U13L6_major():
    th = rng.choice([90, 60, 120, 45, 30, 72, 40]); r = rng.randint(3, 15); A = _d1((360 - th) / 360 * math.pi * r * r)
    q = f"A {th}° sector is cut out of a circle of radius {r} cm. Find the area that is left, to 1 d.p."
    return STP("st-U13L6-major", 1, q, [("The angle that is left (°)", 360 - th, f"360 − {th}")], ("Area left, to 1 d.p. (cm²)", A), f"s[0]/360*Math.PI*{r * r}",
        "The rest of the circle is a sector too: its angle is 360° minus the angle cut out.", f"360 − {th} = {360 - th}°. {360 - th}/360 × π × {r}² = {A} cm².", wd=1)
def s_U13L6_back():
    r = rng.randint(3, 10); C = math.pi * r * r; A = rng.randint(5, int(C * 0.9)); c1 = _d1(C); v = round(A / C * 360)
    if round(A / c1 * 360) != v or abs(A / C * 360 - v) > 0.45: return None
    q = f"A sector of a circle of radius {r} cm has area {A} cm². Find its angle to the nearest degree."
    return STP("st-U13L6-back", 2, q, [("Area of the whole circle, to 1 d.p. (cm²)", c1, f"π × {r}²")], ("Angle, to the nearest degree (°)", v), f"Math.round({A}/s[0]*360)",
        "The sector's area ÷ the circle's area gives the fraction of the circle. Multiply by 360.", f"Circle = π × {r}² = {c1} cm². {A} ÷ {c1} × 360 = {round(A / C * 360, 1)}…, so {v}°.", wd=0)
def j_U13L6_sq():
    who = rng.choice(NAMES); th = rng.choice([90, 180, 120, 60, 45, 270, 30]); r = rng.randint(2, 12); good = th / 360 * r * r; bad = th / 360 * r
    if not (_nice2(good) and _nice2(bad)) or abs(good - bad) < 1e-9: return None
    right = rng.random() < 0.5; k = good if right else bad
    q = f"A sector has angle {th}° and radius {r} cm. {who} says its area is {_n2(k)}π cm². Is {who} right? Find the area to 1 d.p."
    v = _d1(good * math.pi)
    return J("j-U13L6-sq", 1, q, right, "Area, to 1 d.p. (cm²)", v, f"{th}/360 × π × {r}² = {_n2(good)}π = {v} cm². {who} is {'right' if right else 'wrong: they used π × ' + str(r) + ' instead of π × ' + str(r) + '²'}.", "Is the radius squared?")
def j_U13L6_double():
    who = rng.choice(NAMES); th = rng.choice([30, 40, 45, 60, 90, 120]); r = rng.randint(2, 8); right = rng.random() < 0.5; k = 8 if right else rng.choice([2, 4])
    q = f"A {th}° sector has radius {r} cm. {who} says a sector with double the angle and double the radius has {k} times the area. Is {who} right? Find the area of the bigger sector to 1 d.p."
    v = _d1(2 * th / 360 * math.pi * (2 * r) ** 2)
    if v in nums_in(q): return None
    return J("j-U13L6-double", 2, q, right, "Area, to 1 d.p. (cm²)", v, f"Doubling the angle doubles the area; doubling the radius multiplies it by 2² = 4. Together: 8 times. {who} is {'right' if right else 'wrong'}. {2 * th}/360 × π × {2 * r}² = {v} cm².", "What does doubling the radius do to r²?")
STEPS2.update({"U13-L6": [(s_U13L6_frac, "medium"), (s_U13L6_major, "medium"), (s_U13L6_back, "hard")]})
GENS2.update({"U13-L6": [(j_U13L6_sq, "medium"), (j_U13L6_double, "hard")]})
def s_U13L7_rsemi():
    L_ = rng.randint(6, 20); w = 2 * rng.randint(2, 6)
    if w >= L_: return None
    sm = _d1(math.pi * (w / 2) ** 2 / 2); A = _d1(L_ * w + math.pi * (w / 2) ** 2 / 2)
    if abs(_d1(L_ * w + sm) - A) > 1e-9: return None
    q = f"A rectangle {L_} cm by {w} cm has a semicircle on one {w} cm end. Find its area to 1 d.p."
    return STP("st-U13L7-rsemi", 1, q, [("Area of the rectangle (cm²)", L_ * w, f"{L_} × {w}"), ("Area of the semicircle, to 1 d.p. (cm²)", sm, f"½ × π × {w // 2}²")], ("Total area, to 1 d.p. (cm²)", A), "s[0]+s[1]",
        "Split it into a rectangle and a semicircle. The semicircle's radius is half the end of the rectangle.", f"{L_} × {w} = {L_ * w}. ½ × π × {w // 2}² = {sm}. {L_ * w} + {sm} = {A} cm².", wd=1)
def s_U13L7_corners():
    W = rng.randint(10, 25); H = rng.randint(8, 18); r = rng.randint(1, min(W, H) // 2)
    c = _d1(math.pi * r * r); A = _d1(W * H - math.pi * r * r)
    if abs(_d1(W * H - c) - A) > 1e-9: return None
    q = f"Quarter circles of radius {r} cm are cut from each corner of a {W} cm by {H} cm rectangle. Find the area left, to 1 d.p."
    return STP("st-U13L7-corners", 1, q, [("Area of the rectangle (cm²)", W * H, f"{W} × {H}"), ("Area cut out, to 1 d.p. (cm²)", c, f"four quarters = one circle: π × {r}²")], ("Area left, to 1 d.p. (cm²)", A), "s[0]-s[1]",
        "The four corners make one whole circle. Rectangle − circle.", f"{W} × {H} = {W * H}. Four quarters = π × {r}² = {c}. {W * H} − {c} = {A} cm².", wd=1)
def s_U13L7_sect():
    th = rng.choice([30, 45, 60, 72, 90, 120, 135, 150, 240, 270]); r = rng.randint(2, 15)
    arc = _d1(th / 360 * 2 * math.pi * r); P_ = _d1(th / 360 * 2 * math.pi * r + 2 * r)
    if abs(_d1(arc + 2 * r) - P_) > 1e-9: return None
    q = f"A {th}° sector has radius {r} cm. Find its perimeter to 1 d.p."
    return STP("st-U13L7-sect", 2, q, [("Arc length, to 1 d.p. (cm)", arc, f"{th}/360 × 2 × π × {r}")], ("Perimeter, to 1 d.p. (cm)", P_), f"s[0]+{2 * r}",
        "The arc is the same fraction of the circumference as the angle is of 360°. Then add the two radii.", f"Arc = {th}/360 × 2 × π × {r} = {arc} cm. Perimeter = {arc} + {r} + {r} = {P_} cm.", wd=1)
def j_U13L7_corners():
    who = rng.choice(NAMES); W = rng.randint(10, 25); H = rng.randint(8, 18); r = rng.randint(1, min(W, H) // 2); right = rng.random() < 0.5; k = r * r if right else 4 * r * r
    q = f"Quarter circles of radius {r} cm are cut from each corner of a {W} cm by {H} cm rectangle. {who} says the total area cut out is {k}π cm². Is {who} right? Find the area left, to 1 d.p."
    v = _d1(W * H - math.pi * r * r)
    return J("j-U13L7-corners", 1, q, right, "Area left, to 1 d.p. (cm²)", v, f"The four quarter circles make one circle: π × {r}² = {r * r}π. {who} is {'right' if right else 'wrong: that is four whole circles'}. {W * H} − {r * r}π = {v} cm².", "How many whole circles do the four corners make?")
def j_U13L7_perim():
    who = rng.choice(NAMES); th = rng.choice([30, 45, 60, 90, 120, 180, 270]); r = rng.randint(2, 12); k = th / 360 * 2 * r
    if not _nice2(k): return None
    right = rng.random() < 0.5; m = 2 * r if right else r
    q = f"A {th}° sector has radius {r} cm. {who} says its perimeter is {_n2(k)}π + {m} cm. Is {who} right? Find the perimeter to 1 d.p."
    v = _d1(k * math.pi + 2 * r)
    return J("j-U13L7-perim", 2, q, right, "Perimeter, to 1 d.p. (cm)", v, f"Arc = {th}/360 × 2 × π × {r} = {_n2(k)}π, plus two radii: {2 * r} cm. {who} is {'right' if right else 'wrong: a sector has two radii, not one'}. {_n2(k)}π + {2 * r} = {v} cm.", "Trace the edge: how many radii?")
STEPS2.update({"U13-L7": [(s_U13L7_rsemi, "medium"), (s_U13L7_sect, "medium"), (s_U13L7_corners, "hard")]})
GENS2.update({"U13-L7": [(j_U13L7_corners, "medium"), (j_U13L7_perim, "hard")]})
def s_U13L8_lap():
    L_ = rng.randint(60, 110); d = rng.randint(50, 80); b = _d1(math.pi * d); P_ = _d1(2 * L_ + math.pi * d)
    if abs(_d1(2 * L_ + b) - P_) > 1e-9: return None
    q = f"A track has straights of {L_} m and bends of diameter {d} m. Find the length of a lap to 1 d.p."
    return STP("st-U13L8-lap", 1, q, [("The two straights (m)", 2 * L_, f"2 × {L_}"), ("The two bends, to 1 d.p. (m)", b, f"one circle: π × {d}")], ("Lap, to 1 d.p. (m)", P_), "s[0]+s[1]",
        "Two straights, and the two semicircular bends make one whole circle.", f"2 × {L_} = {2 * L_}. π × {d} = {b}. Lap = {P_} m.", wd=1)
def s_U13L8_area():
    L_ = rng.randint(60, 110); d = 2 * rng.randint(25, 40); c = _d1(math.pi * (d / 2) ** 2); A = _d1(L_ * d + math.pi * (d / 2) ** 2)
    if abs(_d1(L_ * d + c) - A) > 1e-9: return None
    q = f"A track has straights of {L_} m and bends of diameter {d} m. Find the area inside it to 1 d.p."
    return STP("st-U13L8-area", 2, q, [("The rectangle in the middle (m²)", L_ * d, f"{L_} × {d}"), ("The two ends together, to 1 d.p. (m²)", c, f"one circle: π × {d // 2}²")], ("Area, to 1 d.p. (m²)", A), "s[0]+s[1]",
        "A rectangle (straight × diameter) plus the two ends, which make one circle.", f"{L_} × {d} = {L_ * d}. π × {d // 2}² = {c}. Area = {A} m².", wd=1)
def s_U13L8_lane():
    L_ = rng.randint(60, 110); r = rng.randint(25, 40); ring = _d1(math.pi * (2 * r + 1)); A = _d1(2 * L_ + math.pi * (2 * r + 1))
    if abs(_d1(2 * L_ + ring) - A) > 1e-9: return None
    q = f"A lane 1 m wide runs round a track with straights of {L_} m and bends of radius {r} m. Find the area of the lane to 1 d.p."
    return STP("st-U13L8-lane", 2, q, [("The two straight parts (m²)", 2 * L_, f"2 × {L_} × 1"), ("The curved parts, to 1 d.p. (m²)", ring, f"a ring: π × {r + 1}² − π × {r}²")], ("Area of the lane, to 1 d.p. (m²)", A), "s[0]+s[1]",
        "Two thin rectangles along the straights, plus the curved parts, which make a ring.", f"2 × {L_} × 1 = {2 * L_}. π × {r + 1}² − π × {r}² = {2 * r + 1}π = {ring}. Total {A} m².", wd=1)
def j_U13L8_bends():
    who = rng.choice(NAMES); L_ = rng.randint(60, 110); d = rng.randint(50, 80); right = rng.random() < 0.5; k = d if right else 2 * d
    q = f"A track has straights of {L_} m and bends of diameter {d} m. {who} says the two bends together are {k}π m long. Is {who} right? Find the length of a lap to 1 d.p."
    v = _d1(2 * L_ + math.pi * d)
    return J("j-U13L8-bends", 1, q, right, "Lap, to 1 d.p. (m)", v, f"Each bend is a semicircle, so the two make one circle: π × {d} = {d}π m. {who} is {'right' if right else 'wrong: that is two whole circles'}. Lap = 2 × {L_} + {d}π = {v} m.", "Two semicircles make how many circles?")
def j_U13L8_stagger():
    who = rng.choice(NAMES); w = rng.choice([1, 1.2, 1.25, 1.5, 2]); n = rng.randint(2, 6); right = rng.random() < 0.5; k = 2 * (n - 1) * w if right else (n - 1) * w
    q = f"Lanes are {w} m wide. {who} says lane {n} should start {_n2(k)}π m ahead of lane 1. Is {who} right? Find how far ahead it should start, to 1 d.p."
    v = _d1(2 * math.pi * (n - 1) * w)
    if v in nums_in(q): return None
    return J("j-U13L8-stagger", 2, q, right, "Distance, to 1 d.p. (m)", v, f"Each lane out makes the bends 2 × {w} m wider across, adding π × {_n2(2 * w)}. Lane {n} is {n - 1} lane{'s' if n > 2 else ''} out: {_n2(2 * (n - 1) * w)}π = {v} m. {who} is {'right' if right else 'wrong: the diameter grows by two lane widths per lane'}.", "How much wider across are the bends, one lane out?")
STEPS2.update({"U13-L8": [(s_U13L8_lap, "medium"), (s_U13L8_area, "medium"), (s_U13L8_lane, "hard")]})
GENS2.update({"U13-L8": [(j_U13L8_bends, "medium"), (j_U13L8_stagger, "hard")]})

ADJ14 = {3: "triangular", 5: "pentagonal", 6: "hexagonal", 7: "heptagonal", 8: "octagonal", 9: "nonagonal", 10: "decagonal"}
def _an1(n): return "An" if str(n).startswith(("8", "11", "18")) else "A"
def s_U1L1_nth():
    c = rng.choice(range(4, 13)); a = rng.choice(range(1, c + 1)); n = rng.choice(range(8, 21)); v = a + c * (n - 1)
    q = f"{_an1(c)} {c}-column number grid starts at 1. Find the {n}th term of the column that starts with {a}."
    if v in nums_in(q): return None
    return STP("st-U1L1-nth", 1, q, [("Difference down the column", c, f"{c} columns")], ("Term", v), f"{a}+s[0]*{n - 1}",
        "The difference down a column is the number of columns. Add it once for each step down.", f"+{c} each time; {a} + {n - 1} × {c} = {v}.", wd=1)
def s_U1L1_shift():
    d = rng.choice(range(3, 10)); a = rng.choice(range(1, d)); n = rng.choice([20, 25, 30, 40]); v = n * d - (d - a)
    q = f"The sequence {a}, {a + d}, {a + 2 * d}, {a + 3 * d}, … is a times table shifted down. Find its {n}th term."
    if v in nums_in(q) or n * d in nums_in(q): return None
    return STP("st-U1L1-shift", 2, q, [(f"The {n}th multiple of {d}", n * d, f"{n} × {d}")], ("Term", v), f"s[0]-{d - a}",
        f"It is the {d} times table shifted down {d - a}: find the multiple, then shift it.", f"{n} × {d} = {n * d}; shifted down {d - a}: {v}.", wd=1)
def s_U1L1_which():
    d = rng.choice(range(3, 10)); a = rng.choice(range(1, d + 1)); n = rng.choice(range(12, 31)); X = a + d * (n - 1)
    q = f"Which term of the sequence {a}, {a + d}, {a + 2 * d}, … is {X}?"
    if n in nums_in(q) or X - a in nums_in(q): return None
    return STP("st-U1L1-which", 2, q, [(f"{X} − the first term", X - a, f"{X} − {a}")], ("Term number", n), f"s[0]/{d}+1",
        "Subtract the first term: what's left is a number of jumps of the difference.", f"{X} − {a} = {X - a} = {n - 1} × {d}, so it is {n - 1} jumps after the 1st term: the {n}th term.", wd=1)
def x_U1_pct():
    c = rng.choice([4, 5, 6, 8, 10]); a = rng.choice(range(1, c + 1)); n = rng.choice(range(6, 15)); t = a + c * (n - 1); p = rng.choice([10, 20, 25, 50])
    if t * p % 100: return None
    v = t + t * p // 100
    q = f"{_an1(c)} {c}-column number grid starts at 1. Take the {n}th term of the column that starts with {a}, and increase it by {p}%. What do you get?"
    if v in nums_in(q) or t in nums_in(q): return None
    return STP("xt-U1-pct", 2, q, [("The term", t, f"{a} + {n - 1} × {c}")], ("After the increase", v), f"s[0]*{1 + p / 100}",
        "Find the term first (the difference down a column is the number of columns), then increase it by the percentage.", f"{a} + {n - 1} × {c} = {t}; {p}% of {t} is {t * p // 100}; {t} + {t * p // 100} = {v}.", ao="P", xt=1, needs=["U1-L1"])
def j_U1L1_below():
    who = rng.choice(NAMES); c = rng.choice(range(4, 13)); x = rng.choice(range(10, 60)); right = rng.random() < 0.5; claim = f"{x + c}" if right else f"{x + 1}"
    q = f"{who} says the number directly below {x} in {_an1(c).lower()} {c}-column grid is {claim}. Is {who} right? Find the number three rows below {x}."
    if x + 3 * c in nums_in(q): return None
    return J("j-U1L1-below", 1, q, right, "Three rows below", x + 3 * c, f"Down one row adds the number of columns, {c}: below {x} is {x + c}, so {who} is {'right' if right else 'wrong: + 1 is next to it'}. Three rows: {x} + 3 × {c} = {x + 3 * c}.", "Down one row adds how many?")
def j_U1L1_shift():
    who = rng.choice(NAMES); d = rng.choice(range(3, 10)); a = rng.choice(range(1, d)); right = rng.random() < 0.5; claim = f"shifted down {d - a}" if right else f"shifted up {a}"
    n = rng.choice([20, 30, 50]); v = n * d - (d - a)
    q = f"{who} says {a}, {a + d}, {a + 2 * d}, … is the {d} times table {claim}. Is {who} right? Find its {n}th term."
    if v in nums_in(q): return None
    return J("j-U1L1-shift", 2, q, right, "Term", v, f"The multiples are {d}, {2 * d}, {3 * d}; each term is {d - a} less, so it is shifted down {d - a}: {who} is {'right' if right else 'wrong'}. {n} × {d} − {d - a} = {v}.", "Compare each term with the matching multiple.")
def s_U1L1_col():
    c = rng.choice(range(5, 13)); X = rng.choice(range(60, 160)); k = (X - 1) % c + 1; m = X - k
    if m == 0: return None
    q = f"{_an1(c)} {c}-column number grid starts at 1. Which column is {X} in?"
    if k in nums_in(q) or m in nums_in(q): return None
    return STP("st-U1L1-col", 1, q, [(f"The multiple of {c} that ends the row before", m, f"{m // c} × {c}")], ("Column", k), f"{X}-s[0]",
        "The last column holds the multiples of the number of columns. Find the one just before, then count on.", f"{m} = {m // c} × {c} ends a row; {X} − {m} = {k}: column {k}.", wd=1)
def s_U1L1_both():
    import math
    p_ = rng.choice(range(2, 8)); q_ = rng.choice(range(2, 8)); sft = rng.choice(range(1, 6))
    if p_ == q_ or p_ % q_ == 0 or q_ % p_ == 0: return None
    L = p_ * q_ // math.gcd(p_, q_)
    q = f"Two sequences: the {p_} times table shifted up {sft}, and the {q_} times table shifted up {sft}. What is the smallest number in both?"
    if L + sft in nums_in(q) or L in nums_in(q): return None
    return STP("st-U1L1-both", 2, q, [("The first number in both times tables", L, f"multiples of {p_} and {q_}")], ("Smallest number in both", L + sft), f"s[0]+{sft}",
        "Both sequences are shifted by the same amount, so they meet where the times tables meet.", f"{p_} and {q_} first meet at {L}; shifted up {sft}: {L + sft}.", wd=1)
STEPS2.update({"U1-L1": [(s_U1L1_nth, "medium"), (s_U1L1_shift, "medium"), (s_U1L1_col, "medium"), (s_U1L1_which, "hard"), (s_U1L1_both, "hard"), (x_U1_pct, "hard")]})
GENS2.update({"U1-L1": [(j_U1L1_below, "medium"), (j_U1L1_shift, "hard")]})
def _ord2(n): return f"{n}{'th' if n % 100 in (11, 12, 13) else {1: 'st', 2: 'nd', 3: 'rd'}.get(n % 10, 'th')}"
def s_U1L2_cell():
    c = rng.choice(range(5, 13)); r = rng.choice(range(8, 26)); k = rng.choice(range(1, c + 1)); v = c * (r - 1) + k
    q = f"{_an1(c)} {c}-column number grid starts at 1. Use a tracking calculation to find the number in row {r}, column {k}."
    if v in nums_in(q) or c * (r - 1) in nums_in(q): return None
    return STP("st-U1L2-cell", 1, q, [("Full rows above it", r - 1, f"row {r} − 1")], ("Number", v), f"{c}*s[0]+{k}",
        "Count the full rows above the number, multiply by the columns, then go across to the column.", f"{r - 1} full rows: {c} × {r - 1} + {k} = {v}.", wd=1)
def s_U1L2_where():
    c = rng.choice(range(5, 13)); X = rng.choice(range(70, 220)); k = (X - 1) % c + 1; m = X - k; r = m // c + 1
    if m == 0: return None
    q = f"{_an1(c)} {c}-column number grid starts at 1. Which row is {X} in?"
    if r in nums_in(q) or m in nums_in(q): return None
    return STP("st-U1L2-where", 1, q, [(f"Full rows before {X}", m // c, f"{m} = {m // c} × {c}")], ("Row", r), "s[0]+1",
        "Split the number into full rows of the columns and the rest. It is in the next row.", f"{X} = {c} × {m // c} + {k}: {m // c} full rows, so row {r}.", wd=1)
def s_U1L2_nth():
    d = rng.choice(range(4, 13)); sh = rng.choice(range(1, d)); a = d - sh; n = rng.choice(range(15, 61)); v = d * n - sh
    q = f"{a}, {a + d}, {a + 2 * d}, {a + 3 * d}, … is a column of {_an1(d).lower()} {d}-column grid. Use a tracking calculation to find its {_ord2(n)} term."
    if v in nums_in(q) or d * n in nums_in(q): return None
    return STP("st-U1L2-nth", 2, q, [(f"End of row {n}", d * n, f"{d} × {n}")], (f"{_ord2(n)} term", v), f"s[0]-{sh}",
        "The row is the position. Row n ends at columns × n; the column is the same number back every row.", f"{d} × {n} − {sh} = {v}.", wd=1)
def s_U1L2_pos():
    d = rng.choice(range(4, 13)); sh = rng.choice(range(1, d)); a = d - sh; n = rng.choice(range(18, 80)); X = d * n - sh
    q = f"Which position in the sequence {a}, {a + d}, {a + 2 * d}, {a + 3 * d}, … is {X}?"
    if n in nums_in(q) or X + sh in nums_in(q): return None
    return STP("st-U1L2-pos", 2, q, [(f"{X} + {sh}", X + sh, f"undo − {sh}")], ("Position", n), f"s[0]/{d}",
        "The tracking calculation is columns × position − shift. Undo it: add the shift back, then divide.", f"{X} + {sh} = {X + sh} = {d} × {n}: position {n}.", wd=1)
def s_U1L2_cols():
    c = rng.choice(range(5, 13)); r = rng.choice(range(5, 13)); k = rng.choice(range(1, c)); v = c * (r - 1) + k
    q = f"In a number grid starting at 1, the number in row {r}, column {k} is {v}. How many columns does the grid have?"
    if c in nums_in(q) or v - k in nums_in(q): return None
    return STP("st-U1L2-cols", 1, q, [(f"{v} − {k}", v - k, "take off the column")], ("Columns", c), f"s[0]/{r - 1}",
        "Take off the column number: what's left is the full rows, each the width of the grid.", f"{v} − {k} = {v - k} = {r - 1} full rows × {c}: {c} columns.", ao="R", wd=1)
def x_U1L2_ratio():
    d = rng.choice(range(4, 11)); sh = rng.choice(range(1, d)); n = rng.choice(range(6, 21)); t = d * n - sh; p_, q_ = rng.choice([(1, 2), (2, 3), (1, 3), (3, 4), (2, 5), (1, 4)])
    if t % (p_ + q_): return None
    big = t // (p_ + q_) * q_
    q = f"The tracking calculation for a sequence is {d} × n − {sh}. Share its {_ord2(n)} term in the ratio {p_} : {q_}. What is the larger share?"
    if t in nums_in(q) or big in nums_in(q): return None
    return STP("xt-U1L2-ratio", 2, q, [(f"The {_ord2(n)} term", t, f"{d} × {n} − {sh}")], ("Larger share", big), f"s[0]/{p_ + q_}*{q_}",
        "Find the term first, then split it into equal parts.", f"{d} × {n} − {sh} = {t}; {p_ + q_} parts of {t // (p_ + q_)}; larger share {q_} × {t // (p_ + q_)} = {big}.", ao="P", xt=1, needs=["U1-L2"])
def j_U1L2_rows():
    who = rng.choice(NAMES); c = rng.choice(range(5, 13)); r = rng.choice(range(6, 15)); k = rng.choice(range(1, c + 1)); right = rng.random() < 0.5
    claim = f"{c} × {r - 1} + {k}" if right else f"{c} × {r} + {k}"; r2 = r + rng.choice(range(5, 11)); v = c * (r2 - 1) + k
    q = f"{who} says the number in row {r}, column {k} of {_an1(c).lower()} {c}-column grid starting at 1 is {claim}. Is {who} right? Find the number in row {r2}, column {k}."
    if v in nums_in(q): return None
    return J("j-U1L2-rows", 1, q, right, "Number", v, f"Row {r} has {r - 1} full rows above it, so it is {c} × {r - 1} + {k}: {who} is {'right' if right else 'wrong: row ' + str(r) + ' is not full'}. Row {r2}: {c} × {r2 - 1} + {k} = {v}.", "How many full rows are above row " + str(r) + "?")
def j_U1L2_nth():
    who = rng.choice(NAMES); d = rng.choice(range(4, 11)); sh = rng.choice(range(1, d)); a = d - sh; right = rng.random() < 0.5
    claim = f"{d} × n − {sh}" if right else f"{d} × n + {a}"; n = rng.choice([25, 30, 40, 50]); v = d * n - sh
    q = f"{who} says the term in position n of {a}, {a + d}, {a + 2 * d}, … is {claim}. Is {who} right? Find its {_ord2(n)} term."
    if v in nums_in(q): return None
    return J("j-U1L2-nth", 2, q, right, f"{_ord2(n)} term", v, f"Check the 1st term: {d} × 1 − {sh} = {a}{'' if right else f', but {d} × 1 + {a} = {d + a}'}. {who} is {'right' if right else 'wrong'}. {d} × {n} − {sh} = {v}.", "Put n = 1 into the calculation.")
STEPS2.update({"U1-L2": [(s_U1L2_cell, "medium"), (s_U1L2_nth, "medium"), (s_U1L2_where, "medium"), (s_U1L2_pos, "hard"), (s_U1L2_cols, "hard"), (x_U1L2_ratio, "hard")]})
GENS2.update({"U1-L2": [(j_U1L2_rows, "medium"), (j_U1L2_nth, "hard")]})
def _l3(a, d, k=4): return ", ".join(str(a + i * d) for i in range(k)) + ", …"
def s_U1L3_gap():
    a = rng.choice(range(2, 30)); d = rng.choice(range(3, 13)); k = rng.choice([4, 5]); last = a + (k - 1) * d
    q = f"A linear sequence has 1st term {a} and {_ord2(k)} term {last}. What is its 2nd term?"
    if a + d in nums_in(q) or d in nums_in(q): return None
    return STP("st-U1L3-gap", 1, q, [("The difference", d, f"({last} − {a}) ÷ {k - 1}")], ("2nd term", a + d), f"{a}+s[0]",
        "Find the change between the terms you know, and share it between the jumps.", f"{last} − {a} = {last - a}, over {k - 1} jumps: +{d}. 2nd term {a} + {d} = {a + d}.", wd=1)
def s_U1L3_first():
    a = rng.choice(range(2, 25)); d = rng.choice(range(3, 12)); p_ = rng.choice([3, 4]); r_ = p_ + rng.choice([3, 4, 5]); tp = a + (p_ - 1) * d; tr = a + (r_ - 1) * d
    q = f"The {_ord2(p_)} term of a linear sequence is {tp} and the {_ord2(r_)} term is {tr}. Find the 1st term."
    if a in nums_in(q) or d in nums_in(q): return None
    return STP("st-U1L3-first", 1, q, [("The difference", d, f"({tr} − {tp}) ÷ {r_ - p_}")], ("1st term", a), f"{tp}-{p_ - 1}*s[0]",
        "Find the difference from the two terms, then go back to the 1st term.", f"{tr} − {tp} = {tr - tp} over {r_ - p_} jumps: {d}. {tp} − {p_ - 1} × {d} = {a}.", ao="R", wd=1)
def s_U1L3_nth():
    a = rng.choice(range(5, 45)); d = rng.choice(range(2, 13)); n = rng.choice(range(20, 70)); v = a + (n - 1) * d
    q = f"Use a tracking calculation to find the {_ord2(n)} term of {_l3(a, d)}"
    if v in nums_in(q): return None
    return STP("st-U1L3-nth", 2, q, [("Jumps after the 1st term", n - 1, f"{n} − 1")], (f"{_ord2(n)} term", v), f"{a}+s[0]*{d}",
        "First term + (position − 1) × difference.", f"{n - 1} jumps of {d}: {a} + {n - 1} × {d} = {v}.", wd=1)
def s_U1L3_pos():
    a = rng.choice(range(5, 40)); d = rng.choice(range(3, 13)); n = rng.choice(range(15, 60)); X = a + (n - 1) * d
    q = f"Which position in {_l3(a, d)} is {X}?"
    if n in nums_in(q) or X - a in nums_in(q): return None
    return STP("st-U1L3-pos", 2, q, [(f"{X} − {a}", X - a, "take off the first term")], ("Position", n), f"s[0]/{d}+1",
        "Take off the first term, divide by the difference for the jumps, then add 1.", f"{X} − {a} = {X - a} = {n - 1} × {d}: {n - 1} jumps, position {n}.", wd=1)
def s_U1L3_meet():
    d2 = rng.choice(range(1, 6)); d1 = d2 + rng.choice(range(1, 5)); k = rng.choice(range(6, 25)); a1 = rng.choice(range(1, 15)); a2 = a1 + (d1 - d2) * k
    q = f"Two sequences have tracking calculations {a1} + (n − 1) × {d1} and {a2} + (n − 1) × {d2}. In which position are their terms equal?"
    if k + 1 in nums_in(q) or a2 - a1 in nums_in(q): return None
    return STP("st-U1L3-meet", 2, q, [("Gap between the first terms", a2 - a1, f"{a2} − {a1}")], ("Position", k + 1), f"s[0]/{d1 - d2}+1",
        "The first sequence closes the gap by the difference in the jumps each time.", f"Gap {a2 - a1}, closed by {d1 - d2} each jump: {k} jumps, position {k + 1} (both {a1 + k * d1}).", ao="P", wd=1)
def x_U1L3_pct():
    a = rng.choice(range(4, 30, 2)); d = rng.choice(range(2, 12, 2)); n = rng.choice(range(8, 21)); t = a + (n - 1) * d; p_ = rng.choice([150, 125, 120, 110])
    if t * p_ % 100: return None
    v = t * p_ // 100
    q = f"Find the {_ord2(n)} term of {_l3(a, d)} Then work out {p_}% of it."
    if t in nums_in(q) or v in nums_in(q): return None
    return STP("xt-U1L3-pct", 2, q, [(f"The {_ord2(n)} term", t, f"{a} + {n - 1} × {d}")], (f"{p_}% of it", v), f"s[0]*{p_ / 100}",
        "Find the term first, then find the percentage: more than 100% makes it bigger.", f"{a} + {n - 1} × {d} = {t}; {p_}% of {t} = {v}.", ao="P", xt=1, needs=["U1-L3"])
def j_U1L3_lin():
    who = rng.choice(NAMES); right = rng.random() < 0.5
    if right: a = rng.choice(range(2, 20)); d = rng.choice(range(3, 10)); s_ = [a + i * d for i in range(5)]
    else:
        a = rng.choice(range(1, 9)); d = rng.choice(range(2, 6)); g = rng.choice([1, 2]); s_ = [a]
        for i in range(4): s_.append(s_[-1] + d + i * g)
    q = f"{who} says {', '.join(map(str, s_[:4]))}, … is linear because it goes up every time. Is {who} right? If the pattern of differences carries on, what is the next term?"
    if s_[4] in nums_in(q): return None
    D = [s_[i + 1] - s_[i] for i in range(3)]
    return J("j-U1L3-lin", 1, q, right, "Next term", s_[4], f"The differences are {', '.join('+' + str(x) for x in D)}: {'all the same, so it is linear' if right else 'they change, so it is non-linear: going up every time is not enough'}. {who} is {'right' if right else 'wrong'}. Next term {s_[4]}.", "Write the differences. Are they all the same?")
def j_U1L3_jumps():
    who = rng.choice(NAMES); a = rng.choice(range(5, 30)); d = rng.choice(range(3, 10)); k = rng.choice(range(12, 30)); right = rng.random() < 0.5
    claim = f"{a} + {k - 1} × {d}" if right else f"{a} + {k} × {d}"; m = k + 10; v = a + (m - 1) * d
    q = f"{who} says the {_ord2(k)} term of {_l3(a, d)} is {claim}. Is {who} right? Find the {_ord2(m)} term."
    if v in nums_in(q): return None
    return J("j-U1L3-jumps", 2, q, right, f"{_ord2(m)} term", v, f"The 1st term has no jumps, so the {_ord2(k)} term has {k - 1}: {who} is {'right' if right else 'wrong'}. {a} + {m - 1} × {d} = {v}.", "How many jumps does the 2nd term have?")
STEPS2.update({"U1-L3": [(s_U1L3_gap, "medium"), (s_U1L3_nth, "medium"), (s_U1L3_pos, "medium"), (s_U1L3_first, "hard"), (s_U1L3_meet, "hard"), (x_U1L3_pct, "hard")]})
GENS2.update({"U1-L3": [(j_U1L3_lin, "medium"), (j_U1L3_jumps, "hard")]})
def _r4(d, c): return f"{'' if d == 1 else d}n" + (f" + {c}" if c > 0 else f" − {-c}" if c < 0 else "")
def _s4(d, c, k=4): return ", ".join(str(d * n + c) for n in range(1, k + 1)) + ", …"
def s_U1L4_term():
    d = rng.choice(range(2, 13)); c = rng.choice([x for x in range(-9, 20) if x and d + x > 0]); k = rng.choice(range(20, 90)); v = d * k + c
    q = f"Find the {_ord2(k)} term of the sequence {_r4(d, c)}."
    if v in nums_in(q) or d * k in nums_in(q): return None
    return STP("st-U1L4-term", 1, q, [(f"{d} × {k}", d * k, "multiply the position")], (f"{_ord2(k)} term", v), f"s[0]+{c}" if c > 0 else f"s[0]-{-c}",
        "Put the position in for n: multiply first, then add or subtract.", f"{d} × {k} = {d * k}; {'+' if c > 0 else '−'} {abs(c)} = {v}.", wd=1)
def s_U1L4_which():
    d = rng.choice(range(2, 13)); c = rng.choice([x for x in range(-9, 20) if x and d + x > 0]); k = rng.choice(range(15, 80)); X = d * k + c
    q = f"Which term of {_r4(d, c)} is {X}?"
    if k in nums_in(q) or X - c in nums_in(q): return None
    return STP("st-U1L4-which", 1, q, [(f"Undo the {'+' if c > 0 else '−'} {abs(c)}", X - c, f"{X} {'−' if c > 0 else '+'} {abs(c)}")], ("Position", k), f"s[0]/{d}",
        "Undo the rule in reverse: undo the add or subtract, then divide.", f"{X} {'−' if c > 0 else '+'} {abs(c)} = {X - c}; ÷ {d} = {k}: the {_ord2(k)} term.", wd=1)
def s_U1L4_rule():
    d = rng.choice(range(2, 13)); c = rng.choice(range(1, 30)); k = rng.choice([30, 40, 50, 60, 100]); v = d * k + c
    q = f"Find the position-to-term rule for {_s4(d, c)} Then use it to find the {_ord2(k)} term."
    if v in nums_in(q): return None
    return STP("st-U1L4-rule", 2, q, [("The number added (the zero term)", c, f"{d + c} − {d}")], (f"{_ord2(k)} term", v), f"{d}*{k}+s[0]",
        "The difference multiplies n; the zero term is added.", f"+{d}: {d}n. Zero term {d + c} − {d} = {c}: {_r4(d, c)}. {d} × {k} + {c} = {v}.", wd=1)
def s_U1L4_two():
    d = rng.choice(range(2, 12)); c = rng.choice(range(1, 20)); p_ = rng.choice([2, 3, 4]); r_ = p_ + rng.choice([3, 4, 5]); k = rng.choice([40, 50, 100]); tp = d * p_ + c; tr = d * r_ + c; v = d * k + c
    q = f"A linear sequence has {_ord2(p_)} term {tp} and {_ord2(r_)} term {tr}. Find its {_ord2(k)} term."
    if v in nums_in(q) or d in nums_in(q): return None
    return STP("st-U1L4-two", 2, q, [("The difference", d, f"({tr} − {tp}) ÷ {r_ - p_}")], (f"{_ord2(k)} term", v), f"{tp}+({k}-{p_})*s[0]",
        "Find the difference from the two terms, then the rule.", f"{tr - tp} ÷ {r_ - p_} = {d}. Rule {_r4(d, c)}: {d} × {k} + {c} = {v}.", ao="R", wd=1)
def s_U1L4_meet():
    d2 = rng.choice(range(2, 7)); d1 = d2 + rng.choice(range(1, 5)); m = rng.choice(range(5, 20)); c1 = rng.choice(range(1, 10)); c2 = c1 + (d1 - d2) * m
    q = f"Two sequences have rules {_r4(d1, c1)} and {_r4(d2, c2)}. Which position gives the same term in both?"
    if m in nums_in(q) or c2 - c1 in nums_in(q): return None
    return STP("st-U1L4-meet", 1, q, [("Gap between the numbers added", c2 - c1, f"{c2} − {c1}")], ("Position", m), f"s[0]/{d1 - d2}",
        "The faster sequence gains the difference in multipliers each time.", f"Gap {c2 - c1}, gained {d1 - d2} each time: position {m} (both {d1 * m + c1}).", ao="P", wd=1)
def x_U1L4_pct():
    d = rng.choice(range(2, 11)); k = rng.choice(range(10, 40)); p_ = rng.choice([10, 20, 25, 50]); c = rng.choice(range(1, 30)); t = d * k + c
    if t * p_ % 100: return None
    v = t - t * p_ // 100
    q = f"Find the {_ord2(k)} term of {_r4(d, c)}, then decrease it by {p_}%."
    if t in nums_in(q) or v in nums_in(q): return None
    return STP("xt-U1L4-pct", 2, q, [(f"The {_ord2(k)} term", t, f"{d} × {k} + {c}")], (f"After a {p_}% decrease", v), f"s[0]-s[0]*{p_}/100",
        "Find the term first, then take off the percentage.", f"{d} × {k} + {c} = {t}; {p_}% of {t} is {t * p_ // 100}; {t} − {t * p_ // 100} = {v}.", ao="P", xt=1, needs=["U1-L4"])
def j_U1L4_sub():
    who = rng.choice(NAMES); d = rng.choice(range(2, 10)); c = rng.choice(range(1, 10)); k = rng.choice(range(3, 10)); right = rng.random() < 0.5
    claim = d * k + c if right else int(f"{d}{k}") + c; m = rng.choice([20, 30, 40]); v = d * m + c
    q = f"{who} says the {_ord2(k)} term of {_r4(d, c)} is {claim}. Is {who} right? Find the {_ord2(m)} term."
    if v in nums_in(q) or claim == d * k + c and not right: return None
    return J("j-U1L4-sub", 1, q, right, f"{_ord2(m)} term", v, f"{d}n means {d} × n: {d} × {k} + {c} = {d * k + c}, so {who} is {'right' if right else 'wrong'}. {d} × {m} + {c} = {v}.", f"What does {d}n mean?")
def j_U1L4_rule():
    who = rng.choice(NAMES); d = rng.choice(range(3, 10)); c = rng.choice(range(1, 12)); right = rng.random() < 0.5; w = c if right else d + c
    m = rng.choice([25, 30, 50]); v = d * m + c
    q = f"{who} says the rule for {_s4(d, c)} is {d}n + {w}. Is {who} right? Find the {_ord2(m)} term."
    if v in nums_in(q): return None
    return J("j-U1L4-rule", 2, q, right, f"{_ord2(m)} term", v, f"Check n = 1: {d} + {w} = {d + w}{'' if right else f', but the 1st term is {d + c}'}. The rule is {_r4(d, c)}, so {who} is {'right' if right else 'wrong'}. {d} × {m} + {c} = {v}.", "Check the rule with n = 1.")
STEPS2.update({"U1-L4": [(s_U1L4_term, "medium"), (s_U1L4_which, "medium"), (s_U1L4_rule, "medium"), (s_U1L4_two, "hard"), (s_U1L4_meet, "hard"), (x_U1L4_pct, "hard")]})
GENS2.update({"U1-L4": [(j_U1L4_sub, "medium"), (j_U1L4_rule, "hard")]})
def _mn5(v): return f"−{-v}" if v < 0 else str(v)
def _r5(z, d): return f"{z} − {'' if d == 1 else d}n"
def _s5(a, d, k=4): return ", ".join(_mn5(a - i * d) for i in range(k)) + ", …"
def s_U1L5_next():
    d = rng.choice(range(3, 12)); a = rng.choice(range(d + 2, 5 * d)); v = a - 7 * d
    q = f"What is the 8th term of {_s5(a, d)}"
    if v in nums_in(q) or d in nums_in(q): return None
    return STP("st-U1L5-next", 1, q, [("How much it goes down by", d, f"{a} − {a - d}")], ("8th term", v), f"{a}-7*s[0]",
        "Find how much it goes down by, then take it away 7 times, past zero if you need to.", f"−{d} each time: {a} − 7 × {d} = {_mn5(v)}.", wd=1)
def s_U1L5_gap():
    d = rng.choice(range(3, 13)); a = rng.choice(range(3 * d + 1, 3 * d + 70)); last = a - 3 * d
    q = f"A descending linear sequence has 1st term {a} and 4th term {last}. What is its 2nd term?"
    if a - d in nums_in(q) or d in nums_in(q): return None
    return STP("st-U1L5-gap", 1, q, [("How much it goes down by", d, f"({a} − {last}) ÷ 3")], ("2nd term", a - d), f"{a}-s[0]",
        "Share the change between the three jumps.", f"{a} − {last} = {3 * d}; ÷ 3 = {d}. 2nd term {a} − {d} = {a - d}.", wd=1)
def s_U1L5_rule():
    d = rng.choice(range(2, 12)); z = rng.choice(range(4 * d + 1, 4 * d + 80)); k = rng.choice(range(10, 40)); v = z - d * k
    q = f"Find the position-to-term rule for {_s5(z - d, d)} Then use it to find the {_ord2(k)} term."
    if v in nums_in(q) or z in nums_in(q): return None
    return STP("st-U1L5-rule", 2, q, [("The zero term", z, f"{z - d} + {d}")], (f"{_ord2(k)} term", v), f"s[0]-{d * k}",
        "Going down: the zero term is one step back up, and the rule subtracts the amount × n.", f"Down {d}: zero term {z - d} + {d} = {z}. Rule {_r5(z, d)}: {z} − {d * k} = {_mn5(v)}.", wd=1)
def s_U1L5_which():
    d = rng.choice(range(3, 12)); z = rng.choice(range(10, 90)); k = rng.choice(range(z // d + 3, z // d + 30)); X = z - d * k
    q = f"Which term of {_r5(z, d)} is {_mn5(X)}?"
    if k in nums_in(q) or z - X in nums_in(q): return None
    return STP("st-U1L5-which", 2, q, [(f"{z} − ({_mn5(X)})", z - X, "how much was taken away")], ("Position", k), f"s[0]/{d}",
        "The rule takes d × n from the zero term. Find how much was taken away, then divide.", f"{z} − ({_mn5(X)}) = {z - X} = {d} × {k}: the {_ord2(k)} term.", wd=1)
def s_U1L5_mult():
    d = rng.choice(range(2, 8)); z = rng.choice(range(10, 50)); m = rng.choice([2, 3, 4, 5]); v = m * (z - 10 * d)
    q = f"Multiply every term of {_r5(z, d)} by {m}. What is the 10th term of the new sequence?"
    if v in nums_in(q) or m * z in nums_in(q): return None
    return STP("st-U1L5-mult", 2, q, [("The new zero term", m * z, f"{z} × {m}")], ("New 10th term", v), f"s[0]-{m * d * 10}",
        "Multiplying every term multiplies the zero term and the difference.", f"New rule {m * z} − {m * d}n: {m * z} − {m * d * 10} = {_mn5(v)}.", ao="R", wd=1)
def s_U1L5_meet():
    a_ = rng.choice(range(2, 7)); d = rng.choice(range(1, 6)); m = rng.choice(range(5, 15)); b = rng.choice(range(1, 10)); z = b + (a_ + d) * m
    q = f"The sequences {a_}n + {b} and {_r5(z, d)} meet. In which position are their terms equal?"
    if m in nums_in(q) or z - b in nums_in(q): return None
    return STP("st-U1L5-meet", 2, q, [("Gap between the zero terms", z - b, f"{z} − {b}")], ("Position", m), f"s[0]/{a_ + d}",
        "One goes up and one goes down: the gap closes by both amounts each time.", f"Gap {z - b}, closing by {a_} + {d} = {a_ + d} each time: position {m} (both {a_ * m + b}).", ao="P", wd=1)
def x_U1L5_ratio():
    d = rng.choice(range(3, 10)); z = rng.choice(range(60, 160)); k = rng.choice(range(3, 9)); t = z - d * k; p_, q_ = rng.choice([(1, 2), (2, 3), (1, 3), (3, 4), (2, 5), (1, 4)])
    if t <= 0 or t % (p_ + q_): return None
    big = t // (p_ + q_) * q_
    q = f"Find the {_ord2(k)} term of {_r5(z, d)}. Share it in the ratio {p_} : {q_}. What is the larger share?"
    if t in nums_in(q) or big in nums_in(q): return None
    return STP("xt-U1L5-ratio", 2, q, [(f"The {_ord2(k)} term", t, f"{z} − {d} × {k}")], ("Larger share", big), f"s[0]/{p_ + q_}*{q_}",
        "Find the term first, then split it into equal parts.", f"{z} − {d * k} = {t}; {p_ + q_} parts of {t // (p_ + q_)}; larger share {big}.", ao="P", xt=1, needs=["U1-L5"])
def j_U1L5_past():
    who = rng.choice(NAMES); d = rng.choice(range(3, 9)); r = rng.choice(range(1, d)); a = r + 3 * d; right = rng.random() < 0.5; claim = r - d if right else d - r
    q = f"{who} says the next term of {_s5(a, d, 4)} is {_mn5(claim)}. Is {who} right? What is the term after that?"
    v = r - 2 * d
    if v in nums_in(q): return None
    return J("j-U1L5-past", 1, q, right, "The term after that", v, f"{r} − {d} goes below zero: {_mn5(r - d)}. {who} is {'right' if right else 'wrong'}. Then {_mn5(r - d)} − {d} = {_mn5(v)}.", "Count down past zero.")
def j_U1L5_zero():
    who = rng.choice(NAMES); d = rng.choice(range(2, 9)); a = rng.choice(range(20, 70)); right = rng.random() < 0.5; z = a + d; w = z if right else a - d
    k = rng.choice([20, 25, 30]); v = z - d * k
    q = f"{who} says the rule for {_s5(a, d)} is {_r5(w, d)}. Is {who} right? Find the {_ord2(k)} term."
    if v in nums_in(q): return None
    return J("j-U1L5-zero", 2, q, right, f"{_ord2(k)} term", v, f"One step back from {a} goes up: zero term {z}, rule {_r5(z, d)}. {who} is {'right' if right else 'wrong'}. {z} − {d * k} = {_mn5(v)}.", "Check the rule with n = 1.")
STEPS2.update({"U1-L5": [(s_U1L5_next, "medium"), (s_U1L5_gap, "medium"), (s_U1L5_rule, "medium"), (s_U1L5_which, "hard"), (s_U1L5_mult, "hard"), (s_U1L5_meet, "hard"), (x_U1L5_ratio, "hard")]})
GENS2.update({"U1-L5": [(j_U1L5_past, "medium"), (j_U1L5_zero, "hard")]})
def _g6(a, d, nn="n"):
    c = a - d
    return f"{d} × {nn}" + (f" + {c}" if c > 0 else f" − {-c}" if c < 0 else "")
def s_U1L6_term():
    a = rng.choice(range(2, 15)); d = rng.choice(range(2, 10)); k = rng.choice(range(10, 40)); v = a + (k - 1) * d
    q = f"A dot chain starts with {a} dots and adds {d} dots each time. How many dots are in term {k}?"
    if v in nums_in(q) or k - 1 in nums_in(q): return None
    return STP("st-U1L6-term", 1, q, [("Groups added", k - 1, f"term {k} − 1")], (f"Dots in term {k}", v), f"{a}+s[0]*{d}",
        "Term 1 has no groups added, so term k has k − 1 groups.", f"{k - 1} groups of {d}: {a} + {k - 1} × {d} = {v}.", wd=1)
def s_U1L6_which():
    a = rng.choice(range(2, 15)); d = rng.choice(range(3, 10)); k = rng.choice(range(10, 40)); X = a + (k - 1) * d
    q = f"A dot chain starts with {a} dots and adds {d} each time. Which term has {X} dots?"
    if k in nums_in(q) or X - a in nums_in(q): return None
    return STP("st-U1L6-which", 1, q, [(f"{X} − {a}", X - a, "take off the first chain")], ("Term", k), f"s[0]/{d}+1",
        "Take off the first chain, divide by the group size for the groups, then add 1.", f"{X} − {a} = {X - a} = {k - 1} groups of {d}: term {k}.", wd=1)
def s_U1L6_first():
    a = rng.choice(range(2, 20)); d = rng.choice(range(3, 10)); p_ = rng.choice([3, 4]); r_ = p_ + rng.choice([3, 4, 5]); tp = a + (p_ - 1) * d; tr = a + (r_ - 1) * d
    q = f"Term {p_} of a dot chain has {tp} dots and term {r_} has {tr}. How many dots does term 1 have?"
    if a in nums_in(q) or d in nums_in(q): return None
    return STP("st-U1L6-first", 1, q, [("Dots in each group", d, f"({tr} − {tp}) ÷ {r_ - p_}")], ("Term 1", a), f"{tp}-{p_ - 1}*s[0]",
        "Find the group size from the two terms, then take groups off to get back to term 1.", f"{tr - tp} ÷ {r_ - p_} = {d}; {tp} − {p_ - 1} × {d} = {a}.", ao="R", wd=1)
def s_U1L6_group():
    d = rng.choice(range(3, 10)); c = rng.choice([x for x in range(-(d - 1), 10) if x]); a = d + c; v = d * 100 + c
    q = f"A chain has {a}, {a + d}, {a + 2 * d}, … dots. How many dots are in term 100?"
    if v in nums_in(q): return None
    return STP("st-U1L6-group", 2, q, [("Extra dots (negative if missing)", c, f"{a} − {d}")], ("Term 100", v), f"{d}*100+s[0]",
        "See each term as groups of the difference, with some dots extra or missing.", f"Groups of {d}: {_g6(a, d)}. Term 100: {_g6(a, d, 100)} = {v}.", wd=1)
def s_U1L6_meet():
    d1 = rng.choice(range(1, 5)); d2 = d1 + rng.choice(range(2, 5)); k = rng.choice(range(4, 12)); a2 = rng.choice(range(1, 8)); a1 = a2 + (d2 - d1) * k
    q = f"Chain A starts with {a1} dots and adds {d1} each time. Chain B starts with {a2} dots and adds {d2}. In which term do they have the same number of dots?"
    if k + 1 in nums_in(q) or a1 - a2 in nums_in(q): return None
    return STP("st-U1L6-meet", 2, q, [("Gap between the first chains", a1 - a2, f"{a1} − {a2}")], ("Term", k + 1), f"s[0]/{d2 - d1}+1",
        "B catches up the difference in group sizes every term.", f"Gap {a1 - a2}, closed by {d2 - d1} each term: {k} terms later, term {k + 1} ({a1 + k * d1} dots).", ao="P", wd=1)
def x_U1L6_cost():
    a = rng.choice(range(2, 12)); d = rng.choice(range(2, 8)); k = rng.choice(range(8, 20)); t = a + (k - 1) * d; pr = rng.choice([3, 4, 6, 7, 8, 9]); m = rng.choice([2, 3, 4, 5])
    q = f"Beads are threaded in a chain pattern: the 1st necklace has {a} beads and each next one has {d} more. {m} beads cost {m * pr}p. How much do the beads for necklace {k} cost, in pence?"
    if t in nums_in(q) or t * pr in nums_in(q): return None
    return STP("xt-U1L6-cost", 2, q, [(f"Beads in necklace {k}", t, f"{a} + {k - 1} × {d}")], ("Cost (p)", t * pr), f"s[0]*{pr}",
        "Find the number of beads first, then the cost of one bead.", f"{a} + {k - 1} × {d} = {t} beads; one bead costs {pr}p; {t} × {pr} = {t * pr}p.", ao="P", xt=1, needs=["U1-L6"])
def j_U1L6_groups():
    who = rng.choice(NAMES); a = rng.choice(range(2, 12)); d = rng.choice(range(2, 9)); k = rng.choice(range(6, 15)); right = rng.random() < 0.5
    claim = f"{a} + {k - 1} × {d}" if right else f"{a} + {k} × {d}"; m = k + 10; v = a + (m - 1) * d
    q = f"A dot chain starts with {a} dots and adds {d} each time. {who} says term {k} has {claim} dots. Is {who} right? How many dots are in term {m}?"
    if v in nums_in(q): return None
    return J("j-U1L6-groups", 1, q, right, f"Term {m}", v, f"Term 1 has no groups added, so term {k} has {k - 1}: {who} is {'right' if right else 'wrong'}. Term {m}: {a} + {m - 1} × {d} = {v}.", "How many groups does term 2 have?")
def j_U1L6_rule():
    who = rng.choice(NAMES); d = rng.choice(range(3, 9)); a = rng.choice(range(d + 1, d + 12)); right = rng.random() < 0.5; w = a - d if right else a
    v = d * 50 + (a - d)
    q = f"A chain has {a}, {a + d}, {a + 2 * d}, … dots. {who} writes term n as {d} × n + {w}. Is {who} right? How many dots are in term 50?"
    if v in nums_in(q): return None
    return J("j-U1L6-rule", 2, q, right, "Term 50", v, f"Term 1 is one group of {d} and {a - d} extra, so it is {_g6(a, d)}: {who} is {'right' if right else 'wrong'}. Term 50: {_g6(a, d, 50)} = {v}.", "Check the rule with term 1.")
STEPS2.update({"U1-L6": [(s_U1L6_term, "medium"), (s_U1L6_which, "medium"), (s_U1L6_group, "medium"), (s_U1L6_first, "hard"), (s_U1L6_meet, "hard"), (x_U1L6_cost, "hard")]})
GENS2.update({"U1-L6": [(j_U1L6_groups, "medium"), (j_U1L6_rule, "hard")]})
def s_U1L7_lin():
    a = rng.choice(range(3, 15)); d = rng.choice(range(2, 8)); k = rng.choice(range(10, 40)); v = a + (k - 1) * d
    q = f"A linear pattern has {a}, {a + d}, {a + 2 * d}, {a + 3 * d} tiles. How many tiles are in pattern {k}?"
    if v in nums_in(q) or d in nums_in(q): return None
    return STP("st-U1L7-lin", 1, q, [("Tiles added each time", d, f"{a + d} − {a}")], (f"Pattern {k}", v), f"{a}+{k - 1}*s[0]",
        "Find what is added each time, then add it once for each pattern after the first.", f"+{d}: {a} + {k - 1} × {d} = {v}.", wd=1)
def s_U1L7_quad():
    a = rng.choice(range(1, 8)); d0 = rng.choice(range(2, 6)); g = rng.choice([1, 2, 3]); sq_ = [a]
    for i in range(6): sq_.append(sq_[-1] + d0 + i * g)
    q = f"A pattern has {sq_[0]}, {sq_[1]}, {sq_[2]}, {sq_[3]} tiles. Its differences go up by {g} each time. How many tiles are in pattern 6?"
    if sq_[5] in nums_in(q) or sq_[4] in nums_in(q): return None
    nd = d0 + 3 * g
    return STP("st-U1L7-quad", 1, q, [("The next difference", nd, f"{d0 + 2 * g} + {g}")], ("Pattern 6", sq_[5]), f"{sq_[3]}+2*s[0]+{g}",
        "The pattern is non-linear: keep the differences growing, then add them on.", f"Differences {d0}, {d0 + g}, {d0 + 2 * g}, then {nd} and {nd + g}: {sq_[4]}, then {sq_[5]}.", ao="R", wd=1)
def s_U1L7_which():
    m = rng.choice(range(2, 7)); c = rng.choice(range(1, 6)); k = rng.choice(range(10, 50)); X = m * k + c
    q = f"Pattern n has {m} arms of n tiles and {c} fixed tile{'s' if c > 1 else ''}. Which pattern has {X} tiles?"
    if k in nums_in(q) or X - c in nums_in(q): return None
    return STP("st-U1L7-which", 2, q, [(f"{X} − {c}", X - c, "take off the fixed tiles")], ("Pattern", k), f"s[0]/{m}",
        "The rule is arms × n + fixed tiles. Undo it.", f"{m}n + {c} = {X}: {X - c} ÷ {m} = {k}.", wd=1)
def s_U1L7_T():
    a = rng.choice([1, 2, 3]); b = rng.choice(range(1, 5)); c = rng.choice([1, 2, 3]); k = rng.choice(range(8, 30)); top = a * k + b; v = top + c * k
    q = f"Pattern n has a top row of {'n' if a == 1 else str(a) + 'n'} + {b} tiles and a stem of {'n' if c == 1 else str(c) + 'n'} tiles below it. How many tiles are in pattern {k}?"
    if v in nums_in(q) or top in nums_in(q): return None
    return STP("st-U1L7-T", 2, q, [(f"Tiles in the top row of pattern {k}", top, f"{a} × {k} + {b}")], (f"Pattern {k}", v), f"s[0]+{c * k}",
        "Work out each part of the picture, then add them.", f"Top row {top}, stem {c * k}: {v}. The rule is {a + c}n + {b}.", wd=1)
def s_U1L7_border():
    k = rng.choice(range(5, 25)); bd = 4 * k + 4; v = (k + 2) * (k + 2)
    q = f"Pattern n is an n × n square with a border of 4n + 4 tiles round it. How many tiles altogether are in pattern {k}?"
    if v in nums_in(q) or bd in nums_in(q): return None
    return STP("st-U1L7-border", 2, q, [("Border tiles", bd, f"4 × {k} + 4")], ("Tiles altogether", v), f"{k * k}+s[0]",
        f"Square plus border. Check: it is a {k + 2} × {k + 2} square.", f"{k} × {k} = {k * k}; border {bd}; total {v} = {k + 2} × {k + 2}.", ao="R", wd=1)
def x_U1L7_cost():
    k = rng.choice(range(5, 20)); t = 4 * k + 1; pr = rng.choice([2, 3, 4, 5, 6])
    q = f"Plus-shape pattern n has 4 arms of n tiles and a centre tile. Each tile costs £{pr}. How much do the tiles for pattern {k} cost?"
    if t in nums_in(q) or t * pr in nums_in(q): return None
    return STP("xt-U1L7-cost", 2, q, [(f"Tiles in pattern {k}", t, f"4 × {k} + 1")], ("Cost (£)", t * pr), f"s[0]*{pr}",
        "Find the number of tiles first, then multiply by the price.", f"4 × {k} + 1 = {t} tiles; {t} × £{pr} = £{t * pr}.", ao="P", xt=1, needs=["U1-L7"])
def j_U1L7_lin():
    who = rng.choice(NAMES); right = rng.random() < 0.5
    if right: a = rng.choice(range(2, 15)); d = rng.choice(range(2, 7)); sq_ = [a + i * d for i in range(5)]
    else:
        a = rng.choice(range(1, 6)); d = rng.choice(range(2, 5)); g = rng.choice([1, 2]); sq_ = [a]
        for i in range(4): sq_.append(sq_[-1] + d + i * g)
    q = f"{who} says a pattern with {sq_[0]}, {sq_[1]}, {sq_[2]}, {sq_[3]} tiles is linear because it grows every time. Is {who} right? If the pattern of differences carries on, how many tiles are in pattern 5?"
    if sq_[4] in nums_in(q): return None
    D = [sq_[i + 1] - sq_[i] for i in range(3)]
    return J("j-U1L7-lin", 1, q, right, "Pattern 5", sq_[4], f"The differences are {', '.join('+' + str(x) for x in D)}: {'the same, so it is linear' if right else 'they change, so it is non-linear: growing is not enough'}. {who} is {'right' if right else 'wrong'}. Pattern 5: {sq_[4]}.", "Write the differences.")
def j_U1L7_rule():
    who = rng.choice(NAMES); right = rng.random() < 0.5; claim = "2n + 1" if right else "2n"; k = rng.choice(range(10, 40)); v = 2 * k + 1
    q = f"L-shape pattern n has n tiles across, n tiles up and a corner tile. {who} says the rule is {claim}. Is {who} right? How many tiles are in pattern {k}?"
    if v in nums_in(q): return None
    return J("j-U1L7-rule", 2, q, right, f"Pattern {k}", v, f"n across, n up and 1 corner: 2n + 1. {who} is {'right' if right else 'wrong: the corner is missing'}. Pattern {k}: {v}.", "Check the rule with pattern 1.")
STEPS2.update({"U1-L7": [(s_U1L7_lin, "medium"), (s_U1L7_which, "medium"), (s_U1L7_T, "medium"), (s_U1L7_quad, "hard"), (s_U1L7_border, "hard"), (x_U1L7_cost, "hard")]})
GENS2.update({"U1-L7": [(j_U1L7_lin, "medium"), (j_U1L7_rule, "hard")]})
def _fib8(a, b, k):
    s_ = [a, b]
    while len(s_) < k: s_.append(s_[-1] + s_[-2])
    return s_
def s_U1L8_mul():
    a = rng.choice(range(2, 12)); m = rng.choice([2, 3]); k = rng.choice([4, 5, 6]); v = a * m ** (k - 1)
    q = f"Start at {a} and multiply by {m}. What is the {_ord2(k)} term?"
    if v in nums_in(q) or a * m in nums_in(q): return None
    return STP("st-U1L8-mul", 1, q, [("The 2nd term", a * m, f"{a} × {m}")], (f"{_ord2(k)} term", v), f"s[0]*{m ** (k - 2)}",
        "Multiply each term by the same number to get the next.", f"{', '.join(str(a * m ** i) for i in range(k))}: the {_ord2(k)} term is {v}.", wd=1)
def s_U1L8_two():
    a = rng.choice(range(2, 10)); m = rng.choice([2, 3]); c = rng.choice([-2, -1, 1, 2, 3, 4]); t2 = m * a + c; t3 = m * t2 + c
    q = f"Start at {a}. The rule is multiply by {m}, then {'add ' + str(c) if c > 0 else 'subtract ' + str(-c)}. What is the 3rd term?"
    if t3 in nums_in(q) or t2 in nums_in(q): return None
    return STP("st-U1L8-two", 1, q, [("The 2nd term", t2, f"{a} × {m} {'+' if c > 0 else '−'} {abs(c)}")], ("3rd term", t3), f"s[0]*{m}{'+' if c > 0 else '-'}{abs(c)}",
        "Do both steps in order, then both steps again on the new term.", f"{a} → {t2} → {t3}.", wd=1)
def s_U1L8_back():
    a = rng.choice(range(2, 12)); m = rng.choice([2, 3]); c = rng.choice(range(1, 6)); t2 = m * a + c; t3 = m * t2 + c
    q = f"The rule is multiply by {m}, then add {c}. The 3rd term is {t3}. What is the starting number?"
    if a in nums_in(q) or t2 in nums_in(q): return None
    return STP("st-U1L8-back", 1, q, [("The 2nd term", t2, f"({t3} − {c}) ÷ {m}")], ("Starting number", a), f"(s[0]-{c})/{m}",
        "Undo the rule in reverse: subtract, then divide. Do it twice.", f"({t3} − {c}) ÷ {m} = {t2}; ({t2} − {c}) ÷ {m} = {a}.", ao="R", wd=1)
def s_U1L8_fib():
    a = rng.choice(range(1, 8)); b = rng.choice(range(1, 10)); sq_ = _fib8(a, b, 7)
    q = f"Each term is the sum of the two before: {sq_[0]}, {sq_[1]}, {sq_[2]}, {sq_[3]}, … What is the 7th term?"
    if sq_[6] in nums_in(q) or sq_[4] in nums_in(q): return None
    return STP("st-U1L8-fib", 2, q, [("The 5th term", sq_[4], f"{sq_[2]} + {sq_[3]}")], ("7th term", sq_[6]), f"2*s[0]+{sq_[3]}",
        "Keep adding the last two terms.", f"{sq_[4]}, {sq_[5]}, {sq_[6]}.", wd=1)
def s_U1L8_far():
    d = rng.choice(range(2, 12)); c = rng.choice([x for x in range(-8, 20) if x and d + x > 0]); v = d * 100 + c
    q = f"Use a position-to-term rule to find the 100th term of {d + c}, {2 * d + c}, {3 * d + c}, {4 * d + c}, …"
    if v in nums_in(q): return None
    return STP("st-U1L8-far", 2, q, [("The zero term (negative if below 0)", c, f"{d + c} − {d}")], ("100th term", v), f"{d}*100+s[0]",
        "Term-to-term would take 99 steps. Find dn + c instead.", f"+{d}: {d}n; zero term {c}. {d} × 100 {'+' if c > 0 else '−'} {abs(c)} = {v}.", wd=1)
def s_U1L8_gap():
    a = rng.choice(range(1, 10)); x = rng.choice(range(2, 15)); X = a + 2 * x
    q = f"A Fibonacci-like sequence goes {a}, □, □, {X}. Each term is the sum of the two before. What is the 3rd term?"
    if x in nums_in(q) or a + x in nums_in(q): return None
    return STP("st-U1L8-gap", 2, q, [("The 2nd term", x, f"({X} − {a}) ÷ 2")], ("3rd term", a + x), f"{a}+s[0]",
        "Call the 2nd term x: the terms are a, x, a + x, a + 2x.", f"{a} + 2x = {X}: x = {x}. 3rd term {a} + {x} = {a + x}.", ao="R", wd=1)
def x_U1L8_cost():
    a = rng.choice(range(2, 6)); m = rng.choice([2, 3]); k = rng.choice([4, 5]); t = a * m ** (k - 1); pr = rng.choice([2, 3, 4, 5])
    q = f"A club has {a} members in week 1, and the number multiplies by {m} each week. Each member pays £{pr}. How much do the members pay in total in week {k}?"
    if t in nums_in(q) or t * pr in nums_in(q): return None
    return STP("xt-U1L8-cost", 2, q, [(f"Members in week {k}", t, f"{a} × {m}{'²' if k == 3 else '³' if k == 4 else '⁴'}")], ("Total (£)", t * pr), f"s[0]*{pr}",
        "Find the members first, then multiply by the price.", f"{', '.join(str(a * m ** i) for i in range(k))}; {t} × £{pr} = £{t * pr}.", ao="P", xt=1, needs=["U1-L8"])
def j_U1L8_double():
    who = rng.choice(NAMES); a = rng.choice(range(3, 12)); right = rng.random() < 0.5; claim = f"{a}, {2 * a}, {4 * a}" if right else f"{a}, {a + 2}, {a + 4}"
    v = a * 16
    q = f"{who} says the sequence 'start at {a}, double' begins {claim}. Is {who} right? What is the 5th term?"
    if v in nums_in(q): return None
    return J("j-U1L8-double", 1, q, right, "5th term", v, f"Doubling is × 2, not + 2: {a}, {2 * a}, {4 * a}, {8 * a}, {v}. {who} is {'right' if right else 'wrong'}.", "What does double mean?")
def j_U1L8_lin():
    who = rng.choice(NAMES); a = rng.choice(range(2, 9)); right = rng.random() < 0.5
    if right: d = rng.choice(range(2, 8)); sq_ = [a + i * d for i in range(6)]; rule = f"start at {a}, add {d}"
    else: m = rng.choice([2, 3]); sq_ = [a * m ** i for i in range(6)]; rule = f"start at {a}, multiply by {m}"
    q = f"{who} says the sequence '{rule}' is linear. Is {who} right? What is the 6th term?"
    if sq_[5] in nums_in(q): return None
    D = [sq_[i + 1] - sq_[i] for i in range(3)]
    return J("j-U1L8-lin", 2, q, right, "6th term", sq_[5], f"The differences are {', '.join(str(x) for x in D)}: {'all the same, so linear' if right else 'they keep growing, so not linear'}. {who} is {'right' if right else 'wrong'}. 6th term {sq_[5]}.", "Write the first few terms and their differences.")
STEPS2.update({"U1-L8": [(s_U1L8_mul, "medium"), (s_U1L8_two, "medium"), (s_U1L8_fib, "medium"), (s_U1L8_far, "medium"), (s_U1L8_back, "hard"), (s_U1L8_gap, "hard"), (x_U1L8_cost, "hard")]})
GENS2.update({"U1-L8": [(j_U1L8_double, "medium"), (j_U1L8_lin, "hard")]})
def s_U14L1_prism():
    n = rng.choice(range(5, 13)); q = f"A prism has {3 * n} edges. How many faces does it have?"
    if n + 2 in nums_in(q): return None
    return STP("st-U14L1-prism", 1, q, [("Sides on each end", n, f"{3 * n} ÷ 3")], ("Faces", n + 2), "s[0]+2",
        "A prism with n-sided ends has 3n edges and n + 2 faces.", f"{3 * n} ÷ 3 = {n} sides on each end. Faces = {n} rectangles + 2 ends = {n + 2}.", wd=1)
def s_U14L1_pyr():
    n = rng.choice(range(5, 13)); q = f"A pyramid has {2 * n} edges. How many faces and vertices does it have?"
    if n + 1 in nums_in(q): return None
    return STP("st-U14L1-pyr", 1, q, [("Sides on the base", n, f"{2 * n} ÷ 2")], ("Faces", n + 1), "s[0]+1",
        "A pyramid with an n-sided base has 2n edges, n + 1 faces and n + 1 vertices.", f"{2 * n} ÷ 2 = {n} sides on the base. Faces = {n} triangles + the base = {n + 1}. Vertices = {n} + the apex = {n + 1}.", wd=1)
def s_U14L1_euler():
    kind = rng.choice(["prism", "pyramid"]); n = rng.choice(range(5, 13))
    F, E, V = (n + 2, 3 * n, 2 * n) if kind == "prism" else (n + 1, 2 * n, n + 1)
    q = f"A solid has {F} faces and {V} vertices. Use F + V − E = 2 to find how many edges it has."
    if E in nums_in(q): return None
    return STP("st-U14L1-euler", 2, q, [("F + V", F + V, f"{F} + {V}")], ("Edges", E), "s[0]-2",
        "F + V − E = 2, so E = F + V − 2.", f"{F} + {V} = {F + V}. {F + V} − E = 2, so E = {E}.", wd=1)
def j_U14L1_faces():
    who = rng.choice(NAMES); n = rng.choice(range(5, 11)); right = rng.random() < 0.5; c = n + 2 if right else 3 * n
    q = f"{who} says a prism with {n}-sided ends has {c} faces. Is {who} right? How many vertices does the prism have?"
    if 2 * n in nums_in(q): return None
    return J("j-U14L1-faces", 1, q, right, "Vertices", 2 * n, f"{n} rectangles round the sides + 2 ends = {n + 2} faces: {who} is {'right' if right else 'wrong (' + str(3 * n) + ' is the number of edges)'}. Vertices = {n} + {n} = {2 * n}.", "Count the ends, then one rectangle for each side.")
def j_U14L1_euler():
    who = rng.choice(NAMES); n = rng.choice(range(4, 10)); right = rng.random() < 0.5; F, V = n + 1, n + 1; E = 2 * n; c = E if right else E + 2
    q = f"A pyramid has {F} faces and {V} vertices. {who} says it has {c} edges. Is {who} right? How many sides does its base have?"
    if n in nums_in(q): return None
    return J("j-U14L1-euler", 2, q, right, "Sides on the base", n, f"F + V − E = 2: {F} + {V} − E = 2, so E = {E}. {who} is {'right' if right else 'wrong'}. The base has {F} − 1 = {n} sides.", "Use F + V − E = 2.")
def s_U14L1_diff():
    n = rng.choice(range(6, 14)); q = f"A prism has {3 * n} edges. How many more vertices than faces does it have?"
    if n - 2 in nums_in(q): return None
    return STP("st-U14L1-diff", 2, q, [("Sides on each end", n, f"{3 * n} ÷ 3"), ("Vertices", 2 * n, f"2 × {n}"), ("Faces", n + 2, f"{n} + 2")], ("How many more", n - 2), "s[1]-s[2]",
        "Find n from the edges, then the vertices (2n) and the faces (n + 2).", f"n = {3 * n} ÷ 3 = {n}. Vertices = {2 * n}, faces = {n + 2}. {2 * n} − {n + 2} = {n - 2}.", wd=1)
def x_U14_equation():
    n = rng.choice(range(5, 15)); T = 4 * n + 2
    q = f"A prism has n-sided ends. Its faces and edges add up to {T}. Write an equation in n, solve it, and find how many vertices the prism has."
    if 2 * n in nums_in(q) or n in nums_in(q): return None
    return STP("xt-U14-equation", 2, q, [("4n + 2 = … (the total)", T, f"(n + 2) + 3n = 4n + 2"), ("n", n, f"({T} − 2) ÷ 4")], ("Vertices", 2 * n), "2*s[1]",
        "Faces = n + 2 and edges = 3n, so faces + edges = 4n + 2.", f"(n + 2) + 3n = 4n + 2 = {T}, so 4n = {T - 2} and n = {n}. Vertices = 2 × {n} = {2 * n}.", ao="P", xt=1, needs=["U14-L1"])
def s_U14L1_pyrv():
    n = rng.choice(range(5, 13)); q = f"A pyramid has {n + 1} vertices. How many edges does it have?"
    if 2 * n in nums_in(q): return None
    return STP("st-U14L1-pyrv", 1, q, [("Sides on the base", n, f"{n + 1} − 1 (the apex)")], ("Edges", 2 * n), "2*s[0]",
        "Take away the apex to find the sides of the base. Edges = round the base + up to the apex.", f"{n + 1} − 1 = {n} sides. Edges = {n} + {n} = {2 * n}.", wd=1)
STEPS2.update({"U14-L1": [(s_U14L1_prism, "medium"), (s_U14L1_pyrv, "medium"), (s_U14L1_pyr, "medium"), (s_U14L1_euler, "hard"), (s_U14L1_diff, "hard")]})
GENS2.update({"U14-L1": [(j_U14L1_faces, "medium"), (j_U14L1_euler, "hard")]})
def s_U14L2_area():
    a = rng.choice(range(2, 13)); q = f"A cube has edges {a} cm long. Find the area of its net."
    if 6 * a * a in nums_in(q): return None
    return STP("st-U14L2-area", 1, q, [("Area of one square (cm²)", a * a, f"{a} × {a}")], ("Area of the net (cm²)", 6 * a * a), "6*s[0]",
        "The net is 6 squares, each edge × edge.", f"{a} × {a} = {a * a} cm². 6 × {a * a} = {6 * a * a} cm².", wd=1)
def s_U14L2_edge():
    a = rng.choice(range(2, 16)); q = f"The total area of a net of a cube is {6 * a * a} cm². How long is each edge of the cube?"
    if a in nums_in(q): return None
    return STP("st-U14L2-edge", 1, q, [("Area of one square (cm²)", a * a, f"{6 * a * a} ÷ 6")], ("Edge (cm)", a), "Math.sqrt(s[0])",
        "Share the area between the 6 squares, then find the side of one square.", f"{6 * a * a} ÷ 6 = {a * a} cm², and {a} × {a} = {a * a}, so the edge is {a} cm.", wd=1)
def s_U14L2_card():
    a = rng.choice(range(2, 9)); p = rng.choice(range(3 * a, 5 * a + 1)); w = rng.choice(range(2 * a + 1, 4 * a + 1))
    if p * w <= 6 * a * a: return None
    q = f"A cube with edges {a} cm is made from a net cut from a {p} cm by {w} cm sheet of card. What area of card is wasted?"
    if p * w - 6 * a * a in nums_in(q): return None
    return STP("st-U14L2-card", 1, q, [("Area of the card (cm²)", p * w, f"{p} × {w}"), ("Area of the net (cm²)", 6 * a * a, f"6 × {a} × {a}")], ("Wasted (cm²)", p * w - 6 * a * a), "s[0]-s[1]",
        "Card area − net area.", f"Card: {p} × {w} = {p * w} cm². Net: 6 × {a * a} = {6 * a * a} cm². Wasted: {p * w} − {6 * a * a} = {p * w - 6 * a * a} cm².", wd=1)
def j_U14L2_area():
    who = rng.choice(NAMES); a = rng.choice(range(2, 11)); right = rng.random() < 0.5; c = 6 * a * a if right else rng.choice([4 * a * a, 6 * a, 12 * a])
    q = f"{who} says the net of a cube with edges {a} cm has an area of {c} cm². Is {who} right? What is the area of one face?"
    if a * a in nums_in(q) or c == 6 * a * a and not right: return None
    return J("j-U14L2-area", 1, q, right, "One face (cm²)", a * a, f"One face: {a} × {a} = {a * a} cm². The net: 6 × {a * a} = {6 * a * a} cm², so {who} is {'right' if right else 'wrong'}.", "A net of a cube has 6 square faces.")
def j_U14L2_double():
    who = rng.choice(NAMES); a = rng.choice(range(2, 8)); right = rng.random() < 0.5; m = 4 if right else 2
    q = f"A cube has edges {a} cm. {who} says that doubling the edge multiplies the area of its net by {m}. Is {who} right? Find the area of the net when the edge is {2 * a} cm."
    v = 6 * (2 * a) ** 2
    if v in nums_in(q): return None
    return J("j-U14L2-double", 2, q, right, "Area (cm²)", v, f"Edge {a}: 6 × {a * a} = {6 * a * a} cm². Edge {2 * a}: 6 × {4 * a * a} = {v} cm², which is 4 times as big: {who} is {'right' if right else 'wrong'}.", "Work out both areas and compare.")
STEPS2.update({"U14-L2": [(s_U14L2_area, "medium"), (s_U14L2_edge, "hard"), (s_U14L2_card, "hard")]})
GENS2.update({"U14-L2": [(j_U14L2_area, "medium"), (j_U14L2_double, "hard")]})
def _d3():
    l = rng.choice(range(3, 13)); w = rng.choice([x for x in range(2, 10) if x != l]); h = rng.choice([x for x in range(1, 9) if x not in (l, w)]); return l, w, h
def s_U14L3_edges():
    l, w, h = _d3(); q = f"A cuboid is {l} cm by {w} cm by {h} cm. Find the total length of its edges."
    if 4 * (l + w + h) in nums_in(q): return None
    return STP("st-U14L3-edges", 1, q, [("The 4 length edges (cm)", 4 * l, f"4 × {l}"), ("The 4 width edges (cm)", 4 * w, f"4 × {w}"), ("The 4 height edges (cm)", 4 * h, f"4 × {h}")], ("Total (cm)", 4 * (l + w + h)), "s[0]+s[1]+s[2]",
        "A cuboid has 12 edges: 4 of each dimension.", f"4 × {l} + 4 × {w} + 4 × {h} = {4 * l} + {4 * w} + {4 * h} = {4 * (l + w + h)} cm.", wd=1)
def s_U14L3_squares():
    l, w, h = _d3(); v = 2 * (l * w + l * h + w * h); q = f"A net of a cuboid {l} cm by {w} cm by {h} cm is drawn on 1 cm squared paper. How many squares does it cover?"
    if v in nums_in(q): return None
    return STP("st-U14L3-squares", 2, q, [("Top and bottom", 2 * l * w, f"2 × {l} × {w}"), ("Front and back", 2 * l * h, f"2 × {l} × {h}"), ("The two ends", 2 * w * h, f"2 × {w} × {h}")], ("Squares", v), "s[0]+s[1]+s[2]",
        "6 rectangles, two of each size: add their areas.", f"2 × {l * w} + 2 × {l * h} + 2 × {w * h} = {2 * l * w} + {2 * l * h} + {2 * w * h} = {v}.", wd=1)
def s_U14L3_card():
    l, w, h = _d3(); A, B = 2 * h + l, 2 * w + 2 * h
    q = f"A cuboid is {l} cm long, {w} cm wide and {h} cm high. Its net is a cross: the base in the middle, the sides either side, the lid on the back. It is cut from the smallest rectangle of card it fits. Find the area of the card."
    if A * B in nums_in(q): return None
    return STP("st-U14L3-card", 2, q, [("Width of the net (cm)", A, f"{h} + {l} + {h}"), ("Length of the net (cm)", B, f"{w} + {h} + {w} + {h}")], ("Area of the card (cm²)", A * B), "s[0]*s[1]",
        "Across: side + base + side. Down: lid + back + base + front.", f"Across: {h} + {l} + {h} = {A} cm. Down: {w} + {h} + {w} + {h} = {B} cm. Card: {A} × {B} = {A * B} cm².", wd=1)
def j_U14L3_face():
    who = rng.choice(NAMES); l, w, h = _d3(); right = rng.random() < 0.5; a, b = (l, h) if right else (l, l)
    big = max(l * w, l * h, w * h)
    q = f"A cuboid is {l} cm by {w} cm by {h} cm. {who} says one of its faces is {a} cm by {b} cm. Is {who} right? Find the area of its largest face."
    if big in nums_in(q): return None
    return J("j-U14L3-face", 1, q, right, "Area (cm²)", big, f"The faces are {l} by {w}, {l} by {h} and {w} by {h}, so {who} is {'right' if right else 'wrong: no face uses the same dimension twice'}. Largest: {big} cm².", "Each face uses two different dimensions.")
def j_U14L3_height():
    who = rng.choice(NAMES); l, w, h = _d3(); T = 4 * (l + w + h); right = rng.random() < 0.5; c = h if right else T - l - w
    q = f"The edges of a cuboid add up to {T} cm. It is {l} cm long and {w} cm wide. {who} says it is {c} cm high. Is {who} right? Find the area of its front face (length × height)."
    if l * h in nums_in(q): return None
    return J("j-U14L3-height", 2, q, right, "Area (cm²)", l * h, f"{T} ÷ 4 = {l + w + h}, so the height is {l + w + h} − {l} − {w} = {h} cm: {who} is {'right' if right else 'wrong: there are 4 edges of each length'}. Front: {l} × {h} = {l * h} cm².", "There are 4 edges of each dimension.")
STEPS2.update({"U14-L3": [(s_U14L3_edges, "medium"), (s_U14L3_squares, "hard"), (s_U14L3_card, "hard")]})
GENS2.update({"U14-L3": [(j_U14L3_face, "medium"), (j_U14L3_height, "hard")]})
def s_U14L4_sa():
    l, w, h = _d3(); v = 2 * (l * w + l * h + w * h); q = f"Find the surface area of a cuboid {l} cm by {w} cm by {h} cm."
    if v in nums_in(q): return None
    return STP("st-U14L4-sa", 1, q, [("Top (cm²)", l * w, f"{l} × {w}"), ("Front (cm²)", l * h, f"{l} × {h}"), ("End (cm²)", w * h, f"{w} × {h}")], ("Surface area (cm²)", v), "2*(s[0]+s[1]+s[2])",
        "Find the three different faces, add, and double.", f"{l * w} + {l * h} + {w * h} = {l * w + l * h + w * h}; × 2 = {v} cm².", wd=1)
def s_U14L4_cube():
    a = rng.choice(range(2, 16)); S = 6 * a * a; q = f"A cube has a surface area of {S} cm². How long is each edge?"
    if a in nums_in(q): return None
    return STP("st-U14L4-cube", 2, q, [("Area of one face (cm²)", a * a, f"{S} ÷ 6")], ("Edge (cm)", a), "Math.sqrt(s[0])",
        "Divide by 6 for one face, then find the number that squares to make it.", f"{S} ÷ 6 = {a * a} cm²; {a} × {a} = {a * a}, so {a} cm.", wd=1)
def s_U14L4_height():
    l, w, h = _d3(); S = 2 * (l * w + l * h + w * h); q = f"A cuboid is {l} cm long and {w} cm wide. Its surface area is {S} cm². How high is it?"
    if h in nums_in(q): return None
    return STP("st-U14L4-height", 2, q, [("Top and bottom (cm²)", 2 * l * w, f"2 × {l} × {w}"), ("The four sides (cm²)", S - 2 * l * w, f"{S} − {2 * l * w}")], ("Height (cm)", h), f"s[1]/{2 * (l + w)}",
        "Take away the top and bottom; the four sides are 2 × length × h + 2 × width × h.", f"{S} − {2 * l * w} = {S - 2 * l * w} = {2 * (l + w)}h, so h = {h} cm.", wd=1)
def j_U14L4_double():
    who = rng.choice(NAMES); l, w, h = _d3(); half = l * w + l * h + w * h; right = rng.random() < 0.5; c = 2 * half if right else half; m = min(l * w, l * h, w * h)
    q = f"{who} says the surface area of a cuboid {l} cm by {w} cm by {h} cm is {c} cm². Is {who} right? Find the area of its smallest face."
    if m in nums_in(q): return None
    return J("j-U14L4-double", 1, q, right, "Smallest face (cm²)", m, f"The surface area is 2 × ({l * w} + {l * h} + {w * h}) = {2 * half} cm², so {who} is {'right' if right else 'wrong: that is only three of the six faces'}. Smallest face: {m} cm².", "There are 6 faces, two of each.")
def j_U14L4_edge():
    who = rng.choice(NAMES); a = rng.choice(range(2, 13)); S = 6 * a * a; right = rng.random() < 0.5; c = a if right else a * a
    q = f"A cube has a surface area of {S} cm². {who} says each edge is {c} cm long. Is {who} right? Find the total length of all its edges."
    if 12 * a in nums_in(q): return None
    return J("j-U14L4-edge", 2, q, right, "Total (cm)", 12 * a, f"{S} ÷ 6 = {a * a} cm² for one face, so the edge is {a} cm: {who} is {'right' if right else 'wrong, ' + str(a * a) + ' cm² is the area of a face'}. 12 × {a} = {12 * a} cm.", "Divide by 6, then square-root.")
STEPS2.update({"U14-L4": [(s_U14L4_sa, "medium"), (s_U14L4_cube, "medium"), (s_U14L4_height, "hard")]})
GENS2.update({"U14-L4": [(j_U14L4_double, "medium"), (j_U14L4_edge, "hard")]})
NAMES14 = {3: "triangle", 4: "quadrilateral", 5: "pentagon", 6: "hexagon", 7: "heptagon", 8: "octagon", 9: "nonagon", 10: "decagon"}
def s_U14L5_tri():
    b = rng.choice(range(4, 21, 2)); h = rng.choice(range(3, 15)); L = rng.choice(range(5, 30)); v = b * h // 2
    q = f"A triangular prism is {L} cm long. Its cross-section is a triangle with a base of {b} cm and a height of {h} cm. A slice is cut parallel to its end. Find the area of the cut face."
    if v in nums_in(q): return None
    return STP("st-U14L5-tri", 1, q, [("Area of the end (cm²)", v, f"½ × {b} × {h}")], ("Area of the cut face (cm²)", v), "s[0]",
        "Slices parallel to the end are congruent to it.", f"End: ½ × {b} × {h} = {v} cm². The slice is congruent: {v} cm².", wd=1)
def s_U14L5_cuts():
    A = rng.choice(range(5, 41)); k = rng.choice(range(3, 9)); v = 2 * (k - 1) * A
    q = f"A prism's cross-section has an area of {A} cm². It is cut into {k} slices parallel to its ends. Find the total area of all the new cut faces."
    if v in nums_in(q): return None
    return STP("st-U14L5-cuts", 2, q, [("Number of cuts", k - 1, f"{k} − 1"), ("New faces", 2 * (k - 1), f"2 × {k - 1}")], ("Total area (cm²)", v), f"s[1]*{A}",
        "k slices need k − 1 cuts, and each cut makes 2 new faces congruent to the end.", f"{k - 1} cuts × 2 = {2 * (k - 1)} faces; × {A} = {v} cm².", wd=1)
def j_U14L5_prism():
    who = rng.choice(NAMES); n = rng.choice(range(3, 9)); right = rng.random() < 0.5
    shape = f"two congruent {NAMES14[n]}s joined by {n} rectangles" if right else f"a {NAMES14[n]} base and {n} triangles that meet at a point"
    v = n + 2 if right else n + 1
    q = f"A shape has {shape}. {who} says it is a prism. Is {who} right? How many faces does it have?"
    if v in nums_in(q): return None
    return J("j-U14L5-prism", 1, q, right, "Faces", v, f"{'Two congruent ends joined by rectangles: the same cross-section all the way through, so it is a prism' if right else 'It narrows to a point, so its slices shrink: a pyramid, not a prism'}. Faces: {v}.", "Would every slice be congruent?")
def j_U14L5_slice():
    who = rng.choice(NAMES); l, w, h = _d3(); right = rng.random() < 0.5; c = l * w if right else l * h
    q = f"A cuboid {l} cm by {w} cm by {h} cm is sliced parallel to its {l} cm by {w} cm faces. {who} says each slice has an area of {c} cm². Is {who} right? Find the perimeter of a slice."
    if 2 * (l + w) in nums_in(q) or l * w == l * h: return None
    return J("j-U14L5-slice", 2, q, right, "Perimeter (cm)", 2 * (l + w), f"The slice is congruent to the {l} by {w} faces: area {l * w} cm², so {who} is {'right' if right else 'wrong'}. Perimeter 2 × ({l} + {w}) = {2 * (l + w)} cm.", "A slice parallel to a face is congruent to it.")
STEPS2.update({"U14-L5": [(s_U14L5_tri, "medium"), (s_U14L5_cuts, "hard")]})
GENS2.update({"U14-L5": [(j_U14L5_prism, "medium"), (j_U14L5_slice, "hard")]})
ADJ14b = {3: "triangular", 4: "square", 5: "pentagonal", 6: "hexagonal", 7: "heptagonal", 8: "octagonal", 9: "nonagonal", 10: "decagonal"}
def s_U14L6_rects():
    n = rng.choice(range(5, 9)); sd = rng.choice(range(2, 10)); L = rng.choice(range(4, 16)); v = n * sd * L
    q = f"A prism is {L} cm long. Its cross-section is a regular {NAMES14[n]} with sides of {sd} cm. Find the total area of the rectangles in its net."
    if v in nums_in(q): return None
    return STP("st-U14L6-rects", 1, q, [("How many rectangles", n, f"one per side"), ("Area of one (cm²)", sd * L, f"{sd} × {L}")], ("Total (cm²)", v), "s[0]*s[1]",
        "One rectangle per side of the cross-section; each is side × length.", f"{n} rectangles, each {sd} × {L} = {sd * L} cm². {n} × {sd * L} = {v} cm².", wd=1)
def s_U14L6_strip():
    n = rng.choice(range(5, 9)); sd = rng.choice(range(2, 10)); L = rng.choice(range(4, 16)); W = n * sd
    q = f"The rectangles in the net of a regular {ADJ14b[n]} prism fit together into one strip {W} cm wide and {L} cm long. Find the area of one rectangle."
    if sd * L in nums_in(q) or L == W: return None
    return STP("st-U14L6-strip", 2, q, [("Side of the cross-section (cm)", sd, f"{W} ÷ {n}")], ("Area of one rectangle (cm²)", sd * L), f"s[0]*{L}",
        "The strip's width goes once round the cross-section: share it between the sides.", f"{W} ÷ {n} = {sd} cm. One rectangle: {sd} × {L} = {sd * L} cm².", wd=1)
def j_U14L6_rects():
    who = rng.choice(NAMES); n = rng.choice(range(5, 11)); right = rng.random() < 0.5; c = n if right else n + 2
    q = f"{who} says the net of a {ADJ14b[n]} prism has {c} rectangles. Is {who} right? How many vertices does the prism have?"
    if 2 * n in nums_in(q): return None
    return J("j-U14L6-rects", 1, q, right, "Vertices", 2 * n, f"One rectangle per side of the {NAMES14[n]}: {n} rectangles (plus 2 ends), so {who} is {'right' if right else 'wrong'}. Vertices: {n} + {n} = {2 * n}.", "The two ends aren't rectangles.")
def j_U14L6_fold():
    who = rng.choice(NAMES); a, b = rng.choice(range(3, 10)), rng.choice(range(3, 10)); c = rng.choice(range(abs(a - b) + 1, a + b)); L = rng.choice(range(5, 15)); right = rng.random() < 0.5
    where = "one above and one below" if right else "both above"; m = max(a, b, c) * L
    q = f"A triangular prism is {L} cm long; its ends have sides {a} cm, {b} cm and {c} cm. In its net the two triangles are {where} the strip of rectangles. {who} says it will fold into the prism. Is {who} right? Find the area of the largest rectangle."
    if m in nums_in(q): return None
    return J("j-U14L6-fold", 2, q, right, "Area (cm²)", m, f"The ends must be on opposite sides of the strip: {who} is {'right' if right else 'wrong, they would land on the same end'}. Largest rectangle: {max(a, b, c)} × {L} = {m} cm².", "Where must the two ends go?")
STEPS2.update({"U14-L6": [(s_U14L6_rects, "medium"), (s_U14L6_strip, "hard")]})
GENS2.update({"U14-L6": [(j_U14L6_rects, "medium"), (j_U14L6_fold, "hard")]})
def s_U14L7_tri():
    a, b, c = rng.choice([(3, 4, 5), (6, 8, 10), (5, 12, 13), (9, 12, 15), (8, 15, 17)]); L = rng.choice(range(3, 16)); v = a * b + (a + b + c) * L
    q = f"A prism's cross-section is a right-angled triangle with sides {a} cm, {b} cm and {c} cm. It is {L} cm long. Find its surface area."
    if v in nums_in(q): return None
    return STP("st-U14L7-tri", 1, q, [("Both ends (cm²)", a * b, f"2 × ½ × {a} × {b}"), ("The rectangles (cm²)", (a + b + c) * L, f"({a} + {b} + {c}) × {L}")], ("Surface area (cm²)", v), "s[0]+s[1]",
        "Two triangular ends, and the rectangles: perimeter × length.", f"Ends 2 × {a * b // 2} = {a * b}. Rectangles {a + b + c} × {L} = {(a + b + c) * L}. Total {v} cm².", wd=1)
def s_U14L7_sa():
    A = rng.choice(range(4, 31)); P = rng.choice(range(8, 31)); L = rng.choice(range(3, 16)); v = 2 * A + P * L
    q = f"A prism's cross-section has an area of {A} cm² and a perimeter of {P} cm. It is {L} cm long. Find its surface area."
    if v in nums_in(q): return None
    return STP("st-U14L7-sa", 1, q, [("Both ends (cm²)", 2 * A, f"2 × {A}"), ("The strip (cm²)", P * L, f"{P} × {L}")], ("Surface area (cm²)", v), "s[0]+s[1]",
        "SA = 2 × area + perimeter × length.", f"2 × {A} + {P} × {L} = {2 * A} + {P * L} = {v} cm².", wd=1)
def s_U14L7_len():
    A = rng.choice(range(4, 31)); P = rng.choice(range(8, 31)); L = rng.choice(range(3, 16)); S = 2 * A + P * L
    q = f"A prism has a surface area of {S} cm². Its cross-section has an area of {A} cm² and a perimeter of {P} cm. How long is it?"
    if L in nums_in(q): return None
    return STP("st-U14L7-len", 2, q, [("Both ends (cm²)", 2 * A, f"2 × {A}"), ("The strip (cm²)", P * L, f"{S} − {2 * A}")], ("Length (cm)", L), f"s[1]/{P}",
        "Take away the two ends; what's left is perimeter × length.", f"{S} − {2 * A} = {P * L} = {P} × L, so L = {L} cm.", wd=1)
def j_U14L7_ends():
    who = rng.choice(NAMES); A = rng.choice(range(4, 31)); P = rng.choice(range(8, 31)); L = rng.choice(range(3, 16)); right = rng.random() < 0.5; c = 2 * A + P * L if right else A + P * L
    q = f"A prism's cross-section has area {A} cm² and perimeter {P} cm, and it is {L} cm long. {who} says its surface area is {c} cm². Is {who} right? Find the total area of its rectangles."
    if P * L in nums_in(q): return None
    return J("j-U14L7-ends", 1, q, right, "Rectangles (cm²)", P * L, f"Rectangles: {P} × {L} = {P * L} cm². Surface area: 2 × {A} + {P * L} = {2 * A + P * L} cm², so {who} is {'right' if right else 'wrong: there are two ends'}.", "How many ends does a prism have?")
def j_U14L7_double():
    who = rng.choice(NAMES); A = rng.choice(range(4, 21)); P = rng.choice(range(8, 25)); L = rng.choice(range(3, 11)); right = rng.random() < 0.5
    claim = f"the surface area goes up by {P * L} cm²" if right else "the surface area doubles"; v = 2 * A + 2 * P * L
    q = f"A prism has cross-section area {A} cm², perimeter {P} cm and length {L} cm. Its length is doubled. {who} says {claim}. Is {who} right? Find the new surface area."
    if v in nums_in(q): return None
    return J("j-U14L7-double", 2, q, right, "New surface area (cm²)", v, f"The ends don't change; the strip doubles from {P * L} to {2 * P * L}. New SA = {2 * A} + {2 * P * L} = {v} cm², so {who} is {'right' if right else 'wrong'}.", "Which part depends on the length?")
STEPS2.update({"U14-L7": [(s_U14L7_tri, "medium"), (s_U14L7_sa, "medium"), (s_U14L7_len, "hard")]})
GENS2.update({"U14-L7": [(j_U14L7_ends, "medium"), (j_U14L7_double, "hard")]})
def _rh8():
    r = rng.choice(range(1, 10)); h = rng.choice([x for x in range(2, 16) if x != r]); return r, h
def s_U14L8_sa():
    r, h = _rh8(); E = _d1(2 * math.pi * r * r); C = _d1(2 * math.pi * r * h); T = _d1(2 * math.pi * r * (r + h))
    q = f"A cylinder has radius {r} cm and height {h} cm. Find its surface area to 1 d.p."
    return STP("st-U14L8-sa", 2, q, [("Both ends, to 1 d.p. (cm²)", E, f"2 × π × {r}²"), ("Curved surface, to 1 d.p. (cm²)", C, f"2 × π × {r} × {h}")], ("Surface area, to 1 d.p. (cm²)", T), f"2*Math.PI*{r}*{r + h}",
        "Two circles (πr² each) and the rectangle (2πr × h).", f"2π × {r}² = {E}; 2π × {r} × {h} = {C}; total {T} cm² ({2 * r * r + 2 * r * h}π).", wd=1)
def s_U14L8_pi():
    r, h = _rh8(); a, b = 2 * r * r, 2 * r * h
    q = f"A cylinder has radius {r} cm and height {h} cm. Find its surface area in terms of π. (Give the number in front of π.)"
    if a + b in nums_in(q): return None
    return STP("st-U14L8-pi", 2, q, [("Ends: __π", a, f"2 × {r}²"), ("Curved: __π", b, f"2 × {r} × {h}")], ("Surface area: __π", a + b), "s[0]+s[1]",
        "Ends 2r²π, curved 2rhπ: add the numbers in front of π.", f"{a}π + {b}π = {a + b}π cm².", wd=1)
def s_U14L8_h():
    r, h = _rh8(); k = 2 * r * r + 2 * r * h
    q = f"A cylinder has radius {r} cm and surface area {k}π cm². Find its height."
    if h in nums_in(q): return None
    return STP("st-U14L8-h", 2, q, [("Ends: __π", 2 * r * r, f"2 × {r}²"), ("Curved: __π", 2 * r * h, f"{k} − {2 * r * r}")], ("Height (cm)", h), f"s[1]/{2 * r}",
        "Take away the ends; the curved surface is 2πr × h.", f"{k}π − {2 * r * r}π = {2 * r * h}π = 2π × {r} × h, so h = {h} cm.", wd=1)
def j_U14L8_prism():
    who = rng.choice(NAMES); r = rng.choice(range(2, 10)); right = rng.random() < 0.5; A = _d1(math.pi * r * r)
    q = f"{who} says a cylinder {'is not' if right else 'is'} a prism. Is {who} right? A cylinder has radius {r} cm: find the area of a slice parallel to its ends, to 1 d.p."
    return J("j-U14L8-prism", 1, q, right, "Area, to 1 d.p. (cm²)", A, f"Its slices are congruent circles, but its side is curved and a prism's faces must be flat: it is not a prism, so {who} is {'right' if right else 'wrong'}. Slice: π × {r}² = {A} cm².", "Are all its faces flat?")
def j_U14L8_csa():
    who = rng.choice(NAMES); r, h = _rh8(); right = rng.random() < 0.5; c = 2 * r * h if right else r * h; k = 2 * r * r + 2 * r * h
    q = f"A cylinder has radius {r} cm and height {h} cm. {who} says its curved surface area is {c}π cm². Is {who} right? Find its total surface area in terms of π. (Give the number in front of π.)"
    if k in nums_in(q): return None
    return J("j-U14L8-csa", 2, q, right, "Surface area: __π", k, f"Curved: 2π × {r} × {h} = {2 * r * h}π, so {who} is {'right' if right else 'wrong: the rectangle is 2πr long'}. Total {2 * r * r}π + {2 * r * h}π = {k}π.", "The rectangle's length is the circumference.")
STEPS2.update({"U14-L8": [(s_U14L8_sa, "medium"), (s_U14L8_pi, "medium"), (s_U14L8_h, "hard")]})
GENS2.update({"U14-L8": [(j_U14L8_prism, "medium"), (j_U14L8_csa, "hard")]})
def s_U14L9_layers():
    l = rng.choice(range(3, 10)); w = rng.choice(range(2, 7)); h = rng.choice(range(2, 7)); v = l * w * h
    q = f"A cuboid made of 1 cm cubes is {l} cubes long, {w} cubes wide and {h} cubes high. What is its volume?"
    if v in nums_in(q): return None
    return STP("st-U14L9-layers", 1, q, [("Cubes in one layer", l * w, f"{l} × {w}")], ("Volume (cm³)", v), f"s[0]*{h}",
        "Count one layer, then multiply by the number of layers.", f"One layer: {l} × {w} = {l * w}. {h} layers: {v} cm³.", wd=1)
def s_U14L9_cube():
    k = rng.choice(range(3, 11)); q = f"A {k} cm cube is built from 1 cm cubes. How many cubes does it use?"
    if k ** 3 in nums_in(q): return None
    return STP("st-U14L9-cube", 2, q, [("Cubes in one layer", k * k, f"{k} × {k}")], ("Cubes", k ** 3), f"s[0]*{k}",
        "A k cm cube has k layers of k × k cubes.", f"One layer: {k * k}. {k} layers: {k ** 3}.", wd=1)
def s_U14L9_paint():
    n = rng.choice(range(3, 9)); q = f"A {n} cm cube is painted on the outside, then cut into 1 cm cubes. How many small cubes have no paint on them?"
    if (n - 2) ** 3 in nums_in(q): return None
    return STP("st-U14L9-paint", 2, q, [("Edge of the unpainted cube inside (cm)", n - 2, f"{n} − 2")], ("Unpainted cubes", (n - 2) ** 3), "s[0]*s[0]*s[0]",
        "Peel off one layer of cubes on every side: a smaller cube is left.", f"{n} − 2 = {n - 2}; {n - 2}³ = {(n - 2) ** 3}.", wd=1)
def j_U14L9_unit():
    who = rng.choice(NAMES); l, w, h = _d3(); right = rng.random() < 0.5; u = "cm³" if right else "cm²"
    q = f"{who} says the volume of a box is measured in {u}. Is {who} right? The box holds 1 cm cubes in a {l} by {w} by {h} arrangement: find its volume."
    if l * w * h in nums_in(q): return None
    return J("j-U14L9-unit", 1, q, right, "Volume (cm³)", l * w * h, f"Volume has 3 dimensions: cm³, so {who} is {'right' if right else 'wrong (cm² is area)'}. {l} × {w} × {h} = {l * w * h} cm³.", "How many dimensions does volume have?")
def j_U14L9_kcube():
    who = rng.choice(NAMES); k = rng.choice(range(3, 11)); right = rng.random() < 0.5; c = f"{k} × {k} × {k}" if right else f"{k} × {k}"
    q = f"{who} says a {k} cm cube needs {c} one-centimetre cubes. Is {who} right? How many does it need?"
    return J("j-U14L9-kcube", 2, q, right, "Cubes", k ** 3, f"{k} × {k} = {k * k} is one layer; there are {k} layers: {k ** 3}. {who} is {'right' if right else 'wrong'}.", "How many layers are there?")
STEPS2.update({"U14-L9": [(s_U14L9_layers, "medium"), (s_U14L9_cube, "medium"), (s_U14L9_paint, "hard")]})
GENS2.update({"U14-L9": [(j_U14L9_unit, "medium"), (j_U14L9_kcube, "hard")]})
def s_U14L10_vol():
    l = rng.choice(range(3, 13)); w = rng.choice(range(2, 10)); h = rng.choice(range(2, 10)); v = l * w * h
    q = f"A cuboid is {l} cm long, {w} cm wide and {h} cm high. Find its volume."
    if v in nums_in(q) or l * w in nums_in(q): return None
    return STP("st-U14L10-vol", 1, q, [("Cubes in one layer: length × width", l * w, f"{l} × {w}")], ("Volume (cm³)", v), f"s[0]*{h}",
        "One layer is length × width; the height is the number of layers.", f"{l} × {w} = {l * w}; × {h} = {v} cm³.", wd=1)
def s_U14L10_miss():
    l = rng.choice(range(3, 13)); w = rng.choice(range(2, 10)); h = rng.choice(range(2, 10)); v = l * w * h
    q = f"A cuboid has a volume of {v} cm³. It is {l} cm long and {w} cm wide. Find its height."
    if h in nums_in(q) or l * w in nums_in(q): return None
    return STP("st-U14L10-miss", 2, q, [("Length × width", l * w, f"{l} × {w}")], ("Height (cm)", h), f"{v}/s[0]",
        "Divide the volume by the other two lengths multiplied together.", f"{l} × {w} = {l * w}; {v} ÷ {l * w} = {h} cm.", wd=1)
def s_U14L10_units():
    m = rng.choice([1, 1.2, 1.5, 2, 2.5, 3]); b = rng.choice([20, 25, 30, 40, 50, 60]); c = rng.choice([10, 20, 25, 30, 40]); L = int(round(m * 100)); v = L * b * c
    q = f"A box is {_d(m)} m long, {b} cm wide and {c} cm high. Find its volume in cm³."
    if v in nums_in(q): return None
    return STP("st-U14L10-units", 2, q, [("Length in cm", L, f"{_d(m)} × 100")], ("Volume (cm³)", v), f"s[0]*{b * c}",
        "Change every length to cm before you multiply.", f"{_d(m)} m = {L} cm; {L} × {b} × {c} = {v:,} cm³.".replace(",", " "), wd=1)
def j_U14L10_add():
    who = rng.choice(NAMES); l, w, h = _d3(); right = rng.random() < 0.5; how = f"{l} × {w} × {h}" if right else f"{l} + {w} + {h}"
    q = f"{who} finds the volume of a cuboid {l} cm by {w} cm by {h} cm by working out {how}. Is {who} right? Find the volume."
    if l * w * h in nums_in(q): return None
    return J("j-U14L10-add", 1, q, right, "Volume (cm³)", l * w * h, f"One layer is {l} × {w} = {l * w} cubes and there are {h} layers, so multiply: {who} is {'right' if right else 'wrong'}. {l * w * h} cm³.", "Does adding the lengths count the cubes?")
def j_U14L10_double():
    who = rng.choice(NAMES); l, w, h = _d3(); right = rng.random() < 0.5; v = l * w * h; claim = "doubles" if right else "goes up by 2 cm³"
    q = f"A cuboid is {l} cm by {w} cm by {h} cm. {who} says that if its height is doubled, its volume {claim}. Is {who} right? Find the new volume."
    if 2 * v in nums_in(q): return None
    return J("j-U14L10-double", 1, q, right, "New volume (cm³)", 2 * v, f"Twice as many layers: {l} × {w} × {2 * h} = {2 * v} cm³, double {v}. {who} is {'right' if right else 'wrong'}.", "How many layers are there now?")
STEPS2.update({"U14-L10": [(s_U14L10_vol, "medium"), (s_U14L10_miss, "medium"), (s_U14L10_units, "hard")]})
GENS2.update({"U14-L10": [(j_U14L10_add, "medium"), (j_U14L10_double, "hard")]})
def _tri11():
    while True:
        b = rng.choice(range(2, 13)); h = rng.choice(range(2, 11))
        if b * h % 2 == 0 and b != h: return b, h, rng.choice(range(3, 13))
def s_U14L11_tri():
    b, h, L = _tri11(); A = b * h // 2; v = A * L
    q = f"A triangular prism: the triangle has base {b} cm and height {h} cm, and the prism is {L} cm long. Find its volume."
    if v in nums_in(q) or A in nums_in(q): return None
    return STP("st-U14L11-tri", 1, q, [("Area of the cross-section (cm²)", A, f"½ × {b} × {h}")], ("Volume (cm³)", v), f"s[0]*{L}",
        "Area of the cross-section × length.", f"½ × {b} × {h} = {A} cm²; × {L} = {v} cm³.", wd=1)
def s_U14L11_cyl():
    r = rng.choice(range(2, 10)); L = rng.choice(range(2, 13))
    q = f"A cylinder has radius {r} cm and length {L} cm. Find its volume in terms of π."
    if r * r * L in nums_in(q): return None
    return STP("st-U14L11-cyl", 2, q, [("Area of the circle: __π (cm²)", r * r, f"{r}²")], ("Volume: __π (cm³)", r * r * L), f"s[0]*{L}",
        "Area of the circle (πr²) × the length.", f"π × {r}² = {r * r}π cm²; × {L} = {r * r * L}π cm³.", wd=1)
def s_U14L11_back():
    b, h, L = _tri11(); A = b * h // 2; v = A * L
    q = f"A triangular prism is {L} cm long and has a volume of {v} cm³. Its triangle has a base of {b} cm. Find the height of the triangle."
    if h in nums_in(q) or A in nums_in(q): return None
    return STP("st-U14L11-back", 2, q, [("Area of the cross-section (cm²)", A, f"{v} ÷ {L}")], ("Height (cm)", h), f"2*s[0]/{b}",
        "Volume ÷ length gives the area of the cross-section; then ½ × base × height = area.", f"{v} ÷ {L} = {A} cm²; ½ × {b} × h = {A}, so h = {h} cm.", wd=1)
def j_U14L11_half():
    who = rng.choice(NAMES); b, h, L = _tri11(); right = rng.random() < 0.5; v = b * h * L // 2; how = f"½ × {b} × {h} × {L}" if right else f"{b} × {h} × {L}"
    q = f"{who} finds the volume of a triangular prism (triangle base {b} cm, height {h} cm; length {L} cm) by working out {how}. Is {who} right? Find the volume."
    if v in nums_in(q): return None
    return J("j-U14L11-half", 1, q, right, "Volume (cm³)", v, f"The cross-section is a triangle: ½ × {b} × {h} = {b * h // 2} cm². {who} is {'right' if right else 'wrong: that is the whole box'}. × {L} = {v} cm³.", "Is the cross-section a rectangle or a triangle?")
def j_U14L11_diam():
    who = rng.choice(NAMES); r = rng.choice(range(2, 9)); L = rng.choice(range(2, 12)); right = rng.random() < 0.5; used = r if right else 2 * r
    q = f"A cylinder has a diameter of {2 * r} cm and a length of {L} cm. {who} works out π × {used}² × {L}. Is {who} right? Find the volume in terms of π."
    if r * r * L in nums_in(q): return None
    return J("j-U14L11-diam", 2, q, right, "Volume: __π (cm³)", r * r * L, f"The radius is {2 * r} ÷ 2 = {r} cm, so {who} is {'right' if right else 'wrong: that used the diameter'}. π × {r}² × {L} = {r * r * L}π cm³.", "Radius or diameter?")
STEPS2.update({"U14-L11": [(s_U14L11_tri, "medium"), (s_U14L11_cyl, "medium"), (s_U14L11_back, "hard")]})
GENS2.update({"U14-L11": [(j_U14L11_half, "medium"), (j_U14L11_diam, "hard")]})
def _sa12(l, w, h): return 2 * (l * w + l * h + w * h)
def s_U14L12_sa():
    l = rng.choice(range(2, 11)); w = rng.choice(range(2, 9)); h = rng.choice(range(1, 8))
    if len({l, w, h}) < 3: return None
    t = l * w + l * h + w * h; S = 2 * t
    q = f"A cuboid is {l} cm by {w} cm by {h} cm. Find its surface area."
    if S in nums_in(q) or t in nums_in(q): return None
    return STP("st-U14L12-sa", 1, q, [("The three different faces added (cm²)", t, f"{l * w} + {l * h} + {w * h}")], ("Surface area (cm²)", S), "2*s[0]",
        "Each face has a matching opposite face: add three different faces and double.", f"{l * w} + {l * h} + {w * h} = {t}; × 2 = {S} cm².", wd=1)
def s_U14L12_cube():
    k = rng.choice(range(2, 13)); S = 6 * k * k
    q = f"A cube has a surface area of {S} cm². Find its volume."
    if k ** 3 in nums_in(q): return None
    return STP("st-U14L12-cube", 1, q, [("Area of one face (cm²)", k * k, f"{S} ÷ 6")], ("Volume (cm³)", k ** 3), "Math.round(Math.sqrt(s[0]))**3",
        "Divide by 6 for one face, find the edge, then cube it.", f"{S} ÷ 6 = {k * k}; edge {k} cm; {k}³ = {k ** 3} cm³.", wd=1)
def s_U14L12_rearr():
    k = rng.choice([2, 3, 4]); V = k ** 3; a = 6 * k * k; b = 4 * V + 2
    q = f"A {k} cm cube is made of {V} one-centimetre cubes. They are rearranged into a 1 by 1 by {V} line. By how much does the surface area increase?"
    if b - a in nums_in(q): return None
    return STP("st-U14L12-rearr", 2, q, [("Surface area of the cube (cm²)", a, f"6 × {k}²"), ("Surface area of the line (cm²)", b, f"4 × {V} + 2")], ("Increase (cm²)", b - a), "s[1]-s[0]",
        "Same volume, different surface area: find both, then subtract.", f"Cube: {a} cm². Line: 4 × {V} + 2 = {b} cm². Increase {b - a} cm².", wd=1)
def j_U14L12_same():
    who = rng.choice(NAMES); V = rng.choice([12, 16, 18, 20, 24, 30, 36]); C = [(a, b, V // (a * b)) for a in range(1, V + 1) for b in range(a, V + 1) if a * b <= V and V % (a * b) == 0 and V // (a * b) >= b]
    x, y = C[0], C[-1]; right = rng.random() < 0.5; claim = "different surface areas" if right else "the same surface area, because they use the same cubes"
    d = _sa12(*x) - _sa12(*y); dims = lambda t: " × ".join(map(str, t))
    q = f"{who} says a {dims(x)} cuboid and a {dims(y)} cuboid have {claim}. Is {who} right? Find the difference between their surface areas."
    return J("j-U14L12-same", 2, q, right, "Difference (cm²)", d, f"{dims(x)}: {_sa12(*x)} cm²; {dims(y)}: {_sa12(*y)} cm². Same volume, different surface areas: {who} is {'right' if right else 'wrong'}. Difference {d} cm².", "Find both surface areas.")
def j_U14L12_double():
    who = rng.choice(NAMES); k = rng.choice(range(2, 9)); right = rng.random() < 0.5; claim = "4 times as big" if right else "twice as big"
    q = f"A cube has edges of {k} cm. {who} says that if the edges are doubled, the surface area becomes {claim}. Is {who} right? Find the new surface area."
    if 24 * k * k in nums_in(q): return None
    return J("j-U14L12-double", 2, q, right, "New surface area (cm²)", 24 * k * k, f"{6 * k * k} cm² → 6 × {2 * k}² = {24 * k * k} cm²: × 4, because each face is 2 × 2 times as big. {who} is {'right' if right else 'wrong'}.", "What happens to the area of one face?")
STEPS2.update({"U14-L12": [(s_U14L12_sa, "medium"), (s_U14L12_rearr, "medium"), (s_U14L12_cube, "hard")]})
GENS2.update({"U14-L12": [(j_U14L12_same, "medium"), (j_U14L12_double, "hard")]})

# ---------------- cross-topic problem solving: Unit 5 with Unit 4 (linear graphs) or area (a prerequisite of Lesson 8) ----------------
def x_graph_bounds():
    m = rng.randint(2, 9); c = rng.randint(-5, 9); x = dec(1.1, 9.9); up = rng.random() < 0.5; xb = round(x + 0.05 if up else x - 0.05, 2); y = round(m * xb + c, 3); nm = "upper" if up else "lower"
    eq = f"y = {m}x {'+' if c >= 0 else '−'} {abs(c)}" if c else f"y = {m}x"
    return STP("xt-graph-bounds", 1, f"A point lies on the line {eq}. Its x-coordinate is {x:.1f}, to 1 decimal place. What is the {nm} bound of its y-coordinate?",
        [(f"{nm.capitalize()} bound of x", xb, "bound of x")], (f"{nm.capitalize()} bound of y", y), f"{m}*s[0]+({c})",
        "Find the bound of x, then substitute it into the equation of the line.", f"x {'<' if up else '≥'} {xb:.2f}, so y = {m} × {xb:.2f} {'+' if c >= 0 else '−'} {abs(c)} = {f(y)}.", wd=0, ao="P", xt=1, needs=["U5-L3"])
def x_graph_est():
    rm = rng.randint(2, 9); rx = rng.randint(2, 9) * 10; rc = rng.randint(2, 9)
    m_ = off_round(rm, 0.4, 1); x = off_round(rx, 4, 1); c = off_round(rc, 0.4, 1)
    return STP("xt-graph-est", 1, f"A line has the equation y = {m_}x + {c}. Estimate the value of y when x = {x}.",
        [(f"{m_} to 1 s.f.", rm, "round the gradient"), (f"{x} to 1 s.f.", rx, "round x"), (f"{c} to 1 s.f.", rc, "round the y-intercept")], ("Estimate of y", rm * rx + rc), "s[0]*s[1]+s[2]",
        "Round each number to 1 significant figure, then substitute into y = mx + c.", f"y ≈ {rm} × {rx} + {rc} = {rm * rx + rc}.", wd=0, ao="P", xt=1, needs=["U5-L4"])
def x_gradient_est():
    while True:
        x1 = rng.randint(1, 4); y1 = rng.randint(1, 9); run = rng.randint(2, 6); g = rng.randint(1, 5); x2, y2 = x1 + run, y1 + g * run
        if y2 <= 9 or y2 % 10 == 0 or y2 < 100 and y2 >= 10 and y2 % 10 == 0: pass
        if y2 <= 9: break
    X1, Y1, X2, Y2 = (off_round(v, 0.4, 1) for v in (x1, y1, x2, y2))
    return STP("xt-gradient-est", 1, f"A straight line passes through ({X1}, {Y1}) and ({X2}, {Y2}). Round each coordinate to the nearest whole number to estimate the gradient of the line.",
        [("Rise (change in y) ≈", y2 - y1, "the rise"), ("Run (change in x) ≈", run, "the run")], ("Estimate of the gradient", g), "s[0]/s[1]",
        "Round the coordinates, find the change in y and the change in x, then divide.", f"({x1}, {y1}) and ({x2}, {y2}): rise {y2 - y1}, run {run}, gradient {y2 - y1} ÷ {run} = {g}.", wd=0, ao="P", xt=1, needs=["U5-L4"])
def x_patio():  # non-calculator: one side rounded, the other exact; prices that multiply easily
    l = rng.randint(3, 9); w = rng.choice([2, 3, 4, 5]); c = rng.choice([2, 5, 10, 20]); u = l + 0.5; area = u * w; cost = area * c
    return STP("xt-patio", 2, f"A rectangular patio is {l} m long, to the nearest metre, and exactly {w} m wide. Paving slabs cost £{c} per square metre. What is the most the slabs could cost?",
        [("Upper bound of the length (m)", u, "bound of one side"), ("Largest area (m²)", area, "largest area")], ("Most it could cost (£)", cost), f"s[1]*{c}",
        "Use the upper bound of the length to find the largest area, then multiply by the price of one square metre.", f"{f(u)} × {w} = {f(area)} m². {f(area)} × £{c} = £{f(cost)}.", ao="P", xt=1, needs=["U5-L2", "U5-L8"])
def x_lawn():
    rl = rng.randint(2, 9) * 10; rw = rng.randint(2, 9); rp = rng.choice([2, 3, 4, 5]); l = off_round(rl, 4, 1); w = off_round(rw, 0.4, 1); p_ = off_round(rp, 0.3, 2)
    return STP("xt-lawn", 1, f"A rectangular lawn is {l} m by {w} m. Turf costs £{p_:.2f} per square metre. Estimate the cost of turfing the lawn.",
        [("Estimate of the area (m²)", rl * rw, "estimate the area"), (f"£{p_:.2f} to 1 s.f. (£)", rp, "round the price")], ("Estimate of the cost (£)", rl * rw * rp), "s[0]*s[1]",
        "Estimate the area by rounding the lengths to 1 s.f., then multiply by the rounded price.", f"{rl} × {rw} = {rl * rw} m²; {rl * rw} × £{rp} = £{rl * rw * rp}.", ao="P", xt=1, needs=["U5-L4", "U5-L8"])
def x_tri_bounds():  # non-calculator: only the base is rounded; the height is exact and even, so the sum is bound × whole number
    base = rng.randint(5, 20); h = rng.choice([2, 4, 6, 8, 10]); small = rng.random() < 0.5; bb = base - 0.5 if small else base + 0.5; area = bb * h / 2; nm = "lower" if small else "upper"
    return STP("xt-tri-bounds", 2, f"A triangle has a base of {base} cm, to the nearest cm, and a height of exactly {h} cm. What is the {nm} bound of its area?",
        [(f"{nm.capitalize()} bound of the base (cm)", bb, "bound of the base")], (f"{nm.capitalize()} bound of the area (cm²)", area), f"s[0]*{h}/2",
        f"Only the base was rounded: use its {nm} bound in base × height ÷ 2.", f"{f(bb)} × {h} ÷ 2 = {f(area)} cm².", wd=0, ao="P", xt=1, needs=["U5-L2", "U5-L8"])
CROSS = [x_graph_bounds, x_graph_est, x_gradient_est, x_patio, x_lawn, x_tri_bounds, x_ratio_est, x_line_est, x_paint_area, x_U9_survey, x_U10_cars, x_U11_frame, x_U12_drone, x_U13_ratio, x_U14_equation]

# ---------------- "give an example" reasoning: many right answers, each checked against the rule ----------------
def EX(slot, lo, q, lab, ins, outs, eg, h, whole=0, dp=None):
    p = {"t": "ex", "l": lab, "in": ins, "out": outs, "eg": eg}
    if whole: p["whole"] = 1
    if dp: p["dp"] = dp
    return {"s": slot, "lo": lo, "q": q, "p": [p], "a": f"For example {eg}.", "h": h, "mk": "all", "m": 2, "ao": "R", "wd": 0}
def e_L2():
    R1 = rng.randint(2, 9) * 100; R2 = R1 + rng.choice([-50, -40, -30, 30, 40]); lo, hi = max(R1 - 50, R2 - 5), min(R1 + 50, R2 + 5)
    return EX("ex-L2", 2, f"Write a whole number that rounds to {f(R1)} to the nearest 100 and to {f(R2)} to the nearest 10.", "A whole number", [[lo, hi]], [], f(lo),
        f"Write down the range for each rounding, then pick a number in both.", whole=1)
def e_L3():
    x = dec(1.1, 9.8); below = rng.random() < 0.5; lo, hi = (round(x - 0.05, 2), x) if below else (round(x + 0.001, 3), round(x + 0.05, 2))
    eg = f"{x - 0.03:.2f}" if below else f"{x + 0.02:.2f}"
    return EX("ex-L3", 1, f"Write a number with 2 decimal places that rounds to {x:.1f} to 1 decimal place but is {'less' if below else 'more'} than {x:.1f}.", "A number", [[lo, hi]], [], eg,
        f"Numbers from {x - 0.05:.2f} up to (not including) {x + 0.05:.2f} round to {x:.1f}.", dp=2)
def e_L5():
    cols = {2: "hundredths", 3: "thousandths", 4: "ten thousandths"}; e = rng.choice([2, 3, 4]); d = rng.randint(1, 9); lo = round(d * 10 ** -e, e); hi = round((d + 1) * 10 ** -e, e)
    return EX("ex-L5", 1, f"Write a number whose first significant figure is {d}, in the {cols[e]} column.", "A number", [[lo, hi]], [], f"{lo + 10 ** -(e + 1) * 3:.{e + 1}f}",
        "The zeros at the start are not significant: the first non-zero digit must sit in that column.")
def e_L6():
    R = rng.randint(2, 9) * 100
    return EX("ex-L6", 2, f"Write a number that rounds to {R} to 1 significant figure but does not round to {R} to 2 significant figures.", "A number", [[R - 50, R + 50]], [[R - 5, R + 5]], f(R - 40),
        f"To 1 s.f. it must be from {R - 50} up to {R + 50}; to 2 s.f. it must not be from {R - 5} up to {R + 5}.")
def e_L7():
    d = rng.randint(1, 8)
    return EX("ex-L7", 1, f"Write a number with 2 decimal places that rounds to {d}.5 to 1 decimal place and to {d + 1} to 1 significant figure.", "A number", [[d + 0.5, d + 0.55]], [], f"{d + 0.52:.2f}",
        f"Find the range for each rounding and pick a number in both.", dp=2)
EXS = {"U5-L2": [(e_L2, "medium")], "U5-L3": [(e_L3, "medium")], "U5-L5": [(e_L5, "medium")], "U5-L6": [(e_L6, "hard")], "U5-L7": [(e_L7, "hard")]}

WORDY = re.compile(r"£|\b(cm|kg|m|g|metres?|people|price|costs?|length|mass|time|crowd|café|field|rug|room|wall|floor|tins?|packs?|bike|ruler|rope|parcels?|fans|customers|coffees?|newspaper|magazine|seconds|garden|yard|fencing|tiles?|roof|calculator)\b", re.I)
def tag(it):
    if "ao" not in it: it["ao"] = "R" if (it.get("mk") == "dep" or re.match(r"^(Ava|Mia|Leo|Isla|Sam|Ben|Kai|Zara|Amir|Ruby|Tom|Noor)\b", it["q"]) or it["q"].startswith("Which of these")) else "F"
    if "wd" not in it: it["wd"] = 1 if WORDY.search(it["q"]) else 0
    return it

def build(raw):
    out = {"unit": raw["unit"], "lessons": {}}; table = []
    for lid, B in raw["lessons"].items():
        L = {k: B[k] for k in ("id", "title", "objectives")}; moved = {}
        for lv in ("easy", "medium", "hard"):
            seen = {}
            for q in B[lv]:
                r = ruling(lid, lv, q["s"]); t = apply(lid, lv, q, r) if r[3] != "drop" else None
                if t: moved.setdefault(r[5].get("mv", lv), []).append(t)
                if q["s"] not in seen: seen[q["s"]] = (q, r, t)
            for s, (q, r, t) in seen.items():
                table.append([lid, r[5].get("mv", lv), q["q"], " · ".join(x["l"] or "answer" for x in q["p"]),
                              "Not used" if r[3] == "drop" else {"one": "One answer", "last": "Final answer only", "all": "All boxes right", "each": "Each answer", "dep": "Is it right? + justify"}[r[3]],
                              "" if r[3] == "drop" else (t or apply(lid, lv, dict(q, q="0"), r) or {}).get("m", ""), r[5].get("why", "") + (" (calculator tests only)" if r[5].get("calc") else "")])
        for lv in ("easy", "medium", "hard"): L[lv] = moved.get(lv, [])
        for g, lv in GENS.get(lid, []) + GENS2.get(lid, []):
            items, tries = [], 0
            while len(items) < 30 and tries < 3000:
                tries += 1; x = g()
                if not x or any(x["q"] == y["q"] for y in items): continue
                if copyable(x["q"], x["p"], 0): continue
                items.append(x)
            yes = sum(1 for x in items if x["p"][0]["v"]); assert 8 <= yes <= 22, (lid, g.__name__, yes)
            L[lv] += items; ex = items[0]
            table.append([lid, lv, ex["q"], "Is it right? (Yes/No) · " + ex["p"][1]["l"], "Is it right? + justify", 2, f"new question; {yes} of {len(items)} have the answer Yes"])
        for g, lv in STEPS.get(lid, []) + EXS.get(lid, []) + STEPS2.get(lid, []):
            items = []; tries = 0
            while len(items) < 30 and tries < 2000:
                tries += 1; x = g()
                if x and not any(x["q"] == y["q"] for y in items): items.append(x)
            L[lv] += items; ex = items[0]
            table.append([lid, lv, ex["q"], " · ".join(z["l"] for z in ex.get("sp", ex["p"])), "Stepped or plain" if ex.get("sp") else "Give an example" if ex["p"][0]["t"] == "ex" else "Each answer", ex["m"], ("new question; " + ("stepped: 1 mark a box, plain: all or nothing; right final answer = full marks" if ex.get("sp") else "any number that fits is right" if ex["p"][0]["t"] == "ex" else "one mark per box"))])
        for lv in ("easy", "medium", "hard"): L[lv] = [tag(x) for x in L[lv]]
        # questions with a diagram are large: keep at most 10 versions of each of those types, so the page stays quick to load
        for lv in ("easy", "medium", "hard"):
            cnt = {}; keep = []
            for x in L[lv]:
                cnt[x["s"]] = cnt.get(x["s"], 0) + 1
                if not x.get("svg") or cnt[x["s"]] <= 10: keep.append(x)
            L[lv] = keep
        out["lessons"][lid] = L
    out["cross"] = []
    for g in CROSS:
        items = []; tries = 0
        probe = g()
        while probe is None: probe = g()
        if not set(probe.get("needs", [])) <= set(raw["lessons"]): continue  # another unit's cross-topic questions
        while len(items) < 30 and tries < 2000:
            tries += 1; x = g()
            if x and not any(x["q"] == y["q"] for y in items): items.append(x)
        out["cross"] += items; ex = items[0]
        table.append(["Cross-topic", "hard", ex["q"], " · ".join(z["l"] for z in ex["sp"]), "Stepped or plain", ex["m"], "new cross-topic question; appears once the lessons " + ", ".join(ex["needs"]) + " are released"])
    return out, table

if __name__ == "__main__":
    raw = json.load(open(sys.argv[1])); bank, table = build(raw)
    js = json.dumps(bank, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    open(sys.argv[2], "w").write(f'<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><title>{bank["unit"].upper()} unit test questions</title></head><body><script>const BUILD = "test bank";</script><script type="application/json" id="bank">{js}</script></body></html>')
    with open(sys.argv[3], "w", newline="") as fh: w = csv.writer(fh); w.writerow(["Lesson", "Level", "Example question", "Answer boxes", "How it's marked", "Marks", "Why / notes"]); w.writerows(table)
    for lid, L in bank["lessons"].items(): print(lid, {lv: (len(L[lv]), len({q["s"] for q in L[lv]}), sorted({q["m"] for q in L[lv]})) for lv in ("easy", "medium", "hard")})
    print("size", len(js))
