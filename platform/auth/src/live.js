// The live database (Firebase Realtime Database, Belgium): the only module that writes to it. What each place is for,
// and who may use it, is in liveRules.js. It holds ids, never names.
//
// Opening a live lesson gives the person's account a pass there, for their school, their classes and today only. The
// pass is what the database's rules check. It stops counting at midnight in London, and it's removed straight away when
// the person's access changes (the database lists those: migration 0019).
import { dayOf } from "./london.js";

export const MANY = 500; // passes removed in one go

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
  // everything someone has in the live lessons they've been in that day: [the lesson's path]
  const placesOf = async (school, day, person) => Object.entries((await read(`${folder(school, day)}/places/${person}`)) || {})
    .flatMap(([cls, lessons]) => Object.keys(lessons).map((lesson) => lessonAt(school, day, cls, lesson)));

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

    // whether this member of staff is shown as viewing the class's lesson now
    async isViewing({ school, cls, lesson, staff, at }) {
      return !!(await read(`${lessonAt(school, dayOf(at), cls, lesson)}/viewing/${staff}`));
    },

    // passes: [{ school_id, day, person, uid }]. The passes go first: that alone stops anyone still listening. Then what
    // says the person is there, because a page that's been cut off can't clear it itself. Their work stays until midnight.
    async removePasses(passes) {
      await write(Object.fromEntries(passes.map((p) => [`${folder(p.school_id, p.day)}/pass/${p.uid}`, null])));
      const places = (await Promise.all(passes.map(async (p) => (await placesOf(p.school_id, p.day, p.person))
        .flatMap((at) => ["here", "doing", "blocked", "viewing", "screen"].map((what) => `${at}/${what}/${p.person}`))))).flat();
      if (places.length) await write(Object.fromEntries(places.map((at) => [at, null])));
    },

    // everything from before today, in every school. One school's failure doesn't stop the others, but is still reported
    async clearBefore(today) {
      const days = (await within(() => database().ref("days").orderByKey().endBefore(today).get())).val() || {};
      const cleared = [], failed = [];
      for (const [day, schools] of Object.entries(days)) {
        for (const school of Object.keys(schools)) {
          try {
            await write({ [`${folder(school, day)}/pass`]: null }, 60_000);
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

    // Call these after the database rows are gone, as with files.js. Steps 6 and 7 call them. Whatever parts 3c and 4 of
    // step 5 store about a student outside these places must be added here.
    async deleteStudentLive(school, student) {
      if (!/^s[a-z0-9]{8}$/.test(student || "")) throw new Error("Which student's live data?");
      for (const [day, schools] of Object.entries((await read("days")) || {})) {
        if (!schools[school]) continue;
        const places = await placesOf(school, day, student);
        await write(Object.fromEntries([`${folder(school, day)}/pass/stu_${student}`, `${folder(school, day)}/places/${student}`,
          ...places.flatMap((at) => ["here", "doing", "blocked", "students", "to"].map((what) => `${at}/${what}/${student}`))].map((at) => [at, null])));
      }
    },
    async deleteSchoolLive(school) {
      folder(school, "2000-01-01"); // a real school id
      const days = Object.keys((await read("days")) || {});
      await write({ [`schools/${school}`]: null, ...Object.fromEntries(days.map((day) => [`days/${day}/${school}`, null])) });
    },
  };
}

// The nightly clearing (midnight in London): every pass and all live data from the days before. It needs nothing from
// PostgreSQL, and changes nothing there: "Opened lesson" and "Closed lesson" are in sign_ins.
export const clearLive = ({ live, now = Date.now }) => live.clearBefore(dayOf(now()));

// Removes the passes the database has marked, and any past their time. Run straight after a request that marked one, and
// once a minute for the rest. If the live database can't be reached they stay marked, and the next try gets them.
export async function removeMarked({ db, live }) {
  let n, all = 0;
  do all += n = await db.passesToRemove(MANY, live.removePasses); while (n === MANY);
  return all;
}
