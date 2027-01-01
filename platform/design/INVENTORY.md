# Inventory: the look of today's screens

Written before the design system was built (step 6a, 30 Dec 2026). It lists every colour, font and repeated part of today's screens, and where each one goes. Nothing is dropped silently.

**What was read**
- `src/home.js`, `src/staff.js`, `src/analysis.js`, `src/outstanding.js`. Most of their styles aren't in those files: they're in `src/build_home.py`, so that was read too.
- `src/lesson.html`: everything around the lesson content.
- `src/books.js` and `src/pad.js`: not on J's list, but "My book" and the marking windows are drawn there. They're covered briefly.

**What each mark means**
- **Kept:** it has a place in the design system. It takes the new colours and font J agreed on 29–30 Dec 2026, so "kept" doesn't mean "looks the same".
- **Changed (Q1, Q2…):** a question J has answered, below. Only Q4 is still open.
- **Retired (R1, R2…):** agreed by J, below.
- **Stays with the lessons:** lesson content, not part of the design system.

This is about how things look. Step 6 still lists every *feature* of today's screens before it builds any.

## Changed: J's answers (30 Dec 2026)
| | Today | J's answer | Built |
|---|---|---|---|
| **Q1. "✗ Not yet", error messages and delete** | Red | One small red, #B4233C (dark #FF8C99), only for "✗ Not yet" marks, error messages and delete confirmations. Always with the sign and the words. Never a fill or a large area | `problem`, `not-yet`. A button that opens "Are you sure?" is plain; the one that deletes is red |
| **Q2. Status colours used for something else on the canvas** | The streak was drawn in the overdue amber, "Lesson missed" in blue, "Asked for help" in the live mint | Streak: the "extra" purple. "Lesson missed": the missed amber. "Asked for help": the info blue | `ds-days`, `ds-iconbox--missed`, `ds-btn--missed`, `ds-chip--help` |
| **Q3. "Done" and "live now" in dark mode** | (New.) #6FD3A8 and #4BE3B0 were nearly the same | Dark "done" became #5AAA87, then #66BC97 the same day, so it also passes under every reading overlay. Light "done" became #197354 for the same reason | `done` |
| **Q4. Results shown in red, amber and green** | Objectives (Needs work, Improving, Developing, Secure); percentages in the department tables; the top edge of number tiles; whole-class feedback groups; Mind the Gap's three levels in three teal shades; unit test questions edged blue, gold and red by difficulty; chart colours | **OPEN.** One small set of their own, agreed with J when Class analysis is designed | Nothing |
| **Q5. Locked screens and "On another tab"** | Both red | Locked: the button colour. "On another tab": an amber tint | `ds-chip--locked`, `ds-chip--away`. The tiles themselves are built with Live class |
| **Q6. When a timer runs out, and the lesson clock when you're behind** | The lesson timer goes red, a unit test's clock goes amber. Behind is red, ahead is green | Amber for time's up and behind. Ahead and on time stay plain | `ds-timer--over`, `ds-timer--behind` |
| **Q7. Handwriting fonts in lessons** | Worked examples are in Kalam. Typed notepad text can be handwriting, clear or easy-read | They stay, as lesson content | The lessons chat |
| **Q8. Slides and diagrams in dark mode** | Today's dark mode turns the whole page's colours inside out | Only inside lesson content | The lessons chat |
| **Q9. Two edges added for contrast** | The canvas draws the search box with the pale border, 1.4:1, and mint marks on white, 1.8:1 | The darker thin edge (7.7:1 on a card) | `edge` |

