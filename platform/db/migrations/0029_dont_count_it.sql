-- "Don't count it" and its own Undo (build step 6b). J, 1 Jan 2027, fifth round: Undo puts everything back as if it had never been
-- pressed: who had opened the lesson, the Mind the Gap topics it took off and their progress, and the Do Now. So whatever goes
-- because of a dismissal is kept here first.

alter table not_counted add unique (school_id, id);
alter table not_counted add column do_now jsonb;
comment on table not_counted is 'From: Not counted tab (imported as dismissed, never archived: J, 1 Jan 2027), and a teacher pressing "Don''t count it" on a lesson that counted as taught by mistake. Serves: what counts as taught, everywhere. One set by a teacher already counts whatever is pressed.';
comment on column not_counted.do_now is 'The lesson''s Do Now from before it was dismissed, { mode, questions, made_at, checked_at }, if a new one has been made in its place since. Emptied when a teacher switches the Do Now: their choice stands.';

create table not_counted_kept (
  id             uuid primary key default gen_random_uuid(),
  school_id      text not null references schools (id) on delete cascade,
  not_counted_id uuid not null,
  student_id     text not null,
  opened_at      timestamptz,
  counted_at     timestamptz,
  checked_at     timestamptz,
  checked_why    text,
  save_no        integer,
  topics         jsonb not null default '{}',
  created_at     timestamptz not null default now(),
  unique (not_counted_id, student_id),
  foreign key (school_id, not_counted_id) references not_counted (school_id, id) on delete cascade,
  foreign key (school_id, student_id) references students (school_id, id) on delete cascade
);
create index not_counted_kept_student on not_counted_kept (school_id, student_id);
comment on table not_counted_kept is 'New (step 6b). Serves: the Undo of "Don''t count it". One student''s side of a dismissed lesson as it was before the dismissal changed it, kept at the first change. It goes with the dismissal, or with the student. Status: provisional, until the button''s screen is built.';
comment on column not_counted_kept.opened_at is 'This and the next four: from their row of lesson_checks. All empty: they had none.';
comment on column not_counted_kept.topics is 'Their row of gap for each topic the dismissal changed, before it did, as gapRules.js has it: { topic: row }.';
select protect_school_table('not_counted_kept');
