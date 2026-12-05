# Builds u9-l8.json: Year 8 Unit 9 Lesson 8, Means from frequency tables
import sys; sys.path.insert(0, "/home/claude/web/u9lib")
from common import *
from kw import KW

def FT(head, data, fx=False, hide=None, hl=None, total=False):
    heads = [head, "Frequency"] + ([f"{head} × frequency"] if fx else [])
    rows = [[v, f] + ([("?" if hide == "fx" else v * f)] if fx else []) for v, f in data]
    if total: rows.append(["Total", sum(f for _, f in data)] + (["?" if hide in ("fx", "tot") else sum(v * f for v, f in data)] if fx else []))
    return tbl(heads, rows, hl=hl)

PETS = [(0, 5), (1, 8), (2, 4), (3, 3)]
GOALS = [(0, 4), (1, 9), (2, 6), (3, 4), (4, 2)]
C1 = FT("Pets", PETS)
C2 = FT("Pets", PETS, fx=True, total=True)
GA = FT("Shoe size", [(4, 3), (5, 6), (6, 7), (7, 4)])
GB = FT("Score", [(1, 4), (2, 3), (3, 3)], fx=True, total=True, hide="tot")
PROB = tbl(["Books", "Class A", "Class B"], [[0, 2, 4], [1, 5, 4], [2, 8, 6], [3, 5, 6], [4, 0, 5]])

