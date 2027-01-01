// The live database (Firebase Realtime Database, Belgium): the only module that writes to it. What each place is for,
// and who may use it, is in liveRules.js. It holds ids, never names.
//
// Opening a live lesson gives the person's account a pass there, for their school, their classes and today only. The
// pass is what the database's rules check. It stops counting at midnight in London, and it's removed straight away when
// the person's access changes (the database lists those: migration 0019).
import { dayOf } from "./london.js";
import { readInk } from "../public/ink.js";

export const MANY = 500; // passes removed in one go
const ON_BOARD = ["who", "here", "look", "p", "c", "s"]; // where a shared board has something of a student's

// database(): the Admin SDK's handle. url: the address pages use. wait: how long to give one write or read. rest: once
// it hasn't answered, how long to leave it alone, so that a problem there can't slow saving and handing in for everyone
export function makeLive({ database, url, wait = 3000, rest = 30_000 }) {
  let quietUntil = 0;
  const within = async (work, longest = wait) => {
    if (Date.now() < quietUntil) throw new Error("The live database didn't answer just now: left alone for a moment.");
    let timer;
    const late = new Promise((_, no) => {
      timer = setTimeout(() => { quietUntil = Date.now() + rest; no(new Error("The live database didn't answer in time.")); }, longest);
    });
    return Promise.race([work(), late]).finally(() => clearTimeout(timer));
  };
  const write = (updates, longest) => within(() => database().ref().update(updates), longest);
  const read = async (path) => (await within(() => database().ref(path).get())).val();

  const folder = (school, day) => {
    if (!/^[a-z0-9]{1,12}$/.test(school || "") || !/^\d{4}-\d\d-\d\d$/.test(day || "")) throw new Error("Which school and day?");
    return `schools/${school}/${day}`;
  };
  const lessonAt = (school, day, cls, lesson) => `${folder(school, day)}/live/${cls}/${lesson}`;
  // one teacher's marking on one notepad: where it is in the live lesson, on the list of what isn't saved, and kept after midnight
  const PARTS = ["school", "student", "day", "cls", "lesson", "place", "staff"], list = (x) => PARTS.map((k) => x[k]).join("/");
  const markingAt = (x) => `${lessonAt(x.school, x.day, x.cls, x.lesson)}/marking/${x.student}/${x.place}/${x.staff}`;
  const unsavedAt = (x) => `unsaved/${list(x)}`, keptAt = (x) => `kept/${list(x)}`;
  // one teacher's marking as the rest of the server has it: the writing in one piece, as text, from when the last of it arrived
  const inOne = (v) => {
    if (!v?.ink) return v;
    const is = readInk(v.ink), { ink, ...rest } = v;
    return { ...rest, ...(is?.page && { ink: { at: is.at, data: JSON.stringify({ s: is.page.s, w: is.page.w }), final: ink.final === true && is.count === 0 } }) };
  };
  // everything on that list from here down: [{ school, student, day, cls, lesson, place, staff, at }]
  async function unsaved(...given) {
    const all = (v, names) => (names.length === PARTS.length ? [{ ...Object.fromEntries(PARTS.map((k, i) => [k, names[i]])), at: v }] : Object.entries(v || {}).flatMap(([k, x]) => all(x, [...names, k])));
    const v = await read(["unsaved", ...given].join("/"));
    return v === null ? [] : all(v, given);
  }
  // at midnight: marking that still isn't saved is kept aside until it is. The passes are gone, so nobody can add to it
  async function keepUnsaved(school, day) {
    const left = (await unsaved(school)).filter((x) => x.day === day);
    for (let i = 0; i < left.length; i += 10) {
      await Promise.all(left.slice(i, i + 10).map(async (x) => {
        const v = await read(markingAt(x));
        if (v === null) return;
        await write({ [keptAt(x)]: v }, 60_000);
        if ((await read(unsavedAt(x))) === null) await write({ [keptAt(x)]: null }); // it was saved in that moment
      }));
    }
  }

  // everything someone has in the live lessons they've been in that day: [the lesson's path]
  const placesOf = async (school, day, person) => Object.entries((await read(`${folder(school, day)}/places/${person}`)) || {})
    .flatMap(([cls, lessons]) => Object.keys(lessons).map((lesson) => lessonAt(school, day, cls, lesson)));

  // A shared board a teacher has saved that hadn't ended then: which classes it's saved for, so that it can be saved again once it has. A class
  // says "no" if somebody has deleted its copy since. x: { school, day, lesson, board }
  const boardAt = (x) => `${folder(x.school, x.day)}/boards/${x.lesson}/${x.board}`, listOf = (x) => `${x.school}/${x.day}/${x.lesson}/${x.board}`;
  const toSaveAt = (x) => `tosave/${listOf(x)}`, keptBoardAt = (x) => `keptboards/${listOf(x)}`;
  const boardsIn = (v, school, day) => Object.entries(v || {}).flatMap(([lesson, boards]) => Object.entries(boards).map(([board, classes]) => ({ school, day, lesson, board, classes, at: Math.max(0, ...Object.values(classes).filter(Number.isFinite)) })));
  // at midnight: the ones still on that list are kept aside until they're saved. Nobody can write on them any more
  async function keepBoards(school, day) {
    for (const x of boardsIn(await read(`tosave/${school}/${day}`), school, day)) {
      const v = x.at ? await read(boardAt(x)) : null;
      if (v === null) { await write({ [toSaveAt(x)]: null }); continue; }
      await write({ [keptBoardAt(x)]: v }, 60_000);
      if ((await read(toSaveAt(x))) === null) await write({ [keptBoardAt(x)]: null }); // it was saved in that moment
    }
  }

  // the shared boards a class has been on in that lesson today: [the board's path]. at: the lesson's path
  const boardsAt = async (at) => {
    const [cls, lesson] = at.split("/").slice(-2), home = at.slice(0, -`/live/${cls}/${lesson}`.length);
    return Object.keys((await read(`${at}/boards`)) || {}).map((id) => `${home}/boards/${lesson}/${id}`);
  };

  return {
    url,
    lessonAt,

    // pass: { until, in } for a student, { until, ends, staff, run: [class], watch: [class] } for staff (the school admin has
    // both for a class they don't teach. ends: when school ends today, or null)
    // classes: where they'll have live data. fresh: replace any pass they have; otherwise add these classes to it
    // was: an older pass of theirs to remove, { uid, day }
    async givePass({ school, day, uid, person, pass, classes, lesson, fresh, was }) {
      const at = `${folder(school, day)}/pass/${uid}`, all = (list) => Object.fromEntries((list || []).map((c) => [c, true]));
      const updates = { [`days/${day}/${school}`]: true };
      for (const cls of classes) updates[`${folder(school, day)}/places/${person}/${cls}/${lesson}`] = true;
      if (fresh) updates[at] = { ...pass, ...(pass.run ? { run: all(pass.run), watch: all(pass.watch) } : { in: all(pass.in) }) };
      else {
        updates[`${at}/until`] = pass.until; updates[`${at}/ends`] = pass.ends ?? null;
        for (const kind of pass.run ? ["run", "watch"] : ["in"]) for (const cls of classes) updates[`${at}/${kind}/${cls}`] = pass[kind]?.includes(cls) || null;
      }
      if (was && (was.uid !== uid || was.day !== day)) updates[`${folder(school, was.day)}/pass/${was.uid}`] = null;
      for (const cls of pass.in || []) updates[`${lessonAt(school, day, cls, lesson)}/blocked/${person}`] = null; // a fresh try
      await write(updates);
    },

    // when this student was last connected to a lesson, in milliseconds (now, if a page of theirs still is), or null;
    // and whether a page other than this one still is
    async lastHere({ school, cls, lesson, student, page, at }) {
      const pages = Object.entries((await read(`${lessonAt(school, dayOf(at), cls, lesson)}/here/${student}`)) || {});
      return {
        at: pages.length ? Math.max(...pages.map(([, p]) => p.gone || at)) : null,
        others: pages.some(([id, p]) => id !== page && !p.gone),
      };
    },

    // who has a class's lesson open and connected now: { students: Set of ids, screens: Set of the staff with a live screen open }
    async whosIn({ school, cls, lesson, at }) {
      const [here, screen] = await Promise.all(["here", "screen"].map((what) => read(`${lessonAt(school, dayOf(at), cls, lesson)}/${what}`)));
      const on = (people, there) => new Set(Object.entries(people || {}).filter(([, pages]) => Object.values(pages).some(there)).map(([id]) => id));
      return { students: on(here, (p) => !p.gone), screens: on(screen, () => true) };
    },

    // this student's page can't connect. gone: and now it has closed, which the live database can't notice for itself
    async blocked({ school, cls, lesson, student, at, gone = null }) {
      await write({ [`days/${dayOf(at)}/${school}`]: true, [`${lessonAt(school, dayOf(at), cls, lesson)}/blocked/${student}`]: { at, gone } });
    },

    // this class's Do Now for the lesson was switched: pages that have the lesson open are told at once
    async doNow({ school, cls, lesson, made, at }) {
      await write({ [`days/${dayOf(at)}/${school}`]: true, [`${lessonAt(school, dayOf(at), cls, lesson)}/class/doNow`]: made });
    },

    // the answers shown to this class: { <question>: { at, until } }
    async shown({ school, cls, lesson, at }) {
      return (await read(`${lessonAt(school, dayOf(at), cls, lesson)}/class/shown`)) || {};
    },

    // Marking that isn't in PostgreSQL yet: one student's in one lesson, or everyone's. place and the rest are as the live database
    // has them. at: when it was last written
    unsaved: (one) => (one ? unsaved(one.school, one.student, one.day, one.cls, one.lesson) : unsaved()),
    // what it is: { ink: { at, data, final }, label, mark }, or null
    marking: async (x) => inOne((await read(markingAt(x))) ?? (await read(keptAt(x)))),
    // it's saved now (or there's nothing to save), so it's off the list, unless it has been written on since it was read
    async markingSaved(x) {
      const r = await within(() => database().ref(unsavedAt(x)).transaction((v) => (v === null || v === x.at ? null : undefined)));
      if (r.committed) await write({ [keptAt(x)]: null });
    },

    // a shared board, all of it, or null. x: { school, day, lesson, board }
    // after midnight a page can still say it's gone, on a board that has been cleared: without its "about" it isn't the board
    board: async (x) => { const is = await read(boardAt(x)); return is?.about ? is : (await read(keptBoardAt(x))) ?? is; },
    // whether a teacher has it open: their page says so all the time (public/liveBoards.js)
    boardStaffed: async (x, now) => Object.values((await read(`${boardAt(x)}/on`)) || {}).some((v) => now - v.at < 60_000),
    // it's still open, but the teacher has gone, and what was on it then has been saved
    boardLeft: (x, yes) => write({ [`${toSaveAt(x)}/left`]: yes || null }),
    boardEnded: async (x) => (await read(`${boardAt(x)}/about/ended`)) !== null,
    // the classes a board is to be saved for when it ends: { <class>: when it was asked for, or "no" }
    boardList: async (x) => (await read(toSaveAt(x))) || {},
    async saveBoardLater(x, classes, at) { await write(Object.fromEntries(classes.map((c) => [`${toSaveAt(x)}/${c}`, at]))); },
    // every one of them, in every school: [{ school, day, lesson, board, classes, at }]
    boardsToSave: async () => Object.entries((await read("tosave")) || {}).flatMap(([school, days]) => Object.entries(days).flatMap(([day, v]) => boardsIn(v, school, day))),
    boardDone: (x) => write({ [toSaveAt(x)]: null, [keptBoardAt(x)]: null }),
    // A class's saved boards for this lesson have changed: pages that have it open are told. gone: a board whose copy for this class has been deleted
    async savedChanged({ school, cls, lesson, at, gone = null }) {
      const day = dayOf(at);
      await write({ [`days/${day}/${school}`]: true, [`${lessonAt(school, day, cls, lesson)}/class/saved`]: at, ...(gone ? { [`${toSaveAt({ school, day, lesson, board: gone })}/${cls}`]: "no" } : {}) });
    },

    // whether this member of staff is shown as viewing the class's lesson now
    async isViewing({ school, cls, lesson, staff, at }) {
      return !!(await read(`${lessonAt(school, dayOf(at), cls, lesson)}/viewing/${staff}`));
    },

    // passes: [{ school_id, day, person, uid }]. The passes go first: that alone stops anyone still listening. Then what
    // says the person is there, because a page that's been cut off can't clear it itself. Their work stays until midnight.
    async removePasses(passes) {
      await write(Object.fromEntries(passes.map((p) => [`${folder(p.school_id, p.day)}/pass/${p.uid}`, null])));
      const out = {};
      await Promise.all(passes.map(async (p) => {
        const places = await placesOf(p.school_id, p.day, p.person);
        for (const at of places) for (const what of [...["here", "doing", "blocked", "viewing", "screen", "wall"].map((what) => `${what}/${p.person}`), `students/${p.person}/screen`]) out[`${at}/${what}`] = null;
        // on a shared board a student has gone, and a teacher's page has stopped
        for (const board of (await Promise.all(places.map(boardsAt))).flat()) out[p.uid.startsWith("stu_") ? `${board}/here/${p.person}/gone` : `${board}/on/${p.person}`] = p.uid.startsWith("stu_") ? Date.now() : null;
      }));
      if (Object.keys(out).length) await write(out);
    },

    // everything from before today, in every school, but for marking and boards that are still to be saved. One school's failure doesn't stop the others, but is still reported
    async clearBefore(today) {
      const days = (await within(() => database().ref("days").orderByKey().endBefore(today).get())).val() || {};
      const cleared = [], failed = [];
      for (const [day, schools] of Object.entries(days)) {
        for (const school of Object.keys(schools)) {
          try {
            await write({ [`${folder(school, day)}/pass`]: null }, 60_000);
            await keepUnsaved(school, day);
            await keepBoards(school, day);
            await write({ [folder(school, day)]: null, [`days/${day}/${school}`]: null }, 60_000);
            cleared.push({ day, school });
          } catch (e) {
            console.error(`clearing ${day} for ${school}:`, e);
            failed.push({ day, school });
          }
        }
      }
      if (failed.length) throw new Error(`The live database wasn't cleared for: ${failed.map((f) => `${f.school} ${f.day}`).join(", ")}`);
      return cleared;
    },

    // Call these after the database rows are gone, as with files.js. Steps 6 and 7 call them. Whatever is stored about a
    // student outside these places must be added here.
    async deleteStudentLive(school, student) {
      if (!/^s[a-z0-9]{8}$/.test(student || "")) throw new Error("Which student's live data?");
      folder(school, "2000-01-01"); // a real school id
      for (const [day, schools] of Object.entries((await read("days")) || {})) {
        if (!schools[school]) continue;
        const places = await placesOf(school, day, student), boards = (await Promise.all(places.map(boardsAt))).flat();
        await write(Object.fromEntries([`${folder(school, day)}/pass/stu_${student}`, `${folder(school, day)}/places/${student}`,
          ...places.flatMap((at) => ["here", "doing", "blocked", "students", "to", "marking", "open"].map((what) => `${at}/${what}/${student}`)),
          ...boards.flatMap((at) => ON_BOARD.map((what) => `${at}/${what}/${student}`))].map((at) => [at, null])));
      }
      const kept = Object.entries((await read(`keptboards/${school}`)) || {}).flatMap(([day, lessons]) => Object.entries(lessons).flatMap(([lesson, boards]) => Object.keys(boards).map((board) => keptBoardAt({ school, day, lesson, board }))));
      await write({ [`unsaved/${school}/${student}`]: null, [`kept/${school}/${student}`]: null, ...Object.fromEntries(kept.flatMap((at) => ON_BOARD.map((what) => [`${at}/${what}/${student}`, null]))) });
    },
    async deleteSchoolLive(school) {
      folder(school, "2000-01-01"); // a real school id
      const days = Object.keys((await read("days")) || {});
      await write({ ...Object.fromEntries(["schools", "unsaved", "kept", "tosave", "keptboards"].map((what) => [`${what}/${school}`, null])), ...Object.fromEntries(days.map((day) => [`days/${day}/${school}`, null])) });
    },
  };
}

// The nightly clearing (midnight in London): every pass and all live data from the days before, except marking that couldn't be
// saved and shared boards that a teacher saved but never closed, which are kept until they are (marking.js, saveMissed; boards.js, finishSaved). It needs nothing from PostgreSQL, and changes nothing there: "Opened lesson" and "Closed lesson" are in sign_ins.
export const clearLive = ({ live, now = Date.now }) => live.clearBefore(dayOf(now()));

// Removes the passes the database has marked, and any past their time. Run straight after a request that marked one, and
// once a minute for the rest. If the live database can't be reached they stay marked, and the next try gets them.
export async function removeMarked({ db, live }) {
  let n, all = 0;
  do all += n = await db.passesToRemove(MANY, live.removePasses); while (n === MANY);
  return all;
}
