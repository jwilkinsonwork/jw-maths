# Step 5, part 4: Live screens and shared boards
Inventory, measurements, questions and plan, 28 Dec 2026. **J answered all 15 questions the same day,** and accepted every recommendation. The answers are in `platform/DECISIONS.md`, "J's answers to part 4's 15 questions".

This file is kept as it was put to J, for the examples, the inventory and the measurements. Where it and `DECISIONS.md` differ, `DECISIONS.md` is right.

- [1. Questions for J](#1-questions-for-j)
- [2. Measurements](#2-measurements)
- [3. Inventory](#3-inventory)
- [4. How it would work](#4-how-it-would-work)
- [5. The split](#5-the-split)

As with 3a to 3c, part 4 builds everything under the screens (page code, database rules, server requests, tests), with a plain test page. The finished screens come in step 6.

---

## 1. Questions for J

**The five that matter most**

1. **What should "near real time" mean?** 4 a second isn't clearly right, so this is yours. Both are equally smooth. Sending more often only shortens the delay.

   | | How far behind | Classes at once on one database | A school's year |
   |---|---|---|---|
   | 4 a second | about 0.4 s | 37 | about £230 |
   | **8 a second** | about 0.25 s | 30 | about £250 |
   | Today (notepad 8, opened student 20, board 16) | about 0.2 s | 2 | about £2,500 |

   *Example:* you write "3" on the board and say "this 3". At 4 a second it reaches the class nearly half a second later. At 8 it's about a quarter.
   **Recommendation: 8.** The writing being watched is one or two people for each class, so it's cheap. Everything else stays at 1.5 seconds.

2. **Thumbnails: play the scroll back, rather than dead reckoning?** You asked which looks better. Dead reckoning moves more smoothly than today's glide, but it goes to the wrong place too often:

   | Every 1.5 s | Goes past the right place, then comes back | Speed it moves at |
   |---|---|---|
   | Today's glide | never | 7 times the student's own |
   | Dead reckoning | 1 scroll in 5, by about 100 pixels | 4 times |
   | **Played back** | never | exactly the student's own |

   Students scroll in short bursts, so by the next update they've usually stopped. Prediction carries on past them. Playing back the real path costs 1% more data. It also keeps the page in step with the pen, which is already played back. With prediction, the page moves on while the pen is still finishing the line before.
   The catch: the thumbnail is about 1.7 seconds behind, instead of 1 on average.
   *Example:* a student scrolls to Q3 and writes. With dead reckoning you see Q3, with nothing on it, and the writing arrives after. Played back, you see the scroll, then the writing, as it happened.
   **Recommendation: play it back,** in thumbnails and when opened large. This changes your decision, so it needs your yes.

3. **Who controls the Smoothness settings?** Today any teacher can change ten numbers for the whole class. One class at today's fastest settings could slow every school on that database.
   **Recommendation: only you, in the company console.** Teachers and school admins get no speed controls. Limits: near real time from 4 to 10 a second, everything else from 1 to 3 seconds. You could set one school slower, for example one with poor wifi. The measured delay moves to the school admin's connection check.
   *Example:* a teacher says the pen is laggy. You look up that school's delay, rather than the teacher turning a dial that can't fix their wifi.

4. **Is a board everyone writes on "watched"?** Yes, but with a ceiling. Without one, 30 writers at 4 a second need 110 writes a second and send 0.9 MB a second to the class. That's 4 times the writes of everything else in the lesson put together.
   **Recommendation: up to 20 sends a second for the whole board, shared between whoever is writing at that moment.**
   - 1 or 2 students writing: near real time.
   - 10 writing: each sends twice a second.
   - All 30 writing: each sends every 1.5 seconds.
   - The teacher's own pen is always near real time, on top of the 20.
   - In "I do, you do", a student called up to the board is near real time too, because the class is watching them.

   *Example:* three students solve an equation together and see each other's writing in under half a second. If all 30 scribble at once, they see it about 1.7 seconds later, still smooth.

5. **Boards in the student's own book.** Today every board is filed in the book as a picture: the teacher's writing, theirs, and everyone else's if they wrote together. That clashes with "not saved by default" and "strokes, not images".
   **Recommendation:**
   - *The student's own writing* on a board, and what the teacher wrote on *their* board, are kept with their work, as strokes.
   - *The teacher's board* shows only if the teacher saved it.
   - *Other students' writing* never goes into someone's book.

   *Example:* "I do, you do" on expanding brackets. Student A keeps their own attempt and your correction on it. Your worked example is there only if you pressed Save.

**Smaller ones**

6. **What a saved board holds, and when you can save.** Recommendation:
   - It holds what the class saw: the teacher's writing, grids, tables and paper. If everyone wrote on it, it includes their writing, with no names. Boards for one student are never saved this way (question 5 covers them).
   - Save works while the board is open, and until midnight from the Live class. *Example:* you close it at 10:00 and remember at 3pm.
   - With two classes together, each gets its own copy, so deleting one leaves the other.
   - Any teacher of the class can save or delete. The school admin can't, unless they teach the class, because they can't open saved boards.
   - "End of the school year" is 31 August.
   - A student who moves class sees the new class's saved boards, and not the old ones.

7. **"Catching up" and "Not responding".** Today: 2 and 5 seconds without a word, from a page that says it's there every second. At one update every 1.5 seconds, 2 seconds would flicker.
   **Recommendation: 4 and 8 seconds,** and still 3 good updates to clear. *Example:* a wifi drop of 3 seconds shows nothing. Today it shows "catching up".

8. **"Live blocked" students and boards.** They can't receive a live board.
   **Recommendation:** in the student picker they're listed as "Live blocked" and can't be picked. On Live screens, their tile says "Live blocked" and opens their last saved work, as in 3a. If the board is saved, they see it in the lesson like anyone else.

9. **Who else can see a board while it's live.**
   **Recommendation:** a leader on a learning walk can look at any board open in that class, but not write, while shown as viewing. The school admin can run one, as with every control. *Example:* Ms Reed can see what you're writing, and you see "Ms Reed is viewing".

10. **Showing a student's name.** Hidden by default, as you decided.
    **Recommendation:** a "Show name" button on each piece of work, which goes back to hidden for the next piece and the next time. *Example:* you show Student A's name to praise their method, press Next, and the next piece has no name again. Also: today's label is "Pupil 1". The rest of the platform says "student", so I'd make it "Student 1".

11. **Retire the old fallback version of Live screens,** and the "Live drawing (new)" tick box. Both exist for when the live database can't be reached, and use Apps Script, which is going. "Live blocked" replaces them.
    **Recommendation: retire both.**

12. **Moving pictures in the lesson stand still in thumbnails,** and run when the student is opened large. Today some run in all 30 at once, which is part of why it's slow. (Explore, games and drawing already work this way.)
    **Recommendation: yes.**

13. **Tagging wrong answers with a misconception,** in the Grid's side panel. It belongs to To mark, which is rebuilt in step 9.
    **Recommendation: wait for step 9.** Until then the panel shows wrong answers grouped, without tags.

14. **Names of the two board modes.** Today's buttons say "I do, you do" and "Work together". You wrote "Collaborate".
    **Recommendation: keep today's "Work together".**

15. **The icon set: Lucide.** Free for commercial use (ISC, some icons MIT; we keep the licence text with the code). Over 2,000 icons in one style, and every one part 4 needs is there. The sample is on the page J has the link to. **Recommendation: yes.** Text labels until then.

---

## 2. Measurements
A made-up class of 30, everyone writing and scrolling without stopping, through today's real pen. Firebase's own library, on the emulator, counting every byte. **It's a worst case:** real students stop to think. Run it again with `npm run measure` in `platform/auth`. The other scripts are in `platform/auth/measure`.

**Writes and bandwidth, for one class**

| | Writes a second | Sent | Downloaded by the whole class |
|---|---|---|---|
| **Live screens, everyone every 1.5 s** | 20 | 12.5 KB/s | 13.6 KB/s |
| The same, one opened at 4 a second | 23 | 13.1 | 14.4 |
| The same, one opened at 8 a second | 26 | 13.6 | 15.0 |
| Everyone 4 times a second | 111 | 30.7 | 36.9 |
| **The teacher's board to 30 students**, 4 a second | 4 | 1.1 | 31.0 |
| 8 a second | 7 | 1.6 | 47.0 |
| 16 a second | 11 | 2.6 | 75.1 |
| **One notepad, teacher and student both writing**, 4 a second | 7 | 2.0 | 2.4 |
| 8 a second | 13 | 3.1 | 3.8 |
| **A board all 30 write on**, every 1.5 s | 20 | 12.4 | 378 |
| 4 a second | 110 | 30.4 | 908 |
| Today's speeds: Live screens | 391 | 126.7 | 167 |
| Today's speeds: a board all 30 write on | 445 | 134.2 | 4,622 |

- **The time on each point adds 20%:** 68 bytes a second for each writer. Worth it, because nothing has to be guessed.
- **Sending each stroke once** is the biggest saving. Today a stroke is sent as it's drawn, then again when it's finished.

**Classes for each database.** Google's limits for one database are about [1,000 writes a second and 64 MB a minute](https://firebase.google.com/docs/database/usage/limits). Writes run out first every time.

| | Writes a second | Classes at once |
|---|---|---|
| Thumbnails only | 20 | 50 |
| Plus one student open and the teacher's board, 4 a second | 27 | **37** |
| Plus the same, 8 a second | 32 | **30** |
| Today's speeds | 391 | 2 |

- Check-ins and answers take a little more: allow about 32 and 27. (A sum, not measured. Step 8's load test will measure it.)
- 30 classes for a school, 3 lessons a week each, is about 4 live at once. So one database does for roughly 6 to 8 schools, even with everyone writing nonstop. More databases can be added.

**Downloads for one school's year,** at [$1 for each GB](https://firebase.google.com/pricing)

| | GB | About |
|---|---|---|
| 4 a second | 287 | £230 |
| 8 a second | 315 | £252 |
| 4 a second, with no ceiling on a shared board | 566 | £453 |
| Today's speeds | 3,131 | £2,505 |

- *Measured again once 4a was built,* one notepad with the teacher and student both writing, 8 a second: 12.6 writes a second and 4.4 KB a second downloaded, against 12.5 and 3.7 here. That's under £1 more a year for each school.
- *Measured again once 4b was built,* everyone writing: 20 writes a second and 16.5 KB a second downloaded, against 20 and 13.6 here. With one opened large, 27 and 18.8, against 26 and 15.0. That's about £7 more a year for each school, and 29 classes at once for each database instead of 30.
- *New in 4b:* when nobody is doing anything, each page still says "still here" every 1.5 seconds: 20 small writes a second and 5.9 KB a second for the class. That's about £12 a year for each school if classes are quiet for half of the time. It wasn't in the figures here.
- *Measured again once 4c was built,* with the board code itself on 31 pages:

  | A shared board | Writes a second | Downloaded by the whole class |
  |---|---|---|
  | The teacher writing, 30 watching | 27 | 55.7 KB/s |
  | "I do, you do", all writing, one student's opened | 34 | 35.5 |
  | "Work together", all 30 writing, and the teacher | 31 | 429 |
  | "Work together", 5 writing, and the teacher | 43 | 211 |
  | Nobody writing | 20 | 8.2 |

  - The students stay within their 20 a second. The teacher's pen (about 8) and "still here" from each student who isn't writing (up to 20) come on top, and weren't in the figures here.
  - **That's about £46 more a year for each school,** which makes the total about £320 instead of £252: £11 for the teacher's board, £21 for a board everyone writes on (the teacher is now counted too), and £14 for quiet times.
  - **About 22 classes at once for each database,** if every one of them had a few students writing together on a board. That's when a lesson needs the most writes: 43 a second with 5 writing, and about 46 with 3 (a sum, not measured). 29 is still right for Live screens. If a teacher's page kept Live screens going behind an open board it would be 18, so the page closes them while a board is up.
- *Assumed:* 30 classes, 3 live lessons a week, 39 weeks. In each lesson: Live screens open for 25 minutes, one student open for 10, the teacher's board 15, one notepad 10, a board everyone writes on 5. Everyone writing half of that time. £0.80 to the dollar. Check-ins and Google's free allowance aren't counted.
- **The shared board is £159 of it,** from only 5 minutes a lesson. Few classes will have all 30 writing in every lesson, so the real figure should be lower.
- Change any assumption in `measure/sums.js`.

**The school's network, for one class.** Live screens 0.14 Mbit/s. The teacher's board 0.3 at 4 a second, 0.5 at 8. A board all 30 write on 3.3, against 9 with no ceiling and 44 at today's speeds. Uploads from the school are far smaller. None of the new figures should trouble a school connection.

**The teacher's computer, 30 thumbnails.** Today's own Live screens, on a real lesson page, against the same 30 drawn the new way. The browser was slowed to stand in for a Chromebook.

| | Full speed | 4 times slower | 6 times slower |
|---|---|---|---|
| Today's | 4 frames a second | 1 | 1 |
| **The new way** | 60 | 46 to 53 | 28 to 38 |

- Above about 30 looks smooth.
- **What makes the difference:** only the screens in view are drawn, at the size they're shown. Only the new part of each line is added. The lesson behind is a still copy (question 12).
- *Once 4b was built:* working out what to draw for 30 students takes about 0.14 ms of each frame, out of the 16 there are. (On this machine. Drawing it is the lesson pages' part, and is what the sample measured.)
- **Tried on a school Chromebook** (J, 28 Dec 2026): 60 frames a second for 10 seconds, the most its screen can show. J didn't say which model. The figures above come from a machine with no graphics card, which makes them worse than a real computer's.

**Saved boards.** 15 minutes of board with the pen moving half the time is 804 strokes, 53 KB. If every lesson of the year were saved, that's **186 MB a school**: under 10p a year. Storage doesn't limit anything.

**Checked: 3c's marking isn't near real time.** A teacher's marking is sent whole, at most 2.5 times a second, and only when a stroke is finished. A student's notepad is sent whole, 1.8 seconds after they stop. Part 4 brings both in line (4a, below).

---

## 3. Inventory
Every feature of today's version that I found in `src/lesson.html` and `Code.gs`.
**Kept** means it works as today. **Q** is a question above. **Retire** needs J's yes. Emojis become approved icons, or text until then.

### Live screens
| Today | Then |
|---|---|
| Opened from the Live class | Kept |
| "Connecting" bar: finding who's in, loading n of m, connected | Kept |
| Class picker, with All | Kept, and more than one class can be picked (part 1) |
| Students sorted by name; new ones appear, leavers go; messages when there's nobody | Kept |
| Tiles view and Grid view, remembered | Kept |
| 1, 2 or 3 screens in a row, remembered | Kept |
| Bring class | Kept (3b) |
| Lock all screens, with its timer and "n left unlocked" | Kept (3b) |
| Padlock on each tile, to lock or unlock one student | Kept. Built in 3b; this is its button |
| Smoothness panel: 10 numbers, measured delay, back to defaults | **Q3** |
| Close, Esc, and the note at the bottom | Kept |
| **Each tile:** name; On the lesson, Idle, Not on the lesson, Not connected, Left the lesson | Kept, with 3a's statuses, and "Live blocked" (**Q8**) |
| Help mark and lock mark on a tile | Kept |
| The student's real lesson: section, answers, typing, checked answers, scroll position | Kept, every 1.5 s |
| Their open notepad, its settings and pictures, and the teacher's marking on it | Kept |
| Their own Whiteboard tab, with the line being drawn | Kept: every 1.5 s, near real time when opened large |
| Heavy parts (Explore, games, drawing) redrawn only when they move to them | Kept, and widened to any moving picture (**Q12**) |
| **Opened large:** click a tile; All students; previous and next, and the arrow keys | Kept |
| Side list of students with statuses and locks | Kept |
| Banner when they're away or not connected | Kept |
| Lock this screen | Kept |
| Show on board | Kept, with the name choice (**Q10**) |
| The opened student sends faster | Kept, at near real time (**Q1**) |
| Pen buffer: strokes played back slightly behind | Kept, with a time on every point |
| Scroll glide | **Q2** |
| Catching up, Not responding, and 3 good updates to recover | Kept, new times (**Q7**) |
| The student is told their teacher can see their screen | Kept |
| Screens sent only while a teacher has Live screens open | Kept |
| The old version, for when the live database can't be reached | **Retire, Q11** |

### Grid view
| Today | Then |
|---|---|
| A row for each student, a column for each question, by section | Kept |
| Colours: right first time, right after a wrong try, still wrong, waiting for marking, answered, not tried, on it now; the number of wrong tries | Kept |
| Sort by name, most red, furthest behind | Kept |
| Bottom row: % right of those who tried; red and "Reteach?" at 40% still wrong, with 3 or more tried | Kept |
| Click a name to open their screen | Kept |
| Click a question: the question, bars, who's still wrong, the wrong answers grouped | Kept |
| Show on board; Send everyone to this question | Kept |
| Tagging a wrong answer with a misconception | **Q13** |
| "Older page: ask them to refresh" | Kept |

### Students' work on the board (projector only)
| Today | Then |
|---|---|
| Opened from a question in the Grid, or from the student opened large | Kept |
| No names: "Pupil 1", "Pupil 2", in a shuffled order | Kept, hidden by default. Showing a name is new, and the label is a question (**Q10**) |
| One piece; Right next to wrong; Wrong answers | Kept |
| Previous and next, and the arrow keys | Kept |
| Shuffle: both right, right and wrong, both wrong | Kept |
| The question above, or on each piece when the numbers differ | Kept |
| Red and blue pens, highlighter, no pen, undo, clear; ink goes when the work changes | Kept |
| Choose work: Still wrong, Waiting for marking, Right; A and B; which have working | Kept |
| Close, Esc | Kept |

### Class answers (the We do tally)
| Today | Then |
|---|---|
| Live grouped answers, class picker, Start fresh, Show the answer, Not answered yet | Kept. The answers already arrive live (3a) |
| Show names | Kept, off by default |
| A student's working on the board: previous, next, Reveal who, Hide name, Write on it, "changed after sending" | Kept |

### Votes on a multiple-choice question ("Tally the answers")
Missing from this inventory when it was put to J, 28 Dec 2026. Added while building 4d.

| Today | Then |
|---|---|
| Votes in: how many have answered; Live from class; class picker; Start fresh | Kept. The votes already arrive live (3a) |
| Lock the answers, and unlock | Kept (3b) |
| Hide the counts | Kept |
| Who chose each answer | Kept |
| Counting by hand: click a row, A to D keys, one fewer, Reset | Kept |
| Show the verdict: Move on at 75% or more, otherwise Reteach; the two most common wrong answers and why; the teacher note; the answer shows on students' pages | Kept |

### Notepads wall, and a student's notepad
| Today | Then |
|---|---|
| Each student's latest notepad, for the picked class; count and time | Kept, every 1.5 s instead of every 5 |
| Label, how long ago, highlighted if it's under 20 seconds; up to 60 | Kept |
| Removed writing shown faded, with a count | Kept |
| Click to open one and write on it | Kept |
| **Open notepad:** green pens, write words, ✓, ½ and ✗ stamps, rubber, scroll, undo, more paper | Kept (3c). Near real time both ways, as decided |
| Show or hide removed writing | Kept |
| "Live on their screen"; Finished; Close | Kept (3c) |
| All written work as one document, to print, with "Mark this page" | Kept. The screen is step 6 |
| The student's message that their teacher is writing, or has marked, with Open | Kept (3c) |

### Shared boards: starting one
| Today | Then |
|---|---|
| Shared board button in the Live class; "Back to the board (n)" | Kept |
| From a student's details: a 1-to-1 board over their screen, or add them to the open board | Kept |
| Whiteboard button on I do and We do slides: the whole class, with the slide behind | Kept. Which class follows the "3 or more" rule |
| Choose I do, you do or Work together | Kept (**Q14**) |
| Choose students: class, select all, none; only those connected; "Start the board with n students" | Kept (**Q8**) |
| Add students later; late joiners added by themselves on a whole-class board, unless taken off | Kept |
| Asks before closing an open board to start another | Kept |
| The teacher's page comes back to the open board after a refresh | Kept |
| A student is on one board at a time: the newest | Kept |

### Shared boards: the teacher
| Today | Then |
|---|---|
| Pen, 6 colours, Fine, Medium, Thick, Marker | Kept |
| Rubber: own writing only, only what's under it | Kept |
| Move, resize, edit or delete a grid or table | Kept |
| Undo (50 steps); Clear my writing | Kept |
| Coordinate grid: ready-made sizes, or own from, to, lines, numbers and labels, with its checks | Kept |
| Square dots, isometric dots, table (up to 12 by 10, heading row) | Kept |
| Paper: plain, lined, squared, square dots, isometric dots | Kept |
| Hide (it stays open for students); Close for everyone, which asks first | Kept |
| My board; each student's board in a side panel: writing now, has written, nothing yet, closed it | Kept, every 1.5 s |
| See all boards | Kept |
| **Look at one student's board,** previous and next; near real time while it's open | Kept |
| Write on only their board, or on everyone's | Kept |
| Clear a student's writing, which asks first | Kept |
| **Call a student to the board; send them back** | Kept. While they're there, the class is watching them, so near real time |
| **Take a student off the board,** which asks first | Kept |
| Switch between the two modes part-way | Kept |
| Messages: live on n screens; can't reach the live server; the board has ended | Kept |
| "This board is full" | Kept. The new format fits about 3 times as much in the same space |
| Catching-up markers on students' boards | Kept, new times (**Q7**) |
| "Live drawing (new)" tick box | **Retire, Q11** |
| Save this board; always save; delete | **New** (J's decision), with **Q6** |

### Shared boards: the student
| Today | Then |
|---|---|
| The board opens over the lesson by itself, with today's four titles and what each says | Kept |
| Pen, rubber, undo, clear, 6 colours, 4 sizes | Kept |
| Close, then "Your teacher's board is open", with Open it | Kept |
| Their writing is still there after a refresh, and while they're called up | Kept |
| "Your teacher's board isn't updating" | Kept (**Q7**) |
| A picture of the last 8 boards in their book, every 45 seconds and at the end | **Q5** |

---

## 4. How it would work
- **A page of writing is a list that's only added to.** Each send is one write, holding everything since the last: where, how thick, and when, for every point. Nothing is sent twice.
- **Joining late or coming back.** Each page and board is kept as it is now, plus what's been added since. Anyone who opens it reads both, so they get the whole board and then carry on live. A student's own page is on their computer and in their saved work. When they're back, it sends what the teacher missed.
- **Near real time is switched on by who's looking.** A teacher's page says "I have this student open", and only that student's page speeds up. It goes back to 1.5 seconds when it's closed, or if the teacher's page goes.
- **Speeds come from the server** when a page joins, so they can be changed without changing a page.
- **Boards use ids, never names.**

**Who can do what,** enforced by the database's rules, inside one school, one class and one day:

| | The student | Others on the board | Class's teachers | Leader, shown as viewing | Everyone else |
|---|---|---|---|---|---|
| A student's screen and notepad | write their own | no | look; write marking only | look | no |
| The teacher's board | look, if they're on it | look | write | look (Q9) | no |
| A student's own board | write their own | only when working together, or called up | look; write their own layer on it | look (Q9) | no |
| Who's on it, the mode, called up | look | look | write | look | no |
| A saved board | this class's students look | | look, save, delete | **no** | **no, nor the school admin** |

**Tests that must pass,** as well as every feature above against today's page:
- A student can't write on another student's page, on the teacher's board, or on a board they aren't on. They can't read a board they aren't on, or another student's own board.
- A student taken off a board, or sent back from it, can't write on it from that moment.
- A leader can't write anywhere, and can't open a saved board, by the live database or by asking the server. Nor can the school admin.
- Nothing crosses to another class or another school.
- A student joins part-way, and gets the whole board. A student drops for 30 seconds, and comes back to the whole board, with nothing they wrote lost or doubled. The same for the teacher.
- Playback: points come out in order, at the speed they were written, on uneven wifi.
- Deleting a student takes their writing off saved boards.
- Saved boards: present and absent students of the class see it; a student in another class doesn't; it goes on 31 August; delete removes the file as well.
- 3a's and 3c's tests still pass once notepads use the new format.

---

## 5. The split
Four pull requests, each tested before the next. Each waits for J's OK.

| | What | Needs answers to |
|---|---|---|
| **4a. Pen strokes** | The stroke format, playback, two speeds, speeds from the server. Notepads near real time both ways, replacing how 3a and 3c send them. Late joining and reconnecting for notepads. The rules and their tests | 1, 3 |
| **4b. Live screens** | Screens at 1.5 s, one opened large, scrolling, the markers, the Grid, the notepads wall, single lock, "Live blocked", leaders viewing | 2, 7, 8, 11, 12, 13 |
| **4c. Shared boards** | Both modes, all the tools, 1-to-1, calling up, sending back, taking off, late joiners, the ceiling on a shared board | 4, 8, 9, 14 |
| **4d. Saved boards and showing work** | Saving, deleting, 31 August, who can open them; the student's own writing kept with their work; showing work with the name choice | 5, 6, 10 |

4a comes first because everything else uses it. Question 15 (icons) holds nothing up: text labels until then.
