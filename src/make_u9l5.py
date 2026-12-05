# Builds u9-l5.json: Year 8 Unit 9 Lesson 5, Mean
import sys; sys.path.insert(0, "/home/claude/web/u9lib")
from common import *
from kw import KW

def T(vals, mean=None, hide=None, xt="Tower", yt="Cubes", cats=None, cubes=True):
    cats = cats or [chr(65 + i) for i in range(len(vals))]
    return bc(cats, vals, xt=xt, yt=yt, ystep=1 if max(v for v in vals if v not in ("?", "x")) <= 12 else 2, cubes=cubes, hide=hide, line=({"y": mean, "t": "mean"} if mean is not None else None))

C1 = T([3, 7, 5, 1], 4)
C2 = T([5, 8, 3, "?"], 6, hide=[3])
GA = T([2, 6, 5, 3])
GB = T([4, 7, 3, "?"], 5, hide=[3])
PROB = bc(["1", "2", "3", "4", "5"], [6, 9, 7, 8, "?"], xt="Game", yt="Score", ystep=1, hide=[4], line={"y": 8, "t": "target"})

Ld = {
 "id": "U9-L5", "unit": "Year 8 · Univariate data", "title": "The mean",
 "objectives": [
  {"n": "1", "short": "Sharing equally", "head": "The mean as sharing out equally",
   "text": "I can find the mean by adding the values and sharing the total equally, in context.",
   "pos": "Understand the mean as levelling out or sharing equally; be able to calculate the mean of a set of data, including in context", "cycle": "Part 1"},
  {"n": "2", "short": "Missing data", "head": "Find missing data from the mean",
   "text": "I can use the mean to find the total, and then find a missing value.",
   "pos": "Be able to find a missing value when the mean is known; know that total = mean × number of values", "cycle": "Part 2"}],
 "timing": TIMING("find the mean by sharing equally", "find missing data from the mean"), "pace": PACE,
 "resources": "Exit ticket B slips. Multilink cubes for levelling towers, if you have them.",
 "prereq": [
  {"title": "Adding lists", "remind": "Look for pairs that make 10.", "eg": "3 + 8 + 7 + 2 = 10 + 10 = 20"},
  {"title": "Dividing", "remind": "Sharing equally into groups.", "eg": "24 ÷ 4 = 6"},
  {"title": "Inverse operations", "remind": "Undo a division by multiplying.", "eg": "□ ÷ 5 = 7, so □ = 35"}],
 "explore": {"title": "the levelling machine",
  "intro": "Build some towers of cubes. Press Level them to share the cubes out equally. Add or take away a tower and see what happens.",
  "prompts": ["What does levelling out do to the total number of cubes?",
              "How could you work out the level without moving any cubes?",
              "Add a tower of 0. What happens to the level? Why?",
              "Make towers whose level is not a whole number. What does that mean?"]},
 "keywords": [KW["mean"], KW["average"], KW["data"]],
 "doNow": [
  {"tag": "YESTERDAY · U9 L4 Comparing representations", "q": "A pie chart shows 30 people. A third chose coffee. How many people chose coffee?", "a": "10"},
  {"tag": "LAST WEEK · U9 L1 Types of data", "q": "Is the number of pets a person has discrete or continuous data?", "a": "Discrete"},
  {"tag": "LAST MONTH · U8 L1 Multiplicative relationships", "q": "3 pens cost £2.40. How much do 5 pens cost?", "a": "£4"},
  {"tag": "LAST YEAR · Y7 U10 L1 The 2-D coordinate axes", "q": "Which axis does the point (0, 5) lie on?", "a": "The y-axis"}],
 "work": {"dn1": True, "dn2": True},
 "cycles": [
  {"short": "Sharing equally", "title": "The mean as sharing out equally", "los": "Objective 1", "sectionAnim": "share",
   "concept": {"title": "Level it out",
    "points": ["The mean shares the total out equally, like levelling towers of cubes.",
               "Mean = total ÷ how many values.",
               "Every value counts, including zeros."],
    "key": "Add them all, then share equally.",
    "graph": C1,
    "notes": "Ask: 3, 7, 5 and 1 cubes. If we level them, how tall is each tower? Why 4?"},
   "pairs": [
    {"change": "four towers.",
     "method": {"title": "Level the towers", "steps": [["Add the values for the total.", "2 + 6 + 4 = 12"], ["Count the values.", "3"], ["Share the total equally.", "12 ÷ 3 = 4"]]},
     "ido": {"q": "Level out the towers. How tall is each tower?", "steps": ["12", "3", "4"], "graph": T([2, 6, 4])},
     "wedo": {"q": "Level out the towers. How tall is each tower?", "steps": ["24", "4", "6"], "graph": T([9, 3, 5, 7])}},
    {"change": "plant heights.",
     "method": {"title": "The mean in context", "steps": [["Add the values.", "3 + 8 + 5 + 4 = 20"], ["Count them.", "4 friends"], ["Share equally.", "20 ÷ 4 = £5"]]},
     "ido": {"q": "Four friends spend £3, £8, £5 and £4. If they shared the cost equally, how much would each pay?", "steps": ["£20", "4", "£5"], "graph": bc(["Ann", "Ben", "Cal", "Dee"], [3, 8, 5, 4], xt="Friend", yt="Spent (£)", ystep=1)},
     "wedo": {"q": "Five plants grew 12, 7, 9, 10 and 12 cm. What is the mean growth?", "steps": ["50 cm", "5", "10 cm"], "graph": bc(["A", "B", "C", "D", "E"], [12, 7, 9, 10, 12], xt="Plant", yt="Growth (cm)", ystep=2)}},
    {"change": "two zeros.",
     "method": {"title": "Zeros count", "steps": [["Add the values.", "0 + 3 + 1 + 4 = 8"], ["Count every value, zeros too.", "4 matches"], ["Share.", "8 ÷ 4 = 2"]]},
     "ido": {"q": "A player scores 0, 3, 1 and 4 goals in four matches. What is the mean number of goals?", "steps": ["8", "4", "2"], "graph": bc(["1", "2", "3", "4"], [0, 3, 1, 4], xt="Match", yt="Goals", ystep=1)},
     "wedo": {"q": "A player scores 6, 0, 4, 0 and 5 points in five games. What is the mean?", "steps": ["15", "5", "3"], "graph": bc(["1", "2", "3", "4", "5"], [6, 0, 4, 0, 5], xt="Game", yt="Points", ystep=1)}}],
   "cloze": {"text": "The mean shares the {total} out equally. To find it, add all the values, then {divide} by how many values there are. A value of {zero} still counts. Levelling towers keeps the total the {same}.",
             "extra": ["multiply", "biggest", "middle"]},
   "mcqs": [
    {"q": "What is the mean of 2, 4 and 9?", "opts": ["5", "15", "4", "9"], "ans": "A",
     "why": ["✓ 15 ÷ 3", "That's the total", "The middle value", "The biggest"], "notes": "B: forgetting to divide."},
    {"q": "Bags hold 6, 6 and 9 sweets. The sweets are shared equally between the bags. How many in each?", "opts": ["7", "21", "6", "3"], "ans": "A",
     "why": ["✓ 21 ÷ 3", "The total", "The most common", "Divided by the wrong thing"], "notes": "C: picking the mode."}],
   "miscons": [
    {"who": "Kai", "task": "A player scores 4, 0, 6 and 2 goals in four matches. Find the mean.",
     "lines": ["4 + 0 + 6 + 2 = 12", "he scored in 3 matches", "so the mean is 12 ÷ 3 = 4"], "wrong": 1,
     "why": "The 0 is still a match. There are 4 values, so divide by 4.",
     "fix": ["4 + 0 + 6 + 2 = 12", "there are 4 matches", "so the mean is 12 ÷ 4 = 3"],
     "notes": "Ask: did the 0-goal match happen?"}],
   "activity": {"title": "The mean as sharing out equally", "mins": 7,
    "tiers": {"green": [
       {"q": "Find the mean of 4, 7 and 10.", "a": "7"},
       {"q": "Find the mean of 3, 8, 6 and 7.", "a": "6"},
       {"q": "Look at the towers. If you level them out, how tall is each tower?", "a": "4"}],
     "yellow": [
       {"q": "Four friends pay £6, £9, £4 and £5 for a meal. If they split the bill equally, how much would each pay?", "a": "£6"},
       {"q": "A player scores 3, 0, 5, 0 and 2 goals in five matches. What is the mean number of goals?", "a": "2"},
       {"q": "Find the mean of 12, 18, 15, 21 and 14.", "a": "16"}],
     "red": [
       {"q": "Ali has towers of 2, 9, 5 and 8 cubes. He levels them out. How many cubes must move off the 9 tower?", "a": "3"},
       {"q": "3 bags each hold 8 sweets and 2 bags each hold 13 sweets. The sweets are shared equally between the 5 bags. How many are in each bag?", "a": "10"},
       {"q": "The mean of three numbers is 20. Each number is increased by 4. What is the new mean?", "a": "24"}]},
    "graph": {"tier": "green", **GA}},
   "hinge": {"q": "What is the mean of 5, 0, 7 and 4?", "opts": ["4", "5.3", "16", "5"], "ans": "A", "fs": "28",
    "why": ["✓ 16 ÷ 4", "Left out the 0", "That's the total", "A value, not the mean"], "notes": "B: ignoring the zero."}},
  {"short": "Missing data", "title": "Find missing data from the mean", "los": "Objective 2", "sectionAnim": "missing",
   "concept": {"title": "Mean × how many = total",
    "points": ["If you know the mean, you know the total: total = mean × how many values.",
               "Take away the values you know.",
               "What is left is the missing value."],
    "key": "Total, minus what you know.",
    "graph": C2,
    "notes": "Ask: the mean of 4 towers is 6. How many cubes are there altogether?"},
   "pairs": [
    {"change": "four values.",
     "method": {"title": "One missing value", "steps": [["Find the total: mean × how many.", "7 × 3 = 21"], ["Add the values you know.", "4 + 9 = 13"], ["Subtract.", "21 − 13 = 8"]]},
     "ido": {"q": "The mean of 4, 9 and a missing number is 7. Find the missing number.", "steps": ["21", "13", "8"], "graph": T([4, 9, "?"], 7, hide=[2])},
     "wedo": {"q": "The mean of 12, 5, 10 and a missing number is 8. Find the missing number.", "steps": ["32", "27", "5"], "graph": T([12, 5, 10, "?"], 8, hide=[3])}},
    {"change": "five plants.",
     "method": {"title": "Missing data in context", "steps": [["Total: mean × how many.", "15 × 4 = 60"], ["Add the scores you know.", "12 + 18 + 14 = 44"], ["Subtract.", "60 − 44 = 16"]]},
     "ido": {"q": "Sam's mean score over 4 tests is 15. Three scores are 12, 18 and 14. What was the fourth?", "steps": ["60", "44", "16"], "graph": bc(["1", "2", "3", "4"], [12, 18, 14, "?"], xt="Test", yt="Score", ystep=2, hide=[3], line={"y": 15, "t": "mean"})},
     "wedo": {"q": "The mean height of 5 plants is 20 cm. Four are 18, 25, 16 and 22 cm. How tall is the fifth?", "steps": ["100 cm", "81 cm", "19 cm"], "graph": bc(["A", "B", "C", "D", "E"], [18, 25, 16, 22, "?"], xt="Plant", yt="Height (cm)", ystep=5, hide=[4], line={"y": 20, "t": "mean"})}},
    {"change": "three equal values.",
     "method": {"title": "Equal missing values", "steps": [["Total: mean × how many.", "6 × 4 = 24"], ["Take away the values you know.", "24 − 10 = 14"], ["Share between the equal values.", "14 ÷ 2 = 7"]]},
     "ido": {"q": "The mean of 3, 7, x and x is 6. Find x.", "steps": ["24", "14", "7"], "graph": T([3, 7, "?", "?"], 6, hide=[2, 3])},
     "wedo": {"q": "The mean of 14, 1, x, x and x is 6. Find x.", "steps": ["30", "15", "5"], "graph": T([14, 1, "?", "?", "?"], 6, hide=[2, 3, 4])}}],
   "cloze": {"text": "If you know the mean, you can find the {total} by multiplying the mean by how many {values} there are. Then {subtract} the values you know. What is {left} is the missing value.",
             "extra": ["divide", "biggest", "add"]},
   "mcqs": [
    {"q": "The mean of 4 numbers is 6. What is their total?", "opts": ["24", "10", "1.5", "6"], "ans": "A",
     "why": ["✓ 6 × 4", "Added 6 and 4", "Divided", "That's the mean"], "notes": "C: dividing instead of multiplying."},
    {"q": "The mean of 2, 8 and x is 6. What is x?", "opts": ["8", "6", "2", "18"], "ans": "A",
     "why": ["✓ 18 − 10", "Assumed x is the mean", "Took 6 − 4", "That's the total"], "notes": "B: the missing value is not usually the mean."}],
   "miscons": [
    {"who": "Zoe", "task": "The mean of four numbers is 5. Three of them are 3, 6 and 4. Find the fourth.",
     "lines": ["3 + 6 + 4 = 13", "the total is 5 × 3 = 15", "so the fourth number is 15 − 13 = 2"], "wrong": 1,
     "why": "There are four numbers, not three. The total is 5 × 4 = 20.",
     "fix": ["3 + 6 + 4 = 13", "the total is 5 × 4 = 20", "so the fourth number is 20 − 13 = 7"],
     "notes": "Ask: how many numbers is the mean of?"}],
   "activity": {"title": "Find missing data from the mean", "mins": 7,
    "tiers": {"green": [
       {"q": "The mean of 5 numbers is 6. What is their total?", "a": "30"},
       {"q": "The mean of three numbers is 7. Two of them are 4 and 9. What is the third?", "a": "8"},
       {"q": "Look at the towers. Their mean height is 5. How tall is the missing tower?", "a": "6"}],
     "yellow": [
       {"q": "Ella's mean score over 4 tests is 13. Three scores are 10, 16 and 11. What was the fourth?", "a": "15"},
       {"q": "The mean height of 5 sunflowers is 150 cm. Four are 140, 165, 150 and 135 cm. How tall is the fifth?", "a": "160 cm"},
       {"q": "The mean of 4 numbers is 10. Three of them are 8. What is the fourth?", "a": "16"}],
     "red": [
       {"q": "The mean of 4, 10, x and x is 6. Find x.", "a": "5"},
       {"q": "The mean of 7, 11, x and 2x is 9. Find x.", "a": "6"},
       {"q": "The mean of 5 numbers is 12. Four of them have a mean of 10. What is the fifth number?", "a": "20"}]},
    "graph": {"tier": "green", **GB}},
   "problem": {"title": "The bowling prize",
    "context": "Maya wins a prize if her mean score over 5 games is at least 8. Her first four scores are 6, 9, 7 and 8. Each game is scored out of 10.",
    "question": "(a) What is the lowest score Maya needs in game 5? (b) Can she still win the prize?",
    "think": ["What total does a mean of 8 over 5 games need?", "What has she scored so far?", "Is the score she needs possible out of 10?"],
    "graph": PROB,
    "answer": ["(a) 8 × 5 = 40 and 6 + 9 + 7 + 8 = 30, so she needs 40 − 30 = 10.", "(b) Yes, but only with a perfect 10."],
    "notes": "Ask: what if her target mean were 9?"},
   "hinge": {"q": "The mean of 3 numbers is 8. Two of them are 5 and 9. What is the third?", "opts": ["10", "8", "24", "4"], "ans": "A", "fs": "28",
    "why": ["✓ 24 − 14", "Assumed it's the mean", "That's the total", "Divided by the wrong thing"], "notes": "C: stopping at the total."}}],
 "tiered": {
  "bronze": [["LO1", "Chart 1: how many goals did the player score altogether?", "12"],
             ["LO1", "Chart 1: what is the mean number of goals per match?", "2"],
             ["LO2", "Table 2: the mean of the five scores is 12. What is their total?", "60"],
             ["LO1", "Chart 1: in how many matches did the player score more than the mean?", "2"],
             ["LO2", "Table 2: what was Cat's score?", "15"]],
  "silver": [["LO1", "Chart 1: leave out the 0-goal match. What is the mean of the other matches?", "2.4"],
             ["LO2", "If the mean in Table 2 were 13, what would Cat's score be?", "20"],
             ["LO1", "Table 2: what is the mean of Ben's and Dan's scores?", "10.5"],
             ["LO2", "Table 2: what is the mean of the four scores we know?", "11.25"],
             ["LO1", "Chart 1: level out the goals. How many must move off the 4-goal match?", "2"]],
  "gold": [["LO2", "Ben retakes his test. The mean of Table 2 rises to 13. What did Ben score?", "14"],
           ["LO1", "The player plays a 7th match and the mean stays 2. How many goals did he score?", "2"],
           ["LO2", "Two new students both score s. The mean of all 7 is 12. Find s.", "12"],
           ["LO1", "Is the mean always one of the values? Give an example.", "No, e.g. the mean of 1 and 4 is 2.5"],
           ["LO2", "Cat's score was typed as 51 instead of 15. What mean would that give?", "19.2"]]},
 "exitA": [{"q": "Find the mean of 3, 5 and 10.", "a": "6"},
           {"q": "The mean of 4 numbers is 5. Three of them are 2, 6 and 9. What is the fourth?", "a": "3"}],
 "exitB": [{"q": "Find the mean of 4, 9 and 11.", "a": "8"},
           {"q": "The mean of 4 numbers is 6. Three of them are 3, 8 and 5. What is the fourth?", "a": "8"}],
 "plenary": {"q": "How is the mean like levelling out towers of cubes?",
   "follow": "Next lesson: using the mean, with bar models, and what the mean can't tell you.",
   "graph": C1,
   "notes": "Same total, shared equally. Mean × how many = total."},
}
save(Ld, "u9-l5")
