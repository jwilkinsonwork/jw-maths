// Applies platform/db/migrations/*.sql in order, each in its own transaction, as platform_owner
// (a file whose first line is "-- run as: admin" runs as the connecting admin instead).
// Every applied file is recorded with its checksum; if an applied file has changed, the run stops.
// Forward only: to change the database, add a new numbered file.
//
// Usage: DATABASE_URL=postgres://<admin>@<host>:5432/<database> node scripts/migrate.js
import { readFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import path from "node:path";
import pg from "pg";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const MIGRATIONS_DIR = path.join(HERE, "..", "migrations");

export function listMigrations(dir = MIGRATIONS_DIR) {
  return readdirSync(dir)
    .filter((f) => /^\d{4}_[a-z0-9_]+\.sql$/.test(f))
    .sort()
    .map((name) => {
      const sql = readFileSync(path.join(dir, name), "utf8").replace(/\r\n/g, "\n");
      return {
        name,
        sql,
        checksum: createHash("sha256").update(sql).digest("hex"),
        asAdmin: /^--\s*run as:\s*admin\b/.test(sql),
      };
    });
}

export async function migrate(client, { dir = MIGRATIONS_DIR, log = () => {} } = {}) {
  await client.query(`create table if not exists schema_migrations (
    name text primary key, checksum text not null, applied_at timestamptz not null default now())`);
  const done = new Map((await client.query("select name, checksum from schema_migrations")).rows.map((r) => [r.name, r.checksum]));
  const applied = [];
  for (const m of listMigrations(dir)) {
    if (done.has(m.name)) {
      if (done.get(m.name) !== m.checksum) {
        throw new Error(`Migration ${m.name} has changed since it was applied. Add a new migration instead of editing an applied one.`);
      }
      continue;
    }
    await client.query("begin");
    try {
      if (!m.asAdmin) await client.query("set local role platform_owner");
      await client.query(m.sql);
      await client.query("reset role");
      await client.query("insert into schema_migrations (name, checksum) values ($1, $2)", [m.name, m.checksum]);
      await client.query("commit");
    } catch (e) {
      await client.query("rollback");
      throw new Error(`${m.name}: ${e.message}`);
    }
    applied.push(m.name);
    log(`applied ${m.name}`);
  }
  return applied;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error("Set DATABASE_URL to an admin connection, e.g. postgres://postgres:postgres@localhost:5432/platform_dev");
    process.exit(1);
  }
  const client = new pg.Client({ connectionString: url });
  await client.connect();
  try {
    const applied = await migrate(client, { log: console.log });
    console.log(applied.length ? `${applied.length} migration(s) applied.` : "Up to date.");
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  } finally {
    await client.end();
  }
}
