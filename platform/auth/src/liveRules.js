// The live database's rules (Firebase Realtime Database), written once here so that each condition has a name.
// `npm run rules` writes them to database.rules.json, which is what Firebase reads; a test checks the two match.
//
// Anything not opened below is closed to every browser. The server isn't bound by these rules.
//
//   days/<day>/<school>                     which schools have live data for a day (server only; for the nightly clearing)
//   schools/<school>/<day>/                 a day is a day in London: "2026-12-26"
//     pass/<account>                        who may do what until when (server only: no browser reads or writes one)
//        until, and for a student: in/<class> (the classes they've opened a lesson for); for staff: staff (their id), run/<class> (has the controls),
//        watch/<class> (doesn't teach it, so must be shown as viewing), ends (when school ends today, if it's still to come)
//     places/<student or staff id>/...      where someone's live data is, for tidying up (server only)
//     live/<class>/<lesson>/
//        here/<student>/<page>              the student's page is open and connected: { at, gone }. It says so again every 15 seconds
//        doing/<student>/<page>             that page's check-in: where they are in the lesson, how it's going, a request for help
//        blocked/<student>                  the student's page said it can't connect: { at, gone } (the server writes it for them)
//        students/<student>/answers         their answers so far: { at, data }, or { at, long } if there's too much to send
//        students/<student>/notepad/<place> each of their notepad pages, as public/ink.js writes it: { id, at, data } or { id, at, long },
//                                           its label, and more/<id>/<n>: { at, d }, what's been added since
//        students/<student>/screen/<page>   what's on that page's screen, for Live screens, written the same way (public/liveScreens.js). on: when it last
//                                           said it was still there. It's only here while a teacher has Live screens open
//        open/<student>/<staff>/<look>      one of the class's staff has a notepad of theirs open: { k: which, at }, or their screen, opened large:
//                                           { screen, at }. Their page says so again every minute, and it stops counting after 2½. The
//                                           student's page sends that near real time
//        wall/<staff>/<look>                one of the class's staff has Live screens or the notepads wall open: { what, at }, in the same way. Every
//                                           student's page sends its screen (or only its notepads) every 1.5 seconds
//        class/                             from the teacher to the whole class
//           lock                            every screen is locked: { since, at }. It lasts 2½ minutes past "at", which the teacher's page moves on
//           go                              bring class: { sec or q, lab, at }
//           shown/<question>                an answer that's shown, or voting that's closed: { at, until }
//           doNow                           when the class's Do Now was last switched (written by the server only)
//           saved                           when a shared board was last saved for this class, or deleted (written by the server only)
//        to/<student>/                      from the teacher to one student, who can't see anyone else's
//           lock                            locked on their own (on: true), or left unlocked while the class is locked: { on, at }
//           seen                            "On my way": the time on the request for help that the teacher has seen
//           pad                             open this notepad on their screen: { k, at }
//        marking/<student>/<notepad>/<staff>   one teacher's marking on one of a student's notepads. Each of the class's staff has
//                                           their own, so nobody writes over anyone else's. The student reads all of theirs
//           ink                             { s: [pen strokes], w: [words and stamps] }, as public/ink.js writes it: { id, at, data, more }. final:
//                                           they've pressed Finished (if there's nothing in more)
//           label                           the notepad's name, for the student
//           mark                            on a written exit ticket: { v: "right", "wrong" or "none" (rubbed out), at: when it was pressed }
//        pressed/<staff>                    when this member of staff last pressed a control, by their page's reckoning of the live
//                                           database's clock. It's sent with every control, and nobody reads it
//        viewing/<staff>/<page>             a leader on a learning walk, or the school admin, looking at a class they don't teach
//        screen/<staff>/<page>              one of the class's own teachers has a live screen open (Live class, Live screens, live
//                                           answers or a shared board)
//        boards/<board>                     the shared boards this class has been on today: { by, at, title, all, one, ended }. Its staff find an open one here
//        class/board, to/<student>/board    which board to open, for the whole class or one student: { id, at }. The newest counts. off: they've
//                                           been taken off that one
//     boards/<lesson>/<board>/              one shared board, for students in up to 4 classes. After it has ended nobody can write on it, only the
//                                           classes' staff can read it, and it goes at midnight like everything else
//        cls/a, b, c, d                     its classes. Rules can't go through a list, so each has a place
//        about                              { by, at, mode, bg, title, all, one, ended }. mode: "copy" (I do, you do) or "collab" (Work together). bg: the
//                                           slide behind it. all: it's for the whole class, so students who join late put themselves on it.
//                                           one: it has only ever been for one student, so what the teacher writes on it is on that student's board
//        who/<student>                      who's on it: { cls, at }. off: taken off. up: when they were called to the board (false: sent back).
//                                           wiped: when a teacher cleared their writing, so their page clears its copy
//        t/<staff>                          what a teacher has written for everyone, and their grids, tables and paper, as public/ink.js writes it
//        p/<student>/<staff>                what a teacher has written on that student's board only
//        s/<student>                        what a student has written on their own board. Working together, everyone on it sees these
//        c/<student>                        what a student has written while called to the board. Everyone on it sees these
//        here/<student>                     their page has it open: { at, shut (they've closed it), hidden (they're on another tab), gone }
//        on/<staff>                         the same for a teacher's page, so that students can be told when it stops updating: { at, hidden }
//        eyes/<look>                        a teacher or leader has it on their screen: { by, at }, as wall/ above. Students' writing goes every
//                                           1.5 seconds while there's one, and otherwise when they stop
//        look/<student>/<look>              and has this student's board opened: it goes near real time
//   unsaved/<school>/<student>/<day>/<class>/<lesson>/<notepad>/<staff>   marking that isn't in PostgreSQL yet: when it was written. The
//                                           teacher's page has to write this with every piece of marking; the server takes it away once
//                                           it's saved. Nobody reads it
//   kept/<school>/<student>/<day>/...       the same places: marking that still wasn't saved at midnight, until it is (server only)
//   tosave/<school>/<day>/<lesson>/<board>/<class>   a shared board that was saved before it had ended, so it's saved again when it does: when that was
//                                           asked for, or "no" if its copy for this class has been deleted since. left: the teacher has gone without
//                                           closing it, and it has been saved as it was then (server only)
//   keptboards/<school>/<day>/<lesson>/<board>       one of those that still hadn't ended at midnight, until it's saved (server only)
//
// A class's staff read everything but students and marking whole. Answers and notepads can only be read one student at a time, so that no
// page downloads a whole class's by mistake.
// class and to are the controls. Only someone with the controls for that class (run) can write there, and only what's named.
// A control that arrives more than 6 seconds after it was pressed is refused. A page that loses its connection keeps what it
// couldn't send and sends it when it's back, which could be minutes later: a class must never be moved, locked or unlocked then.
// Marking isn't a control: it's sent whenever the teacher's page is back (J, 27 Dec 2026).

