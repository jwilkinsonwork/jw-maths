-- Build step 5, part 2 (J, 26 Dec 2026): noticing that a lesson has been taught, who was absent, and what that means for
-- students who never opened it. Decisions: platform/DECISIONS.md, "How part 2 works" under build step 5.

-- ===== when a lesson has been taught =====

alter table taught drop constraint taught_how_check;
alter table taught add constraint taught_how_check check (how in ('live', 'button', 'handed'));
alter table taught add column by_staff_id uuid;
alter table taught add constraint taught_by_staff foreign key (school_id, by_staff_id) references staff (school_id, id) on delete set null (by_staff_id);
comment on column taught.how is 'live: in school hours, more than half the class had the lesson open at once, or 3 or more while one of the class''s teachers had a live screen open for it (today''s rows: 3 or more in the last 3 hours, while anyone looked). button: a teacher said so. handed: more than half the class has handed it in. Each gives the lesson an automatic due date, 8am the next Monday, unless the class has no deadline (class setting "due").';
comment on column taught.by_staff_id is 'button: who tapped it.';

-- ===== who was absent =====

create table absences (
  id          uuid primary key default gen_random_uuid(),
  school_id   text not null references schools (id) on delete cascade,
  student_id  text not null,
  class_id    uuid not null,
  lesson_id   text not null,
  mark        text not null check (mark in ('absent', 'here')),
  by_staff_id uuid,
  at          timestamptz not null default now(),
  created_at  timestamptz not null default now(),
  unique (student_id, class_id, lesson_id),
  foreign key (school_id, student_id) references students (school_id, id) on delete cascade,
  foreign key (school_id, class_id) references classes (school_id, id) on delete cascade,
  foreign key (school_id, by_staff_id) references staff (school_id, id) on delete set null (by_staff_id)
);
create index absences_class on absences (class_id, lesson_id);
comment on table absences is 'New (step 5, part 2). Serves: a teacher''s answer to "who was absent?", asked only about students who never opened a lesson that was taught. It isn''t a register: no row means nobody has said, or nobody needed to. absent: not sent to Mind the Gap for not finishing it. here: checked at the due date as if they had opened it. Kept: this academic year plus last (J, 26 Dec 2026); the clean-up job comes in a later step.';
comment on column absences.mark is 'One for each student, class and lesson, even if the lesson took two days. The class''s teachers and the school admin can change it. Students and parents never see it.';
select protect_school_table('absences');

-- ===== students who never opened a lesson, but are checked as if they had =====

alter table lesson_checks alter column opened_at drop not null;
alter table lesson_checks add column counted_at timestamptz;
alter table lesson_checks add constraint lesson_checks_opened check (opened_at is not null or counted_at is not null);
comment on table lesson_checks is 'New (step 4, part 4). Serves: when a student first opened a lesson (which gives a late opener their own due date), and when their work was first checked for the strengths record and Mind the Gap: at the hand-in or the due date, whichever came first. No row: never opened, and not due yet or not counted.';
comment on column lesson_checks.opened_at is 'When they first really opened it. Empty: they haven''t.';
comment on column lesson_checks.counted_at is 'They hadn''t opened it when it was due, and were checked then like a student who didn''t finish: homework with a due date, or a lesson the teacher says they were there for. It holds that due date. Emptied (or the row goes) if they''re marked absent after all.';

-- ===== school hours =====

insert into company_settings (key, value) values
  -- Monday (1) to Friday (5): [from, to], or [] for closed. Today's default. A school's own come from today's school hours setting
  ('hours', '{"1":["08:30","15:30"],"2":["08:30","15:30"],"3":["08:30","15:30"],"4":["08:30","15:30"],"5":["08:30","15:30"]}')
on conflict (key) do nothing;

-- ===== the once-a-minute check =====
-- It has no signed-in person, so it can't start as a request does. It's told which schools have students in lessons today,
-- and then looks at one school at a time, under that school's own rules like any request.

create function schools_in_lessons() returns setof text
language sql stable security definer set search_path = public, pg_temp
as $$ select distinct school_id from live_passes where student_id is not null and remove_since is null and until_at > now() order by 1 $$;

-- Sets the school for this transaction. Refuses if one is set already (so nothing inside a request can use it to change
-- school), and any school with no student in a lesson today.
create function start_school_job(p_school text) returns void
language plpgsql volatile security definer set search_path = public, pg_temp
as $$
begin
  if coalesce(current_setting('app.school_id', true), '') <> '' or coalesce(current_setting('app.account', true), '') <> '' then
    raise exception 'Already started.' using errcode = '28000', hint = 'already-started';
  end if;
  if not exists (select 1 from live_passes where school_id = p_school and student_id is not null and remove_since is null and until_at > now()) then
    raise exception 'No lessons there today.' using errcode = '28000', hint = 'no-lessons';
  end if;
  perform set_config('app.school_id', p_school, true), set_config('app.account_kind', 'job', true);
end $$;

revoke all on function schools_in_lessons(), start_school_job(text) from public;
grant execute on function schools_in_lessons(), start_school_job(text) to platform_app;
