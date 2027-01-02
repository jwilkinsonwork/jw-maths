# Inventory: today's staff area

Written before the staff site was built (step 6b, 30 Dec 2026). It lists every feature of today's staff area and where each one goes. Nothing is dropped silently.

**What was read:** `src/staff.js` (every tab and Home), `src/analysis.js` and `src/outstanding.js`.

**What wasn't, and is still to do:** the student's book and the class lists open from the staff area, but they're in `src/books.js`. That file wasn't on J's list for this step. Its features are listed by name at the end. **The step that builds the class page and the student page must do its full inventory first.** Live class is in `src/lesson.html` and has its own inventory to come.

**What each mark means**
- **Kept (Home), Kept (side menu)…:** built in this step, on that screen.
- **Design: class page** (or student page, lesson page, leader, school admin, company console): kept, but its screen isn't designed yet.
- **Not drawn: To mark** (or Teach a lesson, Notes to students, Reporting, Student demo view, Help and updates): kept, and on the side menu, but no screen has been drawn. **These six weren't on the "not designed yet" list. They need adding to the canvas.**
- **Q1, Q2…:** changed. J's answer is below.
- **R1, R2…:** retired, 30 Dec 2026. J's answer is below.
- **Retired:** already agreed. The date says when.
- **Step 9:** part of the To mark, Relearn and Redo rebuild.

