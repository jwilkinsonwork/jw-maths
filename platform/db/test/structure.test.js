// The rules every table must follow, checked against the database itself (not a hand-kept list),
// so a table added later without them makes these tests fail.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { setupDb, catalog, COMPANY_TABLES, SPECIAL_TABLES } from "./helpers.js";

let db, cat;
before(async () => {
  db = await setupDb();
  cat = await catalog(db.admin);
});
after(async () => db && db.teardown());

const fks = async (admin) => (await admin.query(`
  select con.conname, src.relname as from_table, dst.relname as to_table, con.confdeltype as on_delete,
         array(select a.attname::text from unnest(con.conkey) k join pg_attribute a on a.attrelid = con.conrelid and a.attnum = k order by a.attname) as cols
    from pg_constraint con
    join pg_class src on src.oid = con.conrelid
    join pg_class dst on dst.oid = con.confrelid
   where con.contype = 'f'`)).rows;

test("every table is a company table or carries school_id", () => {
  const allowed = new Set([...COMPANY_TABLES, "schema_migrations"]);
  const stray = cat.tables.filter((t) => !t.has_school && !allowed.has(t.name)).map((t) => t.name);
  assert.deepEqual(stray, [], `tables with no school_id that aren't company tables: ${stray.join(", ")}`);
  for (const t of SPECIAL_TABLES) assert.ok(cat.schoolTables.includes(t), `${t} should exist`);
  assert.ok(cat.standard.length >= 30, `expected the school tables, found ${cat.standard.length}`);
});

test("every school table has row-level security switched on and forced", () => {
  const bad = cat.tables.filter((t) => t.has_school && !(t.rls && t.forced)).map((t) => t.name);
  assert.deepEqual(bad, []);
});

// The sign-in functions (step 3) run as platform_signin and read a few school tables through their own rules.
// These are the only extra rules a school table may have, and each is for platform_signin alone.
const SIGNIN_RULES = {
  students: ["signin_reads:SELECT"],
  student_codes: ["signin_reads:SELECT"],
  staff: ["signin_binds:UPDATE", "signin_reads:SELECT"],
  settings: ["signin_reads:SELECT"],
  sign_in_orgs: ["signin_reads:SELECT"],
};
// Saved boards have a stricter rule on top of the school's: only the class (step 5, part 4d). And one that clears old ones each night
const CLASS_RULES = { saved_boards: ["only_the_class:ALL", "owner_clears:ALL"], saved_board_ink: ["only_the_class:ALL"] };

test("every ordinary school table has both school rules, the company change log, and school_id required", async () => {
  const pol = (await db.admin.query(`select tablename, policyname, permissive, roles::text[] as roles, cmd from pg_policies where schemaname = 'public'`)).rows;
  const trg = (await db.admin.query(`select c.relname from pg_trigger t join pg_class c on c.oid = t.tgrelid where t.tgname = 'log_company_changes'`)).rows.map((r) => r.relname);
  const notnull = (await db.admin.query(`select c.relname from pg_attribute a join pg_class c on c.oid = a.attrelid
    where a.attname = 'school_id' and a.attnotnull`)).rows.map((r) => r.relname);
  for (const t of cat.standard) {
    const p = pol.filter((x) => x.tablename === t);
    const app = p.find((x) => x.policyname === "app_own_school");
    const co = p.find((x) => x.policyname === "company_open_school");
    assert.ok(app && app.roles.includes("platform_app") && app.cmd === "ALL", `${t}: app rule`);
    assert.ok(co && co.roles.includes("platform_company") && co.cmd === "ALL", `${t}: company rule`);
    const extra = p.filter((x) => !["app_own_school", "company_open_school"].includes(x.policyname));
    assert.deepEqual(extra.map((x) => `${x.policyname}:${x.cmd}`).sort(), SIGNIN_RULES[t] || CLASS_RULES[t] || [],
      `${t}: only the two school rules, plus the agreed sign-in rules (found ${p.map((x) => x.policyname)})`);
    if (CLASS_RULES[t]) assert.equal(p.find((x) => x.policyname === "only_the_class").permissive, "RESTRICTIVE", `${t}: its class rule narrows the school's`);
    else for (const x of extra) assert.deepEqual(x.roles, ["platform_signin"], `${t}: ${x.policyname} must be for platform_signin only`);
    assert.ok(trg.includes(t), `${t}: company change log trigger`);
    assert.ok(notnull.includes(t), `${t}: school_id must be required`);
  }
  assert.ok(trg.includes("errors"), "errors: company change log trigger (the company can clear errors)");
});

test("every school table belongs to its school: deleting the school deletes its rows (logs keep theirs, unlinked)", async () => {
  const all = await fks(db.admin);
  for (const t of cat.schoolTables) {
    const f = all.find((x) => x.from_table === t && x.to_table === "schools" && x.cols.length === 1 && x.cols[0] === "school_id");
    assert.ok(f, `${t}: school_id must reference schools`);
    const want = ["company_access", "company_log"].includes(t) ? "n" : "c"; // n = set null, c = cascade
    assert.equal(f.on_delete, want, `${t}: on delete should be ${want === "c" ? "cascade" : "set null"}`);
  }
});

test("every link to a student, class, staff member or note includes the school", async () => {
  const all = await fks(db.admin);
  const linked = all.filter((f) => ["students", "classes", "staff", "notes"].includes(f.to_table));
  assert.ok(linked.length > 40, `expected many links, found ${linked.length}`);
  for (const f of linked) assert.ok(f.cols.includes("school_id"), `${f.from_table} -> ${f.to_table} (${f.conname}) must include school_id`);
});