const at = "root.child('schools/' + $school + '/' + $day)";
const pass = `${at}.child('pass/' + auth.uid)`;
const good = `auth != null && ${pass}.child('until').val() > now`; // the server's pass, and not past its time

const inClass = `${good} && ${pass}.child('in/' + $class).val() === true`; // a student doing a lesson in this class
const me = `${inClass} && auth.uid === 'stu_' + $student`;
// looking at a class they don't teach: a leader on a learning walk, or the school admin. They see nothing, and can do
// nothing, until their name is up for the teacher to see, and again once it goes
const watch = `${good} && ${pass}.child('watch/' + $class).val() === true`;
const named = `${at}.child('live/' + $class + '/' + $lesson + '/viewing/' + ${pass}.child('staff').val()).exists()`;
const watching = `${watch} && ${named}`;
// has the controls: teaches the class, or is the school admin
const run = `${good} && ${pass}.child('run/' + $class).val() === true && (${pass}.child('watch/' + $class).val() !== true || ${named})`;
// teaches the class, so has a live screen of it, not a view of someone else's
const teaches = `${good} && ${pass}.child('run/' + $class).val() === true && ${pass}.child('watch/' + $class).val() !== true`;
const either = (...c) => c.map((x) => `(${x})`).join(" || ");

const text = (longest) => `newData.isString() && newData.val().length <= ${longest}`;
const pageId = "$page.matches(/^[A-Za-z0-9-]{8,64}$/)";
const no = { ".validate": false };
const yes = "newData.val() === true", now = "newData.val() === now", bool = "newData.isBoolean()", time = "newData.isNumber() && newData.val() >= 0";
const boardId = "newData.isString() && newData.val().matches(/^[a-z0-9]{8,24}$/)";
const digits = (which) => `newData.isString() && newData.val().matches(/^[${which}]{0,200}$/)`; // one for each question
// work the student sends whole. Over the limit, the page says only that there's too much, and their saved copy is shown instead
const oneOf = "((newData.hasChild('data') && !newData.hasChild('long')) || (newData.hasChild('long') && !newData.hasChild('data')))";
const work = () => ({ ".write": me, ".validate": `newData.hasChild('at') && ${oneOf}`, at: { ".validate": now }, data: { ".validate": text(95000) }, long: { ".validate": yes }, $other: no });
const seen = either(run, watching); // the class's staff
// Writing, as ink.js sends it: the whole page (id, and data or long), then pieces in more/<id>, each only what's new. A piece
// has to name the page it adds to, so it can't be added to one it doesn't belong to. arrives: what the time it arrived must be
const ink = (longest, arrives, more = {}) => ({
  id: { ".validate": "newData.isString() && newData.val().matches(/^[a-z0-9]{4,12}$/)" }, at: { ".validate": arrives(1) }, data: { ".validate": text(longest) },
  more: { ".validate": "newData.hasChildren()", $id: { ".validate": "newData.hasChildren() && newData.parent().parent().child('id').val() === $id", $n: {
    ".validate": "$n.matches(/^[0-9]{1,3}$/) && newData.hasChildren(['at', 'd'])",
    at: { ".validate": arrives(4) }, d: { ".validate": text(4000) }, $other: no,
  } } },
  ...more, $other: no,
});
// pressed just now. up: how many levels this control is below the lesson. Taking one back (unlock, hide) is checked too
const LATE = 6000;
const pressed = (up) => `newData${".parent()".repeat(up)}.child('pressed/' + ${pass}.child('staff').val()).val()`;
const press = (up) => `${run} && ${pressed(up)} > now - ${LATE} && ${pressed(up)} < now + ${LATE}`;
// one of the teacher's controls: only what's named in it, all of it, and only from someone with the controls
const control = (up, parts, needs = Object.keys(parts), also = "") => ({
  ".write": press(up), ".validate": `${also}newData.hasChildren([${needs.map((k) => `'${k}'`).join(", ")}])`,
  ...Object.fromEntries(Object.entries(parts).map(([k, v]) => [k, { ".validate": v }])), $other: no,
});
// marking on a notepad: their own, and never taken away, only rubbed out, so that what was saved is rubbed out as well
const myMarking = `${run} && ${pass}.child('staff').val() === $staff`;
const kept = ["ink", "mark"].map((x) => `(newData.child('${x}').exists() || !data.child('${x}').exists())`).join(" && ");
// up: how many levels this is below their marking
const noted = (up) => `newData${".parent()".repeat(10 + up)}.child('unsaved/' + $school + '/' + $student + '/' + $day + '/' + $class + '/' + $lesson + '/' + $place + '/' + $staff).val() === now`;
const LOCK = 150_000; // how long a lock lasts, as in liveClass.js. Once it has run out it can't be kept going, only locked again
// how long a shown answer stays: until school ends today, or until midnight if it has ended or there's no school today
const ends = `${pass}.child('ends')`;
const stays = `newData.val() === (${ends}.isNumber() && ${ends}.val() > now ? ${ends}.val() : ${pass}.child('until').val())`;
// "I'm here", from one page of a member of staff's: only while someone is there, so it goes when the page does
const staffPage = (may) => ({ $staff: { $page: {
  ".write": `${may} && ${pass}.child('staff').val() === $staff`,
  ".validate": `${pageId} && newData.hasChild('at')`,
  at: { ".validate": "newData.val() === now" },
  $other: no,
} } });

