-- Build step 5, part 3c (J, 27 Dec 2026): the teacher's marking on notepads, ✓ and ✗ on written exit tickets, and leaving
-- the lesson. Decisions: platform/DECISIONS.md, "Part 3c".

-- ===== marking on notepads =====

create table notepad_marking (
  id          uuid primary key default gen_random_uuid(),
  school_id   text not null references schools (id) on delete cascade,
  student_id  text not null,
  class_id    uuid,
  lesson_id   text not null,
  place       text not null check (length(place) between 1 and 60),
  by_staff_id uuid,
  label       text,
  ink         text check (length(ink) <= 98000),
  ink_at      timestamptz,
  finished    boolean not null default false,
  verdict     smallint check (verdict in (0, 1)),
  verdict_at  timestamptz,
  saved_at    timestamptz not null default now(),
  created_at  timestamptz not null default now(),
  unique (student_id, lesson_id, place, by_staff_id),
  check ((ink is null) = (ink_at is null)),
  check (verdict is null or verdict_at is not null),
  check (ink_at is not null or verdict_at is not null),
  foreign key (school_id, student_id) references students (school_id, id) on delete cascade,
  foreign key (student_id, lesson_id) references lesson_progress (student_id, lesson_id) on delete cascade,
  foreign key (school_id, class_id) references classes (school_id, id) on delete set null (class_id),
  foreign key (school_id, by_staff_id) references staff (school_id, id) on delete set null (by_staff_id)
);
create index notepad_marking_school on notepad_marking (school_id, student_id);
comment on table notepad_marking is 'New (step 5, part 3c). From: the live lesson, within seconds of being written, or the once-a-minute check. Serves: a teacher''s marking on a student''s notepad, for a student who has left the lesson, and in their book. One row for each member of staff on each notepad, so nobody writes over anyone else''s. Kept as long as the work it''s written on, and deleted with it.';
comment on column notepad_marking.place is 'Which notepad: the question it''s for, as the lesson page names it, such as exA0.';
comment on column notepad_marking.ink is '{"s": [pen strokes], "w": [words and stamps]}, as today''s page draws them. Empty: only a ✓ or ✗ so far.';
comment on column notepad_marking.ink_at is 'When the pen or the words last changed, by the live database''s clock.';
comment on column notepad_marking.finished is 'They pressed Finished, and have written nothing since.';
comment on column notepad_marking.verdict is 'A written exit ticket: 1 ✓ Correct, 0 ✗ Not yet. Empty with a time: they rubbed theirs out. Where two people have marked one question, the one pressed last counts: that''s the row in marks.';
comment on column notepad_marking.verdict_at is 'When it was pressed, not when it arrived: a teacher''s page may have been offline.';
select protect_school_table('notepad_marking');

-- Marking the once-a-minute check finds still unsaved. Its school may have nobody in a lesson any more (it can be from before
-- midnight), so start_school_job won't do. Refuses if a school is set already, or if this student isn't in that school.
create function start_marking_job(p_school text, p_student text) returns void
language plpgsql volatile set search_path = public, pg_temp
as $$
begin
  if coalesce(current_setting('app.school_id', true), '') <> '' or coalesce(current_setting('app.account', true), '') <> '' then
    raise exception 'Already started.' using errcode = '28000', hint = 'already-started';
  end if;
  perform set_config('app.school_id', p_school, true), set_config('app.account_kind', 'job', true);
  if not exists (select 1 from students where school_id = p_school and id = p_student) then
    raise exception 'No such student there.' using errcode = '28000', hint = 'no-student';
  end if;
end $$;
revoke all on function start_marking_job(text, text) from public;
grant execute on function start_marking_job(text, text) to platform_app;

-- ===== leaving the lesson =====

alter table leaving_lessons add column event_id text;
create unique index leaving_lessons_once on leaving_lessons (student_id, event_id);
comment on column leaving_lessons.event_id is 'Made by the student''s page when they left, and sent again with every retry, so one trip away is recorded once. Empty for today''s imported rows.';
comment on column leaving_lessons.left_at is 'By the server''s clock, whatever the student''s computer says.';

insert into company_settings (key, value) values
  ('offtab', 'false') -- whether lessons record when a student leaves, in school hours. Each school's admin decides
on conflict (key) do nothing;

comment on table lesson_completed is 'New (27 Dec 2026; it was part of lesson_completion). Serves: when a student''s lesson became complete by a class''s own settings, their level and the numbers then. Complete stays complete, whatever changes later, unless it was only complete because of a teacher''s mark that has since been changed or rubbed out: then the row goes. No class: they were in none.';
