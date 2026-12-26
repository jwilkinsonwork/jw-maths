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
//        here/<student>/<page>              the student's page is open and connected
//        blocked/<student>                  the student's page said it can't connect (the server writes it for them)
//        students/<student>/answers         their answers so far
//        students/<student>/notepad/<place> their notepad pages
//        class/...                          from the teacher to the whole class: the lock, bring class, shown answers
//        to/<student>/...                   from the teacher to one student: marking
//        viewing/<staff>/<page>             a leader on a learning walk, or the school admin, looking at a class they don't teach
//        screen/<staff>/<page>              one of the class's own teachers has a live screen open (Live class, Live screens, live
//                                           answers or a shared board)
//
// Parts 3 and 4 of step 5 fill in what goes in answers, notepad, class and to. Who may use each is settled here.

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
    ".read": either(run, watching),
    here: { $student: { $page: {
      ".write": me,
      ".validate": `${pageId} && newData.hasChild('at')`,
      at: { ".validate": "newData.val() === now || newData.val() === data.val()" }, // the live database's own clock, never the page's
      gone: { ".validate": "newData.val() === now" },
      $other: no,
    } } },
    blocked: { $student: { ".write": `${me} && !newData.exists()` } }, // only to clear it, once they've connected after all
    students: { $student: {
      ".read": me,
      answers: { ".write": me, ".validate": text(95000) },
      notepad: { $place: { ".write": me, ".validate": text(95000) } },
    } },
    class: { ".read": inClass, ".write": run },
    to: { $student: { ".read": me, ".write": run } },
    viewing: staffPage(watch),
    screen: staffPage(teaches),
  } } } } } },
};