// "I have this open", from one of the class's staff: in their own name only
const looking = `(${seen}) && ${pass}.child('staff').val() === $staff`, lookId = "$look.matches(/^[A-Za-z0-9-]{8,64}$/)";

// ---------- shared boards ----------

const SLOTS = ["a", "b", "c", "d"], upTo = (n, x = "newData") => `${x}${".parent()".repeat(n)}`;
const board = (up) => upTo(up, "data"); // the board as it was before this, from a place that many levels below it
const staffId = `${pass}.child('staff').val()`, shownIn = (c) => `${at}.child('live/' + ${c} + '/' + $lesson + '/viewing/' + ${staffId}).exists()`;
// c: a class. Has its controls, or may only look at it, as above
const runs = (c) => `(${pass}.child('run/' + ${c}).val() === true && (${pass}.child('watch/' + ${c}).val() !== true || ${shownIn(c)}))`;
const looksAt = (c) => `(${pass}.child('watch/' + ${c}).val() === true ? ${shownIn(c)} : ${pass}.child('run/' + ${c}).val() === true)`;
const slot = (b, k) => `${b}.child('cls/${k}')`;
// A board can hold two classes, and only someone who has the controls for all of them can write on it or change it. Any of their staff can look
const runsAll = (b) => SLOTS.map((k) => `(!${slot(b, k)}.exists() || ${runs(`${slot(b, k)}.val()`)})`).join(" && ");
const looksAtAny = (up) => `${good} && (${SLOTS.map((k) => `(${slot(board(up), k)}.exists() && ${looksAt(`${slot(board(up), k)}.val()`)})`).join(" || ")})`;
// a student who's on it: nobody has taken them off, and they're still in the class they were put on it with
const itsMe = "auth.uid === 'stu_' + $student", open = (up) => `!${board(up)}.child('about/ended').exists()`;
const place = (up, me) => `${board(up)}.child('who/' + ${me})`;
const wasOn = (up, me = "auth.uid.replace('stu_', '')") => `${good} && ${place(up, me)}.child('off').val() !== true && ${pass}.child('in/' + ${place(up, me)}.child('cls').val()).val() === true`;
const isOn = (up) => `${wasOn(up)} && ${open(up)}`, mine = (up) => `${itsMe} && ${wasOn(up, "$student")} && ${open(up)}`;
// The same as press() above, for a control on a board. up: how many levels below the day this is. cls: the class it was pressed in
const justNow = (up, cls) => { const x = `${upTo(up)}.child('live/' + ${cls} + '/' + $lesson + '/pressed/' + ${staffId}).val()`; return `${x} > now - ${LATE} && ${x} < now + ${LATE}`; };
const same = "newData.val() === data.val()", nowOr = `${now} || ${same}`;
// writing on a board, by the one person whose place it is
const layer = (whose, more = {}) => ({ ".validate": `${whose} && newData.hasChildren(['id', 'at', 'data'])`, ...ink(95000, () => now, more) });
const theirs = `$staff === ${staffId}`;
const eye = (up) => ({ ".write": looksAtAny(up), ".validate": `${lookId} && newData.hasChildren(['by', 'at'])`, by: { ".validate": `newData.val() === ${staffId}` }, at: { ".validate": now }, $other: no });

