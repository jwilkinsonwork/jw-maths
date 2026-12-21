-- Build step 4, part 1: saving and loading a student's lesson (platform/DECISIONS.md, 21 Dec 2026).
-- lesson_versions: what each published version of a lesson held, so old work can be compared after a lesson changes.
-- lesson_progress gains a save number (so an older copy can't replace a newer one), the version and what was seen.
-- lesson_save_backups: every copy that was refused or replaced by a recovery. Work is never thrown away.

create table lesson_versions (
  lesson_id  text not null references lessons (id),
  version    text not null,
  build      text,
  content    jsonb not null,
  created_at timestamptz not null default now(),
  primary key (lesson_id, version)
);
comment on table lesson_versions is 'New (step 4). From: the published pages, read by platform/db/scripts/lesson_catalogue.js. Serves: what a student could have seen in each version of a lesson. content: {sections, slides, questions}. Rows are kept when a lesson changes.';
alter table lesson_versions enable row level security;
create policy app_reads on lesson_versions for select to platform_app using (true);
create policy company_all on lesson_versions to platform_company using (true) with check (true);
grant select on lesson_versions to platform_app;
grant select, insert, update on lesson_versions to platform_company;

alter table lesson_progress
  add column save_no               integer not null default 1,
  add column page                  text,
  add column page_seq              bigint,
  add column version               text,
  add column seen                  jsonb not null default '{}',
  add column content_hash          text,
  add column recovered_at          timestamptz,
  add column recovered_by_staff_id uuid,
  add foreign key (school_id, recovered_by_staff_id) references staff (school_id, id);
comment on column lesson_progress.save_no is 'Goes up by one with every accepted save or recovery. A page sends the number it started from.';
comment on column lesson_progress.page is 'A random id for the open page that made this save, with page_seq counting that page''s saves. Tells a retry, or a late arrival, from another device''s work.';
comment on column lesson_progress.version is 'The lesson version of the latest save. Every version used is a key of seen.';
comment on column lesson_progress.seen is 'What the student saw, by lesson version: {"<version>": {"tabs": [], "questions": [], "slides": []}}. Only ever added to. Version "unknown": the page sent none.';
comment on column lesson_progress.recovered_at is 'Set while the copy is one that staff brought back from lesson_save_backups; cleared by the student''s next save.';

create table lesson_save_backups (
  id                    uuid primary key default gen_random_uuid(),
  school_id             text not null references schools (id) on delete cascade,
  student_id            text not null,
  lesson_id             text not null,
  why                   text not null check (why in ('older', 'late', 'replaced')),
  state                 text,
  whiteboard            text,
  storage_path          text,
  content_hash          text,
  version               text,
  seen                  jsonb not null default '{}',
  based_on              integer,
  newest_then           integer not null,
  page                  text,
  page_seq              bigint,
  saved_at              timestamptz not null default now(),
  created_at            timestamptz not null default now(),
  recovered_at          timestamptz,
  recovered_by_staff_id uuid,
  foreign key (school_id, student_id) references students (school_id, id) on delete cascade,
  foreign key (school_id, recovered_by_staff_id) references staff (school_id, id)
);
create index lesson_save_backups_student on lesson_save_backups (school_id, student_id, lesson_id);
comment on table lesson_save_backups is 'New (step 4). Serves: recovering work. Copies of a lesson that did not become the saved copy. why: older = started from an older copy than the saved one; late = overtaken by a later save from the same page; replaced = was the saved copy until staff recovered another. Kept until 31 August (the end of the academic year), and always deleted with the student.';
comment on column lesson_save_backups.newest_then is 'The save number that stood when this copy was kept.';
select protect_school_table('lesson_save_backups');
-- the school sites' and console's server code may not delete a backup: they go with their student or school (cascade),
-- or on 31 August through the yearly clean-up job (step 7), which needs its own narrow way in
revoke delete on lesson_save_backups from platform_app, platform_company;
