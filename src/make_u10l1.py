# Builds u10-l1.json: Year 8 Unit 10 Lesson 1, Univariate and bivariate data
import sys; sys.path.insert(0, "/home/claude/web/u10lib")
from common import *
from kw import KW

# ---- data sets ----
HS = tbl(["Student", "Height (cm)", "Arm span (cm)"], [["Ava", 152, 150], ["Ben", 160, 163], ["Cal", 147, 145], ["Dee", 158, 157]], hc=[1, 2], wide=1.15)
REV = tbl(["Student", "Hours revising", "Test score"], [["Ava", 1, 34], ["Ben", 2, 45], ["Cal", 3, 52], ["Dan", 4, 61], ["Eli", 5, 72]])
ICE = tbl(["Day", "Temperature (°C)", "Ice creams sold"], [["Mon", 14, 20], ["Tue", 18, 31], ["Wed", 22, 45], ["Thu", 25, 52], ["Fri", 16, 24]])
CARS = tbl(["Car", "Age (years)", "Price (£)"], [["A", 1, "14 000"], ["B", 4, "9000"], ["C", 5, "8500"], ["D", 7, "5000"], ["E", 9, "3500"]])
PLANTS = tbl(["Plant", "Sunlight (hours a day)", "Height (cm)"], [["P", 2, 12], ["Q", 5, 21], ["R", 6, 19], ["S", 8, 30], ["T", 9, 34]])
SLEEP = tbl(["Age (years)", "2", "4", "6", "8", "10", "12"], [["Sleep (hours)", 13, 12, 11, 7, 10, 9]])
DRINK = tbl(["Temperature (°C)", "5", "10", "15", "20", "25", "30"], [["Cold drinks sold", 12, 20, 9, 35, 44, 51]])
TREES = tbl(["Tree", "Height (m)"], [["Oak", 14], ["Ash", 11], ["Elm", 17], ["Yew", 8]])
DOGS = tbl(["Dog", "Age (years)", "Mass (kg)"], [["Rex", 3, 24], ["Bea", 7, 18], ["Max", 1, 9], ["Ted", 5, 31]])
RUN = tbl(["Runner", "Age", "Time (s)", "Shoe size"], [["Jo", 12, 15.2, 5], ["Kai", 13, 14.6, 7], ["Lu", 12, 16.1, 4], ["Mo", 14, 13.9, 8]])
PHONES = tbl(["Phone", "Age (years)", "Battery (hours)", "Price (£)", "Storage (GB)"], [["A", 1, 18, 420, 128], ["B", 3, 12, 150, 64], ["C", 2, 15, 260, 256]], widths=[5, 7, 8, 6, 7])
CLASSES = tbl(["8T height (cm)", "8U height (cm)"], [[151, 148], [156, 162], [149, 155], [160, 153]])
MARKS = tbl(["Student", "Maths mark", "Science mark"], [["Raj", 64, 58], ["Sia", 81, 77], ["Tom", 47, 52], ["Uma", 72, 70]])
KEEPY = tbl(["Player", "Practice (minutes)", "Keepy-uppies"], [["A", 10, 8], ["B", 20, 15], ["C", 30, 24], ["D", 40, 30], ["E", 50, 39], ["F", 60, 45]])
CONSOLE = tbl(["Console", "Age (years)", "Shop paid (£)"], [["A", 1, 180], ["B", 2, 150], ["C", 4, 100], ["D", 5, 80], ["E", 6, 50]])
PH1 = tbl(["Student", "Phone use (hours a day)", "Sleep (hours)"], [["Ali", 1, 10], ["Bo", 2, 9], ["Cat", 2, 11], ["Dev", 3, 8], ["Ed", 4, 8], ["Flo", 5, 7], ["Gia", 6, 9], ["Hal", 7, 6]])

