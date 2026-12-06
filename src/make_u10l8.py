# Builds u10-l8.json: Year 8 Unit 10 Lesson 8, Tabulating bivariate data (two-way tables)
import sys; sys.path.insert(0, "/home/claude/web/u10lib")
from common import *
from kw import KW

def tw(cols, rows, hide=(), hl=None, hc=None, wide=None):
    """Two-way table with totals. rows: [(label, [values])]. hide: (r, c) cells shown as '?' (r = len(rows) is the totals row, c = len(cols) is the totals column)."""
    R = [list(v) + [sum(v)] for _, v in rows]; T = [sum(r[c] for r in R) for c in range(len(cols) + 1)]
    body = [[lab] + r for (lab, _), r in zip(rows, R)] + [["Total"] + T]
    for r, c in hide: body[r][c + 1] = "?"
    return tbl([""] + cols + ["Total"], body, hl=hl, hc=hc, wide=wide)

LUNCH = [("Boys", [18, 12]), ("Girls", [14, 16])]
A = tw(["Hot meal", "Packed lunch"], LUNCH)
A_MISS = tw(["Hot meal", "Packed lunch"], LUNCH, hide=[(0, 0)])
A_PART = tw(["Hot meal", "Packed lunch"], LUNCH, hide=[(0, 1), (1, 0), (1, 2), (2, 1)])
PETS = [("8T", [7, 11, 9]), ("8U", [10, 6, 13])]
B = tw(["Cat", "Dog", "None"], PETS)
B_MISS = tw(["Cat", "Dog", "None"], PETS, hide=[(0, 2)])
SPORT = [("Year 7", [25, 15]), ("Year 8", [23, 22])]
C_PART = tw(["Football", "Netball"], SPORT, hide=[(0, 1), (1, 0), (1, 2), (2, 1)])
assert 25 + 23 == 48 and 15 + 22 == 37 and 40 + 45 == 85
TRAVEL = [("Year 7", [32, 24, 24]), ("Year 8", [28, 36, 16])]
ACT1 = tw(["Walk", "Bus", "Car"], TRAVEL)
PHONE = [("Year 9", [14, 26]), ("Year 10", [24, 36])]
ACT2 = tw(["Android", "iPhone"], PHONE)
# recording lists
L1 = ["Boy, cat", "Girl, dog", "Girl, cat", "Boy, dog", "Boy, dog", "Girl, cat", "Girl, cat", "Boy, cat", "Girl, dog", "Boy, dog"]
assert [sum(1 for s in L1 if s == k) for k in ["Boy, cat", "Boy, dog", "Girl, cat", "Girl, dog"]] == [2, 3, 3, 2]
L2 = ["Y7 yes", "Y8 no", "Y7 yes", "Y7 no", "Y8 yes", "Y8 no", "Y7 yes", "Y8 yes", "Y7 yes", "Y8 no", "Y7 no", "Y8 yes"]
assert [L2.count(k) for k in ["Y7 yes", "Y7 no", "Y8 yes", "Y8 no"]] == [4, 2, 3, 3]
G8 = ["Boy, football", "Girl, netball", "Girl, football", "Boy, football", "Girl, netball", "Boy, netball", "Girl, football", "Girl, netball"]
assert G8.count("Girl, football") == 2
ALLQ = [(r, c) for r in range(3) for c in range(3)]
REC1 = tw(["Cat", "Dog"], [("Boys", [2, 3]), ("Girls", [3, 2])], hide=ALLQ)
REC2 = tw(["Yes", "No"], [("Year 7", [4, 2]), ("Year 8", [3, 3])], hide=ALLQ)
LUNCHY = tw(["Hot meal", "Packed lunch"], [("Year 7", [24, 16]), ("Year 8", [27, 33])])
TRIP = tw(["Zoo", "Museum"], [("Year 7", [45, 25]), ("Year 8", [20, 30])], hide=[(0, 1), (1, 0), (1, 2), (2, 1), (2, 0)])
SUBJ = [("Boys", [14, 12, 8]), ("Girls", [11, 10, 15])]
PRAC = tw(["Maths", "Science", "English"], SUBJ, hide=[(0, 1), (1, 0), (1, 3), (2, 1), (2, 2)])
assert sum(sum(v) for _, v in SUBJ) == 70 and sum(SUBJ[0][1]) == 34 and sum(SUBJ[1][1]) == 36

