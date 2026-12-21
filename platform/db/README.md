# Platform database (build step 1)

PostgreSQL tables for the multi-school platform, with school separation enforced by the database.
Decisions behind them: `platform/DECISIONS.md`.

## Run it locally
Needs PostgreSQL 16 and Node 22. `DATABASE_URL` is an admin connection to a local database (local only; never a real one).

```bash
npm install
```

```bash
DATABASE_URL=postgres://postgres:postgres@localhost:5432/platform_dev npm run migrate
```

```bash
DATABASE_URL=postgres://postgres:postgres@localhost:5432/platform_dev npm run seed
```

```bash
DATABASE_URL=postgres://postgres:postgres@localhost:5432/postgres npm test
```

The tests make a fresh database per test file (and drop it after), plus two local test logins, `platform_test_app` and `platform_test_company`.

## Files
- `migrations/`: numbered SQL files, forward only. Each runs once, in its own transaction, as `platform_owner` (a file whose first line is `-- run as: admin` runs as the admin). `schema_migrations` records each file's checksum; if an applied file changes, the run stops. To change a table, add a new file.
- `scripts/migrate.js`, `scripts/seed.js`: run the migrations; load the two made-up test schools.
- `test/`: separation, company access, deletion, structure and migration tests (`node:test`).

## Roles
- `platform_owner`: owns every table and function. Can't log in.
- `platform_app`: the server code for the student and staff sites. Sees one school at a time.
- `platform_company`: the company console. Sees no school until it opens one.
- No login may be in both `platform_app` and `platform_company`. Neither can skip row-level security.

## How schools are kept apart
- Every school table has `school_id`, with row-level security switched on and forced.
- The server code sets the school for each transaction: `select set_config('app.school_id', $1, true)`. It lasts only for that transaction, so a pooled connection can't carry it on. With no school set, nothing can be read or written.
- Links between rows include the school (`(school_id, student_id)` references `students (school_id, id)`), so a row can't point at another school's student, class, staff member or note.
- The company role calls `open_school(school, company user, reason)`, which writes a `company_access` row (60 minutes) and sets `app.company_access` for that transaction. A later request reuses the opening with `set_config('app.company_access', <access id>, true)`. Every change it makes is logged in `company_log`.

## Adding a table
1. Add a new migration file. Give the table `school_id text not null references schools (id) on delete cascade`.
2. Link to people with the school included: `foreign key (school_id, student_id) references students (school_id, id) on delete cascade` (classes, staff and notes the same way).
3. Call `select protect_school_table('your_table');` (school rules, grants and the company change log).
4. Add a `comment on table`: its source, what it serves, and its status.
5. Add rows to `scripts/seed.js` for both schools (and in `studentRows` if it has `student_id`).

The tests read the table list from the database, so a new table is checked automatically: a table missing any of the above makes them fail.

## Limits (for later steps)
- `platform_app` can set any school. The server code must take the school from the signed-in user's token, never from the request (step 3).
- The database separates schools, not people. Who may see what inside a school (a teacher's own classes, codes, groups, email) is checked by server code.
- Deleting a student or a school here removes their database rows only. Their Cloud Storage files and live-lesson data must be deleted by later steps.
- Log clean-up (sign-ins, leaving lessons, errors) is recorded as a rule on the tables; the job comes later.
