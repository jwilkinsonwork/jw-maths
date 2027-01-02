// What a school's leaders and teachers may do: set by its admin, for everybody with a role or for one person, whose own setting
// wins (J, 16 Dec 2026). The admin always has every permission. access.js says what each one is, and checks it.
import { Refused } from "./requests.js";
import { PERMISSIONS } from "./access.js";
import { changeableIn, lockedIn } from "./settings.js";

const ROLES = ["teacher", "leader"];
const adminOnly = (ctx) => { if (ctx.kind !== "staff") throw new Refused(403, "staff-only"); if (ctx.role !== "admin") throw new Refused(403, "not-allowed"); };

// the permissions that would open nothing, because the company has locked every setting they're for
async function lockedOnes(db) {
  const groups = Object.entries(PERMISSIONS).filter(([, p]) => p.settings), locked = await lockedIn(db, groups.flatMap(([, p]) => changeableIn(p.settings)));
  return new Set(groups.filter(([, p]) => changeableIn(p.settings).every((k) => locked.includes(k))).map(([k]) => k));
}

// The school admin -> { permissions: [{ key, what, on: whether staff have it until the admin says, locked,
//     roles: { teacher, leader }: true, false, or null for "as it comes" }],
//   staff: [{ id, name, role, own: { key: true or false }, has: { key: what that comes to } }] }: teachers and leaders, by name.
//     A key that isn't in own goes by their role
export async function view({ ctx, db }) {
  adminOnly(ctx);
  const keys = Object.keys(PERMISSIONS), locked = await lockedOnes(db);
  const rows = (await db.query("select role, staff_id, permission, allowed from permissions where permission = any($1)", [keys])).rows;
  const said = (key, who) => rows.find((r) => r.permission === key && (r.role ?? r.staff_id) === who)?.allowed ?? null;
  const people = (await db.query("select id, name, role from staff where active and role = any($1) order by name, id", [ROLES])).rows;
  return {
    permissions: keys.map((key) => ({ key, what: PERMISSIONS[key].what, on: PERMISSIONS[key].on, locked: locked.has(key), roles: Object.fromEntries(ROLES.map((r) => [r, said(key, r)])) })),
    staff: people.map((p) => ({
      ...p,
      own: Object.fromEntries(keys.map((k) => [k, said(k, p.id)]).filter(([, v]) => v !== null)),
      has: Object.fromEntries(keys.map((k) => [k, said(k, p.id) ?? said(k, p.role) ?? PERMISSIONS[k].on])),
    })),
  };
}

// The school admin: { permission, role: "teacher" or "leader", or staff: an id, allowed: true, false, or null to go back to how it
// comes (for a person, to their role's) } -> what view gives. It applies from their next request
export async function change(t) {
  const { ctx, db, input } = t, { permission, role, staff, allowed } = input;
  adminOnly(ctx);
  if (!Object.hasOwn(PERMISSIONS, permission)) throw new Refused(400, "permission");
  if (![true, false, null].includes(allowed)) throw new Refused(400, "allowed");
  if ((role === undefined) === (staff === undefined) || (role !== undefined && !ROLES.includes(role))) throw new Refused(400, "who");
  if (staff !== undefined) {
    const p = typeof staff !== "string" ? null : (await db.query("select role from staff where id::text = $1 and active", [staff])).rows[0];
    if (!p) throw new Refused(404, "no-such-staff");
    if (!ROLES.includes(p.role)) throw new Refused(400, "admin-has-all");
  }
  if (allowed && (await lockedOnes(db)).has(permission)) throw new Refused(403, "locked");
  const who = staff === undefined ? ["role", role] : ["staff_id", staff];
  if (allowed === null) await db.query(`delete from permissions where ${who[0]} = $1 and permission = $2`, [who[1], permission]);
  else {
    await db.query(
      `insert into permissions (school_id, ${who[0]}, permission, allowed) values (app_school_id(), $1, $2, $3)
       on conflict (school_id, ${who[0]}, permission) where ${staff === undefined ? "staff_id" : "role"} is null do update set allowed = excluded.allowed`, [who[1], permission, allowed]);
  }
  return view(t);
}