## Retired, and what stays (J, 30 Dec 2026)
| | What it is | J's answer |
|---|---|---|
| **R1** | The short gold line under headings, and the gold underline on tabs | Retired |
| **R2** | Dark mode by turning colours inside out, on everything except lesson content (Q8) | Retired. Real dark colours replace it. The setting itself is kept, with a second dark mode beside it |
| **R3** | Nunito, Patrick Hand and STIX Two Text in the lesson pages | **Nunito and Patrick Hand: retired from the platform. STIX Two Text stays,** only as the fallback when KaTeX can't draw something. Maths is drawn by KaTeX |
| **R4** | The older colours underneath the current theme in `src/lesson.html`: coral, blue, purple and pink for the page's own parts, black outlines and hard shadows | Retired. Where a diagram uses one, the diagram keeps it |

IBM Plex Sans also goes: "Font: Lexend, everywhere" (J, 30 Dec 2026).

**Correction to R3** (found 30 Dec 2026). The first version of this list said all three fonts were left from an older look. That was wrong:
- **Nunito** is still the font of the labels in many lesson diagrams (303 of them in Unit 7, Lesson 1). Lexend is about 6% wider in words and the same in numbers, so the lessons chat needs to check the labels still fit.
- **STIX Two Text** is used on graph axes and some labels, and when KaTeX can't draw something. **Lesson maths isn't in it:** the page draws italic letters and built fractions with KaTeX, in KaTeX's own fonts.
- **Patrick Hand** is only a stand-in for Kalam. Nothing shows it when Kalam loads.

## Found on the way
- **Today's lesson pages ask Google for fonts.** `src/lesson.html` line 17 links to `fonts.googleapis.com`. A built lesson opened in a browser on 30 Dec 2026 made that request, so each pupil's browser contacts Google when a lesson opens. "Save as PDF" in My book does it too (`src/books.js` line 571). The home page doesn't. The new design system never does. The lessons chat is storing the fonts inside today's pages and the "Save as PDF" page (J, 30 Dec 2026). It stays under "Open" in `platform/DECISIONS.md` until J says it's done.
- **Two rules clash with the ones the design system has** when a page moves over: today's `html.jw-dark { filter: invert(1) … }`, and the reading-help classes, which are on `<body>` today and on `<html>` in the design system. `README.md` says what to do.
- **The week ring** ("82% of this week's work done") is on today's Home and not on the canvas. The part is kept. Whether Home still shows it is for step 6's own inventory.

## Colours
Today's pages use about 450 different colour codes, most of them small variations on these.

