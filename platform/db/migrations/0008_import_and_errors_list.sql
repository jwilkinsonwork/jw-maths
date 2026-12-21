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
  ran_at            timestamptz not null default now(),
  created_at        timestamptz not null default now()
);
create index import_runs_school on import_runs (school_id, ran_at);
comment on table import_runs is 'New (step 2). Serves: the record of each saved import from today''s export: checksums, settings used and counts per tab and table. No names. Rows the import makes have ids of version 5; nothing else may make version-5 ids.';
select protect_school_table('import_runs');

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
