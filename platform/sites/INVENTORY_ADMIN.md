# Inventory: today's school admin work (step 6c)

Written before step 6c was built (2 Jan 2027). It lists every feature of today's system for classes, students, codes, staff, permissions, settings, holidays, class rules and groups. Nothing is dropped silently. `INVENTORY.md` lists the rest of the staff area.

**What was read:** in `src/live/Code.gs`, every function J named and what they call; the screens that use them, in `src/staff.js` (Students, Settings, Staff and Permissions), `src/books.js` (Class lists and Codes) and `src/outstanding.js` (class rules and holidays).

**What each mark means**
- **Kept:** works as today. *Built* means its server code is done in this step.
- **Agreed change:** it changes, and J has already decided how. The date says when.
- **S1, S2…:** changed. A question for J, below.
- **T1, T2…:** proposed for retirement. Only with J's agreement.
- **Retired:** already agreed.

**Who, today**
- **Owner:** the school admin. This is J's teacher key, or an account with the role "admin". The company counts as owner while it's inside a school for support.
- **Leader:** looks at every class and changes nothing, unless they're given a permission.
- **Teacher:** the one or more classes that are theirs.
- **Student permission:** "Manage students and sign-in codes" (`students`). A teacher with it can use it in their own classes, a leader in every class.

---

## Questions for J
Each one has a recommendation. Nothing in this section is built.

### Classes and students
| | Today | Recommended |
|---|---|---|
| **S1. Saving a class list** | One box holds every class. Save replaces the whole list, so two people saving at once can undo each other | Add, move, rename and take out one student at a time, each saved straight away. Pasting a list of names into a class stays |
| **S2. Taking a student off a list** | They can't sign in any more, and their work is kept. Nothing says whether they've left | Two actions. **"Take out of this class"**: the class's teacher with the permission, or the admin. **"Left the school"**: the admin only. It ends their sign-in, and it can be undone. A student in no class can still sign in, and the admin sees a list of them |
| **S3. Two students with the same name** | In one class they become one student. A new name is joined by itself to a student of that name in the same year or the year below, if only one fits. If more than one fits, it asks | Always ask: "Is this the same student as the one in 7X2?" Two students in one class can have the same name, with a warning |
| **S4. Adding a student who's already in the school** | A teacher with the permission can type any name, and it can be joined to a student they've never taught. On the new platform that would open the student's whole book to them | A teacher can add new students, and students from their own classes. Anyone else's are added by the admin, or by a leader with the permission |
| **S5. Deleting a class** | The list goes. The books stay | **"Close this class"**: it leaves everyone's lists, and its history stays. Only a class with no work in it can be deleted |
| **S6. A new school year** | You type the new lists, and students are matched by name | The admin gets next year's classes ready in the summer, by copying this year's or from a CSV, and they start on 1 September. It needs its own plan. It has to be built before the first September with real data |

### Codes
| | Today | Recommended |
|---|---|---|
| **S7. Typing your own code for a student** | You can type one (4 to 20 letters, numbers and dashes), or leave it blank for a made-up one | Made-up codes only. A code alone now signs a student in, so a short or guessable one isn't safe. Codes are also shared by every school, so a typed one could be refused because another school has it. **Codes students already have keep working** |
| **S8. Words on the printed slips** | "My maths book code" | "My sign-in code", because the platform isn't only maths |

### Staff
| | Today | Recommended |
|---|---|---|
| **S9. Staff usernames and keys** | Each person has a username and a key. The admin sets a temporary key, and they choose their own when they first sign in. They can change it, or reset it with a 6-digit code by email | **All of it goes at switch-over.** Staff sign in with their school's Google or Microsoft account (agreed 21 Dec 2026), and the school resets forgotten passwords. The admin gets **"Reset sign-in"**, for someone whose school account has changed (also agreed 21 Dec 2026) |
| **S10. Removing someone** | Their account is deleted, and their classes go to the owner | **Switch off,** not delete. They're signed out at once, their name stays on what they marked, and they can be switched back on. Any class left with no teacher is shown to the admin |
| **S11. Two safeguards for admins** | The owner can't be removed. Other admins can | There's always at least one active admin, and nobody can change their own role or switch themselves off |
| **S12. A teacher who becomes a leader or an admin** | They lose their classes. A leader can't change anything in a class | They keep their classes. In those, they can do what any of its teachers can. In other classes, a leader still only looks |