Ld = {
 "id": "U9-L8", "unit": "Year 8 · Univariate data", "title": "Means from frequency tables",
 "objectives": [
  {"n": "1", "short": "Reading tables", "head": "Read a frequency table",
   "text": "I can read a frequency table: how many there are altogether, how many in each group, and what fraction or percentage.",
   "pos": "Be able to read and interpret ungrouped frequency tables", "cycle": "Part 1"},
  {"n": "2", "short": "The mean", "head": "The mean from a frequency table",
   "text": "I can find the total of the data and the mean from a frequency table.",
   "pos": "Be able to calculate the mean from an ungrouped frequency table", "cycle": "Part 2"}],
 "timing": TIMING("read frequency tables", "find the mean from a frequency table"), "pace": PACE,
 "resources": "Exit ticket B slips. Calculators are not needed.",
 "prereq": [
  {"title": "Frequency", "remind": "How many times a value appears.", "eg": "1 pet: frequency 8 means 8 people have 1 pet"},
  {"title": "The mean", "remind": "Total ÷ how many.", "eg": "25 ÷ 20 = 1.25"},
  {"title": "Percentages", "remind": "Out of the total, × 100.", "eg": "8 out of 20 = 40%"}],
 "explore": {"title": "the table builder",
  "intro": "Change the frequencies. Watch the third column, the totals and the mean change.",
  "prompts": ["What does each number in the third column stand for?",
              "Why do we add the frequency column, not the first column, to count people?",
              "Make the mean exactly 2.",
              "Can the mean be bigger than the biggest value? Why not?"]},
 "keywords": [KW["frequency table"], KW["frequency"], KW["mean"]],
 "doNow": [
  {"tag": "YESTERDAY · U9 L7 A changing mean", "q": "The mean of 4 numbers is 6. A fifth number, 1, is added. What is the new mean?", "a": "5"},
  {"tag": "LAST WEEK · U9 L4 Comparing representations", "q": "The bars are 3, 6 and 11. What percentage of a pie chart would the 6 take?", "a": "30%"},
  {"tag": "LAST MONTH · U8 L4 Gradient and the constant of proportionality", "q": "y = 3x. What is the gradient of the line?", "a": "3"},
  {"tag": "LAST YEAR · Y7 U10 L4 Solving geometric problems", "q": "A rectangle has corners (1, 1), (5, 1), (5, 4) and (1, 4). What is its area?", "a": "12"}],
 "work": {"dn1": True, "dn2": True},
 "cycles": [
  {"short": "Reading tables", "title": "Read a frequency table", "los": "Objective 1", "sectionAnim": "read",
   "concept": {"title": "Values and frequencies",
    "points": ["The first column is the value: here, the number of pets.",
               "The frequency says how many people have that value: 5 people have 0 pets.",
               "To count the people, add the frequencies: 5 + 8 + 4 + 3 = 20."],
    "key": "Add the frequencies to count.",
    "graph": C1,
    "notes": "Ask: how many people have 2 pets? How many have more than 1?"},
   "pairs": [
    {"change": "goals in matches.",
     "method": {"title": "How many altogether", "steps": [["Find the frequency column.", "5, 8, 4, 3"], ["Add the frequencies.", "5 + 8 + 4 + 3"], ["Total.", "20 people"]]},
     "ido": {"q": "How many people were asked?", "steps": ["5, 8, 4, 3", "5 + 8 + 4 + 3", "20"], "graph": C1},
     "wedo": {"q": "How many matches were played?", "steps": ["4, 9, 6, 4, 2", "4 + 9 + 6 + 4 + 2", "25"], "graph": FT("Goals", GOALS)}},
    {"change": "more than 1 goal.",
     "method": {"title": "At least, more than", "steps": [["Which rows count?", "2 and 3 pets"], ["Add their frequencies.", "4 + 3"], ["Answer.", "7"]]},
     "ido": {"q": "How many people have 2 or more pets?", "steps": ["2 and 3", "4 + 3", "7"], "graph": FT("Pets", PETS, hl=[2, 3])},
     "wedo": {"q": "How many matches had more than 1 goal?", "steps": ["2, 3 and 4", "6 + 4 + 2", "12"], "graph": FT("Goals", GOALS, hl=[2, 3, 4])}},
    {"change": "0 goals.",
     "method": {"title": "Fraction or percentage", "steps": [["Frequency of that row.", "8"], ["Out of the total.", "8 out of 20"], ["As a percentage.", "40%"]]},
     "ido": {"q": "What percentage of people have exactly 1 pet?", "steps": ["8", "8 out of 20", "40%"], "graph": FT("Pets", PETS, hl=[1])},
     "wedo": {"q": "What percentage of matches had 0 goals?", "steps": ["4", "4 out of 25", "16%"], "graph": FT("Goals", GOALS, hl=[0])}}],
   "cloze": {"text": "In a frequency table, the first column shows the {value}. The {frequency} shows how many times that value appears. To count how many people there are, add the {frequencies}, not the {values}.",
             "extra": ["mean", "multiply", "range"]},
   "mcqs": [
    {"q": "Shoe sizes: size 4: 3 people, size 5: 6, size 6: 8, size 7: 3. How many people are there?", "opts": ["20", "22", "8", "4"], "ans": "A",
     "why": ["✓ 3 + 6 + 8 + 3", "Added the sizes", "The biggest frequency", "The number of rows"], "notes": "B: adding the values."},
    {"q": "Same table. How many people have size 6 or more?", "opts": ["11", "8", "14", "3"], "ans": "A",
     "why": ["✓ 8 + 3", "Only size 6", "6 + 8", "Only size 7"], "notes": "B: 'or more' means include bigger sizes."}],
   "miscons": [
    {"who": "Kai", "task": "Pets: 0 pets: 5 people, 1: 8, 2: 4, 3: 3. How many people were asked?",
     "lines": ["the pets column says 0, 1, 2, 3", "0 + 1 + 2 + 3 = 6", "so 6 people were asked"], "wrong": 1,
     "why": "Kai added the values, not the frequencies. The frequencies count the people.",
     "fix": ["the frequency column says 5, 8, 4, 3", "5 + 8 + 4 + 3 = 20", "so 20 people were asked"],
     "notes": "Ask: what does the 8 mean?"}],
   "activity": {"title": "Read a frequency table", "mins": 7,
    "tiers": {"green": [
       {"q": "A frequency table shows 0 pets: 6 people, 1 pet: 9 people, 2 pets: 5 people. How many people were asked?", "a": "20"},
       {"q": "A frequency table shows goals: 0: 2 matches, 1: 5, 2: 7, 3: 4. How many matches had exactly 2 goals?", "a": "7"},
       {"q": "Look at the frequency table. How many people were asked?", "a": "20"}],
     "yellow": [
       {"q": "Siblings: 0: 4 people, 1: 10, 2: 5, 3: 1. How many people have at least 1 sibling?", "a": "16"},
       {"q": "Siblings: 0: 4 people, 1: 10, 2: 5, 3: 1. What percentage have 2 siblings?", "a": "25%"},
       {"q": "Scores: 1: 3 people, 2: x, 3: 6, 4: 4. 20 people took part. Find x.", "a": "7"}],
     "red": [
       {"q": "Shoe sizes: 4: a people, 5: 8, 6: 12, 7: 5. 40% of the people have size 6. Find a.", "a": "5"},
       {"q": "Goals: 0: 5 matches, 1: 8, 2: x, 3: 2. A quarter of the matches had 2 goals. Find x.", "a": "5"},
       {"q": "A dice is rolled 30 times. The frequencies of 1 to 5 are 4, 6, 5, 3 and 7. Which score came up most often?", "a": "5"}]},
    "graph": {"tier": "green", **GA}},
   "hinge": {"q": "Goals: 0: 3 matches, 1: 6, 2: 4, 3: 2. How many matches had at least 1 goal?", "opts": ["12", "15", "6", "3"], "ans": "A", "fs": "28",
    "why": ["✓ 6 + 4 + 2", "All the matches", "Only 1 goal", "Only 0 goals"], "notes": "B: including the 0-goal matches."}},
  {"short": "The mean", "title": "The mean from a frequency table", "los": "Objective 2", "sectionAnim": "fxmean",
   "concept": {"title": "Value × frequency",
    "points": ["Each row is a value repeated: 4 people with 2 pets is 2 + 2 + 2 + 2 = 2 × 4 = 8 pets.",
               "Add a column: value × frequency. Its total is the total of all the data.",
               "Mean = total of the data ÷ total frequency."],
    "key": "Σ(value × frequency) ÷ Σ frequency.",
    "graph": C2,
    "notes": "25 pets shared between 20 people: 1.25 each. Ask: why must the mean be between 0 and 3?"},
   "pairs": [
    {"change": "goals.",
     "method": {"title": "The total of the data", "steps": [["Multiply each value by its frequency.", "0, 8, 8, 9"], ["Add the new column.", "0 + 8 + 8 + 9"], ["Total.", "25 pets"]]},
     "ido": {"q": "How many pets are there altogether?", "steps": ["0, 8, 8, 9", "0 + 8 + 8 + 9", "25"], "graph": FT("Pets", PETS, fx=True, hide="fx")},
     "wedo": {"q": "How many goals were scored altogether?", "steps": ["0, 9, 12, 12, 8", "0 + 9 + 12 + 12 + 8", "41"], "graph": FT("Goals", GOALS, fx=True, hide="fx")}},
    {"change": "goals per match.",
     "method": {"title": "The mean", "steps": [["Total of the data.", "25 pets"], ["Total frequency.", "20 people"], ["Divide.", "25 ÷ 20 = 1.25"]]},
     "ido": {"q": "What is the mean number of pets?", "steps": ["25", "20", "1.25"], "graph": FT("Pets", PETS, fx=True, total=True, hide="tot")},
     "wedo": {"q": "What is the mean number of goals per match?", "steps": ["41", "25", "1.64"], "graph": FT("Goals", GOALS, fx=True, total=True, hide="tot")}},
    {"change": "shoe sizes.",
     "method": {"title": "All at once", "steps": [["Value × frequency, then add.", "6 + 16 + 12 + 8 = 42"], ["Add the frequencies.", "6 + 8 + 4 + 2 = 20"], ["Divide, and check it's sensible.", "2.1: between 1 and 4 ✓"]]},
     "ido": {"q": "Children in a family: 1: 6 families, 2: 8, 3: 4, 4: 2. What is the mean number of children?", "steps": ["42", "20", "2.1"], "graph": FT("Children", [(1, 6), (2, 8), (3, 4), (4, 2)])},
     "wedo": {"q": "Shoe sizes: 4: 2 people, 5: 5, 6: 8, 7: 5. What is the mean shoe size?", "steps": ["116", "20", "5.8"], "graph": FT("Shoe size", [(4, 2), (5, 5), (6, 8), (7, 5)])}}],
   "cloze": {"text": "To find the total of the data, multiply each value by its {frequency}, then add. To find the mean, divide that total by the total {frequency}, not by the number of {rows}. The mean must lie between the smallest and the {largest} value.",
             "extra": ["values", "range", "mode"]},
   "mcqs": [
    {"q": "Goals: 0: 2 matches, 1: 3, 2: 5. How many goals were scored altogether?", "opts": ["13", "10", "3", "6"], "ans": "A",
     "why": ["✓ 0 + 3 + 10", "That's the number of matches", "Added the values", "Didn't multiply"], "notes": "B: counting matches, not goals."},
    {"q": "Same table. What is the mean number of goals per match?", "opts": ["1.3", "4.33", "1", "2"], "ans": "A",
     "why": ["✓ 13 ÷ 10", "Divided by the 3 rows", "The middle value", "The most common"], "notes": "B: dividing by the number of rows."}],
   "miscons": [
    {"who": "Mia", "task": "Pets: 0: 5 people, 1: 8, 2: 4, 3: 3. Find the mean number of pets.",
     "lines": ["0 + 8 + 8 + 9 = 25 pets", "there are 4 rows", "so the mean is 25 ÷ 4 = 6.25"], "wrong": 1,
     "why": "Divide by the number of people, not the number of rows. And a mean of 6.25 pets can't be right when nobody has more than 3.",
     "fix": ["0 + 8 + 8 + 9 = 25 pets", "there are 5 + 8 + 4 + 3 = 20 people", "so the mean is 25 ÷ 20 = 1.25"],
     "notes": "Ask: is 6.25 sensible?"}],
   "activity": {"title": "The mean from a frequency table", "mins": 7,
    "tiers": {"green": [
       {"q": "Goals: 0: 3 matches, 1: 4, 2: 3. How many goals were scored altogether?", "a": "10"},
       {"q": "30 goals were scored in 20 matches. What is the mean number of goals per match?", "a": "1.5"},
       {"q": "Look at the frequency table. What is the mean score?", "a": "1.9"}],
     "yellow": [
       {"q": "Pets: 0: 4 people, 1: 7, 2: 6, 3: 3. What is the mean number of pets?", "a": "1.4"},
       {"q": "Shoe sizes: 3: 2 people, 4: 6, 5: 8, 6: 4. What is the mean shoe size?", "a": "4.7"},
       {"q": "Children: 1: 4 families, 2: 9, 3: 5, 4: 2. What is the mean number of children?", "a": "2.25"}],
     "red": [
       {"q": "Goals: 0: x matches, 1: 5, 2: 4, 3: 1. The mean is 1 goal per match. Find x.", "a": "6"},
       {"q": "Scores: 1: 2 people, 2: 4, 3: x. The mean score is 2.5. Find x.", "a": "10"},
       {"q": "A dice is rolled 20 times. 1: 3 times, 2: 4, 3: 2, 4: 5, 5: x, 6: y. x + y = 6 and the mean is 3.5. Find y.", "a": "3"}]},
    "graph": {"tier": "green", **GB}},
   "problem": {"title": "The reading challenge",
    "context": "Two classes recorded how many books each student read over half term. Class A has 20 students and Class B has 25.",
    "question": "(a) What is the mean for Class A? (b) What is the mean for Class B? (c) Which class read more books per student?",
    "think": ["Books × frequency for each class.", "Divide by the number of students in that class.", "Compare the means, not the totals."],
    "graph": PROB,
    "answer": ["(a) 0 + 5 + 16 + 15 + 0 = 36, and 36 ÷ 20 = 1.8", "(b) 0 + 4 + 12 + 18 + 20 = 54, and 54 ÷ 25 = 2.16", "(c) Class B: 2.16 books per student against 1.8."],
    "notes": "Ask: Class B read more in total too. Why compare means here, when last lesson we compared totals?"},
   "hinge": {"q": "Pets: 0: 1 person, 1: 5, 2: 4. What is the mean number of pets?", "opts": ["1.3", "4.33", "13", "1"], "ans": "A", "fs": "28",
    "why": ["✓ 13 ÷ 10", "13 ÷ 3 rows", "That's the total", "The middle value"], "notes": "B: dividing by rows."}}],
 "tiered": {
  "bronze": [["LO1", "Table 1: how many matches were played?", "20"],
             ["LO1", "Table 1: how many matches had 2 goals?", "5"],
             ["LO2", "Table 1: how many goals were scored altogether?", "36"],
             ["LO2", "Table 1: what is the mean number of goals per match?", "1.8"],
             ["LO1", "Table 2: how many members are there?", "20"]],
  "silver": [["LO1", "Table 1: how many matches had at least 2 goals?", "11"],
             ["LO2", "Table 2: what is the total of all the ages?", "248"],
             ["LO2", "Table 2: what is the mean age?", "12.4"],
             ["LO1", "Table 2: what percentage of members are 12?", "35%"],
             ["LO1", "Table 1: what fraction of matches had no goals?", "3/20"]],
  "gold": [["LO2", "Table 1: how many more 4-goal matches would raise the mean to 2?", "2"],
           ["LO2", "Table 2: next year everyone is a year older. What is the new mean age?", "13.4"],
           ["LO1", "Table 1: why isn't 0 + 1 + 2 + 3 + 4 = 10 the number of matches?", "Those are the goals, not the frequencies"],
           ["LO2", "Table 2: why must the mean age be between 11 and 14?", "Every age is between 11 and 14"],
           ["LO1", "Table 1: what percentage of matches had 3 or more goals?", "30%"]]},
 "exitA": [{"q": "Goals: 0: 2 matches, 1: 4, 2: 4. How many matches were played?", "a": "10"},
           {"q": "Goals: 0: 2 matches, 1: 4, 2: 4. What is the mean number of goals per match?", "a": "1.2"}],
 "exitB": [{"q": "Pets: 0: 3 people, 1: 5, 2: 2. How many people were asked?", "a": "10"},
           {"q": "Pets: 0: 3 people, 1: 5, 2: 2. What is the mean number of pets?", "a": "0.9"}],
 "plenary": {"q": "Why do we multiply before we add?",
   "follow": "Next lesson: the mode, the median and the range.",
   "graph": C2,
   "notes": "Each row is a value repeated frequency times."},
}
save(Ld, "u9-l8")
