# Inventory: today's staff area

Written before the staff site was built (step 6b, 30 Dec 2026). It lists every feature of today's staff area and where each one goes. Nothing is dropped silently.

**What was read:** `src/staff.js` (every tab and Home), `src/analysis.js` and `src/outstanding.js`.

**What wasn't, and is still to do:** the student's book and the class lists open from the staff area, but they're in `src/books.js`. That file wasn't on J's list for this step. Its features are listed by name at the end. **The step that builds the class page and the student page must do its full inventory first.** Live class is in `src/lesson.html` and has its own inventory to come.

**What each mark means**
- **Kept (Home), Kept (side menu)…:** built in this step, on that screen.
- **Design: class page** (or student page, lesson page, leader, school admin, company console): kept, but its screen isn't designed yet.
- **Not drawn: To mark** (or Teach a lesson, Notes to students, Reporting, Student demo view, Help and updates): kept, and on the side menu, but no screen has been drawn. **These six weren't on the "not designed yet" list. They need adding to the canvas.**
- **Q1, Q2…:** changed. A question for J, below.
- **R1, R2…:** proposed for retirement, below. Only with J's agreement.
- **Retired:** already agreed. The date says when.
- **Step 9:** part of the To mark, Relearn and Redo rebuild.

**Who:** *T* = teachers, for their own classes, and the school admin. *All* = leaders too. *Admin* = the school admin (today's "owner").

---

## Questions for J: changed
| | Today | What's different | Suggested |
|---|---|---|---|
| **Q1. Practice answers to mark** | The main thing in To mark, and on Home | The new To mark lists exit tickets, stuck on practice and redos. Practice answers aren't on it | Decide in step 9. If students still mark their own practice anywhere, those answers need a fourth line |
| **Q2. Marking on Home itself** | Home lists who's stuck and the next things to mark, by name. A click opens the marking box | The new Home shows counts and "Start marking" | Counts only on Home. "Start marking" opens the oldest one |
| **Q3. What "Redos" counts** | "Redos not done yet": asked for, and the student hasn't done it | Drawn inside To mark, so it reads as redos waiting for the teacher | On Home: redos handed back and waiting for marking. Not done yet: the lesson status grid (step 9) |
| **Q4. Overdue lessons, and every lesson set** | A count of overdue lessons, and a table of every set lesson with its due date, finished and overdue | The new card shows only the last work set. Older work that's overdue isn't on Home at all | One extra line on the card, only when older set work is overdue. It opens the class's Set work tab |
| **Q5. "Handed in" and "Right first time" on the class card** | Both shown for the latest lesson | The card shows how many have *finished* the last work set. Right first time isn't on Home | Leave them off Home. Both stay in Class analysis |
| **Q6. Class analysis across classes, and "Compare classes"** | One screen for one class or all of them. Home links to it as "Compare classes" | It's now a tab on each class page, and Reporting has the department view | One class: its tab. Anything comparing classes: Reporting. Keep a "Compare classes" link on Home |
| **Q7. Groups from the last exit ticket, and Whole-class feedback** | Both sit under Teach a lesson | Not on the pathway map | The class page's Class analysis tab, and offered at the end of a live lesson |
| **Q8. The Lessons screen** (which lessons show, in what order, and to which classes) | Admin only | Not on the pathway map | A school admin screen |
| **Q9. Health** (problem reports, versions, update check) | Admin | Not on the pathway map | The company console. Schools can't act on it |
| **Q10. The Refresh button** | In the side menu | Not drawn | No button. Home gets the newest by itself when you come back to it after 2 minutes, as today's counts do. *Built this way* |
| **Q11. "Students to support"** | The rule is below | See "Three things about this rule" | Use the platform's own record of what's been taught, and leave out excused students |
| **Q12. When a reply stops being new** | Nothing on Home shows replies, and nothing records that a teacher has read one | The canvas shows "2 new" | A reply is new until the teacher opens it |
| **Q13. The staff menu on a phone** | A bar across the top that scrolls sideways | Not drawn | A bar at the top with the name and a "Menu" button that opens the same menu. *Built this way* |
| **Q14. "Next lesson"** | Home shows the latest lesson, not the next | "The one after the last lesson marked as taught" leaves gaps: see "Next lesson" | See there. *Built that way* |

## Questions for J: proposed for retirement
| | Today | Why |
|---|---|---|
| **R1. The opening screens** | A progress bar that learns your computer's speed, "Ready to succeed?" and "Nearly there…" | The new site opens quickly. It shows "Loading" where something is still on its way |
| **R2. Lessons "pasted the old way", and "Other lessons (added by link)"** | Lists under Teach a lesson and Lessons | Every lesson is served from our own site |
| **R3. The load test in Health** | A pretend class does everything at once | Step 8 load tests the platform itself |
| **R4. "Build the record from earlier work"** | Admin button on a student's page | The import does it |
| **R5. The page growing on big screens** | Everything gets bigger on a large monitor | Each person can choose their own text size |
| **R6. Code nobody can reach** | Marking book questions, settings for book questions, an old student pop-up, a To mark status filter | Never drawn on today's screens. Includes the "Answer matches", "Doesn't match" and "Check by hand" labels on Home, which read an empty list |

## Already decided, so not a question
- **Retired 21 Dec 2026:** Fix my mistakes, skip requests, Practise a lesson, daily auto-set, Outstanding work, book questions, and Revise ("My mistakes").
- **Usernames and keys** ("Forgot your key?", reset codes, "Change my key", temporary keys, the remembered username): replaced by the school's own Google or Microsoft sign-in (step 3).
- **No category, Bronze, Silver and Gold for students:** now Not set, Emerging, Expected and Exceeding, with step 4's rules for what counts as complete. "Mostly wrong" is now the pass mark, off unless a school turns it on.
- **Emails sent from a school's own address:** "Forgot my code" sends from SucceedEd's own email (21 Dec 2026).

---

## "Students to support": today's rule
From `compute()` in `src/analysis.js`, lines 68 to 74. A student is listed if **any one** of these is true:

| | Exactly | Needs at least | What it says |
|---|---|---|---|
| Work missing | Handed in fewer lessons than the class has been taught | 1 lesson taught | "2 lessons not handed in" |
| First tries | Right first time under 50% | 5 answers | "low right-first-time" |
| Exit tickets | Exit ticket A right first time under 50% | 2 exit questions answered | "exit tickets" |
| Book questions | 2 or more marked "try again" | | "book questions". Retired with book questions, so it's left out |

- **"Taught" here** means at least one student in the class has any work in the lesson, even in progress. It doesn't use due dates, set work or "Excused".
- **Which lessons:** the ones the filters choose. Opened from a class card, that's the newest unit with any work, and all its lessons.
- **Right first time** counts the activities, problem solving, multiple choice, misconception questions and concept checks. Not the Do Now, key words, exit tickets, hinge questions or practice.
- Percentages are rounded first, so 49.5% counts as 50% and isn't listed.
- The opposite, "Above expectations" (★), needs 5 answers, 85% right first time, and every exit ticket right.

**On the new Home** the number on each card uses this rule unchanged, for the newest unit the class has work in. `platform/auth/test/home_codegs.test.js` runs today's code and ours on the same made-up work and checks they agree.

**Three things about this rule (Q11):**
1. **One student working ahead lists the whole class.** As soon as one student opens the next lesson, today's rule says it's been taught, so everyone else has "1 lesson not handed in". The platform now records properly when a lesson is taught.
2. **It lists students as soon as a lesson starts,** before anyone could have handed it in.
3. **Excused students are still listed** for the lesson they were excused from.

## "Next lesson": how it's worked out
J's rule: the one after the last lesson marked as taught. What J hasn't said, and what was built:
- **"Marked as taught"** is any lesson that counts as taught: noticed live, "Mark as taught" pressed, or handed in by more than half the class (step 5, part 2).
- **"Last"** is the one that counted as taught most recently, not the one furthest through the unit.
- **After the last lesson of a unit,** the first lesson of the next unit, in the same subject and year.
- **Lessons that aren't published yet are skipped.** If there's nothing after it, the card says so.
- **Nothing taught yet:** the card says so, and doesn't guess.

---

## Home
| Feature | Goes to |
|---|---|
| Greeting: good morning (before 12), afternoon (before 6), evening, and first name | Kept (Home) |
| The date, and how many classes | Kept (Home): the date. The classes are on the page |
| "Find a student" | Kept (Home), now for classes and lessons too. Each result opens a "Not built yet" page |
| "Teach a lesson" button | Kept (side menu, and Teach on each class card) |
| **Needs you:** To mark, with practice and Fix my mistakes counts | Step 9. Q1 |
| **Needs you:** Stuck on practice, "3 wrong in a row: they've been told you know" | Step 9 |
| **Needs you:** Redos not done yet, and how many students | Step 9. Q3 |
| **Needs you:** Overdue lessons, and across how many classes | Q4 |
| **Stuck on practice:** first 4 students, their class, lesson, question, how many wrong, when, "Open their work", "See all" | Q2 |
| **Next to mark:** the oldest first, each opening its marking box | Q2 |
| Marking on Home: the model answer, their final answer, "Answer matches / Doesn't match / Check by hand" | Retired with book questions. Not reachable today either (R6) |
| Marking on Home: a fix (their answer, right answer, pens, comment, "Right", "Not yet: send it back", "Send them back into the lesson instead") | Not drawn: To mark. Step 9. Fix my mistakes itself is retired |
| **My classes** (teachers), **Classes** (leaders and admin: every class) | Kept (Home) for your own classes. Every class: Design: leader |
| Class card: name, number of students | Kept (Home) |
| Class card: Latest lesson | Changed by the design to Next lesson (Q14). The last taught lesson is shown under it |
| Class card: Handed in, with a bar | Q5. The bar now shows who has finished the last work set |
| Class card: Right first time, with a bar | Q5 |
| Class card: "Open books" | Kept as "Open class". Design: class page |
| Class card: "Class analysis" | Kept (Home), beside "Students to support". Design: class page |
| "Compare classes" | Q6 |
| **Lessons to complete:** class, lesson, due, finished, overdue | Kept (Home) for the last work set. The rest: Q4 |
| "Set work" / "See all" | Kept (Home), on each class card. Design: class page |
| "No classes yet. Add class lists in Books." | Kept (Home), reworded: who adds them has changed |
| "Couldn't load… Try Refresh." | Kept (Home), with a "Try again" button |

## Side menu and page frame
| Feature | Who | Goes to |
|---|---|---|
| Menu in groups, an icon for each item | All | Kept (side menu), in J's new order. No groups |
| To mark's count | T | Built, but hidden until step 9 gives it a number |
| School name under the logo | All | Kept (side menu) |
| Your name and role, sign out | All | Kept (profile menu) |
| Dark mode | All | Kept (profile menu) |
| Refresh | All | Q10 |
| Comes back to the same tab after a refresh | All | Kept: every screen has its own address |
| Stays signed in across pages | All | Kept: step 3's rules |
| "You're inside [school] as the company", every change logged | Company | Design: company console (step 7) |
| Copyright line | All | The wording isn't agreed yet (steps 6 and 7) |
| Version line | All | Q9 |
| Phone: a bar that scrolls sideways | All | Q13 |
| Counts refresh when you come back after 2 minutes | T | Kept (Home). Q10 |
| Problems and slow requests report themselves | All | Q9. Not built in this step: nothing reads them yet |
| Lessons opened from here know who you are | All | Design: lesson page |
| Opening progress bar and messages | All | R1 |

## Signing in
| Feature | Goes to |
|---|---|
| Username and key, show or hide key, remembered username, first username becomes the owner's | Retired: step 3 |
| "Forgot your key?", reset code, choose a new key, change my key, "Your key was set by the owner" | Retired: step 3 |
| "Back to student sign-in" | The one front door (step 7) |
| "Teach, mark and follow up, in one place" beside the form | The front door (step 7) |
| Messages for wrong details, and for no connection | Kept (sign-in), with step 3's reasons |

## Teach a lesson (T)
| Feature | Goes to |
|---|---|
| Every published lesson by unit, in the school's order, including hidden ones. "Open to teach" | Not drawn: Teach a lesson |
| "Back to the staff area", "Reload lesson", "The lesson is busy. Trying again" | Design: lesson page |
| Groups from the last exit ticket: Ready to move on, Needs a check, Needs reteaching, with a reason for each student | Q7 |
| How they're made: right first time and not guessing; right after a retry, guessed, or one left out; still not right | Q7 |
| Students with no exit ticket, right first time for each L.O., copy the lists, print | Q7 |
| **Whole-class feedback:** what went well, praise (and a private line for those students), up to 3 common mistakes with the fix, a task for each group, a literacy reminder, live preview | Q7 |
| Whole-class feedback: show on the board, print, a personal copy to each student, "press again" to confirm, a warning if it's been sent, a draft kept | Q7 |
| Lessons pasted the old way | R2 |

## To mark (T)
| Feature | Goes to |
|---|---|
| Choose a class or all classes | Not drawn: To mark. Step 9 |
| Stuck on practice: who, which question, how many wrong in a row, "Seen: I'll help them" | Not drawn: To mark. Step 9 |
| Practice answers, oldest first, until "Finished marking" is pressed in the book | Q1. Step 9 |
| Redone answers, replies, "Still stuck" after a relearn | Not drawn: To mark. Step 9 |
| Marking box: pens on their working, a comment, right, not yet, and back into the lesson after 2 wrong | Not drawn: To mark. Step 9 |
| Reply box: their words, "A word back", "Seen" | Not drawn: To mark. Step 9 |
| Fix my mistakes answers, requests to skip | Retired 21 Dec 2026 |

## Notes to students (All read, T send)
| Feature | Goes to |
|---|---|
| A note to a student, some students or the class. It's at the top of their home page | Not drawn: Notes to students |
| Attach it to a lesson. "They need to answer it" | Not drawn: Notes to students |
| Sent notes, newest first; the same note to several students shows once | Not drawn: Notes to students |
| Seen and answered counts, each reply with its time | Not drawn: Notes to students. The three newest replies are on Home (Q12) |
| Delete a note, asking first | Not drawn: Notes to students |

## Books and Bookshelf (All)
| Feature | Goes to |
|---|---|
| Classes with their numbers of students; units with work in | Design: class page, Books tab |
| Tiles: latest lesson, handed in, class middle score, what needs you | Design: class page, Books tab |
| Order: A to Z, needs you, not handed in, lowest score | Design: class page, Books tab |
| Each student: handed in or not, a square for each lesson, a small line chart, right first time | Design: class page, Books tab |
| Low score marked when it's 10 points under their own usual | Design: class page, Books tab. In amber, not red |
| "Much better out of hours" flag | Design: class page, Books tab |
| "Needs you" for each student, opening the oldest | Design: class page, Books tab. Step 9 |
| Open book, Profile | Design: student page |
| Find a student as you type | Kept (Home) |
| Class lists, book codes | Design: class page, Students tab, and school admin |
| Refreshes itself every 2 minutes, not while you're typing or marking | Design: class page |

## Students (T, and leaders with permission)
| Feature | Goes to |
|---|---|
| PP, SEND, EAL, HA and Rest breaks | Design: class page, Students tab. Who sees and changes them, and the school's switch: J, 30 Dec 2026 |
| Another group of your own | Design: class page, Students tab |
| Parent codes, "Make parent codes", whether parent access is on | Design: class page, Students tab |
| What Rest breaks does in a unit test | Design: class page, Students tab. Staff are never told a test is paused |

## Class analysis (All)
Every part goes to the class page's Class analysis tab, unless it says otherwise. **Design: class page** and **Not drawn: Reporting**. How the two split is Q6.

| Feature | Goes to |
|---|---|
| Filters: unit, class, lesson, group and "Not [group]", remembered while you're signed in | Class analysis tab |
| Students as a CSV, print a report | Class analysis tab. Reporting has the Excel export |
| Tiles: lessons handed in, right first time, exit tickets right (and second chance), pieces of feedback, students to support | Class analysis tab |
| **Students to support** | Kept (Home) as a count. The list: Class analysis tab. Q11 |
| Above expectations | Class analysis tab |
| Strengths and areas to improve, in a sentence; most common misconception; confident but wrong | Class analysis tab |
| Objectives across the class: every student against every objective, sorted by need, top 3 needing work | Class analysis tab. The colours are open ("The results colours") |
| Objectives by class, as a coloured table | Q6: Reporting |
| Exit tickets and confidence | Class analysis tab |
| Remembering over time: the Do Now by how long ago it was taught | Class analysis tab |
| Practice: green, yellow and red; how much was tried; who reached red | Class analysis tab |
| Independence and effort: answers revealed, help asked for, time, written working, extra practice | Class analysis tab |
| Misconceptions from multiple choice and hinge questions | Class analysis tab |
| Through the unit: a line for each class | Q6 |
| **Classes compared** | Q6: Reporting |
| Groups against the rest, and the gap | Class analysis tab, and Reporting across classes |
| Feedback and marking: how much has been written, notes and answers | Class analysis tab |
| In school against out of hours, and who stands out | Class analysis tab |
| Students table: search, chips, sorting, why each is listed | Class analysis tab |
| Book question figures | Retired 21 Dec 2026, with book questions |

## A student's page (All)
| Feature | Goes to |
|---|---|
| Name, class, groups, "Their book", "Send a note" | Design: student page |
| Tiles, in school against out of hours, lessons with status, exit tickets, feedback, open their work | Design: student page |
| What to work on, notes and answers | Design: student page |
| Strengths and weaknesses: every objective, where it came from, its history | Design: student page |
| "They're secure on this", "This needs work", "Take back my judgement" (T) | Design: student page |
| Mind the Gap: their target level, their list, weak and strong question types | Design: student page |
| "Build the record from earlier work" (Admin) | R4 |

## Unit tests, Mind the Gap, Sign-ins, Leaving lessons (All)
| Feature | Goes to |
|---|---|
| **Unit tests:** class and unit, summary, groups with reasons, attempts, stopped tests, question by question | Design: class page, Unit tests tab |
| Unit tests: "Mistakes revised" | Retired 21 Dec 2026, with Revise |
| **Mind the Gap:** the class's percentage, the whole class to one level, each student's level, counts on the list, at target and removed | Design: class page, Mind the Gap tab |
| **Sign-ins:** last on, times, lessons opened, time in lessons, out of hours, every time, "When they're on" | Design: class page, Sign-ins tab |
| **Leaving lessons:** class and lesson, your own limits for the flag, times and time away, every time, when and in which part, "Switched off" | Design: class page, Leaving lessons tab |

## Outstanding work (retired): its parts
Where each goes was agreed on 29–30 Dec 2026 ("Outstanding work (retired)" in `platform/DECISIONS.md`).

| Feature | Goes to |
|---|---|
| Set a lesson; its deadline as a date, "Next Monday" or none; unset it | Design: class page, Set work tab. Set work button on Home |
| Lessons counted, why each counted, "Don't count it" | **Already open:** the Set work tab? |
| Who still has something to do, what's left by part, handed in or not, waiting for marking | The lesson status grid (step 9) and Design: student page |
| Filters: class, unit, lesson, deadline, what's missing, status chips with counts | The lesson status grid (step 9) |
| "Ask them to finish this", "Ask all", "Excuse" (T) | The lesson status grid (step 9) and Design: student page |
| Each student's level, and the class's (T) | Design: class page, Students tab |
| The class's usual deadline, pass mark (T) | Design: class page, Settings tab |
| Do Now: usual kind, what counts as a class mistake, how many questions are in the cycle (T) | Design: class page, Settings tab |
| "Reteach, not recap" and "I've retaught it" (T) | Design: class page, Class analysis tab |
| Relearn's harder last question (T) | Design: class page, Settings tab |
| Holidays (Admin) | Design: school admin, Settings |
| "Mark questions" | Not drawn: To mark |
| Old hand-ins that can't be checked | "Unknown", as step 4 shows them |
| "Auto-set unfinished work", "Ask now" | Retired 21 Dec 2026 |

## Set-up and Company (Admin, company)
| Feature | Goes to |
|---|---|
| **Lessons:** show or hide each lesson or unit, for which classes, drag to reorder, new lessons start hidden | Q8 |
| Other lessons, added by link | R2 |
| **Staff accounts:** add, remove, teacher, leader or school admin, whose classes are whose | Design: school admin. Names and school emails, no keys |
| **Permissions:** by role and by person, "a person's setting wins", locked by the company | Design: school admin |
| **Settings:** parent access, how practice is marked, percentages, leaving lessons, school hours | Design: school admin |
| Settings: emails to students (send from, sender name, replies, test) | Already decided: SucceedEd's own email |
| **School:** download everything as a zip, and what the company has changed | Design: school admin |
| **Health:** page versions, check for updates, problems grouped, clear them | Q9 |
| Health: load test | R3 |
| **Company, Schools:** list, add, rename, go inside, end or renew, defaults and locks | Design: company console (step 7) |

## Reached from the staff area, in `src/books.js`
Not a full inventory: see the top.
- Class lists: a name on each line, add or delete a class, match students to earlier work, copy the name-picker lists.
- Book codes: print slips, rename or move a class, change one code or a class's, add emails.
- A student's book: choose the class and student, next and previous, versions of each hand-in, what stands out, class comparisons, "Set a redo".
- "Finished marking", feedback with pens and a comment, misconception tags, Relearn, "Ask them to redo" and "Ask them to finish this part".
- Download a book as a PDF: student copy or teacher copy.

---

## What the canvas needs next
**Already on J's "not designed yet" list**
1. The class page: Books, Students, Class analysis, Unit tests, Mind the Gap, Sign-ins, Leaving lessons, Set work and Settings.
2. The student page.
3. The lesson page.
4. Leader Home.
5. School admin: set-up checklist, staff, permissions, settings, holidays, lessons (Q8), school data.
6. Parent.
7. Company console.

**On the side menu, but never drawn**

8. Teach a lesson: choosing a lesson.
9. To mark: the list and the marking box (step 9).
10. Notes to students.
11. Reporting.
12. Student demo view.
13. Help and updates.

**Smaller things**

14. Set work: what opens when the button is pressed.
15. The staff menu on a phone (Q13).
16. The staff sign-in page (the front door is step 7).
17. Search results, and the profile menu.