**Who:** *T* = teachers, for their own classes, and the school admin. *All* = leaders too. *Admin* = the school admin (today's "owner").

---

## What changed, and J's answers (30 Dec 2026)
| | Today | J's answer |
|---|---|---|
| **Q1. Practice answers to mark** | The main thing in To mark, and on Home | **Open: decided in step 9.** The new To mark lists exit tickets, stuck on practice and redos, so practice answers have no line yet |
| **Q2. Marking on Home itself** | Home lists who's stuck and the next things to mark, by name. A click opens the marking box | Counts on Home, with "Start marking". Marking on Home isn't rebuilt: it happens in To mark (step 9) |
| **Q3. What "Redos" counts** | "Redos not done yet": asked for, and the student hasn't done it | Redos waiting for the teacher |
| **Q4. Overdue lessons, and every lesson set** | A count of overdue lessons, and a table of every set lesson with its due date, finished and overdue | One extra line on the class card for older overdue work. *Built:* see "Older overdue work" |
| **Q5. "Handed in" and "Right first time" on the class card** | Both shown for the latest lesson | Not on the card. Both stay in Class analysis |
| **Q6. Class analysis across classes, and "Compare classes"** | One screen for one class or all of them. Home links to it as "Compare classes" | In Reporting, with a link on Home. *The link is built* |
| **Q7. Groups from the last exit ticket, and Whole-class feedback** | Both sit under Teach a lesson | In Class analysis, and at the end of a live lesson |
| **Q8. The Lessons screen** (which lessons show, in what order, and to which classes) | Admin only | The school admin's. They can grant it to others (for example a head of department) as a permission |
| **Q9. Health** (problem reports, versions, update check) | Admin | The company console |
| **Q10. The Refresh button** | In the side menu | No button. Home gets the newest by itself when you come back to it after 2 minutes. *Built* |
| **Q11. "Students to support"** | Today's rule is below | "Work missing" changes. The rest stays. *Built:* see "Students to support" |
| **Q12. When a reply stops being new** | Nothing on Home shows replies, and nothing records that a teacher has read one | A reply is new until the teacher opens it, and opening one is recorded. *Built:* see "Replies" |
| **Q13. The staff menu on a phone** | A bar across the top that scrolls sideways | A bar at the top with a "Menu" button. *Built* |
| **Q14. "Next lesson"** | Home shows the latest lesson, not the next | As built: see "Next lesson" |

## Retired (J, 30 Dec 2026)
| | Today | In its place |
|---|---|---|
| **R1. The opening screens** | A progress bar that learns your computer's speed, "Ready to succeed?" and "Nearly there…" | A small circle that turns wherever something is still loading, with "Loading" for screen readers. It keeps still for anyone who has asked their device for less movement. *Built* |
| **R2. Lessons "pasted the old way", and "Other lessons (added by link)"** | Lists under Teach a lesson and Lessons | Every lesson is served from our own site |
| **R3. The load test in Health** | A pretend class does everything at once | Step 8 load tests the platform itself |
| **R4. "Build the record from earlier work"** | Admin button on a student's page | The import does it |
| **R5. The page growing on big screens** | Everything gets bigger on a large monitor | Each person can choose their own text size |
| **R6. Code nobody can reach** | Marking book questions, settings for book questions, an old student pop-up, a To mark status filter, and the "Answer matches", "Doesn't match" and "Check by hand" labels on Home | Nothing: it was never drawn on today's screens |

## Already decided, so not a question
- **Retired 21 Dec 2026:** Fix my mistakes, skip requests, Practise a lesson, daily auto-set, Outstanding work, book questions, and Revise ("My mistakes").
- **Usernames and keys** ("Forgot your key?", reset codes, "Change my key", temporary keys, the remembered username): replaced by the school's own Google or Microsoft sign-in (step 3).
- **No category, Bronze, Silver and Gold for students:** now Not set, Emerging, Expected and Exceeding, with step 4's rules for what counts as complete. "Mostly wrong" is now the pass mark, off unless a school turns it on.
- **Emails sent from a school's own address:** "Forgot my code" sends from SucceedEd's own email (21 Dec 2026).

---

## "Students to support": the rule
J, 30 Dec 2026 (Q11). The code is `platform/auth/src/support.js`. A student is listed if **any one** of these is true:

| | Exactly | Needs at least | |
|---|---|---|---|
| Work missing | They haven't handed in a lesson that counts as missing | 1 lesson | **Changed** |
| First tries | Right first time under 50% | 5 answers | As today |
| Exit tickets | Exit ticket A right first time under 50% | 2 exit questions answered | As today |

**A lesson counts as missing** once both of these are true:
1. the platform has recorded it as taught (step 5's record: noticed live, "Mark as taught", or handed in by more than half the class);
2. its deadline has passed. If it has no deadline, once the next lesson has been taught.

A taught lesson that nobody set already has a deadline: 8am the next Monday (step 4). So "no deadline" means a teacher set it with none, or the class's usual deadline is none.

A student who's excused from that lesson is left out for it.

**Left out of work missing** (J, 31 Dec 2026):
- a lesson done on paper, for the whole class;
- a lesson marked "Don't count it", for the whole class. It counts again once a teacher presses "Mark as taught", or once it's noticed live from the next school day on. If a teacher sets it instead, it counts once it's been noticed live or handed in by more than half the class since (J, 1 Jan 2027);
- a lesson taught before the student joined the class, for that student.

**Which lessons:** one unit's. The count stays on the old unit until the new unit's first lesson is due (J, 31 Dec 2026). In full:
- It's the furthest unit with a taught lesson that's due: its deadline has passed or, if it has none, the next lesson has been taught.
- A lesson done on paper has no deadline, so it moves the count on once the next lesson has been taught (J, 31 Dec 2026, second round). It's still never missing.
- A lesson marked "Don't count it" never moves the count on (J, 31 Dec 2026, third round), and isn't "the next lesson" either. So one opened by mistake doesn't hide the students on the card. Its unit shows only if the class has nothing else.
- If nothing is due yet, it's the furthest unit the class has been taught anything in. If nothing has been taught, the furthest one with any work.

**Accepted as built** (J, 31 Dec 2026):
- **"The next lesson"** is the next one the class was taught, whichever it was. It needn't be the next in the unit. One marked "Don't count it" doesn't count as it (J, 1 Jan 2027).
- **A student with a later deadline of their own** isn't missing it until that passes. Step 4 gives one to a student who first opens a lesson late.

**As today:**
- **Right first time** counts the activities, problem solving, multiple choice, misconception questions and concept checks. Not the Do Now, key words, exit tickets, hinge questions or practice.
- Percentages are rounded first, so 49.5% counts as 50% and isn't listed.
- The opposite, "Above expectations" (★), needs 5 answers, 85% right first time, and every exit ticket right. It isn't on Home.

**What was wrong with today's "work missing"** (`compute()` in `src/analysis.js`, lines 68 to 74): a lesson counted as taught once any one student had opened it. So one student working ahead listed the whole class, a lesson that had only just started listed everyone, and excused students were still listed. Its book questions part went when book questions were retired (21 Dec 2026).

**Checked by** `platform/auth/test/support.test.js` and `home.test.js`: a student working ahead, a lesson just started, no deadline, an excused student, a new unit, a unit taught entirely on paper, "Don't count it", a later unit's lesson opened by mistake and dismissed (also for work with no deadline, and for "Next lesson"), that lesson marked as taught later on, a late joiner and a paper lesson. The two parts that stay are checked against today's code on the same made-up work.

## Older overdue work: how it's counted
One line on the class card (Q4). It counts lessons that:
- a teacher set, before the last work set (which has its own place on the card);
- are past the class's deadline;
- at least one student hasn't finished. Excused counts as finished, and students at Not set aren't counted.

A lesson done on paper is never in it (J, 31 Dec 2026).

It opens the class's Set work tab. There's no line when there are none. **One student who never finishes keeps a lesson in the count all year.** J leaves this as built until step 9 (31 Dec 2026).

## Replies: when one is new
- New until the teacher opens it (Q12). **It's recorded for each member of staff,** so in a class with two teachers it stays new for the one who hasn't opened it.
- On Home a reply shows its first line. Pressing it opens the whole reply and the note it answers, and records that it was opened.
- New ones come first, then the newest. Three are shown, and "2 new" counts all of them.
- If a student changes their answer, it's new again.
- Replies brought over at the switch-over count as already opened (J, 31 Dec 2026).

## "Next lesson": how it's worked out
J's rule: the one after the last lesson marked as taught. What J hasn't said, and what was built:
- **"Marked as taught"** is any lesson that counts as taught: noticed live, "Mark as taught" pressed, or handed in by more than half the class (step 5, part 2).
- **"Last"** is the one that counted as taught most recently, not the one furthest through the unit.
- **A lesson marked "Don't count it" is passed over** (J, 1 Jan 2027), both here and in "Last taught" under it. So after a lesson opened by mistake and dismissed, the card offers the lesson after the last counted one.
- **Once "Mark as taught" is pressed for it, it counts again** (J, 1 Jan 2027), from the press. So when 8A reaches Unit 9 and marks Lesson 1 as taught, "Last taught" shows it, and the card offers Lesson 2.
- **After the last lesson of a unit,** the first lesson of the next unit, in the same subject and year.
- **Lessons that aren't published yet are skipped.** If there's nothing after it, the card says so.
- **Nothing taught yet,** or only lessons that were dismissed: the card says so, and doesn't guess.

---

## "Mark as taught": the inventory
Written on 31 Dec 2026, before "Hand in online" and "Done on paper" were added. They're built now. Until the Live class header is, the button sits on a class's "Teach a lesson" page, for its next lesson.

**In today's live site there's no such button.** `src/live/Code.gs` (`noteTaught`, `taughtSets`) works out by itself that a lesson was taught: 3 or more of the class in it at once, or more than half have handed it in. A teacher can only take one out, with "Don't count it" (`src/outstanding.js`). J agreed the button and its name on 26 Dec 2026, and step 5 built its server part (`button` in `platform/auth/src/taught.js`). No page has used it until now. So this lists what step 5's version does.

| What it does now | |
|---|---|
| **The name,** "Mark as taught" | Kept |
| **Its place:** the Live class header | Kept, once that screen is built |
| **Who can press it:** the class's teachers and the school admin. Leaders can only look | Kept |
| **When:** any time of day, in or out of school hours | Kept |
| **Which lessons:** any that's published | Kept |
| **Pressing it** says the lesson was taught now. Pressing it again changes nothing | **Changed by J:** it now asks "Hand in online" (the default) or "Done on paper". Choosing again changes the answer, and not when it was taught |
| **Taking it back** removes the press, and never what was noticed live or handed in | Kept |
| **Work already checked** at a deadline stays checked when it's taken back | Kept, and the same when the choice changes |
| **It gives the lesson a deadline,** 8am the next Monday, unless a teacher has set one, the class has no usual deadline, or it's marked "Don't count it" | Kept for "Hand in online". **Changed by J:** none for "Done on paper". **M1** |
| **"Students to support" and the overdue line** count the lesson once its deadline passes | Kept for "Hand in online". **Changed by J:** never for "Done on paper" |
| **It's kept beside the other two signs** (noticed live, handed in by more than half the class), and the lesson is due from the first | Kept for "Hand in online". For "Done on paper": **M2** |
| **Nobody is asked who was absent** if the press is the only sign it was taught | Kept. "Done on paper" has no deadline, so nobody is asked then either (step 5's rule: never ask where the answer changes nothing) |
| **A teacher can still mark a student Here,** who's then checked at the deadline | Kept for "Hand in online". With no deadline there's nothing to check |
| **A deadline set by hand, and pressed by that date:** it follows the taught rule, not the homework rule | Kept for "Hand in online" |
| **The lesson's status** for each student: Complete, Incomplete, Not started, Excused | **Changed by J:** "on paper". **M3** |
| **It counts for the Do Now** | Kept, for both. A lesson that was dismissed is dated from when it counts again, and Undo puts that back (J, 1 Jan 2027). While it's dismissed, it's left out (D4) |
| **It's the "last taught" lesson on Home,** so the next lesson moves on | Kept, for both |
| **It helps decide which class a lesson belongs to,** for a student in two classes in one subject | Kept, for both |
| **A lesson marked "Don't count it"** stays dismissed when it's pressed, and nothing at all is kept if the lesson was noticed live | **Changed by J** (1 Jan 2027): it counts again, from the press. Undo dismisses it again, or leaves it set and not taught yet. See "A lesson opened by mistake and dismissed", below |

**Proposed for retirement:** nothing.

**Agreed as built** (J, 31 Dec 2026, second round). J's first answer said what a paper lesson does, but not these.
- **M1. The lesson already had a deadline.** It goes while the lesson is on paper, and comes back if the choice is changed to "Hand in online". If it passed in between, the lesson is due 8am the next Monday after the change, so nobody is suddenly late. That Monday skips holidays, as every automatic deadline does. A new deadline can't be set while it's on paper.
- **M2. It was noticed live too, or most of the class hands it in online.** The teacher's choice wins. It stays on paper, with no deadline.
- **M3. A student does the lesson online anyway.** Their work is saved and they can hand it in, as always. It shows as complete once it is. Until then it reads "on paper".

## A lesson opened by mistake and dismissed
Today, "Don't count it" does one thing: the lesson leaves the class's counted lessons, so it has no deadline and nobody owes it (`unsetLesson` and `taughtSets` in `src/live/Code.gs`). It also works only on a lesson the site counted by itself. One a teacher set is "Unset" instead. Both are kept. The server side of the button and of its Undo is built. Its place on the new site is still open, so there's no button yet.

J added the rest on 1 and 2 Jan 2027. Further cases are settled with J's three standing rules (`platform/DECISIONS.md`, "J's standing rules for "Don't count it""). Where each one shows:

| | What changes | Shows on |
|---|---|---|
| **The class card** | "Next lesson", "Last taught" and "Students to support" pass over it | Home |
| **D1. Its own Do Now** | A new one the next time it's opened, on a later day than it was dismissed | The lesson page |
| **D2. Who was there** | Only opening it from the next school day counts, or from when it's set or marked as taught that same day. A student who had handed it in or finished it counts as there (J, 2 Jan 2027). "Here" and "Absent" from before don't count | The list of students who never opened a taught lesson; a student's own deadline; Home's overdue line; Mind the Gap |
| **D3. Mind the Gap** | The topics it added come off, unless the student has started them or another lesson added them too. Totals go down, and no message says why | Design: student page; class page, Mind the Gap tab |
| **D4. Other Do Nows** | It's left out. Deliberately different from today, where it's still recapped | The lesson page; Class analysis |
| **"Mark as taught" later** | It counts again, from the press. Undo dismisses it again | The live lesson, once built |
| **Noticed live later** | From the school day after it was dismissed, in school hours, it can be noticed again by itself. Its date, its deadline and the question about who was absent come from that day. Never on the day it was dismissed, unless it's been set or marked as taught | Home; the lesson page; the live lesson, once built |
| **Work handed in before it was dismissed** | Kept, and still complete if it was finished. It isn't missing. Once the lesson counts again the student counts as there: nobody asks if they were absent, and their work is checked at the new deadline, so it reaches Mind the Gap (J, 2 Jan 2027) | Home; Design: student page; class page |
| **Set by a teacher later** | It's like any set lesson that hasn't been taught yet. It counts as taught from when it's noticed live again, marked as taught, or handed in by more than half the class | Home; the lesson page; Design: class page, Set work tab |
| **Its own Undo** (new: today's button has none) | Everything goes back as if it had never been pressed: who had opened it, the Mind the Gap topics and their progress, and the Do Now, unless somebody has answered the newer one. What's been done since is kept. It's there until "Mark as taught" is pressed, even after the class is noticed in the lesson again: the lesson then has its first date back (J, 2 Jan 2027) | Wherever "Don't count it" goes (open) |
| **Dismissed on today's site, before the switch-over** | It comes over as dismissed. The import report lists each one for J to check, and says if it was noticed again on a later day, so that it counts | The import report |

**Checked by** `platform/auth/test/dismissed.test.js`, `taught.test.js`, `home.test.js`, `do_now_codegs.test.js` beside today's code, and `platform/db/test/import_settings.test.js`.

---

## Home
| Feature | Goes to |
|---|---|
| Greeting: good morning (before 12), afternoon (before 6), evening, and first name | Kept (Home) |
| The date, and how many classes | Kept (Home): the date. The classes are on the page |
| "Find a student" | Kept (Home), now for classes and lessons too. Each result opens a "Not built yet" page |
| "Teach a lesson" button | Kept (side menu, and Teach on each class card) |
| **Needs you:** To mark, with practice and Fix my mistakes counts | Step 9. Practice: Q1 |
| **Needs you:** Stuck on practice, "3 wrong in a row: they've been told you know" | Step 9 |
| **Needs you:** Redos not done yet, and how many students | Changed: redos waiting for the teacher (Q3). Step 9 |
| **Needs you:** Overdue lessons, and across how many classes | Kept (Home), on each class card (Q4) |
| **Stuck on practice:** first 4 students, their class, lesson, question, how many wrong, when, "Open their work", "See all" | Not drawn: To mark. Step 9 (Q2) |
| **Next to mark:** the oldest first, each opening its marking box | Not drawn: To mark. Step 9 (Q2) |
| Marking on Home: the model answer, their final answer, "Answer matches / Doesn't match / Check by hand" | Retired with book questions. Not reachable today either (R6) |
| Marking on Home: a fix (their answer, right answer, pens, comment, "Right", "Not yet: send it back", "Send them back into the lesson instead") | Not drawn: To mark. Step 9. Fix my mistakes itself is retired |
| **My classes** (teachers), **Classes** (leaders and admin: every class) | Kept (Home) for your own classes. Every class: Design: leader |
| Class card: name, number of students | Kept (Home) |
| Class card: Latest lesson | Changed by the design to Next lesson (Q14). The last taught lesson is shown under it |
| Class card: Handed in, with a bar | Class analysis tab (Q5). The bar now shows who has finished the last work set |
| Class card: Right first time, with a bar | Class analysis tab (Q5) |
| Class card: "Open books" | Kept as "Open class". Design: class page |
| Class card: "Class analysis" | Kept (Home), beside "Students to support". Design: class page |
| "Compare classes" | Kept (Home) as a link, when you teach more than one class. Not drawn: Reporting (Q6) |
| **Lessons to complete:** class, lesson, due, finished, overdue | Kept (Home) for the last work set, and a count of older overdue ones (Q4). The rest: Design: class page, Set work tab |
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
| Refresh | All | No button (Q10) |
| Comes back to the same tab after a refresh | All | Kept: every screen has its own address |
| Stays signed in across pages | All | Kept: step 3's rules |
| "You're inside [school] as the company", every change logged | Company | Design: company console (step 7) |
| Copyright line | All | The wording isn't agreed yet (steps 6 and 7) |
| Version line | All | Design: company console (Q9) |
| Phone: a bar that scrolls sideways | All | Changed: a "Menu" button (Q13) |
| Counts refresh when you come back after 2 minutes | T | Kept (Home). Q10 |
| Problems and slow requests report themselves | All | Design: company console (Q9). Not built in this step: nothing reads them yet |
| Lessons opened from here know who you are | All | Design: lesson page |
| Opening progress bar and messages | All | Retired (R1). The loading circle is built |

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
| Groups from the last exit ticket: Ready to move on, Needs a check, Needs reteaching, with a reason for each student | Design: class page, Class analysis tab, and the end of a live lesson (Q7) |
| How they're made: right first time and not guessing; right after a retry, guessed, or one left out; still not right | Design: class page, Class analysis tab, and the end of a live lesson (Q7) |
| Students with no exit ticket, right first time for each L.O., copy the lists, print | Design: class page, Class analysis tab, and the end of a live lesson (Q7) |
| **Whole-class feedback:** what went well, praise (and a private line for those students), up to 3 common mistakes with the fix, a task for each group, a literacy reminder, live preview | Design: class page, Class analysis tab, and the end of a live lesson (Q7) |
| Whole-class feedback: show on the board, print, a personal copy to each student, "press again" to confirm, a warning if it's been sent, a draft kept | Design: class page, Class analysis tab, and the end of a live lesson (Q7) |
| Lessons pasted the old way | Retired (R2) |

## To mark (T)
| Feature | Goes to |
|---|---|
| Choose a class or all classes | Not drawn: To mark. Step 9 |
| Stuck on practice: who, which question, how many wrong in a row, "Seen: I'll help them" | Not drawn: To mark. Step 9 |
| Practice answers, oldest first, until "Finished marking" is pressed in the book | Open: Q1, in step 9 |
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
| Seen and answered counts, each reply with its time | Not drawn: Notes to students. New replies are on Home, and open there (Q12) |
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
Every part goes to the class page's Class analysis tab, unless it says otherwise. **Design: class page** and **Not drawn: Reporting**. One class is its tab; anything comparing classes is Reporting (Q6).

| Feature | Goes to |
|---|---|
| Filters: unit, class, lesson, group and "Not [group]", remembered while you're signed in | Class analysis tab |
| Students as a CSV, print a report | Class analysis tab. Reporting has the Excel export |
| Tiles: lessons handed in, right first time, exit tickets right (and second chance), pieces of feedback, students to support | Class analysis tab |
| **Students to support** | Kept (Home) as a count, with the new rule (Q11). The list: Class analysis tab |
| Above expectations | Class analysis tab |
| Strengths and areas to improve, in a sentence; most common misconception; confident but wrong | Class analysis tab |
| Objectives across the class: every student against every objective, sorted by need, top 3 needing work | Class analysis tab. The colours are open ("The results colours") |
| Objectives by class, as a coloured table | Reporting (Q6) |
| Exit tickets and confidence | Class analysis tab |
| Remembering over time: the Do Now by how long ago it was taught | Class analysis tab. Dates a lesson as the Do Now does: from when it counts again, if it had been dismissed, and not at all until then (J, 1 Jan 2027) |
| Practice: green, yellow and red; how much was tried; who reached red | Class analysis tab |
| Independence and effort: answers revealed, help asked for, time, written working, extra practice | Class analysis tab |
| Misconceptions from multiple choice and hinge questions | Class analysis tab |
| Through the unit: a line for each class | Reporting (Q6) |
| **Classes compared** | Reporting (Q6) |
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
| "Build the record from earlier work" (Admin) | Retired (R4) |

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
| Lessons counted, why each counted, "Don't count it" | **Already open:** the Set work tab? What "Don't count it" does is above, "A lesson opened by mistake and dismissed" |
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
**Classes, students, codes, staff, permissions, settings, holidays, class rules and groups have their own full inventory,** with the questions for J: `INVENTORY_ADMIN.md` (step 6c, 2 Jan 2027).

| Feature | Goes to |
|---|---|
| **Lessons:** show or hide each lesson or unit, for which classes, drag to reorder, new lessons start hidden | Design: school admin, with a permission to grant it (Q8) |
| Other lessons, added by link | Retired (R2) |
| **Staff accounts:** add, remove, teacher, leader or school admin, whose classes are whose | Design: school admin. Names and school emails, no keys |
| **Permissions:** by role and by person, "a person's setting wins", locked by the company | Design: school admin |
| **Settings:** parent access, how practice is marked, percentages, leaving lessons, school hours | Design: school admin |
| **New: how long photos of work are kept.** Default: the end of the school year (J, 31 Dec 2026) | **Not built yet.** Design: school admin. It comes with the photos, in step 9 |
| Settings: emails to students (send from, sender name, replies, test) | Already decided: SucceedEd's own email |
| **School:** download everything as a zip, and what the company has changed | Design: school admin |
| **Health:** page versions, check for updates, problems grouped, clear them | Design: company console (Q9) |
| Health: load test | Retired (R3) |
| **Company, Schools:** list, add, rename, go inside, end or renew, defaults and locks | Design: company console (step 7) |

## Reached from the staff area, in `src/books.js`
Not a full inventory: see the top. Class lists and book codes now have one, in `INVENTORY_ADMIN.md`.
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
15. The staff menu on a phone. A "Menu" button is agreed and built; the canvas doesn't show it.
16. The staff sign-in page (the front door is step 7).
17. Search results, and the profile menu.
18. The older overdue line on the class card, and an opened reply on Home.
19. "Mark as taught", with its two choices, and the class card for a lesson done on paper.
20. "Add photos of your work (optional)", for students, and where the teacher sees them (step 9).
21. The end of a live lesson, with the exit ticket groups and Whole-class feedback (Q7).
