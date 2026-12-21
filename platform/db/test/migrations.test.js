// The migration runner: applies each file once, in order; stops if an applied file has changed.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { setupDb } from "./helpers.js";
import { migrate, listMigrations } from "../scripts/migrate.js";

let db;
before(async () => {
  db = await setupDb();
});
after(async () => db && db.teardown());

test("every migration is recorded once, in order, with its checksum", async () => {
  const files = listMigrations();
  const rows = (await db.admin.query("select name, checksum from schema_migrations order by name")).rows;
  assert.deepEqual(rows, files.map((f) => ({ name: f.name, checksum: f.checksum })));
});

test("running again changes nothing", async () => {
  assert.deepEqual(await migrate(db.admin), []);
});

test("an applied file that has changed stops the run", async () => {
  await db.admin.query("update schema_migrations set checksum = 'edited' where name = '0003_people.sql'");
  try {
    await assert.rejects(migrate(db.admin), /0003_people\.sql has changed since it was applied/);
  } finally {
    const real = listMigrations().find((f) => f.name === "0003_people.sql").checksum;
    await db.admin.query("update schema_migrations set checksum = $1 where name = '0003_people.sql'", [real]);
  }
});