const boards = { $lesson: { $board: {
  ".read": looksAtAny(0),
  ".write": `${good} && newData.child('cls/a').exists() && !data.child('about/ended').exists() && ${runsAll("data")} && ${runsAll("newData")}`,
  ".validate": "$board.matches(/^[a-z0-9]{8,24}$/) && newData.hasChildren(['about', 'cls'])",
  cls: { $k: { ".validate": `$k.matches(/^[a-d]$/) && newData.isString() && newData.val().length <= 36 && (!data.exists() || ${same})` } },
  about: { ".read": wasOn(1), ".validate": `newData.hasChildren(['by', 'at', 'mode']) && ${justNow(4, "newData.parent().child('cls/a').val()")}`,
    by: { ".validate": `data.exists() ? ${same} : newData.val() === ${staffId}` }, at: { ".validate": `data.exists() ? ${same} : ${now}` },
    mode: { ".validate": "newData.isString() && newData.val().matches(/^(copy|collab)$/)" },
    bg: { ".validate": text(40) }, title: { ".validate": text(60) }, all: { ".validate": yes }, one: { ".validate": yes }, ended: { ".validate": now }, $other: no },
  who: { $student: { ".read": `${good} && ${itsMe}`,
    // a student who joins late puts themselves on a board that's for the whole class, unless they've been taken off it
    ".write": `${good} && ${itsMe} && !data.exists() && ${board(2)}.child('about/all').val() === true && ${open(2)} && ${pass}.child('in/' + newData.child('cls').val()).val() === true`,
    ".validate": `newData.hasChildren(['cls', 'at']) && (${itsMe} || (${justNow(5, "newData.child('cls').val()")}))`,
    // one of the board's classes, and this student has had the lesson open in it today
    cls: { ".validate": `${same} || ((${SLOTS.map((k) => `newData.val() === ${upTo(3)}.child('cls/${k}').val()`).join(" || ")}) && ${at}.child('live/' + newData.val() + '/' + $lesson + '/here/' + $student).exists())` },
    at: { ".validate": nowOr }, off: { ".validate": bool }, up: { ".validate": `newData.val() === false || (!(${itsMe}) && (${nowOr}))` }, wiped: { ".validate": nowOr }, $other: no } },
  t: { ".read": isOn(1), $staff: layer(theirs) },
  p: { $student: { ".read": mine(2), $staff: layer(`${theirs} && ${upTo(3)}.child('who/' + $student).exists()`) } },
  s: { ".read": `${isOn(1)} && ${board(1)}.child('about/mode').val() === 'collab'`, $student: { ".read": mine(2), ".write": mine(2), ...layer(itsMe) } },
  c: { ".read": isOn(1), $student: { ".write": `${mine(2)} && ${place(2, "$student")}.child('up').isNumber()`, ...layer(itsMe) } },
  here: { $student: { ".write": mine(2), ".validate": `${itsMe} && newData.hasChild('at')`, at: { ".validate": now }, shut: { ".validate": yes }, hidden: { ".validate": yes }, gone: { ".validate": now }, $other: no } },
  on: { ".read": isOn(1), $staff: { ".validate": `${theirs} && newData.hasChild('at')`, at: { ".validate": now }, hidden: { ".validate": yes }, $other: no } },
  eyes: { ".read": isOn(1), $look: eye(2) },
  look: { $student: { ".read": mine(2), $look: eye(3) } },
  $other: no,
} } };

