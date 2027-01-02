// The settings chain, as agreed 16 Dec 2026: the company's default, then the school's own value, then a class's.
// A setting the company has locked is always the company's. Defaults are rows in company_settings, so they can change
// without new code. The database records every change itself: who, when, from what and to what (setting_changes).
import { Refused } from "./requests.js";
import { classTaughtBy, classToRead, mayFor, permissionsOf } from "./access.js";
import { settle } from "./completion.js";
import { MODES } from "./doNowRules.js";

const percent = (lowest) => (v) => (Number.isInteger(v) && v >= lowest && v <= 100 ? v : undefined);

// scopes: who can change it besides the company: the school admin ("school"), and staff for a class ("class")
// read: the value if it's a good one, otherwise undefined
// good: what a new value must be too, where read puts right an old one. none: the value with no company default
// permission: what the class's teachers need. Every key of one group is viewed and changed together.
const yesNo = (v) => (typeof v === "boolean" ? v : undefined);
// School hours, day by day, as today's setting keeps them: { 1 (Monday) to 5: ["08:30", "15:30"], or [] for closed }. A day
// that isn't given, or isn't a good one, has today's hours
const DAY_HOURS = ["08:30", "15:30"], time = (v) => typeof v === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(v);
const dayHours = (d) => (!Array.isArray(d) ? DAY_HOURS : !d.length ? [] : d.length === 2 && d.every(time) && d[0] < d[1] ? d : DAY_HOURS);
const schoolHours = (v) => (v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries([1, 2, 3, 4, 5].map((d) => [d, dayHours(v[d])])) : undefined);
const goodHours = (v) => !!v && typeof v === "object" && Object.keys(v).join() === "1,2,3,4,5" && Object.values(v).every((d) => Array.isArray(d) && (!d.length || (d.length === 2 && d.every(time) && d[0] < d[1])));
const SETTINGS = {
  level: { scopes: [], read: (v) => (["0", "1", "2", "3"].includes(String(v)) ? Number(v) : undefined) }, // a class's level: changed in levels.js
  doneGreen: { scopes: ["school", "class"], read: percent(10) },
  doneYellow: { scopes: ["school", "class"], read: percent(10) },
  doneRed: { scopes: ["school", "class"], read: percent(10) },
  doneExpectedRed: { scopes: ["school", "class"], read: yesNo },
  donePassMark: { scopes: ["school", "class"], read: percent(0) },
  doneDoNow: { scopes: [], read: (v) => (Array.isArray(v) && v.length === 3 && v.every((x) => percent(0)(x) !== undefined) ? v : undefined) },
  // Mind the Gap (part 4). gapF: percent right first time, of the questions answered. gapStays: whether a topic added for
  // unfinished work stays until it's cleared (true), or comes off once the work is finished (false)
  gapF: { group: "gap", scopes: ["school", "class"], read: percent(10) },
  gapStays: { group: "gap", scopes: ["school", "class"], read: yesNo },
  // a class's automatic due dates: changed on the class's own screen (step 6), like its level
  due: { group: "due", scopes: [], read: (v) => (v === "monday" || v === "none" ? v : undefined) },
  // the school's own (step 6c). parentOn: whether parents can sign in. The sign-in functions in the database read it too, and
  // stop a parent at their next request once it's off. It has no company default or lock yet: the console (step 7) brings them
  hours: { group: "school", scopes: ["school"], read: schoolHours, good: goodHours },
  parentOn: { group: "school", scopes: ["school"], read: yesNo, none: false },
  // a class's Do Now (part 6). dnMode: the one it usually has. dnThr: the percent wrong first time that makes a class mistake
  dnMode: { group: "donow", scopes: ["class"], read: (v) => (MODES.includes(v) ? v : undefined) },
  dnThr: { group: "donow", scopes: ["class"], read: percent(5) },
  // Leader learning walk (step 5): whether leaders may look at the live lessons of classes they don't teach. Turning it
  // off takes their passes away at once (the database marks them, requests.js removes them)
  leaderWalk: { group: "live", scopes: ["school"], read: yesNo },
  // whether lessons record when a student leaves, in school hours (leaving.js). Today's setting has the same name
  offtab: { group: "live", scopes: ["school"], read: yesNo },
};
const GROUPS = {
  completion: { permission: "set:completion", after: (t, cls) => settle(t, { cls: cls?.id }) },
  gap: { permission: "set:gap" }, // it applies the next time work is checked (J, 25 Dec 2026)
  live: { permission: null }, // the school admin only: it has no class scope
  school: { permission: null }, // the same
  donow: { permission: null }, // any of the class's teachers, as today. It applies to the next Do Now that's made
};
const keysOf = (group) => Object.keys(SETTINGS).filter((k) => (SETTINGS[k].group || "completion") === group);
export const changeableIn = (group) => keysOf(group).filter((k) => SETTINGS[k].scopes.length);
export const COMPLETION = keysOf("completion");
const ALL = Object.keys(SETTINGS);

