// The live database's rules (Firebase Realtime Database), written once here so that each condition has a name.
// `npm run rules` writes them to database.rules.json, which is what Firebase reads; a test checks the two match.
//
// Anything not opened below is closed to every browser. The server isn't bound by these rules.
//
//   days/<day>/<school>                     which schools have live data for a day (server only; for the nightly clearing)
//   schools/<school>/<day>/                 a day is a day in London: "2026-12-26"
//     pass/<account>                        who may do what until when (server only: no browser reads or writes one)
//        until, and for a student: in (their class); for staff: staff (their id), run/<class> (has the controls),
//        watch/<class> (doesn't teach it, so must be shown as viewing)
//     places/<student or staff id>/...      where someone's live data is, for tidying up (server only)
//     live/<class>/<lesson>/
//        here/<student>/<page>              the student's page is open and connected: { at, gone }. It says so again every 15 seconds
//        doing/<student>/<page>             that page's check-in: where they are in the lesson, how it's going, a request for help
//        blocked/<student>                  the student's page said it can't connect: { at, gone } (the server writes it for them)
//        students/<student>/answers         their answers so far: { at, data }, or { at, long } if there's too much to send
//        students/<student>/notepad/<place> each of their notepad pages: the same, and its label
//        class/...                          from the teacher to the whole class: the lock, bring class, shown answers
//        to/<student>/...                   from the teacher to one student: "On my way", marking
//        viewing/<staff>/<page>             a leader on a learning walk, or the school admin, looking at a class they don't teach
//        screen/<staff>/<page>              one of the class's own teachers has a live screen open (Live class, Live screens, live
//                                           answers or a shared board)
//
// A class's staff read here, doing, blocked, viewing and screen whole. Answers and notepads can only be read one student at
// a time, so that no page downloads a whole class's by mistake.
// Nothing can be put in class and to yet: part 3b opens each control there by name.

const at = "root.child('schools/' + $school + '/' + $day)";
const pass = `${at}.child('pass/' + auth.uid)`;
const good = `auth != null && ${pass}.child('until').val() > now`; // the server's pass, and not past its time

const inClass = `${good} && ${pass}.child('in').val() === $class`;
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
const digits = (which) => `newData.isString() && newData.val().matches(/^[${which}]{0,200}$/)`; // one for each question
// work the student sends whole. Over the limit, the page says only that there's too much, and their saved copy is shown instead
const work = (more = {}, also = "") => ({
  ".write": me,
  ".validate": `${also}newData.hasChild('at') && ((newData.hasChild('data') && !newData.hasChild('long')) || (newData.hasChild('long') && !newData.hasChild('data')))`,
  at: { ".validate": now }, data: { ".validate": text(95000) }, long: { ".validate": yes }, ...more, $other: no,
});
const seen = either(run, watching); // the class's staff
// "I'm here", from one page of a member of staff's: only while someone is there, so it goes when the page does
const staffPage = (may) => ({ $staff: { $page: {
  ".write": `${may} && ${pass}.child('staff').val() === $staff`,
  ".validate": `${pageId} && newData.hasChild('at')`,
  at: { ".validate": "newData.val() === now" },
  $other: no,
} } });

export const rules = {
  ".read": false,
  ".write": false,
  schools: { $school: { $day: { live: { $class: { $lesson: {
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
      notepad: { $place: work({ label: { ".validate": text(80) } }, "$place.length <= 180 && ") },
    } },
    class: { ".read": either(inClass, run, watching) },
    to: { $student: { ".read": either(me, run, watching) } },
    viewing: { ".read": seen, ...staffPage(watch) },
    screen: { ".read": seen, ...staffPage(teaches) },
  } } } } } },
};