test("every table with student_id links it to students; deleting the student deletes the row (company_log: unlinks it)", async () => {
  const all = await fks(db.admin);
  for (const t of cat.studentTables) {
    const f = all.find((x) => x.from_table === t && x.to_table === "students" && x.cols.includes("student_id"));
    assert.ok(f, `${t}: student_id must reference students`);
    assert.equal(f.on_delete, t === "company_log" ? "n" : "c", `${t}: wrong on-delete rule`);
  }
  assert.ok(cat.studentTables.length >= 24, `expected the student tables, found ${cat.studentTables.length}`);
});

test("platform_signin: nobody logs in as it, it can't skip the rules, owns no tables, and owns only the sign-in functions", async () => {
  const r = (await db.admin.query(`select rolcanlogin, rolsuper, rolbypassrls, rolcreaterole from pg_roles where rolname = 'platform_signin'`)).rows[0];
  assert.deepEqual(r, { rolcanlogin: false, rolsuper: false, rolbypassrls: false, rolcreaterole: false });
  const members = (await db.admin.query(`select r.rolname from pg_roles r
    where r.rolcanlogin and not r.rolsuper and pg_has_role(r.oid, 'platform_signin', 'member')`)).rows;
  assert.deepEqual(members, [], "no login (other than the database admin) may act as platform_signin");
  const tables = (await db.admin.query(`select c.relname from pg_class c where pg_get_userbyid(c.relowner) = 'platform_signin'`)).rows;
  assert.deepEqual(tables, []);
  const fns = (await db.admin.query(`select p.proname, p.prosecdef, p.proconfig from pg_proc p
    where pg_get_userbyid(p.proowner) = 'platform_signin' order by p.proname`)).rows;
  assert.deepEqual(fns.map((f) => f.proname), ["code_sign_in", "console_request", "sign_in_last_lock_end", "sign_in_limits",
    "sign_in_parent_access", "staff_sign_in", "start_request"]);
  for (const f of fns) {
    assert.equal(f.prosecdef, true, `${f.proname}: security definer`);
    assert.ok((f.proconfig || []).some((c) => c.startsWith("search_path=")), `${f.proname}: fixed search_path`);
  }
  const can = async (role, fn) => (await db.admin.query(`select has_function_privilege($1, $2, 'execute') as ok`, [role, fn])).rows[0].ok;
  for (const fn of ["code_sign_in(text, text, text, text)", "staff_sign_in(text, text, text, boolean, text, text, boolean, text, text)", "start_request(text, timestamptz)"]) {
    assert.equal(await can("platform_app", fn), true, `platform_app may call ${fn}`);
    assert.equal(await can("platform_company", fn), false, `platform_company may not call ${fn}`);
  }
  assert.equal(await can("platform_company", "console_request(text, timestamptz, boolean)"), true);
  assert.equal(await can("platform_app", "console_request(text, timestamptz, boolean)"), false);
});

test("the server roles can't skip the rules and own nothing", async () => {
  const roles = (await db.admin.query(`select rolname, rolsuper, rolbypassrls, rolcreaterole, rolcreatedb from pg_roles
    where rolname in ('platform_app', 'platform_company', 'platform_test_app', 'platform_test_company')`)).rows;
  assert.equal(roles.length, 4);
  for (const r of roles) {
    assert.equal(r.rolsuper, false, `${r.rolname} superuser`);
    assert.equal(r.rolbypassrls, false, `${r.rolname} bypasses row security`);
    assert.equal(r.rolcreaterole, false, `${r.rolname} can create roles`);
  }
  const owned = (await db.admin.query(`select c.relname, pg_get_userbyid(c.relowner) as owner from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind = 'r' and c.relname <> 'schema_migrations'`)).rows;
  for (const o of owned) assert.equal(o.owner, "platform_owner", `${o.relname} owned by ${o.owner}`);
  const both = (await db.admin.query(`select r.rolname from pg_roles r
    where pg_has_role(r.oid, 'platform_app', 'member') and pg_has_role(r.oid, 'platform_company', 'member') and not r.rolsuper`)).rows;
  assert.deepEqual(both, [], "no login may be in both platform_app and platform_company");
  const member = (await db.admin.query(`select pg_has_role('platform_test_app', 'platform_owner', 'member') as a,
    pg_has_role('platform_test_company', 'platform_owner', 'member') as c`)).rows[0];
  assert.deepEqual(member, { a: false, c: false });
});

test("the server roles have no rights on the migrations record", async () => {
  const r = (await db.admin.query(`select has_table_privilege('platform_app', 'schema_migrations', 'select') as a,
    has_table_privilege('platform_company', 'schema_migrations', 'select') as c`)).rows[0];
  assert.deepEqual(r, { a: false, c: false });
});

test("every table says what it is for", async () => {
  const missing = (await db.admin.query(`select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind = 'r' and c.relname <> 'schema_migrations' and obj_description(c.oid, 'pg_class') is null`)).rows;
  assert.deepEqual(missing.map((r) => r.relname), []);
});

test("the agreed log retention is recorded on the tables", async () => {
  const d = async (t) => (await db.admin.query(`select obj_description($1::regclass, 'pg_class') as d`, [t])).rows[0].d;
  assert.match(await d("sign_ins"), /this academic year plus last/);
  assert.match(await d("leaving_lessons"), /this academic year plus last/);
  assert.match(await d("absences"), /this academic year plus last/);
  assert.match(await d("errors"), /90 days/);
  assert.match(await d("sign_in_attempts"), /90 days/);
});
