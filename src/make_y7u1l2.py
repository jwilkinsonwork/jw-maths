# Builds y7-u1-l2.json: Year 7 Unit 1 Lesson 2, Addition and subtraction (column addition and subtraction, and why and how exchanges are made)
import sys; sys.path.insert(0, "/home/claude/web/y7u1lib")
from common import *
from kw import KW
from itertools import permutations

def item(lo, q, a, ms, twin, graph=None):
    x = {"ms": ms, "twin": twin}
    if graph: x["graph"] = graph
    return [lo, q, a, x]
def tw(q, a, ms, graph=None):
    t = {"q": q, "a": a, "ms": ms}
    if graph: t["graph"] = graph
    return t

# ---------- checks ----------
def carries(a, b):
    c, n, k = 0, 0, 0
    while a or b or c:
        s = a % 10 + b % 10 + c; c = 1 if s >= 10 else 0; n += c; a //= 10; b //= 10
    return n
def nocarry(a, b):  # each column's total written in full, carries forgotten (ones digit only)
    s, p = 0, 1
    while a or b: s += ((a % 10 + b % 10) % 10) * p; a //= 10; b //= 10; p *= 10
    return s
def bigminus(a, b):  # bigger digit minus smaller in every column
    s, p = 0, 1
    while a or b: s += abs(a % 10 - b % 10) * p; a //= 10; b //= 10; p *= 10
    return s
def mindiff(D): return min((10 * p[0] + p[1]) - (10 * p[2] + p[3]) for p in permutations(D) if 10 * p[0] + p[1] > 10 * p[2] + p[3])
assert 300 + 140 + 6 == 446 and 6909 > 6099 and 34 * 6 == 204 and 20 // 4 * 3 == 15                                                                # Do Now
# cycle 1
assert 268 + 157 == 425 and 346 + 128 == 474 and 2537 + 1248 == 3785 and carries(346, 128) == 1 and carries(2537, 1248) == 1
assert 586 + 347 == 933 and 4768 + 2975 == 7743 and 3095 + 687 == 3782 and 47 + 2968 == 3015
assert 457 + 368 == 825 and nocarry(457, 368) == 715 and 2406 + 7500 == 9906 and 2406 + 75 == 2481 and 375 + 248 == 623
assert 34 + 25 == 59 and 47 + 38 == 85 and 256 + 137 == 393 and 465 + 278 == 743
assert 2463 + 1385 == 3848 and 5678 + 2456 == 8134 and 3705 + 864 == 4569 and 999 + 457 == 1456 and 1286 + 395 + 47 == 1728
assert [d for d in range(10) if 306 + 10 * d + 247 == 603] == [5] and 4067 + 85 == 4152 and 4067 + 8500 == 12567
assert max(int(f"{p[0]}{p[1]}{p[2]}") + int(f"{p[3]}{p[4]}{p[5]}") for p in permutations("123456")) == 1173 and carries(5996, 4007) == 4 and 625 - 268 == 357
assert 586 + 275 == 861 and nocarry(586, 275) == 751                                                                                                   # hinge 1
# cycle 2
assert 503 - 278 == 225 and 452 - 128 == 324 and 5836 - 2419 == 3417 and 4006 - 1738 == 2268 and 7215 - 3867 == 3348 and 3348 + 3867 == 7215 and 6102 - 2745 == 3357 and 3357 + 2745 == 6102
assert 624 - 357 == 267 and bigminus(624, 357) == 333 and 532 - 167 == 365 and bigminus(532, 167) == 435
assert 586 - 243 == 343 and 72 - 38 == 34 and 645 - 271 == 374 and 523 - 186 == 337
assert 6452 - 2738 == 3714 and 7005 - 2348 == 4657 and 9000 - 3456 == 5544 and 4320 - 865 == 3455 and 8163 - 4587 == 3576
assert [d for d in range(10) if 702 + 10 * d - 358 == 364] == [2] and bigminus(812, 357) == 545 and 812 - 357 == 455 and 5000 - 2768 == 2232 and 4103 - 2976 == 1127 and 4.6 + 2.7 == 7.3
assert 700 - 264 == 436 and bigminus(700, 264) == 564                                                                                                  # hinge 2
assert 52185 - 48906 == 3279 and 46250 + 5000 == 51250 and 52185 - 51250 == 935                                                                        # problem
# practice
assert 345 + 278 == 623 and 567 + 286 == 853 and 3648 + 2795 == 6443 and 4579 + 3864 == 8443 and 734 - 286 == 448 and 821 - 457 == 364
assert 5003 - 1476 == 3527 and 6002 - 2385 == 3617 and 6240 - 3875 == 2365 and 5130 - 2746 == 2384
assert 2875 + 968 + 1409 == 5252 and 3486 + 759 + 2078 == 6323 and 447 + 385 == 832 and 468 + 256 == 724
assert [(y, x) for y in range(1, 10) for x in range(10) if 100 * y + 47 + 380 + x == 832] == [(4, 5)] and [(y, x) for y in range(1, 10) for x in range(10) if 100 * y + 68 + 250 + x == 724] == [(4, 6)]
assert 10000 - 3627 == 6373 and 10000 - 4158 == 5842 and bigminus(905, 368) == 663 and 905 - 368 == 537 and bigminus(704, 259) == 555 and 704 - 259 == 445
assert 2968 + 1385 == 4353 and 3849 + 2476 == 6325
assert min(int(f"{p[0]}{p[1]}{p[2]}") + int(f"{p[3]}{p[4]}{p[5]}") for p in permutations("123456")) == 381 and max(int(f"{p[0]}{p[1]}{p[2]}") + int(f"{p[3]}{p[4]}{p[5]}") for p in permutations("345678")) == 1617 and min(int(f"{p[0]}{p[1]}{p[2]}") + int(f"{p[3]}{p[4]}{p[5]}") for p in permutations("345678")) == 825
assert mindiff([2, 4, 6, 8]) == 14 == 62 - 48 and mindiff([1, 4, 6, 9]) == 12 == 61 - 49
assert 6104 - 2375 == 3729 and 3729 + 6104 == 9833 and 5302 - 1846 == 3456 and 3456 + 5302 == 8758 and carries(99999, 1) == 5
# exit
assert 4687 + 2756 == 7443 and 6003 - 2478 == 3525 and 3525 + 2478 == 6003 and 3598 + 4867 == 8465 and 8002 - 3569 == 4433