async function stored(db, classIds, keys) {
  const company = (await db.query("select key, value, locked from company_settings where key = any($1)", [keys])).rows;
  const own = (await db.query(
    "select key, value, scope, class_id from settings where key = any($1) and (scope = 'school' or (scope = 'class' and class_id = any($2)))", [keys, classIds])).rows;
  return { company, own };
}
function chain({ company, own }, key, classId) {
  const read = (row) => (row ? SETTINGS[key].read(row.value) : undefined);
  const co = company.find((r) => r.key === key);
  const from = {
    company: read(co) ?? SETTINGS[key].none,
    school: read(own.find((r) => r.key === key && r.scope === "school")),
    class: classId ? read(own.find((r) => r.key === key && r.scope === "class" && r.class_id === classId)) : undefined,
  };
  if (from.company === undefined) throw new Error(`company_settings has no good default for ${key}`);
  const which = co?.locked ? "company" : ["class", "school", "company"].find((w) => from[w] !== undefined);
  return { value: from[which], from: which, locked: !!co?.locked, at: from };
}

// (class id or null) -> the settings that apply there: { level, doneGreen, ... gapF, gapStays, due }
export async function settingsFor(db, classIds) {
  const s = await stored(db, [...new Set(classIds.filter(Boolean))], ALL);
  const made = new Map();
  return (classId) => {
    if (!made.has(classId)) made.set(classId, Object.fromEntries(ALL.map((k) => [k, chain(s, k, classId).value])));
    return made.get(classId);
  };
}

const who = (r) => r.name || r.by_label;

// Staff: { cls (or none: the school's own) } ->
//   settings: [{ key, value, from: "company" | "school" | "class", locked, company, school, class }]: company, school and
//     class each say { value, by, at }: by and at are null if it's never been changed; school and class are null if not set
//   changes: [{ key, scope, old, new, by, at }], newest first; may: which of the two this person can change
async function viewGroup(t, group) {
  const { ctx, db, input } = t;
  const keys = keysOf(group);
  if (ctx.kind !== "staff") throw new Refused(403, "staff-only");
  const cls = input.cls === undefined || input.cls === null ? null : await classToRead(t, input.cls);
  const s = await stored(db, cls ? [cls.id] : [], keys);
  const changes = [
    ...(await db.query(
      `select c.key, c.scope, c.old_value, c.new_value, c.at, c.by_label, s.name from setting_changes c left join staff s on s.school_id = c.school_id and s.id = c.by_staff_id
        where c.key = any($1) and (c.scope = 'school' or (c.scope = 'class' and c.class_id = $2)) order by c.at desc, c.id limit 200`, [keys, cls?.id ?? null])).rows,
    ...(await db.query(
      `select key, 'company' as scope, old_value, new_value, at, 'company' as by_label from company_setting_changes
        where key = any($1) and old_value is distinct from new_value order by at desc, id limit 200`, [keys])).rows,
  ].sort((a, b) => b.at - a.at);
  return {
    settings: keys.map((key) => {
      const c = chain(s, key, cls?.id);
      const one = (scope) => {
        if (c.at[scope] === undefined) return null;
        const last = changes.find((x) => x.key === key && x.scope === scope);
        return { value: c.at[scope], by: last ? who(last) : null, at: last?.at ?? null };
      };
      return { key, value: c.value, from: c.from, locked: c.locked, company: one("company"), school: one("school"), class: one("class") };
    }),
    changes: changes.map((x) => ({ key: x.key, scope: x.scope, old: x.old_value, new: x.new_value, by: who(x), at: x.at })),
    may: {
      school: ctx.role === "admin" && keys.some((k) => SETTINGS[k].scopes.includes("school")),
      class: !!cls && keys.some((k) => SETTINGS[k].scopes.includes("class")) && (ctx.role === "admin" || (cls.teaches && (!GROUPS[group].permission || (await permissionsOf(t))[GROUPS[group].permission]))),
    },
  };
}
export const view = (t) => viewGroup(t, "completion");
export const gapView = (t) => viewGroup(t, "gap");
export const doNowView = (t) => viewGroup(t, "donow");
export const liveView = (t) => viewGroup(t, "live");
export const schoolView = (t) => viewGroup(t, "school");