| Today | Used for | Where it goes |
|---|---|---|
| Dark teal `#0F3D45`, `#0F4C5C`, `#0B2F35`, `#3E5A60` | Top bars, side menu, main buttons, links, table heads | **Kept:** `menu`, `band`, `button` |
| Gold `#F2B33D`, `#F5C25F`, `#FFC95C`, tint `#FDF0D5` | The main action on a dark band, "New", counts, "you are here", focus ring | **Kept:** `accent` for the action and counts, `focus` for the ring. The gold lines: **retired (R1)** |
| Page greys `#F4F7F8`, `#F3F6F7`, `#EEF3F4`, `#F7F9FA`, `#FAFCFC` | Page, inner panels, table heads, tracks | **Kept:** `ground` and `subtle` |
| White `#FFFFFF` | Cards, fields, pop-ups | **Kept:** `card` |
| Lines `#DCE3E5`, `#E1E8EA`, `#C9D3D6`, `#D5DEE0`, `#E6EDEE` | Card edges, table lines, field edges | **Kept:** `border` for lines and card edges. Field edges: **changed (Q9)**, `edge` |
| Text `#0B1F24`, `#10292E`, `#23264A`, `#33464B` | Text | **Kept:** `text` |
| Muted `#5B6E73`, `#4F6267`, `#4A5F64`, `#8A9A9E`, `#9AA9AD` | Dates, details, hints | **Kept:** `muted`. Today's palest ones are too faint to read easily, so they all become the one that passes |
| Greens `#1F6B45`, `#1F8A5B`, `#1E8E3E`, `#12806E`, tint `#E6F4EC` | Done, correct, "on", saved | **Kept:** `done`, `correct` |
| Ambers `#8A5A00`, `#C98A00`, `#E39A1C`, tints `#FDF3DC`, `#FFF6DA` | Part done, due, waiting, idle, asked for help | **Kept:** `due`. Asked for help: **changed (Q2)**, `info` |
| Reds `#B0362A`, `#C2412D`, `#C0392B`, `#A3321D`, `#D93A3A`, tints `#FBE9E5`, `#FDECEA` | Wrong, errors, delete, overdue, away, locked, needs work | Overdue and missed: **kept**, now `due` and `missed` (J, 30 Dec 2026). Wrong, errors and delete: **changed (Q1)**, `problem`. Away and locked: **changed (Q5)**. Needs work: **open (Q4)** |
| Blues `#1D4E89`, `#2A4A7A`, `#2E4C8F`, tints `#E3EEFB`, `#EAF0FB`, `#E8EEF8` | Newly built, needs a check, developing, replies | **Kept:** `info`. Developing: **open (Q4)** |
| Question colours: green `#1F8A5B` on `#E6F4EC`, yellow `#9A6A0C` on `#FDF3DC`, red `#C2412D` on `#FBE9E5` | Green, Yellow and Red activity questions | **Kept, as their own set** (J, 30 Dec 2026): `level-…`, a pale colour with a dark name. Today they're the same colours as done, due and wrong |
| Practice colours: Bronze amber, Silver purple, Gold pink | Bronze, Silver and Gold practice on the slides | **Kept, as their own set** (J, 30 Dec 2026): the same |
| Red, amber and green for results | See Q4 | **Open (Q4)** |
| Teal strengths `#A8DCCB`, `#4FB394`, `#12806E` | Mind the Gap: Emerging, Expected, Exceeding | **Open (Q4)** |
| Chart colours: teal, gold, green, purple, red, blue | Lines and bars in Class analysis | **Open (Q4)**, with that screen |
| Reading overlays: cream, blue, green, pink, yellow | A colour over the whole page | **Kept exactly:** `overlay-…` |
| Blue pen, teacher's green pen, board pens, notepad paper, slide and diagram colours | Writing and lesson content | **Stays with the lessons** (J, 30 Dec 2026) |

## Fonts
| Today | Used for | Where it goes |
|---|---|---|
| IBM Plex Sans 400–700 | Most text | Lexend (J, 30 Dec 2026) |
| Lexend 400, 600, 700 | Headings on Home and the staff area | **Kept,** now for everything |
| Atkinson Hyperlegible 400, 700 | The easy-read setting, students only | **Kept:** the `a11y-font` switch |
| Kalam | Worked examples, handwriting-style notepad text | **Changed (Q7):** stays with the lessons |
| KaTeX's fonts | Maths | **Kept:** `katex/`, the same version (0.16.9), for the sites as well as the lessons (J, 30 Dec 2026) |
| Consolas or the device's own fixed-width font | Sign-in codes, wrong answers in lists | Lexend, with wider spacing for codes (`ds-code`) |
| STIX Two Text | When KaTeX can't draw something; graph axes and some labels | **Kept (R3)** as the fallback: `font-maths`, `ds-maths`. Graph labels stay with the lessons |
| Nunito | Labels in diagrams | **Retired (R3):** Lexend |
| Patrick Hand | A stand-in for Kalam | **Retired (R3)** |

