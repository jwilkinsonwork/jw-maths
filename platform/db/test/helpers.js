// Test set-up: a fresh database per test file, migrated and seeded with the made-up schools,
// plus two login roles that act as the server code (platform_app) and the company console (platform_company).
import assert from "node:assert/strict";
import pg from "pg";
import { migrate } from "../scripts/migrate.js";
import { seed } from "../scripts/seed.js";

export const ADMIN_URL = process.env.DATABASE_URL || "postgres://postgres:postgres@localhost:5432/postgres";
const TEST_PASSWORD = "local-test-only"; // local test logins only, never a real database
export const A = "testa";
export const B = "testb";

// tables with no school_id (they hold no school's data)
export const COMPANY_TABLES = ["schools", "company_users", "company_settings", "company_setting_changes", "subjects", "specifications", "units", "unit_specifications", "lessons", "lesson_versions", "lesson_specifications", "gap_topics", "gap_questions", "test_questions", "do_now_questions", "sign_in_locks", "console_sessions"];
// school tables with their own rules (the rest get protect_school_table)
export const SPECIAL_TABLES = ["company_access", "company_log", "errors", "sign_in_attempts", "staff_shared_flags", "setting_changes", "live_passes"];

function withDb(url, name) {
  const u = new URL(url);
  u.pathname = "/" + name;
  return u.toString();
}

export async function setupDb() {
  const name = `platform_test_${process.pid}_${Date.now()}`;
  const root = new pg.Client({ connectionString: ADMIN_URL });
  await root.connect();
  await root.query(`create database ${name}`);
  await root.end();
  const url = withDb(ADMIN_URL, name);
  const admin = new pg.Client({ connectionString: url });
  await admin.connect();
  await migrate(admin);
  await admin.query(`do $$ begin
    if not exists (select 1 from pg_roles where rolname = 'platform_test_app') then
      create role platform_test_app login password '${TEST_PASSWORD}' in role platform_app;
    end if;
    if not exists (select 1 from pg_roles where rolname = 'platform_test_company') then
      create role platform_test_company login password '${TEST_PASSWORD}' in role platform_company;
    end if;
  end $$`);
  const data = await seed(admin);
  const connect = async (user) => {
    const u = new URL(url);
    u.username = user;
    u.password = TEST_PASSWORD;
    const c = new pg.Client({ connectionString: u.toString() });
    await c.connect();
    return c;
  };
  const app = await connect("platform_test_app");
  const company = await connect("platform_test_company");
  return {
    name, url, admin, app, company, data, connect,
    async teardown() {
      await app.end();
      await company.end();
      await admin.end();
      const r = new pg.Client({ connectionString: ADMIN_URL });
      await r.connect();
      await r.query(`drop database ${name} with (force)`);
      await r.end();
    },
  };
}

// Runs fn in a transaction with the school set as server code will set it, then rolls back. As one of the server's own jobs, which
// sees all of its school: saved boards are hidden from everyone but their class (saved_boards.test.js).
export async function inSchool(client, school, fn) {
  await client.query("begin");
  try {
    if (school) await client.query("select set_config('app.school_id', $1, true), set_config('app.account_kind', 'job', true)", [school]);
    return await fn();
  } finally {
    await client.query("rollback");
  }
}

// Runs fn in a transaction where the company has opened the school (open_school), then rolls back.
export async function asCompanyIn(company, school, companyUserId, fn) {
  await company.query("begin");
  try {
    if (school) await company.query("select open_school($1, $2, 'test')", [school, companyUserId]);
    return await fn();
  } finally {
    await company.query("rollback");
  }
}

// Expects the promise to fail with this SQLSTATE (and message, if given).
export async function rejects(promise, code, message) {
  let err = null;
  try {
    await promise;
  } catch (e) {
    err = e;
  }
  assert.ok(err, `expected an error ${code}, but it succeeded`);
  assert.equal(err.code, code, `expected ${code}, got ${err.code}: ${err.message}`);
  if (message) assert.match(err.message, message);
  return err;
}

export async function count(client, sql, params = []) {
  return Number((await client.query(sql, params)).rows[0].n);
}

// every table in the database (public schema), the ones with school_id, and the ones with student_id
export async function catalog(admin) {
  const tables = (await admin.query(`
    select c.relname as name, c.relrowsecurity as rls, c.relforcerowsecurity as forced,
           exists (select 1 from pg_attribute a where a.attrelid = c.oid and a.attname = 'school_id' and not a.attisdropped) as has_school,
           exists (select 1 from pg_attribute a where a.attrelid = c.oid and a.attname = 'student_id' and not a.attisdropped) as has_student,
           (select format_type(a.atttypid, a.atttypmod) from pg_attribute a where a.attrelid = c.oid and a.attname = 'id' and not a.attisdropped) as id_type
      from pg_class c join pg_namespace n on n.oid = c.relnamespace
     where n.nspname = 'public' and c.relkind = 'r'
     order by c.relname`)).rows;
  const schoolTables = tables.filter((t) => t.has_school).map((t) => t.name);
  return {
    tables,
    schoolTables,
    standard: schoolTables.filter((t) => !SPECIAL_TABLES.includes(t)),
    studentTables: tables.filter((t) => t.has_student).map((t) => t.name),
  };
}

// a new id of the right kind for this table
export function freshId(table) {
  if (table === "students") return `sz${Math.random().toString(36).slice(2, 9).padEnd(7, "0")}`;
  return crypto.randomUUID();
}