### Settings, deadlines and groups
| | Today | Recommended |
|---|---|---|
| **S13. Deadlines that have already passed** | Adding a holiday, or changing a class to "no due dates", also moves or removes *automatic* deadlines that have passed. Dates a teacher chose never move | Only deadlines still to come change. Passed ones stay. The admin is told how many will move before saving |
| **S14. Teachers' own groups** ("Another group", such as a table or a set) | Free text, up to 8 for each student, in the same place as PP and SEND | Keep them, separate from PP, SEND, EAL, HA and Rest breaks. A class's teachers make them for that class, and the page says not to put anything sensitive in them. **Old ones aren't brought over,** because some may be sensitive. The import report says how many there were, not what they said |
| **S15. Names for the two group permissions, and the school's switch** | One permission | "See student groups", "Change student groups", and the switch "Use PP, SEND and EAL groups" |

---

## Proposed for retirement
| | Feature | Why |
|---|---|---|
| **T1** | Days until a book question opens (`bqDays`) | Book questions were retired on 21 Dec 2026. Nothing uses it |
| **T2** | The public list of classes and names that students pick from to sign in | The code alone signs a student in (agreed 21 Dec 2026), so no names need to be public |
| **T3** | "Copy my name-picker lists" | It copies the lists that a lesson's name picker keeps in this browser. Every class list is on the server now, so there's nothing to copy |
| **T4** | The limits of 80 staff accounts and 40 holidays | They came from the Google Sheet. A large school has more than 80 staff |

---

## Classes and students
| Feature today | Who | Mark | Where it's decided, and what the new platform has |
|---|---|---|---|
| Add a class, with its name | Owner, and staff with the permission | Kept | A new one also needs a subject and a year. Key stage, exam board, tier and science route can be added (agreed 27 Dec 2026). The database has them |
| A class a teacher adds becomes theirs | Teacher with the permission | Kept | |
| A teacher can't add a class that's already somebody else's | Teacher | Kept | The same name is allowed in another subject (agreed 27 Dec 2026) |
| Class names in capitals, up to 12 characters | | Kept | The database allows longer names, if J wants them |
| The whole list saved at once | Owner, and staff with the permission | **S1** | |
| Paste or type names, one to a line | The same | Kept | |
| Names turned into "Surname, First". A name typed with a comma stays as typed. Up to 40 characters, accents kept | | Kept | A student's name is one field (agreed 21 Dec 2026) |
| Two people with one name in a class become one | | **S3** | Every student has a permanent ID, so two can share a name |
| Permanent Student ID for each new student | | Kept | Agreed 21 Dec 2026 |
| A new name joined to a student from the same year or the year below | | **S3** | |
| "Not the same student", and choosing between several | Whoever saved the list | **S3** | |
| Take a name off: no more sign-in, work kept | Owner, and staff with the permission | **S2** | The database has a leaving date. Their book stays readable, and past results keep them (agreed 21 Dec 2026) |
| Delete a class | The same | **S5** | |
| Correct a name. Code, ID and work are kept | Staff with the permission for that class | Kept | |
| Move to another class. Code, ID and work are kept | Staff with the permission for both classes | Kept | A student can now also be in several classes (agreed 27 Dec 2026), so "Move" and "Add to another class" are separate. Who can add whom is **S4** |
| The history of which classes a student was in | | Kept | In the database |
| Copy my name-picker lists | Owner | **T3** | |
| Class names and students' names sent to the sign-in page | Anyone | **T2** | |
| *New:* lists from a CSV file, with the school system's own ID | | Agreed change | 30 Dec 2026. *Assumption:* the admin only |
| *New:* next year's classes | | **S6** | Classes have a school year, which starts on 1 September (agreed 21 Dec 2026) |