## Parts of the student home and staff area
| Today | What it does | Where it goes |
|---|---|---|
| `.bar`, `.side`, `.logo`, `.sfoot` | Top bar signed out; side menu for students and staff; name and sign out at the foot | **Kept.** Students now get the top menu in the band (`ds-topnav`) and the phone's bottom bar (`ds-bottombar`). Staff keep a side menu (`ds-side`) |
| `.side .snc` | A count beside a menu item | **Kept:** `ds-count` |
| `.sgrp` | Headings that group the staff menu | **Kept:** `ds-side-group`. The canvas menu is shorter and has none. Leaders and school admins have more items |
| `.stabs`, `.who-pick`, `.seg`, `.bkt-tabs`, `.mon-seg`, `.anb-seg` | Six kinds of tabs and either/or switches | **Kept:** one, `ds-tabs` |
| `.go`, `.opn`, `.dc-go`, `.sh-teach`, `.sh-solid`, `.work` | Main buttons | **Kept:** `ds-btn--primary`, and `ds-btn--accent` on a band |
| `.ghost`, `.sh-btn`, `.sh-line`, `.bkt-btn`, `.bk-alt` | Other buttons | **Kept:** `ds-btn` and `ds-btn--quiet` |
| `.go.no`, `.danger` | "Not yet: send it back", delete | "Not yet: send it back": `ds-btn`, because the red is for marks, errors and delete only. Delete: `ds-btn--problem`, **changed (Q1)** |
| `.link` | A button that looks like a link | **Kept:** `ds-link` |
| `.more`, `.mv`, `.grip`, `.x` | Small icon buttons: more, up and down, drag, remove | **Kept:** `ds-btn--icon` |
| `.card`, `.sh-card`, `.lib-unit`, `.kw-l`, `.how` | White cards | **Kept:** `ds-card` |
| `.latest`, `.duecard`, `.mg-mix` | The large dark card: latest lesson, set work, Mind the Gap | **Kept:** its job goes to the student band (`ds-band`) |
| `.redo.has`, `.missed`, `.fix`, `.note-card`, `.fbi` | Cards with a coloured left edge: to redo, missed, a note, feedback | **Kept:** the to-do row (`ds-todo`) and tinted cards (`ds-card--info`, `ds-card--extra`). The canvas uses tints, not edges |
| `.note-card.unseen`, `.new` | An unread note | **Kept:** the notes banner (`ds-notes`) and `ds-count` |
| `.dn-list` | "Do next" list | **Kept:** `ds-todo` |
| `.tools`, `.tool` | Grid of links to the student's pages | **Kept:** the top menu and bottom bar do this now |
| `.lessons`, `.num`, `.li-row` | Lists of lessons with a number, a status and a button | **Kept:** `ds-todo` rows, and lesson blocks (`ds-block`) for a unit at a glance |
| `.st`, `.pill`, `.tag`, `.sh-pill`, `.bkt-st`, `.bk-chip`, `.mk`, `.dc-chip`, `.auto` | Nine kinds of status pill | **Kept:** one, `ds-chip` |
| `.chips button`, `.chip`, `.ms-sum button`, `.bkt-sort` | Buttons that filter or pick | **Kept:** `ds-btn--small` with `aria-pressed` |
| `.ring` | This week's work, as a ring | **Kept:** `ds-ring`, drawn on the canvas for Mind the Gap |
| `.dc-bar`, `.sh-meter`, `.rv-bar`, `.ms-bar`, `.pbar` | Progress bars | **Kept:** `ds-progress` |
| `.mg-bars` | Three bars for the level reached | **Kept:** `ds-days`, the same part as the streak's bars. Its colours: **open (Q4)** |
| `.kpi`, `.sh-tile`, `.bkt-tile` | A large number with a label | **Kept:** `ds-stat`. The coloured top edge: **open (Q4)** |
| `.links`, `.groups`, `.hmt`, `.cmp`, `.mis`, `.sts`, `.conf`, `.ttab`, `.du-t`, `.sh-table`, `.mg-t`, `.ms-ev` | Tables | **Kept:** one, `ds-table`, with sorting and side-scrolling. Coloured cells: **open (Q4)** |
| `.mg` | Grid of students by objectives, with fixed heads | **Kept:** `ds-table`, and its own layout with Class analysis (step 6) |
| `.chart` | Bar and line charts | Built with Class analysis (step 6), from these colours |
| `.filters`, `.lfil`, `.kw-bar`, `.sh-find` | Rows of menus, boxes and search | **Kept:** `ds-input`, `ds-search`, in a `ds-row` |
| Text, number, date and password boxes, menus, text areas, tick boxes, radio buttons | Form fields | **Kept:** `ds-field`, `ds-input`, `ds-check` |
| `.sw`, `.set-sw` | On/off switches | **Kept:** `ds-switch` |
| `.otp` | One box for each number of a code | **Kept:** `ds-code` |
| `.note`, `.note.bad`, `.warnline`, `.err`, `.okline` | Messages in the page | **Kept:** `ds-msg`. The error's colour: the small red (**Q1**) |
| `.bk-toast`, `.cc-toast`, `.jw-newer` | A short message at the foot of the screen; "A newer version of this page is ready" | **Kept:** `ds-toast` |
| `.kb-warn` | A warning across the page | **Kept:** `ds-msg--due` |
| `.wait`, `.ldg`, `.ld-*`, `.lesson-wait` | Loading: a spinner with words | **Kept:** `ds-loading`, without the words: a small turning circle, and "Loading" for screen readers (J, 30 Dec 2026) |
| `.bq-ov`, `.mg-pop`, `.qt-ov`, `.kb-ov` | Pop-ups | **Kept:** `ds-popup` |
| `.bk-pop` | Choosing a class or student from a list, with search | **Kept:** `ds-popover` |
| `.wcf-ov`, `.bk-ov` | Windows that fill the screen: whole-class feedback, books | Built with those screens (step 6), from `ds-side`, `ds-card` and `ds-btn` |
| `details`, `.unit summary` | Sections that open and close | **Kept:** `ds-details` |
| `.empty` | "Nothing here yet" | **Kept:** `ds-empty` |
| `.sp-who span` | Initials in a circle | **Kept:** `ds-avatar` |
| `.split`, `.sp-brand` | The sign-in page: squared-paper panel beside the form | The fields are **kept** above. The page itself waits for the front door (step 7). Today's stays until then |
| `.wm sup`, `.logo .sxmk` | The product name and its mark | Shown as "[Name]" until the trademark check (J, 30 Dec 2026) |
| `footer` | © J. Wilkinson 2026 | **Kept:** plain muted text. The wording is still to be agreed |