Ld = {
 "id": "U10-L8", "unit": "Year 8 · Bivariate data", "title": "Tabulating bivariate data",
 "objectives": [
  {"n": "1", "short": "Read and complete", "head": "Read and complete two-way tables",
   "text": "I can read a two-way table and use the totals to find missing values.",
   "pos": "Be able to use and understand two-way tables", "cycle": "Part 1"},
  {"n": "2", "short": "Record and compare", "head": "Record data and compare groups",
   "text": "I can record data in a two-way table, and use percentages to compare groups of different sizes.",
   "pos": "Be able to record and interpret data represented in a two-way table; pattern spotting, conjecturing and justifying", "cycle": "Part 2"}],
 "timing": TIMING("read and complete two-way tables", "record data and compare groups"), "pace": PACE,
 "resources": "Exit ticket B slips.",
 "prereq": [
  {"title": "Missing addend", "remind": "If the parts add to a total, a missing part = total − the others.", "eg": "9 + ? + 6 = 25: ? = 10"},
  {"title": "Percentage of a group", "remind": "Part ÷ whole × 100.", "eg": "12 out of 20 = 60%"},
  {"title": "Bivariate data", "remind": "Each item has two values: here, two categories.", "eg": "a boy who has a cat"}],
 "explore": {"title": "build a two-way table",
  "intro": "Each card is one student, with two things about them. Tap a card to drop it into the right cell. Watch the totals build.",
  "prompts": ["Which cell does a girl with a dog go in?", "Why do the row totals add to the same number as the column totals?", "Which group is more likely to have a dog? Careful: are the groups the same size?", "Hide some cells. Can you still work them out?"]},
 "keywords": [KW["two-way table"], KW["bivariate data"], KW["variable"]],
 "doNow": [
  {"tag": "YESTERDAY · U10 L7 Correlation and causation", "q": "A line of best fit goes through (0, 12) and (10, 52). How much does y go up for each 1 that x goes up?", "a": "4"},
  {"tag": "LAST WEEK · U10 L4 Lines of best fit", "q": "Find the mean point of (2, 10), (4, 14) and (6, 24).", "a": "(4, 16)"},
  {"tag": "LAST MONTH · U9 L4 Comparing representations", "q": "A pie chart shows 36 people. How many degrees stand for each person?", "a": "10°"},
  {"tag": "LAST YEAR · Y7 U11 L8 Further triangles", "q": "A triangle has an area of 24 cm² and a base of 8 cm. What is its perpendicular height?", "a": "6 cm"}],
 "work": {"dn2": True, "dn4": True},
 "cycles": [
  {"short": "Read and complete", "title": "Read and complete two-way tables", "los": "Objective 1", "sectionAnim": "twoway",
   "concept": {"title": "Two variables in one table",
    "points": ["A two-way table shows two variables at once: one across the top, one down the side.",
               "Each cell counts the items that fit both its row and its column.",
               "Each row adds up to its row total, and each column adds up to its column total. The bottom-right cell is the grand total."],
    "key": "Rows add across; columns add down; both reach the grand total.",
    "graph": tw(["Hot meal", "Packed lunch"], LUNCH, hl=[1]),
    "notes": "14 girls have a hot meal and 16 have a packed lunch: 30 girls. 60 students altogether, both ways."},
   "pairs": [
    {"change": "a different table.",
     "method": {"title": "Read a value", "steps": [["Find the row.", "Girls"], ["Find the column.", "Packed lunch"], ["Read where they meet.", "16"]]},
     "ido": {"q": "How many girls have a packed lunch?", "steps": ["Girls", "Packed lunch", "16"], "graph": A},
     "wedo": {"q": "How many students in 8U have a dog?", "steps": ["8U", "Dog", "6"], "graph": B}},
    {"change": "a different missing cell.",
     "method": {"title": "A missing value", "steps": [["Choose a row or column with only one gap.", "the Boys row"], ["Missing = total − the others.", "30 − 12"], ["Work it out.", "18"]]},
     "ido": {"q": "Find the number of boys who have a hot meal.", "steps": ["Boys row", "30 − 12", "18"], "graph": A_MISS},
     "wedo": {"q": "Find the number of students in 8T with no pet.", "steps": ["8T row", "27 − 7 − 11", "9"], "graph": B_MISS}},
    {"change": "different numbers.",
     "method": {"title": "Complete the table", "steps": [["Find a row or column with one gap and fill it.", "boys packed: 30 − 18 = 12"], ["Use the new value to open another gap.", "girls total: 60 − 30 = 30"], ["Keep going, then check both ways.", "32 + 28 = 60 ✓"]]},
     "ido": {"q": "Complete the two-way table.", "steps": ["12", "30, then 14", "28; 60 ✓"], "graph": A_PART},
     "wedo": {"q": "Complete the two-way table.", "steps": ["15", "45, then 23", "37; 85 ✓"], "graph": C_PART}}],
   "cloze": {"text": "A two-way table shows {two} variables. Each row adds up to its row {total}, and each column adds up to its column total. The bottom-right cell is the {grand} total, and a missing cell is the total {minus} the others.",
             "extra": ["median", "line", "mean"]},
   "mcqs": [
    {"q": "Boys: 18 hot meals, 12 packed lunches. Girls: 14 hot meals, 16 packed lunches. How many students have a hot meal?", "opts": ["32", "18", "30", "60"], "ans": "A",
     "why": ["✓ 18 + 14", "Boys only", "A row total", "Everyone"], "notes": "B: read one cell, not the column total."},
    {"q": "A row reads 9, ? and 6, with a row total of 25. What is the missing value?", "opts": ["10", "15", "40", "19"], "ans": "A",
     "why": ["✓ 25 − 9 − 6", "Added 9 and 6", "Added everything", "Only took off 6"], "notes": "D: forgot one of the values."}],
   "miscons": [
    {"who": "Sam", "task": "Find the grand total.",
     "lines": ["the row totals are 30 and 30", "the column totals are 32 and 28", "grand total = 30 + 30 + 32 + 28 = 120"], "wrong": 2,
     "why": "The row totals and the column totals count the same students. The grand total is the row totals added (or the column totals added), not both.",
     "fix": ["the row totals are 30 and 30", "the column totals are 32 and 28", "grand total = 30 + 30 = 60 (and 32 + 28 = 60 ✓)"],
     "graph": tw(["Hot meal", "Packed lunch"], LUNCH, hide=[(2, 2)]), "notes": "Ask: how many students are there? Did anyone get counted twice?"}],
   "activity": {"title": "Read and complete two-way tables", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the table. How many Year 8 students take the bus?", "a": "36"},
       {"q": "Use the table. How many students walk altogether?", "a": "60"},
       {"q": "Use the table. How many Year 7 students are there?", "a": "80"}],
     "yellow": [
       {"q": "A row in a two-way table reads 13, ? and 9, with a row total of 40. Find the missing value.", "a": "18"},
       {"q": "Use the table. How many more Year 7 than Year 8 students walk?", "a": "4"},
       {"q": "Use the table. How many students do not come by car?", "a": "120"}],
     "red": [
       {"q": "A two-way table has row totals 45 and 38. Its column totals are 29, ? and 31. Find the missing column total.", "a": "23"},
       {"q": "Use the table. What percentage of Year 7 students come by car?", "a": "30"},
       {"q": "Use the table. What percentage of Year 8 students take the bus? How many percentage points more is that than for Year 7?", "a": "45 and 15"}]},
    "graph": {"tier": "green", **ACT1}},
   "hinge": {"q": "A row reads 15, ? and 12, with a total of 40. What is the missing value?", "opts": ["13", "27", "67", "25"], "ans": "A", "fs": "26",
    "why": ["✓ 40 − 15 − 12", "Added 15 and 12", "Added everything", "Only took off 15"], "notes": "B: found the sum of the others, not the gap."}},
  {"short": "Record and compare", "title": "Record data and compare groups", "los": "Objective 2", "sectionAnim": "record",
   "concept": {"title": "Record, then compare fairly",
    "points": ["To record data, put each item in the cell that matches both of its values, then add the totals.",
               "A description can be turned into a table: write in what you're told, then fill the gaps with the totals.",
               "To compare groups of different sizes, use percentages of each row, not the counts."],
    "key": "Different-sized groups? Compare percentages, not counts.",
    "graph": LUNCHY,
    "notes": "Year 8 has more hot meals (27 v 24), but Year 7 is more likely: 60% v 45%."},
   "pairs": [
    {"change": "a different list.",
     "method": {"title": "Record from a list", "steps": [["Draw the table: one variable across, one down.", "Cat, Dog / Boys, Girls"], ["Tally each item into the cell that matches both.", "Boys: 2, 3. Girls: 3, 2"], ["Add the totals.", "5, 5, 10"]]},
     "ido": {"q": "Record these 10 students in a two-way table: " + "; ".join(L1) + ".", "steps": ["Cat, Dog / Boys, Girls", "2, 3; 3, 2", "5, 5, 10"], "graph": REC1},
     "wedo": {"q": "Record these 12 answers to 'Can you swim 100 m?' in a two-way table: " + "; ".join(L2) + ".", "steps": ["Yes, No / Y7, Y8", "4, 2; 3, 3", "7, 5, 12"], "graph": REC2}},
    {"change": "a different description.",
     "method": {"title": "From a description", "steps": [["Draw the table and write in what you're told.", "60, 32 boys, 20, 11"], ["Find the totals you need.", "girls: 60 − 32 = 28"], ["Answer the question.", "28 − 11 = 17"]]},
     "ido": {"q": "60 students: 32 are boys. 20 of the boys and 11 of the girls play an instrument. How many girls don't play an instrument?", "steps": ["fill in", "28 girls", "17"]},
     "wedo": {"q": "80 adults: 45 own a car. 30 of the car owners and 20 of the others cycle. How many adults without a car don't cycle?", "steps": ["fill in", "35 without a car", "15"]}},
    {"change": "different groups.",
     "method": {"title": "Compare groups fairly", "steps": [["Percentage for the first group.", "12 ÷ 20 = 60%"], ["Percentage for the second group.", "15 ÷ 30 = 50%"], ["Compare the percentages.", "Class A"]]},
     "ido": {"q": "Class A: 12 of 20 students walk to school. Class B: 15 of 30 walk. Which class is more likely to walk?", "steps": ["60%", "50%", "Class A"]},
     "wedo": {"q": "Morning swimmers: 9 of 36 use the slide. Evening swimmers: 8 of 20 use it. Which group is more likely to use the slide?", "steps": ["25%", "40%", "Evening"]}}],
   "cloze": {"text": "To record data, put each item in the cell that matches {both} of its values, then work out the {totals}. To compare groups of different sizes, use {percentages}, not the counts.",
             "extra": ["median", "line", "range"]},
   "mcqs": [
    {"q": "Class A: 12 of 20 walk. Class B: 15 of 30 walk. Which class has the greater proportion of walkers?", "opts": ["Class A", "Class B", "The same", "You can't tell"], "ans": "A",
     "why": ["✓ 60% v 50%", "More walkers, but a bigger class", "12/20 ≠ 15/30", "Percentages tell you"], "notes": "B is the counts trap."},
    {"q": "50 people: 30 are adults. 18 adults and 8 children wear glasses. How many children don't wear glasses?", "opts": ["12", "22", "32", "24"], "ans": "A",
     "why": ["✓ 20 children − 8", "30 − 8", "50 − 18", "Everyone without glasses"], "notes": "Draw the table first."}],
   "miscons": [
    {"who": "Leo", "task": "Which year group is more likely to have a hot meal?",
     "lines": ["Year 7: 24 hot meals", "Year 8: 27 hot meals", "so Year 8 students are more likely to have a hot meal"], "wrong": 2,
     "why": "The year groups are different sizes (40 and 60), so Leo needs percentages: 24 ÷ 40 = 60% and 27 ÷ 60 = 45%.",
     "fix": ["Year 7: 24 of 40 = 60%", "Year 8: 27 of 60 = 45%", "so Year 7 students are more likely to have a hot meal"],
     "graph": LUNCHY, "notes": "More of them isn't the same as more likely."}],
   "activity": {"title": "Record data and compare groups", "mins": 7,
    "tiers": {"green": [
       {"q": "Record these 8 students in a two-way table: " + "; ".join(G8) + ". How many girls chose football?", "a": "2"},
       {"q": "Use the table. How many students are there altogether?", "a": "100"},
       {"q": "Use the table. How many Year 10 students have an iPhone?", "a": "36"}],
     "yellow": [
       {"q": "40 students: 22 are boys. 15 of the boys and 10 of the girls have a bike. How many girls do not have a bike?", "a": "8"},
       {"q": "Use the table. What percentage of Year 9 students have an Android phone?", "a": "35"},
       {"q": "Use the table. What percentage of Year 10 students have an Android phone?", "a": "40"}],
     "red": [
       {"q": "Use the table. Mo says Year 10 students are more likely to have an iPhone, because 36 is more than 26. Is he right?", "a": "No: 65% of Year 9 but only 60% of Year 10"},
       {"q": "200 people: 120 are adults. Three quarters of the adults and half of the children wear a watch. How many people wear a watch?", "a": "130"},
       {"q": "A two-way table has a grand total of 90. Its row totals are 40 and ?. Its column totals are 25, 35 and ?. Find both missing totals.", "a": "50 and 30"}]},
    "graph": {"tier": "green", **ACT2}},
   "problem": {"title": "The school trip",
    "context": "120 students choose a trip: the zoo or the museum. 70 are in Year 7. 45 Year 7s choose the zoo. 30 Year 8s choose the museum.",
    "question": "(a) How many Year 8s choose the zoo? (b) How many students choose the museum altogether? (c) What percentage of Year 8 chose the zoo?",
    "think": ["Year 8 = 120 − 70.", "Year 7 museum first, then add.", "Year 8 zoo ÷ Year 8 total × 100."],
    "graph": TRIP,
    "answer": ["(a) 50 − 30 = 20.", "(b) 25 + 30 = 55.", "(c) 20 ÷ 50 = 40%."],
    "notes": "Fill the whole table first: then every question is a read-off."},
   "hinge": {"q": "Group A: 9 of 30 say yes. Group B: 8 of 20 say yes. Which group has the greater proportion saying yes?", "opts": ["Group B", "Group A", "The same", "You can't tell"], "ans": "A", "fs": "26",
    "why": ["✓ 40% v 30%", "More yeses, smaller proportion", "30% ≠ 40%", "Percentages tell you"], "notes": "B: compared the counts."}}],
 "tiered": {
  "bronze": [["LO1", "Table 1: how many boys chose English?", "8"],
             ["LO1", "Table 1: how many boys chose Science?", "12"],
             ["LO1", "Table 1: how many girls chose Maths?", "11"],
             ["LO1", "Table 1: how many girls are there?", "36"],
             ["LO1", "Table 1: complete the Total row.", "25, 22, 23, 70"]],
  "silver": [["LO2", "Table 1: what fraction of the girls chose Science? Simplify it.", "5/18"],
             ["LO2", "Table 1: are boys or girls more likely to choose English? Show your working.", "Girls: 15/36 ≈ 42% v 8/34 ≈ 24%"],
             ["LO2", "30 people: 18 are adults. 10 adults and 5 children own a dog. Draw the two-way table.", "Adults 10, 8; children 5, 7; totals 15, 15, 30"],
             ["LO1", "A two-way table's grand total is 120. One row total is 47. What is the other?", "73"],
             ["LO2", "Table 1: one student is picked at random. What is the probability they are a girl who chose Maths?", "11/70"]],
  "gold": [["LO2", "Plan a two-way table to test whether Year 7 or Year 8 students are more likely to walk to school. What would you record?", "Year group down, walk / don't walk across; compare percentages"],
           ["LO1", "Only the totals of a two-by-two table are given. Can you always fill in the four inner cells? Explain.", "No: many answers fit"],
           ["LO2", "Table 1: a new girl joins and chooses Maths. Are girls now more likely than boys to choose Maths?", "No: 12/37 ≈ 32% v 14/34 ≈ 41%"],
           ["LO2", "Sam says more girls than boys chose English, so girls are more likely to. Is his reasoning good enough?", "No: the groups differ in size; use percentages (42% v 24%)"],
           ["LO1", "Make up a two-by-two table with a grand total of 50 where all four inner cells are different.", "e.g. 10, 15; 12, 13"]]},
 "exitA": [{"q": "In a two-way table, the Year 7 row reads 12, ? and 30 (the total). Find the missing value.", "a": "18"},
           {"q": "In a two-way table, 16 of the 40 Year 8 students said yes. What percentage said yes?", "a": "40%"}],
 "exitB": [{"q": "In a two-way table, the Year 7 row reads 9, ? and 25 (the total). Find the missing value.", "a": "16"},
           {"q": "In a two-way table, 7 of the 35 Year 8 students said yes. What percentage said yes?", "a": "20%"}],
 "plenary": {"q": "Why do you need percentages, not counts, to compare two groups in a two-way table?",
   "follow": "End of the unit: next, the end-of-unit test.",
   "graph": LUNCHY,
   "notes": "Year 8 has more hot meals but a smaller percentage."},
}
save(Ld, "u10-l8")