## Student codes and parent codes
| Feature today | Who | Mark | Where it's decided, and what the new platform has |
|---|---|---|---|
| A made-up code for each new student: 10 letters and digits, without i, l, o, 0 and 1 | | Kept | A code is unique across every school (agreed 21 Dec 2026) |
| See a class's codes | Owner, and staff with the permission | Kept | Agreed 21 Dec 2026. Nobody else can |
| Type a code for a student | The same | **S7** | |
| A new made-up code for one student. The old one stops at once | The same | Kept | It also signs them out everywhere (agreed 21 Dec 2026). The database does this |
| New codes for a whole class, pressed twice to confirm | The same | Kept | |
| Print slips to cut out: name, class and code | The same | Kept | The words are **S8** |
| "May be shared" | *New* | Agreed change | 21 Dec 2026: shown to staff who manage codes, when a code is used on more than 8 devices in a day |
| Parent codes: make one for every student without one | The same | Kept | |
| A new parent code for one student | Code.gs can do it, but no button does | Kept | It signs that child's parents out everywhere (agreed 21 and 30 Dec 2026) |
| A student's email, typed or pasted for a whole class. Names that don't match are listed | Owner, and the class's own teacher | Kept | Agreed 21 Dec 2026 |
| "Forgot my code": 6 digits to their email, 15 minutes, 5 tries | Student | Kept | Needed before switch-over, from SucceedEd's own email (agreed 21 Dec 2026). **Not in this step:** it waits for that email address, which waits for the product name |

## Staff accounts
| Feature today | Who | Mark | Where it's decided, and what the new platform has |
|---|---|---|---|
| Add someone: name, email, role | Owner | Kept | Agreed 21 Dec 2026. Without an email they can't sign in yet, and the list will say so |
| Username and key | Owner | **S9** | |
| A temporary key, and "choose your own" at the first sign-in | Owner, then them | **S9** | |
| Change my own key | Any staff | **S9** | |
| Forgotten key: a code by email | Any staff | **S9** | |
| Roles: teacher, leader, school admin | Owner | Kept | Agreed 16 Dec 2026. The company adds a school's first admin (21 Dec 2026) |
| Remove someone. Their key stops at once | Owner | **S10** | The database has a switch for it, and it signs them out |
| The owner can't be removed | | **S11** | |
| Changing a teacher to another role takes their classes away | | **S12** | |
| "Whose classes": one teacher for each class | Owner | Agreed change | A class can have more than one teacher (21 Dec 2026). Still the admin only |
| A class with nobody's name on it is the owner's | | Agreed change | The admin can already do everything in every class, so nobody has to be put on it |
| Up to 80 accounts | | **T4** | |
| *New:* "Reset sign-in" | | Agreed change | 21 Dec 2026. Part of **S9** |
| *New:* sign-in attempts with names, and "may be shared" accounts | | Agreed change | 21 Dec 2026: the admin sees them |

## Permissions
| Feature today | Who | Mark | Where it's decided, and what the new platform has |
|---|---|---|---|
| Give a permission to all teachers or all leaders | Owner | Kept. *Built* | Agreed 16 Dec 2026 |
| Give or take one for one person, or "As their role". The person's own setting wins | Owner | Kept. *Built* | Agreed 16 Dec 2026 |
| It can't be given where the company has locked the setting | | Kept. *Built* | Agreed 16 Dec 2026 |
| The admin always has every one | | Kept. *Built* | Agreed 21 Dec 2026 |
| A teacher's permission only covers their own classes | | Kept | Agreed 21 and 23 Dec 2026 |
| "Manage students and sign-in codes" | | Kept | It comes with the class lists, after S1 to S7. J's school has it on for teachers, and new schools have it off, as today |
| "Mind the Gap thresholds", for their own classes | | Kept. *Built* | On for teachers at J's school, as today |
| "Practice marking mode" and "Working (effort) threshold" | | Kept | Today you can give them, but there's nowhere for a leader or teacher to use them. They come with the practice rebuild in step 9. The import keeps what the school has chosen |
| Already on the new platform: hand in for a student, bring back a copy, change what counts as complete | | Agreed change. *Built* | 21 and 23 Dec 2026 |
| *Later:* student groups (**S15**), the Lessons screen (name still open), arranging cover | | Agreed change | 30 Dec 2026. Each comes with its feature |