## Around the lesson in `src/lesson.html`
| Today | What it does | Where it goes |
|---|---|---|
| `.topbar`, `.modes`, `.nav`, `#goto` | Title, "Teacher: present" or "Student: work", slide controls | **Kept:** `ds-tabs`, `ds-btn--icon`, `ds-input`. The lesson page isn't designed yet |
| `#ccGo`, `#ccLock`, `#pickBtn`, `#fs`, `#darkBtn`, `#setBtn` | Bring class, Lock screens, Names, Full screen, Dark mode, Settings | **Kept:** `ds-btn` with icons. Locked: `ds-chip--locked`, **changed (Q5)** |
| `.set-menu`, `.a11y-panel`, `.tr-panel` | Settings, Reading help, Translate | **Kept:** `ds-popover`, `ds-switch` |
| `.cc-menu` | Where to bring the class | **Kept:** `ds-popover` |
| `#pace` | The lesson clock against the planned timings | **Kept:** `ds-timer`. Behind: `ds-timer--behind`, **changed (Q6)** |
| `.timer`, `.tmr-b` | Countdown on a slide, with start and reset | **Kept:** `ds-timer`. When it's run out: `ds-timer--over`, **changed (Q6)** |
| `.ut-bar`, `.ut-leave`, `.ut-warn` | A unit test's clock and warnings | **Kept:** `ds-timer`, `ds-msg--due` |
| `.tabs`, `.lesson-track` | The student's sections; the slide outline | **Kept:** `ds-tabs`. The gold underline: **retired (R1)** |
| `.card`, `.q`, `.work`, `.summary`, `.keyidea` | Boxes on the page | Around the lesson: `ds-card`, `ds-panel`. Question and slide boxes **stay with the lessons**, using these colours |
| `.chip`, `.lo-chip`, `.obj-tag` | Section and L.O. labels | **Kept:** `ds-chip` |
| `.qn`, `.badge` | Question number in a circle, in its level's colour | **Kept.** The level's colour: `level-…`, with its name |
| `.tier`, `.tierpick` | Green, Yellow, Red columns and buttons; Bronze, Silver, Gold | **Kept:** `ds-chip--level-…`, always with the level's name |
| `.res.ok`, `.res.no`, `VERDICT` | "✓ Correct" and "✗ Not yet" | **Kept, words and signs as they are** (J, 28 Dec 2026): `ds-mark`. The colour of "✗ Not yet": the small red (**Q1**) |
| `.wrongs` | A cross for each wrong try, with the count | **Kept:** `ds-mark`. The colour: the small red (**Q1**) |
| `.model`, `.model.hint`, `.helpbox`, `.helped` | Worked answer, hint, help steps | **Kept:** `ds-msg--done`, `ds-msg--info` |
| `.askhelp`, `#helpPill`, `#fbPill` | "Ask my teacher", and what happens after | **Kept:** `ds-btn`, `ds-toast`. Asked for help: **changed (Q2)** |
| `.npbtn` | Opens the notepad, and shows when there's work in it | **Kept:** `ds-btn` with `aria-pressed` |
| `.lvb`, `#livebar`, `.lvdot`, `.gate-h` | Joining the live class, "live" dot, the gate before sign-in | **Kept:** `ds-msg`, `ds-dot`, `ds-card` |
| `.htable` | Hand-in summary | **Kept:** `ds-table` |
| `.ui-ask` | "Are you sure?" with two buttons | **Kept:** `ds-popup` |
| `.mt-panel`, `.pq-panel`, `.ty-panel`, `.np-panel`, `.kw-panel` | Pop-ups on slides: match the definitions, prerequisites, tally, names, key words | The frame is `ds-popup`. What's inside **stays with the lessons** |
| `.mon-*`, `.cc-tile`, `.gv-*`, `.lv-*` | Live screens: tiles, grid, one student large, alerts, the answers grid | Built with Live class (step 6), from these colours. Asked for help, away and locked: `ds-chip--help`, `ds-chip--away`, `ds-chip--locked` (**Q2, Q5**) |
| `.anb-*`, `.sb-*`, `.sbw-btn` | The boards | The same. The boards' grids, tables and paper take their colours from here too (`platform/auth/README.md`, "For later steps") |
| `.lk-ov`, `.lk-card` | "Screens locked" over the student's lesson | **Kept:** `ds-popup` |
| `.credit`, `.jw-stamp` | Copyright line and mark on slides | **Stays with the lessons** until the wording is agreed |