Ld = {
 "id": "U10-L1", "unit": "Year 8 · Bivariate data", "title": "Univariate and bivariate data",
 "objectives": [
  {"n": "1", "short": "One or two?", "head": "Univariate or bivariate?",
   "text": "I can tell univariate data (one value for each person or object) from bivariate data (two connected values for each person or object).",
   "pos": "Understand that data sets can have more than one variable; understand bivariate means two sets of data", "cycle": "Part 1"},
  {"n": "2", "short": "Read tables", "head": "Read bivariate tables",
   "text": "I can read a bivariate table to find and compare values, and describe the pattern between the two variables.",
   "pos": "Be able to interpret bivariate data sets from tables", "cycle": "Part 2"}],
 "timing": TIMING("tell univariate from bivariate data", "read and compare bivariate tables"), "pace": PACE,
 "resources": "Exit ticket B slips. A tape measure, if you want to measure a few heights and arm spans live.",
 "prereq": [
  {"title": "Reading a table", "remind": "Find the right row, then read across to the column you need.", "eg": "Row 'Tue', column 'Rain': 4 mm"},
  {"title": "More than, less than", "remind": "'More than 4' does not include 4.", "eg": "more than 4 from 2, 4, 5, 8: just 5 and 8"},
  {"title": "The mean", "remind": "Total ÷ how many.", "eg": "60, 70, 80: 210 ÷ 3 = 70"}],
 "explore": {"title": "the class data detective",
  "intro": "Tap two column headings to plot them against each other: the first goes across, the second goes up. Then press Break the pairs.",
  "prompts": ["Plot height against arm span. Do taller students tend to have longer arm spans?",
              "Press Break the pairs. What happens to the pattern? Why?",
              "Which two columns don't seem to be connected?",
              "Why can't favourite colour go on a graph?"]},
 "keywords": [KW["variable"], KW["univariate data"], KW["bivariate data"], KW["trend"]],
 "doNow": [
  {"tag": "YESTERDAY · U9 L12 The 'average' Year 8 student", "q": "Class A has a mean height of 155 cm. Class B has a mean height of 148 cm. How much taller is Class A on average, in cm?", "a": "7"},
  {"tag": "LAST WEEK · U9 L9 Mode, median and range", "q": "Find the median of 8, 3, 6, 11, 5, 9.", "a": "7"},
  {"tag": "LAST MONTH · U8 L9 Direct and inverse proportion", "q": "y is inversely proportional to x. x × y is always 60. When x = 4, what is y?", "a": "15"},
  {"tag": "LAST YEAR · Y7 U11 L1 Describing perimeters", "q": "A rectangle is 7 cm long and 4 cm wide. What is its perimeter?", "a": "22 cm"}],
 "work": {"dn1": True, "dn2": True},
 "cycles": [
  {"short": "One or two?", "title": "Univariate or bivariate?", "los": "Objective 1", "sectionAnim": "unibi",
   "concept": {"title": "One value or two?",
    "points": ["A variable is something that can change from one person or object to the next, such as height or age.",
               "Univariate data has one value for each person or object: the heights of 8T.",
               "Bivariate data has two connected values for each person or object: each student's height and arm span. Both values belong to the same student."],
    "key": "Ask: how many values does each person or object give?",
    "graph": HS,
    "notes": "Ask: Ava gives two values. What are they? Could we swap Ava's arm span with Ben's? (No: it would no longer be Ava's data.)"},
   "pairs": [
    {"change": "a different object, with two values each.",
     "method": {"title": "Univariate or bivariate?", "steps": [["Who or what is each entry?", "each tree"], ["How many values for each one?", "height: 1"], ["One value: univariate. Two connected values: bivariate.", "univariate"]]},
     "ido": {"q": "A gardener records the height of each tree in a park. Is this univariate or bivariate data?", "steps": ["each tree", "1 value", "univariate"], "graph": TREES},
     "wedo": {"q": "A vet records the age and the mass of each dog she sees. Is this univariate or bivariate data?", "steps": ["each dog", "2 values", "bivariate"], "graph": DOGS}},
    {"change": "more variables to choose from.",
     "method": {"title": "Count the variables", "steps": [["Each row is one entry.", "one runner"], ["Count the columns of values.", "age, time, shoe size: 3"], ["Any two of them make bivariate data.", "e.g. age and time"]]},
     "ido": {"q": "How many variables are recorded for each runner? Choose two of them to make bivariate data.", "steps": ["one runner per row", "3", "e.g. age and time"], "graph": RUN},
     "wedo": {"q": "How many variables are recorded for each phone? Choose two of them to make bivariate data.", "steps": ["one phone per row", "4", "e.g. age and battery"], "graph": PHONES}},
    {"change": "the same people, so the values are connected.",
     "method": {"title": "Connected or not?", "steps": [["Are the values about the same people?", "8T and 8U: different students"], ["Is each value joined to another value?", "no"], ["Connected pairs: bivariate. Separate lists: not.", "two sets of univariate data"]]},
     "ido": {"q": "The table shows the heights of four students in 8T and four students in 8U. Is this bivariate data?", "steps": ["different students", "not joined", "no: two univariate lists"], "graph": CLASSES},
     "wedo": {"q": "The table shows four students' maths marks and science marks. Is this bivariate data?", "steps": ["the same students", "joined in pairs", "yes: bivariate"], "graph": MARKS}}],
   "cloze": {"text": "A {variable} is something that can change from one person or object to the next. {Univariate} data has one value for each person or object. {Bivariate} data has two {connected} values for each person or object.",
             "extra": ["mean", "table", "separate"]},
   "mcqs": [
    {"q": "Which of these is bivariate data?", "opts": ["Each pupil's height and shoe size", "The heights of 8T and the heights of 8U", "The shoe sizes of 30 pupils", "The mean height of 8T"], "ans": "A",
     "why": ["✓ two connected values for each pupil", "Two lists, but different pupils: not connected", "One value for each pupil", "One number, not a data set"], "notes": "B: two sets of data is not enough; the values must be paired."},
    {"q": "A table records the age, price and mileage of 8 cars. How many variables are recorded?", "opts": ["3", "8", "24", "2"], "ans": "A",
     "why": ["✓ age, price, mileage", "That's the number of cars", "That's the number of values", "There are three, not two"], "notes": "B: counting the entries, not the variables."}],
   "miscons": [
    {"who": "Zak", "task": "Is the table of 8T heights and 8U heights bivariate data?",
     "lines": ["there are two columns: 8T heights and 8U heights", "so there are two sets of data", "two sets of data, so it is bivariate"], "wrong": 2,
     "why": "Zak counted two sets, but each height belongs to a different student. Bivariate data needs two values from the same person, joined as a pair.",
     "fix": ["there are two columns: 8T heights and 8U heights", "so there are two sets of data", "but no student gives two values, so it isn't bivariate"],
     "notes": "Ask: could you swap two of the 8U heights round? Does it change anything? (No: they aren't paired.)"}],
   "activity": {"title": "Univariate or bivariate?", "mins": 7,
    "tiers": {"green": [
       {"q": "Look at the table. How many values are recorded for each student?", "a": "2"},
       {"q": "Sam records the shoe size of every student in 8T. Is that univariate or bivariate data? Hint: how many values for each student?", "a": "Univariate"},
       {"q": "Mo records each student's shoe size and height. How many variables is that? Is it univariate or bivariate?", "a": "2; bivariate"}],
     "yellow": [
       {"q": "A doctor records the age, height, mass and pulse of 12 patients. How many variables are recorded?", "a": "4"},
       {"q": "Which is bivariate data? A: the heights of the boys and the heights of the girls in 8T. B: each student's height and mass. C: the masses of 30 apples.", "a": "B"},
       {"q": "A bivariate data set has 15 entries. How many values are recorded altogether?", "a": "30"}],
     "red": [
       {"q": "A table records 4 variables for each person. How many different pairs of variables could you study as bivariate data?", "a": "6"},
       {"q": "Jo says: 'The heights of 8T and the heights of 8U are bivariate data, because there are two sets of data.' Is Jo right?", "a": "No: the values aren't connected pairs"},
       {"q": "Hours revising: 1, 2, 3, 4, 5. Scores: 30, 42, 51, 63, 72. From 1 hour to 5 hours, how many marks does each extra hour add on average?", "a": "10.5"}]},
    "graph": {"tier": "green", **HS}},
   "hinge": {"q": "Which of these is NOT bivariate data?", "opts": ["The heights of 8T and the heights of 8U", "Each car's age and price", "Each day's temperature and rainfall", "Each student's maths and science marks"], "ans": "A", "fs": "26",
    "why": ["✓ different students: not paired", "Two values for each car", "Two values for each day", "Two values for each student"], "notes": "A is the only one where the values aren't joined in pairs."}},
  {"short": "Read tables", "title": "Read bivariate tables", "los": "Objective 2", "sectionAnim": "rowread",
   "concept": {"title": "Read across, look down",
    "points": ["In a bivariate table each row (or column) is one person or object, holding its two connected values.",
               "Read across the row to pair the values. Look down the columns to compare.",
               "Look for a trend: as one variable goes up, does the other tend to go up, go down or neither?"],
    "key": "One row = one person. Read across to pair the values.",
    "graph": {**REV, "tbl": {**REV["tbl"], "hl": [4]}},
    "notes": "Ask: Eli revised for 5 hours. What did he score? As the hours go up, what tends to happen to the score?"},
   "pairs": [
    {"change": "a different table.",
     "method": {"title": "Read across a row", "steps": [["Find the column you know.", "Hours revising"], ["Go down to the value.", "5 hours"], ["Read across the row.", "score: 72"]]},
     "ido": {"q": "What score did the student who revised for 5 hours get?", "steps": ["Hours revising", "5", "72"], "graph": REV},
     "wedo": {"q": "How many ice creams were sold on the day it was 22 °C?", "steps": ["Temperature", "22 °C", "45"], "graph": ICE}},
    {"change": "two conditions on a new table.",
     "method": {"title": "Two conditions", "steps": [["Apply the first condition.", "older than 3 years: B, C, D, E"], ["Check the second one on those rows only.", "more than £6000: B, C"], ["Count.", "2 cars"]]},
     "ido": {"q": "How many cars are older than 3 years and cost more than £6000?", "steps": ["B, C, D, E", "B, C", "2"], "graph": CARS},
     "wedo": {"q": "How many plants got at least 5 hours of sunlight a day and grew taller than 20 cm?", "steps": ["Q, R, S, T", "Q, S, T", "3"], "graph": PLANTS}},
    {"change": "a different trend.",
     "method": {"title": "Spot the trend", "steps": [["The first row goes up in order.", "2, 4, 6, 8, 10, 12"], ["Does the second row tend to go up or down?", "13, 12, 11, …: down"], ["Find the value that breaks the trend.", "8 years: 7 hours"]]},
     "ido": {"q": "As age goes up, what happens to hours of sleep? Which age doesn't fit the trend?", "steps": ["2, 4, 6, …", "it tends to go down", "8 years"], "graph": SLEEP},
     "wedo": {"q": "As the temperature goes up, what happens to cold drink sales? Which temperature doesn't fit the trend?", "steps": ["5, 10, 15, …", "they tend to go up", "15 °C"], "graph": DRINK}}],
   "cloze": {"text": "In a bivariate table each {row} is one person or object. Read {across} to pair its two values. If one variable tends to go up as the other goes up, the {trend} is that they rise together. A value that doesn't {fit} the trend stands out.",
             "extra": ["mean", "column", "range"]},
   "mcqs": [
    {"q": "Temperature: 12, 18, 15 °C. Umbrellas sold: 30, 8, 14 (in the same order). How many umbrellas were sold on the warmest day?", "opts": ["8", "30", "14", "18"], "ans": "A",
     "why": ["✓ 18 °C pairs with 8", "The most umbrellas, not the warmest day", "The middle temperature", "That's the temperature"], "notes": "B: answering 'most umbrellas' instead of reading across from the warmest day."},
    {"q": "Ages (years): 1, 3, 5, 7. Prices (£1000s): 18, 14, 10, 6. Which describes the trend?", "opts": ["As age goes up, price goes down", "As age goes up, price goes up", "There is no trend", "Price goes down by £1000 each year"], "ans": "A",
     "why": ["✓", "Prices fall", "There's a clear trend", "It drops £4000 every 2 years: £2000 a year"], "notes": "D: reading the step between columns as one year."}],
   "miscons": [
    {"who": "Ana", "task": "Hours: 1, 2, 3, 4, 5, 6. Scores: 40, 65, 52, 61, 72, 58. How many students revised for more than 2 hours and scored more than 60?",
     "lines": ["more than 2 hours: 3, 4, 5 and 6 hours", "more than 60: 65, 61 and 72", "so 3 students"], "wrong": 1,
     "why": "Ana looked for scores over 60 in the whole table. 65 belongs to the student who revised for 2 hours, who was already ruled out. Check the second condition only on the rows that passed the first.",
     "fix": ["more than 2 hours: 3, 4, 5 and 6 hours", "their scores: 52, 61, 72, 58; more than 60: 61 and 72", "so 2 students"],
     "notes": "Ask: which student scored 65? Did they revise for more than 2 hours?"}],
   "activity": {"title": "Read bivariate tables", "mins": 7,
    "tiers": {"green": [
       {"q": "Look at the table. How many keepy-uppies did the player who practised for 40 minutes do?", "a": "30"},
       {"q": "Ana walked 2 km in 30 minutes. Ben walked 4 km in 55 minutes. Cy walked 3 km in 40 minutes. How long did the person who walked furthest take, in minutes?", "a": "55"},
       {"q": "Ages (years): 1, 3, 5, 7. Prices (£1000s): 20, 16, 11, 7. As age goes up, does the price tend to go up or go down?", "a": "Down"}],
     "yellow": [
       {"q": "Hours of sunlight: 2, 4, 5, 7, 8, 10. Ice creams sold: 15, 22, 35, 28, 48, 60. On how many days were there more than 4 hours of sunlight and more than 30 ice creams sold?", "a": "3"},
       {"q": "Car ages (years): 1, 2, 4, 6, 9. Prices (£): 15 000, 13 000, 9500, 7000, 3500. What is the difference in price between the newest and the oldest car?", "a": "£11 500"},
       {"q": "Temperature (°C): 10, 14, 18, 22, 26. Hot chocolates sold: 40, 33, 41, 18, 11. Which temperature doesn't fit the trend?", "a": "18 °C"}],
     "red": [
       {"q": "Hours revising: 1, 2, 3, 4, 5, 6. Scores: 35, 40, 52, 58, 66, 71. What is the mean score of the students who revised for more than 3 hours?", "a": "65"},
       {"q": "Hours revising: 1, 2, 3, 4, 5. Scores: 30, 45, 41, 60, 72. Ben says: 'More revision always means a higher score.' Which number of hours shows Ben is wrong?", "a": "3"},
       {"q": "A puppy's age (months): 2, 4, 6, 8, 10. Its mass (kg): 3, 5, 7, 9, 11. If the trend carries on, what will its mass be at 12 months?", "a": "13"}]},
    "graph": {"tier": "green", **KEEPY}},
   "problem": {"title": "A fair price for a console",
    "context": "A games shop buys second-hand consoles. The table shows what it paid for five of them. A customer brings in a 3-year-old console and asks for £170.",
    "question": "(a) Between which two prices in the table should a 3-year-old console's price be? (b) Is £170 a fair price? (c) Suggest a fair offer.",
    "think": ["Which ages are either side of 3 years?", "Read across to their prices.", "What does the shop pay for a 2-year-old console?"],
    "graph": CONSOLE,
    "answer": ["(a) Between £100 (4 years old) and £150 (2 years old).", "(b) No: £170 is more than the shop paid for a 2-year-old console, and older consoles get less.", "(c) About £125: halfway between, because price goes down as age goes up."],
    "notes": "Ask: why is the shop's price for a 3-year-old console unlikely to be more than £150?"},
   "hinge": {"q": "Ages (years): 9, 11, 13, 15. Heights (cm): 132, 145, 158, 170. Which statement is true?", "opts": ["The 13-year-old is 158 cm tall", "The 13-year-old is 145 cm tall", "The tallest person is 13", "Height tends to go down as age goes up"], "ans": "A", "fs": "26",
    "why": ["✓ third age pairs with third height", "Read the wrong pair", "The tallest is 15", "It goes up"], "notes": "B: pairing with the neighbouring value."}}],
 "tiered": {
  "bronze": [["LO1", "Table 1: how many variables are recorded for each student?", "2"],
             ["LO2", "Table 1: how many hours does Dev sleep?", "8"],
             ["LO1", "Table 2: how many variables are recorded for each day?", "3"],
             ["LO2", "Table 2: how many umbrellas were sold on Wednesday?", "40"],
             ["LO2", "Table 1: who uses their phone the most? How long do they sleep?", "Hal: 6 hours"]],
  "silver": [["LO2", "Table 1: how many students use their phone for more than 3 hours a day and sleep for less than 8 hours?", "2 (Flo and Hal)"],
             ["LO2", "Table 1: as phone use goes up, what tends to happen to sleep?", "It goes down"],
             ["LO2", "Table 1: which student doesn't fit the trend?", "Gia"],
             ["LO2", "Table 2: on the day with the most rain, what was the temperature?", "9 °C"],
             ["LO1", "Table 2: write down every pair of variables you could study as bivariate data.", "Temperature and rain; temperature and umbrellas; rain and umbrellas"]],
  "gold": [["LO2", "Table 2: describe how umbrella sales relate to rain, and to temperature.", "More rain, more umbrellas; warmer, fewer umbrellas"],
           ["LO2", "Table 1: what is the mean sleep of the students who use their phone for less than 3 hours a day?", "10 hours"],
           ["LO2", "Table 2: umbrellas cost £6. How much more did the shop take on the wettest day than on the driest day?", "£222"],
           ["LO1", "A survey records 5 variables for each person. How many pairs of variables could be studied as bivariate data?", "10"],
           ["LO2", "Table 1: a new student uses their phone for 8 hours a day. Suggest how long they sleep, and explain.", "About 5–6 hours: sleep tends to go down as phone use goes up"]]},
 "exitA": [{"q": "A coach records the height and the long-jump distance of each player. Is this univariate or bivariate data?", "a": "Bivariate"},
           {"q": "Hours revising: 1, 2, 3, 4, 5. Scores: 28, 40, 47, 59, 70. How many students revised for more than 2 hours and scored more than 50?", "a": "2"}],
 "exitB": [{"q": "A teacher records the reading age of each student in 8T. Is this univariate or bivariate data?", "a": "Univariate"},
           {"q": "Car ages (years): 1, 3, 4, 6, 8. Prices (£1000s): 16, 13, 12, 11, 5. How many cars are older than 2 years and cost more than £10 000?", "a": "3"}],
 "plenary": {"q": "What makes data bivariate, rather than just two lists of numbers?",
   "follow": "Next lesson: showing bivariate data on a scatter graph.",
   "graph": HS,
   "notes": "Each person or object gives two connected values: a pair."},
}
save(Ld, "u10-l1")