## School settings
| Feature today | Who | Mark | Where it's decided, and what the new platform has |
|---|---|---|---|
| Parent access on or off. Off unless it's turned on, with the warning "Only turn this on once your school has agreed" | Owner | Kept. *Built* | Agreed 16 and 21 Dec 2026. Turning it off stops every parent at their next click |
| School hours, Monday to Friday, or "No school". 8:30 to 15:30 unless changed | Owner | Kept. *Built* | Agreed 16 Dec 2026 |
| Leaving lessons (`offtab`), with the warning about the school's data protection officer | Owner | Kept | Built in step 5 |
| Practice marking mode (`pmark`): the page checks the answer, or students mark their own | Owner | Kept | Step 9 rebuilds practice, and the setting comes with it. The import keeps the school's choice |
| Mind the Gap: right first time (`gapF`) | Owner, and staff with the permission for their classes | Kept | Built in step 4 |
| Mind the Gap: answered (`gapD`) | The same | Retired | 25 Dec 2026 |
| Working (effort) threshold, 20% (`effort`) | Owner | Kept | Nothing on today's pages uses it yet. It comes with step 9's effort flag |
| Days until a book question opens (`bqDays`) | Owner | **T1** | |
| Blank means "use the company's" | Owner | Kept | Built in step 4 |
| Company defaults, and locked settings shown as locked | Company | Kept | The server already obeys them. J changes them in the company console (step 7) |
| Emails to students: sender, replies, test | Owner | Agreed change | SucceedEd's own email |
| *Already agreed for this screen:* the learning walk, completion numbers, how long photos are kept (step 9), and the PP, SEND and EAL switch | | Agreed change | 23 to 31 Dec 2026 |

## Holidays
| Feature today | Who | Mark | Where it's decided, and what the new platform has |
|---|---|---|---|
| A list of holidays: name, first day, last day. One day if there's no last day | Owner | Kept | Moves to the admin's Settings (agreed 30 Dec 2026). Changing it waits for **S13** |
| Automatic deadlines skip them | | **S13** | Built |
| Dates a teacher sets skip them, and don't move afterwards | | Kept | Built |
| Nothing counts as "in school" on a holiday | | Kept | Built |
| Up to 40 | | **T4** | |

## A class's rules, and levels
| Feature today | Who | Mark | Where it's decided, and what the new platform has |
|---|---|---|---|
| The class's level: not set, Bronze, Silver or Gold. Students without their own use it | Owner, and the class's teacher | Kept. *Built* | Agreed 16 and 21 Dec 2026. On the new platform they're Not set, Emerging, Expected and Exceeding (25 Dec 2026) |
| A student's own level, for one, several or all, or back to the class's | The same | Kept. *Built* | One for each subject (agreed 27 Dec 2026) |
| Deadlines: 8am the next Monday, or none | The same | Kept | The server obeys it. Changing it waits for **S13** |
| "Mostly wrong below" (`thr`) | The same | Agreed change | It's now the pass mark, off at new schools and 60% at J's (23 Dec 2026). Built |
| Auto-set after some days (`ask`) | The same | Retired | 21 Dec 2026 |
| Do Now: the usual kind, and what counts as a class mistake | The same | Kept | Built in step 4 |
| Relearn's harder last question | The same | Kept | Step 9 |
| A student's Mind the Gap level | The same | Kept | Built in step 4 |
| *New:* "Use for my other classes" | | Agreed change | 30 Dec 2026. It comes with the class page |

## Groups
| Feature today | Who | Mark | Where it's decided, and what the new platform has |
|---|---|---|---|
| PP, SEND, EAL, HA and Rest breaks for each student | Owner and the class's teacher change them. Leaders see them | Agreed change | 30 Dec 2026: teachers see their own classes' groups. Changing them is for the admin and staff who are given it. Leaders see them only if they're given it. SEND has a status |
| The school's switch for PP, SEND and EAL | *New* | Agreed change | 30 Dec 2026: off until the admin turns it on. Its name is **S15** |
| The import skips PP, SEND and EAL while the switch is off | *New* | Agreed change | 30 Dec 2026. **Not built yet:** it comes with the switch |
| "Another group" | Owner and the class's teacher | **S14** | |
| Rest breaks pauses a unit test | | Kept | Built in step 4 |

## School data
Not in the list J gave for this step. They're here so nothing is lost.

| Feature today | Who | Mark | Where |
|---|---|---|---|
| Download everything as a zip | Owner | Kept | With "export or delete one student's data" (agreed 30 Dec 2026) |
| What the company has changed in the school | Owner | Kept | Agreed 16 Dec 2026. The database already keeps it |
| The Lessons screen | Owner | Agreed change | Its own part, with its permission (30 Dec 2026) |
| Cover, and the set-up checklist | *New* | Agreed change | 30 Dec 2026. After classes, staff and codes, because they use them |