## Settings that change the look
| Today | How it works | Where it goes |
|---|---|---|
| Dark mode | Each person's own choice, kept on their device (`jw-dark`), shared by Home and lessons. Off when printing | **Kept:** the same setting and the same `jw-dark` class, with real dark colours. Still off when printing. **New:** a second dark mode with a brighter band, as its own setting beside it (`jw-dark-band`). Its name is open (J, 30 Dec 2026) |
| Easy-read font | Students only, kept on the device (`jw-reading-help`). Wider letter, word and line spacing with it | **Kept:** `a11y-font`, with the same spacing |
| Text size | Normal, Large (115%), Extra large (132%), students only | **Kept:** `a11y-l`, `a11y-xl`, the same sizes. Teachers get it too (J, 29–30 Dec 2026) |
| Colour overlay | None, cream, blue, green, pink, yellow | **Kept:** `ov-…`, the same colours. It works in dark mode too. With an overlay on, all text stays at 4.5:1 or better, light and dark. The contrast check fails if any drops below |
| Read aloud | A speaker button beside each question | **Kept:** `ds-btn--icon`. How it works stays with the lessons |
| Big screens | A classroom screen over 115% of 1920 × 1080 grows the whole page | **Kept:** it's the page's own code (`--pz`), and the design system allows for it |
| Less movement | Follows the device's setting | **Kept** |
| Focus ring | 3px gold | **Kept,** in the button colour, or white on a band |