export const rules = {
  ".read": false,
  ".write": false,
  ".write": false,
  schools: { $school: { $day: { boards, live: { $class: { $lesson: {
    here: { ".read": seen, $student: { ".read": me, $page: {
      ".write": me,
      ".validate": `${pageId} && newData.hasChild('at')`,
      at: { ".validate": "newData.val() === now || newData.val() === data.val()" }, // the live database's own clock, never the page's
      gone: { ".validate": "newData.val() === now" },
      $other: no,
    } } },
    doing: { ".read": seen, $student: { $page: {
      ".write": me,
      ".validate": `${pageId} && newData.hasChild('at')`,
      at: { ".validate": now },
      hidden: { ".validate": bool }, focus: { ".validate": bool }, idle: { ".validate": time }, // seconds since they last touched it
      sec: { ".validate": text(24) }, bu: { ".validate": text(30) }, // the section, and how far through Build it up
      vq: { ".validate": text(60) }, vqt: { ".validate": text(100) }, ty: { ".validate": text(60) }, npo: { ".validate": text(60) }, // the question in view, its words, what they're typing, the notepad they have open
      r: { ".validate": digits("012") }, w: { ".validate": digits("0-9") }, // for each question: right, wrong or not tried; wrong tries
      rk: { ".validate": text(6000) }, g: { ".validate": digits("0-9") }, gw: { ".validate": digits("0-9") }, // the same for the grid, with its questions
      np: { ".validate": text(8000) }, mc: { ".validate": text(2000) }, wd: { ".validate": text(20000) }, // which notepads there are, multiple-choice picks and We do answers, as JSON
      npl: { ".validate": "newData.hasChildren(['k', 'at'])", k: { ".validate": text(60) }, at: { ".validate": time }, $other: no }, // the notepad they wrote on last
      help: { ".validate": "newData.hasChildren(['q', 'at'])", q: { ".validate": text(80) }, k: { ".validate": text(40) }, auto: { ".validate": yes },
        at: { ".validate": "newData.isNumber() && newData.val() <= now + 60000" }, $other: no },
      $other: no,
    } } },
    blocked: { ".read": seen, $student: { ".write": `${me} && !newData.exists()` } }, // only to clear it, once they've connected after all
    students: { $student: {
      ".read": either(me, run, watching),
      answers: work(),
      notepad: { $place: {
        ".write": me, ".validate": `$place.length <= 180 && newData.hasChildren(['id', 'at']) && ${oneOf}`,
        ...ink(95000, () => now, { long: { ".validate": yes }, label: { ".validate": text(80) } }),
      } },
      screen: { $page: {
        ".write": me, ".validate": `${pageId} && newData.hasChildren(['id', 'at']) && ${oneOf}`,
        ...ink(95000, () => now, { long: { ".validate": yes }, on: { ".validate": now } }),
      } },
    } },
    // the notepads and screens somebody has open now. The student's page sends those near real time. One entry for each time one is opened
    open: { $student: { ".read": either(me, run, watching), $staff: { $look: {
      ".write": looking,
      ".validate": `${lookId} && newData.hasChild('at') && (newData.hasChild('k') || newData.hasChild('screen')) && !(newData.hasChild('k') && newData.hasChild('screen'))`,
      k: { ".validate": text(60) }, screen: { ".validate": yes }, at: { ".validate": now }, $other: no,
    } } } },
    // Live screens and the notepads wall, while somebody has them open. The whole class is told
    wall: { ".read": either(inClass, run, watching), $staff: { $look: {
      ".write": looking,
      ".validate": `${lookId} && newData.hasChildren(['what', 'at'])`,
      what: { ".validate": "newData.isString() && newData.val().matches(/^(screens|notepads)$/)" }, at: { ".validate": now }, $other: no,
    } } },
    class: { ".read": either(inClass, run, watching),
      lock: control(2, { since: `${now} || newData.val() === data.val()`, at: `${now} && (newData.parent().child('since').val() === now || data.val() > now - ${LOCK})` }),
      go: control(2, { sec: text(16), q: text(60), lab: text(80), at: now }, ["lab", "at"]),
      shown: { $q: control(3, { at: now, until: stays }, undefined, "$q.length <= 60 && ") },
      board: control(2, { id: boardId, at: now }),
    },
    to: { ".read": seen, $student: { ".read": me,
      lock: control(3, { on: bool, at: now }),
      seen: { ".write": press(3), ".validate": "newData.isNumber() && newData.val() <= now + 60000" },
      pad: control(3, { k: text(60), at: now }),
      board: control(3, { id: boardId, at: now, off: yes }, ["id", "at"]),
    } },
    boards: { ".read": seen, $board: control(2, { by: `data.exists() ? ${same} : (newData.val() === ${staffId} || newData.val() === ${at}.child('boards/' + $lesson + '/' + $board + '/about/by').val())`, at: `${now} || newData.val() === data.val()`, title: text(60), all: yes, one: yes, ended: now }, ["by", "at"]) },
    marking: { $student: { ".read": either(me, run, watching), $place: { $staff: {
      ".write": `${myMarking} && ${kept}`,
      ".validate": "$student.matches(/^s[a-z0-9]{8}$/) && $place.length <= 180",
      ink: { ".validate": "newData.hasChildren(['id', 'at', 'data', 'final'])", ...ink(110000, (up) => `${now} && ${noted(up + 1)}`, { final: { ".validate": bool } }) },
      label: { ".validate": text(80) },
      mark: { ".validate": "newData.hasChildren(['v', 'at']) && $place.matches(/^ex[AB][0-9]{1,2}$/)", v: { ".validate": "newData.isString() && newData.val().matches(/^(right|wrong|none)$/)" },
        at: { ".validate": `newData.isNumber() && newData.val() <= now + 60000 && (!data.exists() || newData.val() >= data.val()) && ${noted(2)}` }, $other: no },
      $other: no,
    } } } },
    pressed: { $staff: { ".write": `${run} && ${pass}.child('staff').val() === $staff`, ".validate": `newData.isNumber() && newData.val() > now - ${LATE} && newData.val() < now + ${LATE}` } },
    viewing: { ".read": seen, ...staffPage(watch) },
    screen: { ".read": seen, ...staffPage(teaches) },
  } } } } } },
  unsaved: { $school: { $student: { $day: { $class: { $lesson: { $place: { $staff: { ".write": `${myMarking} && newData.exists()`, ".validate": now } } } } } } } },
};