// puts one value in the school's settings (classId null) or a class's, or takes it out (null). The database records it
export async function store(db, classId, key, value) {
  const scope = classId ? "class" : "school";
  if (value === null) return db.query("delete from settings where scope = $1 and class_id is not distinct from $2 and key = $3", [scope, classId, key]);
  return db.query(
    `insert into settings (school_id, scope, class_id, key, value) values (app_school_id(), $1, $2, $3, $4)
     on conflict (school_id, scope, class_id, staff_id, key) do update set value = excluded.value`, [scope, classId, key, JSON.stringify(value)]);
}
// which of these settings the company has locked
export const lockedIn = async (db, keys) => (await db.query("select key from company_settings where key = any($1) and locked", [keys])).rows.map((r) => r.key);

// The school admin for the school; for a class, the school admin or the class's teachers with the group's permission
// ("set:completion", or "set:gap" for Mind the Gap; Do Now needs none, and is set class by class).
// { cls (or none), values: { key: value, or null to go back to the level above } } -> what view gives.
// It applies from now on: lessons already complete stay complete, and unfinished ones are judged again straight away. A
// Mind the Gap setting applies the next time work is checked.
async function changeGroup(t, group) {
  const { ctx, db, input } = t;
  const keys = keysOf(group), changeable = changeableIn(group);
  if (ctx.kind !== "staff") throw new Refused(403, "staff-only");
  const cls = input.cls === undefined || input.cls === null ? null : await classTaughtBy(t, input.cls);
  if (cls) { if (GROUPS[group].permission) await mayFor(t, GROUPS[group].permission); } else if (ctx.role !== "admin") throw new Refused(403, "not-allowed");
  const scope = cls ? "class" : "school";
  const values = input.values && typeof input.values === "object" && !Array.isArray(input.values) ? Object.entries(input.values) : [];
  if (!values.length) throw new Refused(400, "values");
  const locked = await lockedIn(db, changeable);
  for (const [key, value] of values) {
    if (!keys.includes(key)) throw new Refused(400, "setting");
    if (!changeable.includes(key)) throw new Refused(403, "company-only");
    if (!SETTINGS[key].scopes.includes(scope)) throw new Refused(403, `${SETTINGS[key].scopes[0]}-only`);
    if (locked.includes(key)) throw new Refused(403, "locked");
    if (value !== null && (SETTINGS[key].read(value) === undefined || SETTINGS[key].good?.(value) === false)) throw new Refused(400, "value");
    await store(db, cls?.id ?? null, key, value);
  }
  await GROUPS[group].after?.(t, cls);
  return viewGroup(t, group);
}
export const change = (t) => changeGroup(t, "completion");
export const gapChange = (t) => changeGroup(t, "gap");
export const doNowChange = (t) => changeGroup(t, "donow");
export const liveChange = (t) => changeGroup(t, "live");
export const schoolChange = (t) => changeGroup(t, "school");