## Emojis and signs today, and their Lucide icons
Agreed 28 Dec 2026: no emojis in the new platform. "✓ Correct" and "✗ Not yet" are marks, so they stay as they are.

| Today | Icon | Today | Icon |
|---|---|---|---|
| ✓ (saved, done) | `check` | ✕ close | `x` |
| ✋ Ask my teacher | `hand` | 📝 Notepad | `notebook-pen` |
| ✏️ ✎ 🖍 pen, edit | `pencil` | 🔵 🖊 blue pen | `pen-line` |
| ⚙ Settings | `settings` | 🔒 🔓 lock, unlock | `lock`, `lock-open` |
| 💡 Help, hint | `lightbulb` | 🖐 🧑‍🏫 board | `presentation` |
| 📡 ● live | `radio` | ▶ ❚❚ play, pause | `play`, `pause` |
| ◀ ▶ slides | `chevron-left`, `chevron-right` | ▲ ▼ ▸ ▾ | `chevron-up`, `chevron-down`, `chevron-right` |
| ↻ Refresh, another like this | `refresh-cw` | ↺ Restart, 🔁 catch up | `rotate-ccw` |
| 🔁 Here's the question from… | `repeat` | ↶ Undo | `undo-2` |
| ⌨ Type instead | `keyboard` | 🗑 Clear | `trash-2` |
| 📋 method, what to do | `clipboard-list` | 🏷 mistake spotted | `tag` |
| ➕ Add | `plus` | ⏳ Catching up | `hourglass` |
| ✥ Move | `move` | ⠿ drag | `grip-vertical` |
| 📍 Bring class | `map-pin` | 🧽 ⌫ Rubber | `eraser` |
| 🎲 Names | `shuffle` | 🖥 Live screens | `monitor` |
| 📈 Draw it, My progress | `chart-line` | 📊 Tally, reports | `chart-column` |
| 🔑 key, codes | `key-round` | 👀 watching, 🙈 hide | `eye`, `eye-off` |
| 🖨 Print | `printer` | 🙋 👩‍🏫 a person | `user-round` |
| 🤝 👥 together, a group | `users` | 🖼 Show on board | `image` |
| ⚠ ❌ 🟠 🔴 warning, needs a check | `triangle-alert` | ✅ 👍 finished, seen, ready | `circle-check` |
| 📱 on their device | `smartphone` | 🔊 Read aloud | `volume-2` |
| 📚 Student books | `library` | ⚡ live drawing | `zap` |
| ⛶ ⤢ Full screen | `maximize`, `minimize` | ⇄ Match | `arrow-left-right` |
| 🗳 Votes | `vote` | ⏱ time | `timer` |
| ★ ⭐ 🎉 went well | `star` | 📌 set for a day | `pin` |
| 📶 delay | `signal` | 🔔 sound, notes | `bell` |
| 🧭 planning, assisted | `compass` | 📏 Ruler | `ruler` |
| 🎟 exit ticket | `ticket` | ✉ answer | `mail` |
| 💬 feedback | `message-square` | 📨 Send | `send` |
| ⚑ flag | `flag` | ⬇ Download | `download` |
| 🏠 Home | `house` | ✨ newer version | `refresh-cw` |
| 👋 hello | none: the words are enough | | |

Today's side menus already use line icons, drawn by hand. They're replaced by Lucide's: `house`, `list`, `book-open`, `book-a`, `target`, `clipboard-check`, `calendar`, `building-2`, `school`, `activity`, `log-out`, `moon`, `languages`, `type` and `info`. From the canvas: `flame`, `award`, `clock`, `search`, `arrow-right`, `menu`, `save`, `app-window`, `wifi-off`, `sliders-horizontal` and `circle-question-mark`. For something still loading: `loader-circle` (J, 30 Dec 2026).
