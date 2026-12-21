-- Build step 2: the record of each import run, and the company-wide errors list (J, 21 Dec 2026).

-- ===== import runs =====
-- One row per saved import of a school's export. Counts only: no names, no rows.

create table import_runs (
  id                uuid primary key default gen_random_uuid(),
  school_id         text not null references schools (id) on delete cascade,
  export_sha256     text not null,
  properties_sha256 text,
  config            jsonb not null,
  counts            jsonb not null,
  brake_override    text,
  ran_at            timestamptz not null default now(),
  created_at        timestamptz not null default now()
);
create index import_runs_school on import_runs (school_id, ran_at);
comment on table import_runs is 'New (step 2). Serves: the record of each saved import from today''s export: checksums, settings used and counts per tab and table. No names. Rows the import makes have ids of version 5; nothing else may make version-5 ids.';
comment on column import_runs.brake_override is 'The reason given when a run was let past the brake (J, 21 Dec 2026). Empty: no override.';
select protect_school_table('import_runs');

-- ===== where each imported row came from =====
-- For each row an import made, a fingerprint of the sheet row it came from. A later run removes a row only when its
-- sheet row is gone (or now lands elsewhere); a row whose sheet row is still there but rejected is kept and listed (J, 21 Dec 2026).

create table import_sources (
  id          uuid primary key default gen_random_uuid(),
  school_id   text not null references schools (id) on delete cascade,
  table_name  text not null,
  row_id      text not null,
  source      text not null,
  student_id  text,
  created_at  timestamptz not null default now(),
  unique (school_id, table_name, row_id),
  foreign key (school_id, student_id) references students (school_id, id) on delete cascade
);
comment on table import_sources is 'New (step 2). Serves: the import only. For each row an import made: its table and id, and a fingerprint (hash) of the sheet row it came from (the tab and the cells that identify the row). No names: hashes only. Deleted with the student.';
select protect_school_table('import_sources');

-- ===== the company-wide errors list =====
-- The company sees every school's errors here without opening the school: school, place, version, message, device and time.
-- No detail, no student or staff link. The full rows stay as before (errors table: a school's rows only while it is open).
-- The view reads errors as its owner, so the owner gets a read rule on errors (as on company_access and company_log).

create policy owner_reads on errors for select to platform_owner using (true);

create view company_errors with (security_barrier = true) as
  select school_id as school, place, version, message, device, at
    from errors;
comment on view company_errors is 'Company only. Every school''s errors without opening the school: school, place, version, message, device, time (at). No detail, no student or staff link (J, 21 Dec 2026).';

revoke all on company_errors from public;
grant select on company_errors to platform_company;