Ld = {
 "id": "Y7-U1-L2", "unit": "Year 7 · Place value", "title": "Addition and subtraction",
 "objectives": [
  {"n": "1", "short": "Column addition", "head": "Add in columns, with exchanges",
   "text": "I can add whole numbers in columns, and explain a carry as exchanging 10 in one column for 1 in the next.",
   "pos": "Understand how and why to make exchanges in written addition; be able to add using a column method", "cycle": "Part 1"},
  {"n": "2", "short": "Column subtraction", "head": "Subtract in columns, with exchanges",
   "text": "I can subtract whole numbers in columns, exchanging 1 from the left for 10 when a column is too small, even across zeros, and check by adding.",
   "pos": "Understand how and why to make exchanges in written subtraction; be able to subtract using a column method", "cycle": "Part 2"}],
 "timing": TIMING("column addition with exchanges", "column subtraction with exchanges"), "pace": PACE,
 "resources": "Base 10 blocks or place value counters if you have them. Squared paper for lining up columns. Exit ticket B slips.",
 "prereq": [
  {"title": "Number bonds to 20", "remind": "Know the pairs that make 10, and quick totals up to 20.", "eg": "8 + 7 = 15; 13 − 6 = 7"},
  {"title": "Exchanging in a place value grid", "remind": "1 in a column is worth 10 in the column to its right.", "eg": "1 hundred = 10 tens; 1 ten = 10 ones"}],
 "explore": {"title": "the column method board",
  "intro": "Type each answer digit, starting with the ones. When a column needs it, press Exchange and watch the base 10 blocks: 10 ones become a ten when you add, and a ten becomes 10 ones when you subtract. Work through the steps, then try your own numbers.",
  "prompts": ["243 + 135: why are there no exchanges?", "268 + 157: what happens when the ones make 15?",
              "452 − 128: why can't you do 2 − 8? Where do the extra ones come from?", "503 − 278: there are no tens. What do you exchange first?"]},
 "keywords": [KW["column method"], KW["exchange"], KW["carry"], KW["difference"], KW["inverse"]],
 "doNow": [
  {"tag": "YESTERDAY · Y7 U1 L1 Base 10 – integers", "q": "What number is 3 hundreds, 14 tens and 6 ones?", "a": "446: 300 + 140 + 6"},
  {"tag": "LAST WEEK · KS2 Year 6 Ordering numbers", "q": "Which is bigger: 6,099 or 6,909?", "a": "6,909: 9 hundreds beats 0 hundreds"},
  {"tag": "LAST MONTH · KS2 Year 6 Multiplication", "q": "Work out 34 × 6.", "a": "204"},
  {"tag": "LAST YEAR · KS2 Year 6 Fractions", "q": "What is ¾ of 20?", "a": "15"}],
 "cycles": [
  {"short": "Column addition", "title": "Add in columns, with exchanges", "los": "Objective 1", "sectionAnim": "carry",
   "concept": {"title": "Line up, add, exchange",
    "points": ["Write the numbers in columns: ones under ones, tens under tens.",
               "Add from the right. If a column makes 10 or more, exchange 10 of them for 1 in the next column: write the ones digit and carry the 1.",
               "268 + 157: 8 + 7 = 15, write 5 and carry 1. 6 + 5 + 1 = 12, write 2 and carry 1. 2 + 1 + 1 = 4. So 425."],
    "key": "A carry is an exchange: 10 in one column becomes 1 in the next.",
    "graph": COLM(268, 157, "+"),
    "notes": "Show 15 ones in base 10 blocks, then swap 10 of them for a ten rod. That's the carry."},
   "pairs": [
    {"change": "4-digit numbers.",
     "method": {"title": "Add with an exchange", "steps": [["Line up the columns.", "346 over 128"], ["Add the ones. 10 or more: write the ones digit, carry 1.", "6 + 8 = 14: write 4, carry 1"], ["Add the next column, including the carry.", "4 + 2 + 1 = 7"], ["Carry on to the left.", "3 + 1 = 4: 474"]]},
     "ido": {"q": "Work out 346 + 128.", "steps": ["6 + 8 = 14: write 4, carry 1", "4 + 2 + 1 = 7", "3 + 1 = 4", "474"]},
     "wedo": {"q": "Work out 2,537 + 1,248.", "steps": ["7 + 8 = 15: write 5, carry 1", "3 + 4 + 1 = 8", "5 + 2 = 7, 2 + 1 = 3", "3,785"]}},
    {"change": "an exchange in three columns.",
     "method": {"title": "Add with several exchanges", "steps": [["Add the ones and exchange if you need to.", "6 + 7 = 13: write 3, carry 1"], ["Add the tens with the carry, and exchange again.", "8 + 4 + 1 = 13: write 3, carry 1"], ["Add the hundreds with the carry.", "5 + 3 + 1 = 9: 933"]]},
     "ido": {"q": "Work out 586 + 347.", "steps": ["6 + 7 = 13: write 3, carry 1", "8 + 4 + 1 = 13: write 3, carry 1", "5 + 3 + 1 = 9", "933"]},
     "wedo": {"q": "Work out 4,768 + 2,975.", "steps": ["8 + 5 = 13: write 3, carry 1", "6 + 7 + 1 = 14: write 4, carry 1", "7 + 9 + 1 = 17: write 7, carry 1", "4 + 2 + 1 = 7: 7,743"]}},
    {"change": "the shorter number first.",
     "method": {"title": "Add numbers with different numbers of digits", "steps": [["Line up the ones: the right-hand digits.", "687 under the 095 of 3,095"], ["Add each column from the right, exchanging at 10 or more.", "12, then 18, then 7"], ["An empty space counts as 0.", "3 + 0 = 3: 3,782"]]},
     "ido": {"q": "Work out 3,095 + 687.", "graph": COLM(3095, 687, "+", done=0), "steps": ["5 + 7 = 12: write 2, carry 1", "9 + 8 + 1 = 18: write 8, carry 1", "0 + 6 + 1 = 7", "3: 3,782"]},
     "wedo": {"q": "Work out 47 + 2,968.", "steps": ["7 + 8 = 15: write 5, carry 1", "4 + 6 + 1 = 11: write 1, carry 1", "9 + 1 = 10: write 0, carry 1", "2 + 1 = 3: 3,015"]}}],
   "cloze": {"text": "Line up the {ones} under the ones. Add from the {right}. If a column makes 10 or more, {exchange} 10 for 1 in the next column: write the ones digit and {carry} the 1. 8 + 7 = 15, so write {5} and carry 1.",
             "extra": ["left", "tens", "borrow"]},
   "mcqs": [
    {"q": "Work out 457 + 368.", "opts": ["825", "715", "71,115", "725"], "ans": "A",
     "why": ["✓ two exchanges: 15 ones and 12 tens", "The carries were forgotten", "Each column's total was written in full: 7, 11, 15", "The second carry was forgotten"], "notes": "B and D drop carries; C writes 2-digit totals into one column."},
    {"q": "Ali works out 2,406 + 75 and gets 9,906. What did he do wrong?", "opts": ["Lined up 75 on the left", "Forgot to carry", "Added the tens wrongly", "Nothing: it's right"], "ans": "A",
     "why": ["✓ 75 went under the 2 and 4, so it was added as 7,500", "There's no carry that gives 9,906", "The tens are fine: the columns are wrong", "2,406 + 75 = 2,481"], "notes": "Line up the right-hand digits, not the left."}],
   "miscons": [
    {"who": "Kai", "task": "Work out 375 + 248.",
     "lines": ["5 + 8 = 13: write 13", "7 + 4 = 11: write 11", "3 + 2 = 5: write 5", "Answer: 51,113"], "wrong": 0,
     "why": "13 ones can't go in the ones column: exchange 10 ones for 1 ten. Write 3 and carry 1. Lines 2 to 4 follow from this mistake.",
     "fix": ["5 + 8 = 13: write 3, carry 1", "7 + 4 + 1 = 12: write 2, carry 1", "3 + 2 + 1 = 6", "Answer: 623"], "notes": "Ask: is 51,113 sensible for two numbers under 400? Estimate first: 400 + 200 = 600."}],
   "activity": {"title": "Column addition", "mins": 7,
    "tiers": {"green": [
       {"q": "Work out 34 + 25.", "a": "59"},
       {"q": "8 ones + 7 ones = 15 ones. Exchange 10 ones: how many tens and ones is that?", "a": "1 ten and 5 ones"},
       {"q": "Work out 47 + 38. The ones make 15: write 5 and carry 1.", "a": "85"},
       {"q": "Work out 256 + 137.", "a": "393"},
       {"q": "Work out 465 + 278.", "a": "743"}],
     "yellow": [
       {"q": "Work out 2,463 + 1,385.", "a": "3,848"},
       {"q": "Work out 5,678 + 2,456.", "a": "8,134"},
       {"q": "Work out 3,705 + 864.", "a": "4,569"},
       {"q": "Work out 999 + 457.", "a": "1,456"},
       {"q": "Work out 1,286 + 395 + 47.", "a": "1,728"}],
     "red": [
       {"q": "Find the missing digit: 3□6 + 247 = 603.", "a": "5: 356 + 247 = 603"},
       {"q": "Ali works out 4,067 + 85 and gets 12,567. What should the answer be?", "a": "4,152: he lined 85 up on the left"},
       {"q": "Use the digits 1, 2, 3, 4, 5 and 6 once each to make two 3-digit numbers with a total as close to 1,000 as possible. What is the total?", "a": "993: e.g. 341 + 652"},
       {"q": "How many carries are there in 5,996 + 4,007?", "a": "4: the answer is 10,003"},
       {"q": "A number add 268 is 625. What is the number?", "a": "357: 625 − 268"}]},
    "graph": {"tier": "green", **COLM(47, 38, "+", done=1)}},
   "hinge": {"q": "Work out 586 + 275.", "opts": ["861", "751", "71,511", "761"], "ans": "A", "fs": "26",
    "why": ["✓ two exchanges: 11 ones and 16 tens", "The carries were forgotten", "Each column's total was written in full", "The second carry was forgotten"], "notes": "Reteach with Kai's working if more than a quarter miss it."}},
  {"short": "Column subtraction", "title": "Subtract in columns, with exchanges", "los": "Objective 2", "sectionAnim": "borrow",
   "concept": {"title": "Subtract and exchange",
    "points": ["Line up the columns and subtract from the right: always top minus bottom.",
               "If the top digit is too small, exchange 1 from the column on its left for 10. The top digit gains 10.",
               "If that column is 0, exchange from further left first. 503 − 278: no tens, so 1 hundred becomes 10 tens, then 1 ten becomes 10 ones."],
    "key": "Exchange 1 from the left for 10 in this column. Never take the top from the bottom.",
    "graph": COLM(503, 278, "−"),
    "notes": "Show 503 in base 10 blocks: there are no tens to break, so break a hundred first."},
   "pairs": [
    {"change": "4-digit numbers, with the exchange in the ones again.",
     "method": {"title": "Subtract with an exchange", "steps": [["Line up and start with the ones: top minus bottom.", "2 − 8: not enough"], ["Exchange 1 ten for 10 ones.", "5 tens → 4 tens; 2 ones → 12 ones"], ["Subtract.", "12 − 8 = 4"], ["Carry on to the left.", "4 − 2 = 2, 4 − 1 = 3: 324"]]},
     "ido": {"q": "Work out 452 − 128.", "steps": ["2 − 8: exchange a ten", "12 − 8 = 4", "4 − 2 = 2", "4 − 1 = 3: 324"]},
     "wedo": {"q": "Work out 5,836 − 2,419.", "steps": ["6 − 9: exchange a ten", "16 − 9 = 7", "2 − 1 = 1, 8 − 4 = 4", "5 − 2 = 3: 3,417"]}},
    {"change": "two zeros to exchange across.",
     "method": {"title": "Exchange across a zero", "steps": [["The column you need is 0: go left to the first digit that isn't 0.", "no tens, so go to the hundreds"], ["Exchange 1 hundred for 10 tens, then 1 ten for 10 ones.", "5 → 4, 0 → 9, 3 → 13"], ["Subtract each column.", "13 − 8 = 5, 9 − 7 = 2, 4 − 2 = 2: 225"]]},
     "ido": {"q": "Work out 503 − 278.", "steps": ["3 − 8: no tens to exchange", "5 hundreds → 4; 10 tens → 9; 13 ones", "13 − 8 = 5, 9 − 7 = 2", "4 − 2 = 2: 225"]},
     "wedo": {"q": "Work out 4,006 − 1,738.", "steps": ["6 − 8: no tens or hundreds", "4 thousands → 3; 9 hundreds, 9 tens; 16 ones", "16 − 8 = 8, 9 − 3 = 6, 9 − 7 = 2", "3 − 1 = 2: 2,268"]}},
    {"change": "a zero in the top number.",
     "method": {"title": "Check a subtraction by adding", "steps": [["Subtract in columns.", "7,215 − 3,867 = 3,348"], ["Add the answer to the number you took away.", "3,348 + 3,867"], ["You should get the number you started with.", "7,215 ✓"]]},
     "ido": {"q": "Work out 7,215 − 3,867, then check by adding.", "steps": ["Three exchanges: 15 − 7, 10 − 6, 11 − 8", "3,348", "3,348 + 3,867 = 7,215 ✓"]},
     "wedo": {"q": "Work out 6,102 − 2,745, then check by adding.", "steps": ["Exchanges in the ones, tens and hundreds", "3,357", "3,357 + 2,745 = 6,102 ✓"]}}],
   "cloze": {"text": "Subtract the {bottom} number from the top, starting with the ones. If the top digit is too small, {exchange} 1 from the column on the left for {10}. In 503 − 278 there are no tens, so exchange a {hundred} first. Check by {adding}.",
             "extra": ["top", "carry", "100"]},
   "mcqs": [
    {"q": "Work out 624 − 357.", "opts": ["267", "333", "277", "367"], "ans": "A",
     "why": ["✓ two exchanges", "Bigger minus smaller in each column", "The ten given to the ones wasn't taken off the tens", "The hundred given to the tens wasn't taken off the hundreds"], "notes": "C and D exchange but forget to reduce the column they took from."},
    {"q": "Which calculation checks 8,000 − 2,365 = 5,635?", "opts": ["5,635 + 2,365", "8,000 + 2,365", "5,635 − 2,365", "2,365 − 5,635"], "ans": "A",
     "why": ["✓ the answer plus what you took away gives the start", "That adds to the start instead", "That subtracts again", "That's the wrong way round"], "notes": "Addition undoes subtraction."}],
   "miscons": [
    {"who": "Zara", "task": "Work out 532 − 167.",
     "lines": ["2 − 7: can't, so 7 − 2 = 5", "3 − 6: can't, so 6 − 3 = 3", "5 − 1 = 4", "Answer: 435"], "wrong": 0,
     "why": "You can't swap the digits: it's always top minus bottom. Exchange 1 ten for 10 ones, so 12 − 7 = 5. Line 2 makes the same mistake, and lines 3 and 4 follow from it.",
     "fix": ["Exchange: 12 − 7 = 5", "Exchange: 12 − 6 = 6", "4 − 1 = 3", "Answer: 365"], "notes": "Ask: check by adding. Does 435 + 167 give 532?"}],
   "activity": {"title": "Column subtraction", "mins": 7,
    "tiers": {"green": [
       {"q": "Work out 586 − 243.", "a": "343"},
       {"q": "You need to take away 7 ones but have only 3. Exchange 1 ten: how many ones do you have now?", "a": "13"},
       {"q": "Work out 72 − 38. Exchange 1 ten so there are 12 ones.", "a": "34"},
       {"q": "Work out 645 − 271.", "a": "374"},
       {"q": "Work out 523 − 186.", "a": "337"}],
     "yellow": [
       {"q": "Work out 6,452 − 2,738.", "a": "3,714"},
       {"q": "Work out 7,005 − 2,348.", "a": "4,657"},
       {"q": "Work out 9,000 − 3,456.", "a": "5,544"},
       {"q": "Work out 4,320 − 865.", "a": "3,455"},
       {"q": "Work out 8,163 − 4,587, then check by adding.", "a": "3,576: 3,576 + 4,587 = 8,163"}],
     "red": [
       {"q": "Find the missing digit: 7□2 − 358 = 364.", "a": "2: 722 − 358 = 364"},
       {"q": "Zara works out 812 − 357 and gets 545. What should the answer be?", "a": "455: she did bigger minus smaller"},
       {"q": "A school wants to raise £5,000. It has £2,768 so far. How much more does it need?", "a": "£2,232"},
       {"q": "How much more is 4,103 than 2,976?", "a": "1,127"},
       {"q": "Work out 4.6 + 2.7. Think of it as 46 tenths + 27 tenths.", "a": "7.3: 73 tenths"}]},
    "graph": {"tier": "green", **COLM(72, 38, "−", done=0, mk=1)}},
   "problem": {"title": "The van's mileage",
    "context": "A delivery van's mileage counter read 48,906 at the start of the week. The chart shows what it read at the end of the week. The van must be serviced every 5,000 miles, and its last service was at 46,250 miles.",
    "question": "(a) How far did the van travel this week? (b) Has it gone past the mileage for its next service? If so, by how many miles?",
    "think": ["Read the end-of-week number from the place value chart.", "Which two numbers do you need for (a)? Which is bigger?", "For (b): at what mileage is the next service due?"],
    "graph": {"pvc": {"num": "52185"}},
    "answer": ["(a) The van travelled 52,185 − 48,906 = 3,279 miles. The ones, hundreds and thousands columns each need an exchange.",
               "(b) The next service was due at 46,250 + 5,000 = 51,250 miles. 52,185 − 51,250 = 935, so yes: it has gone 935 miles past."],
    "notes": "Two steps: an addition to find when the service is due, then a subtraction. Ask: how can we check (a)? 3,279 + 48,906."},
   "hinge": {"q": "Work out 700 − 264.", "opts": ["436", "564", "446", "536"], "ans": "A", "fs": "26",
    "why": ["✓ exchange across both zeros", "Bigger minus smaller in each column", "The tens were left as 10 instead of 9", "The hundred given away wasn't taken off the hundreds"], "notes": "Reteach exchanging across zeros with base 10 blocks if more than a quarter miss it."}}],
 "tiered": {
  "bronze": [
   item("LO1", "Work out 345 + 278.", "623", ["5 + 8 = 13: write 3, carry 1", "4 + 7 + 1 = 12: write 2, carry 1", "3 + 2 + 1 = 6: 623"],
        tw("Work out 567 + 286.", "853", ["7 + 6 = 13: write 3, carry 1", "6 + 8 + 1 = 15: write 5, carry 1", "5 + 2 + 1 = 8: 853"])),
   item("LO1", "Work out 3,648 + 2,795.", "6,443", ["8 + 5 = 13: write 3, carry 1", "4 + 9 + 1 = 14, 6 + 7 + 1 = 14", "3 + 2 + 1 = 6: 6,443"],
        tw("Work out 4,579 + 3,864.", "8,443", ["9 + 4 = 13", "7 + 6 + 1 = 14, 5 + 8 + 1 = 14", "4 + 3 + 1 = 8: 8,443"])),
   item("LO2", "Work out 734 − 286.", "448", ["4 − 6: exchange, 14 − 6 = 8", "2 − 8: exchange, 12 − 8 = 4", "6 − 2 = 4: 448"],
        tw("Work out 821 − 457.", "364", ["11 − 7 = 4", "11 − 5 = 6", "7 − 4 = 3: 364"])),
   item("LO2", "Finish the column subtraction in Set-up 1: 5,003 − 1,476.", "3,527", ["No tens or hundreds: exchange from the thousands", "13 − 6 = 7, 9 − 7 = 2, 9 − 4 = 5", "4 − 1 = 3: 3,527"],
        tw("Work out 6,002 − 2,385.", "3,617", ["Exchange across both zeros", "12 − 5 = 7, 9 − 8 = 1, 9 − 3 = 6", "5 − 2 = 3: 3,617"]), graph=COLM(5003, 1476, "−", done=0, marks=False)),
   item("LO2", "Work out 6,240 − 3,875, then check by adding.", "2,365. Check: 2,365 + 3,875 = 6,240", ["Exchanges in three columns", "2,365", "2,365 + 3,875 = 6,240 ✓"],
        tw("Work out 5,130 − 2,746, then check by adding.", "2,384. Check: 2,384 + 2,746 = 5,130", ["Exchanges in three columns", "2,384", "2,384 + 2,746 = 5,130 ✓"]))],
  "silver": [
   item("LO1", "Work out 2,875 + 968 + 1,409.", "5,252", ["Line up the ones", "Ones: 5 + 8 + 9 = 22: write 2, carry 2", "5,252"],
        tw("Work out 3,486 + 759 + 2,078.", "6,323", ["Line up the ones", "Ones: 6 + 9 + 8 = 23: write 3, carry 2", "6,323"])),
   item("LO1", "Find the missing digits: □47 + 38□ = 832.", "4 and 5: 447 + 385 = 832", ["Ones: 7 + □ ends in 2, so 5 (carry 1)", "Tens: 4 + 8 + 1 = 13 (carry 1)", "Hundreds: □ + 3 + 1 = 8, so 4"],
        tw("Find the missing digits: □68 + 25□ = 724.", "4 and 6: 468 + 256 = 724", ["Ones: 8 + □ ends in 4, so 6", "Tens: 6 + 5 + 1 = 12", "Hundreds: □ + 2 + 1 = 7, so 4"])),
   item("LO2", "Finish Set-up 2: 10,000 − 3,627.", "6,373", ["Exchange across four zeros", "10 − 7 = 3, 9 − 2 = 7, 9 − 6 = 3", "9 − 3 = 6: 6,373"],
        tw("Work out 10,000 − 4,158.", "5,842", ["Exchange across the zeros", "10 − 8, 9 − 5, 9 − 1", "9 − 4 = 5: 5,842"]), graph=COLM(10000, 3627, "−", done=0, marks=False)),
   item("LO2", "Zara works out 905 − 368 and gets 663. Find her mistake and the right answer.", "She took the smaller digit from the bigger in the ones and tens. 905 − 368 = 537", ["Her mistake: 8 − 5 and 6 − 0", "Exchange across the 0", "537"],
        tw("Kai works out 704 − 259 and gets 555. Find his mistake and the right answer.", "Bigger minus smaller in every column. 704 − 259 = 445", ["His mistake", "Exchange across the 0", "445"])),
   item("LO2", "A number subtract 1,385 is 2,968. What is the number?", "4,353: 2,968 + 1,385", ["Undo the subtraction: add", "2,968 + 1,385", "4,353"],
        tw("A number subtract 2,476 is 3,849. What is the number?", "6,325", ["Add to undo", "3,849 + 2,476", "6,325"]))],
  "gold": [
   item("LO1", "Use the digits 1 to 6 once each to make two 3-digit numbers. Find the largest total and the smallest total.", "Largest 1,173 (e.g. 642 + 531). Smallest 381 (e.g. 135 + 246)", ["Largest: 6 and 5 in the hundreds, 4 and 3 in the tens", "1,173", "Smallest: 1 and 2 in the hundreds: 381"],
        tw("Use the digits 3 to 8 once each to make two 3-digit numbers. Find the largest total and the smallest total.", "Largest 1,617 (e.g. 864 + 753). Smallest 825 (e.g. 357 + 468)", ["Biggest digits in the hundreds", "1,617", "825"])),
   item("LO2", "Use the digits 2, 4, 6 and 8 once each to make two 2-digit numbers with the smallest positive difference.", "62 − 48 = 14", ["Tens digits close together: 6 and 4", "Make the ones help: 2 and 8", "62 − 48 = 14"],
        tw("Use the digits 1, 4, 6 and 9 once each to make two 2-digit numbers with the smallest positive difference.", "61 − 49 = 12", ["Tens 6 and 4", "Ones 1 and 9", "61 − 49 = 12"])),
   item("LO2", "Two numbers have a difference of 2,375. The bigger one is 6,104. What do they add up to?", "9,833: the smaller is 3,729", ["Smaller: 6,104 − 2,375 = 3,729", "Add them", "3,729 + 6,104 = 9,833"],
        tw("Two numbers have a difference of 1,846. The bigger one is 5,302. What do they add up to?", "8,758: the smaller is 3,456", ["5,302 − 1,846 = 3,456", "Add them", "8,758"])),
   item("LO1", "How many carries are there in 99,999 + 1? Explain using exchanges.", "5: 10 ones make a ten, then 10 tens make a hundred, and so on, up to 100,000", ["10 ones → 1 ten", "Every column becomes 10 and exchanges", "5 carries: 100,000"],
        tw("How many exchanges do you need to work out 10,000 − 1?", "4: a thousand, a hundred and a ten are each exchanged on the way to the ones: 9,999", ["No ones, tens or hundreds", "Exchange from the ten thousands down", "4 exchanges: 9,999"])),
   item("LO2", "Explain why 600 − 1 needs two exchanges but 610 − 1 needs only one.", "600 has no tens or ones: exchange a hundred for tens, then a ten for ones. 610 has a ten to exchange straight away", ["600: no tens and no ones", "Hundred → tens, then ten → ones", "610 has a ten already"],
        tw("Explain why 4,000 − 1 needs three exchanges.", "No hundreds, tens or ones: exchange a thousand for hundreds, a hundred for tens, then a ten for ones", ["No hundreds, tens or ones", "Three steps down", "3,999"]))]},
 "exitWritten": True,
 "exitA": [{"q": "Work out 4,687 + 2,756.", "a": "7,443"},
           {"q": "Work out 6,003 − 2,478, then check by adding.", "a": "3,525. Check: 3,525 + 2,478 = 6,003"}],
 "exitB": [{"q": "Work out 3,598 + 4,867.", "a": "8,465"},
           {"q": "Work out 8,002 − 3,569, then check by adding.", "a": "4,433. Check: 4,433 + 3,569 = 8,002"}],
 "plenary": {"q": "Addition and subtraction both use exchanges. How are they the same, and how are they different?",
   "follow": "Next lesson: decimals in the place value grid, added and subtracted with the same column method.",
   "graph": COLM(503, 278, "−"),
   "notes": "Adding exchanges 10 for 1 to the left (a carry); subtracting exchanges 1 from the left for 10. The same fact underneath: 1 in a column is worth 10 in the column to its right."},
}
save(Ld, "y7-u1-l2")
