-- The subject-neutral platform (platform/DECISIONS.md, 26 and 27 Dec 2026). SucceedEd will cover maths, science and English
-- from KS3 to A level, so nothing is left to be guessed from a name:
--   units say their subject, key stage, year group, exam boards and tier. Lessons, topics, Mind the Gap banks and unit
--     tests belong to a unit, and take these from it;
--   classes say theirs;
--   a lesson's id is only a name: its unit and its place in the unit are columns;
--   a student can be in any number of classes, in any subject, and has levels for each subject.
-- Everything here before today was Year 8 maths, and is labelled as that.

-- ===== subjects, specifications and units =====

create table subjects (
  id         text primary key check (id ~ '^[a-z][a-z-]{0,29}$'),
  name       text not null,
  place      smallint not null unique,
  created_at timestamptz not null default now()
);
comment on table subjects is 'New (27 Dec 2026). Serves: the subjects there are. place: the order they''re listed in.';
insert into subjects (id, name, place) values ('maths', 'Maths', 1);

create table specifications (
  id         text primary key check (id ~ '^[a-z0-9][a-z0-9-]{0,39}$'),
  subject    text not null references subjects (id),
  key_stage  smallint not null check (key_stage between 1 and 5),
  exam_board text not null,
  name       text not null,
  code       text,
  created_at timestamptz not null default now(),
  unique (id, subject)
);
comment on table specifications is 'New (27 Dec 2026). Serves: what exam boards publish, from GCSE upwards, such as AQA''s GCSE Mathematics (8300). KS3 has none. Empty until lessons that need one are built.';

create table units (
  id            text primary key check (id ~ '^[A-Z0-9][A-Z0-9-]{0,39}$'),
  subject       text not null references subjects (id),
  key_stage     smallint not null check (key_stage between 1 and 5),
  year_group    smallint not null check (year_group between 1 and 13),
  place         smallint not null check (place >= 1),
  title         text,
  tier          text check (tier in ('foundation', 'higher', 'both')),
  science_route text check (science_route in ('combined', 'separate', 'both')),
  created_at    timestamptz not null default now(),
  unique (id, subject)
);
comment on table units is 'New (27 Dec 2026). From: platform/db/units.json, by hand, one entry for each unit. Serves: what each unit''s lessons, topics, Mind the Gap questions and unit test are for. key_stage is stated, not worked out: some schools start GCSE in Year 9.';
comment on column units.place is 'The unit''s number in its year''s course: 5 for Unit 5.';
comment on column units.title is 'As its lessons give it, such as "Year 8 · Sequences". From: the published lessons (platform/db/scripts/lesson_catalogue.js).';
comment on column units.tier is 'Who it''s for, where the subject has tiers. Empty: it has none (KS3). A lesson can have its own instead. A label only: never part of an id, and nothing chooses questions by it yet (J, 27 Dec 2026).';
comment on column units.science_route is 'The same, for Combined and Separate science.';

create table unit_specifications (
  unit          text not null references units (id) on delete cascade,
  specification text not null references specifications (id),
  created_at    timestamptz not null default now(),
  primary key (unit, specification)
);
comment on table unit_specifications is 'New (27 Dec 2026). Serves: which specifications a unit''s lessons are for. One lesson can belong to several exam boards (J, 27 Dec 2026).';

-- ===== lessons =====

insert into units (id, subject, key_stage, year_group, place, title)
  select distinct on (unit) unit, 'maths', 3, 8, coalesce(nullif(substring(unit from '[0-9]+'), '')::smallint, 1), unit_title
    from lessons where unit is not null order by unit, unit_title nulls last;
insert into units (id, subject, key_stage, year_group, place)
  select unit, 'maths', 3, 8, substring(unit from '[0-9]+')::smallint from (select unit from gap_topics union select unit from test_questions) x
  on conflict (id) do nothing;

alter table lessons
  add column place         smallint check (place >= 1),
  add column tier          text check (tier in ('foundation', 'higher', 'both')),
  add column science_route text check (science_route in ('combined', 'separate', 'both')),
  alter column unit set not null,
  add foreign key (unit) references units (id);
update lessons set place = substring(id from 'l([0-9]+)$')::smallint;
alter table lessons drop column year, drop column unit_title;
create index lessons_unit on lessons (unit, place);
comment on table lessons is 'From: the published lessons (platform/db/scripts/lesson_catalogue.js). Serves: the lesson list and current versions. id is a name and nothing more: the unit, and through it the subject, key stage, year group and exam boards, are looked up. Other tables keep lesson ids as plain text (not checked against this table), in capitals.';
comment on column lessons.place is 'Its number in the unit: 3 for Lesson 3. Lessons are listed in this order.';
comment on column lessons.tier is 'Foundation, Higher or both, where it isn''t the same as its unit.';
comment on column lessons.science_route is 'Combined, Separate or both, where it isn''t the same as its unit.';

create table lesson_specifications (
  lesson_id     text not null references lessons (id) on delete cascade,
  specification text not null references specifications (id),
  created_at    timestamptz not null default now(),
  primary key (lesson_id, specification)
);
comment on table lesson_specifications is 'New (27 Dec 2026). Serves: a lesson''s own specifications, where they aren''t the same as its unit''s.';

-- parts of a shared lesson that only some classes will see. Fields only: nothing reads them yet (J, 27 Dec 2026)
alter table lesson_versions
  add column higher_only   text[] not null default '{}',
  add column separate_only text[] not null default '{}';
comment on column lesson_versions.higher_only is 'The questions and sections (their ids) that are for Higher classes only. Nothing uses it yet.';
comment on column lesson_versions.separate_only is 'The same, for Separate science classes only.';
alter table gap_questions add column higher_only boolean not null default false, add column separate_only boolean not null default false;
alter table test_questions add column higher_only boolean not null default false, add column separate_only boolean not null default false;
alter table do_now_questions add column higher_only boolean not null default false, add column separate_only boolean not null default false;
comment on column gap_questions.higher_only is 'For Higher classes only. Nothing uses it yet.';
comment on column test_questions.higher_only is 'For Higher classes only. Nothing uses it yet.';
comment on column do_now_questions.higher_only is 'For Higher classes only. Nothing uses it yet.';

-- an id says nothing, so these only check that it's a plain name. The unit says the subject, so a bank must name a real one
alter table gap_topics
  drop constraint gap_topics_id_check,
  add constraint gap_topics_id_check check (id ~ '^[A-Z0-9][A-Z0-9-]*#[1-9][0-9]*$'),
  add foreign key (unit) references units (id);
alter table test_questions
  drop constraint test_questions_unit_check,
  drop constraint test_questions_lesson_id_check,
  add constraint test_questions_lesson_id_check check (lesson_id ~ '^[A-Z0-9][A-Z0-9-]*$'),
  add foreign key (unit) references units (id);
alter table do_now_questions
  drop constraint do_now_questions_lesson_id_check,
  add constraint do_now_questions_lesson_id_check check (lesson_id ~ '^[A-Z0-9][A-Z0-9-]*$');

do $$
declare t text;
begin
  foreach t in array array['subjects', 'specifications', 'units', 'unit_specifications', 'lesson_specifications'] loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy app_reads on %I for select to platform_app using (true)', t);
    execute format('create policy company_all on %I to platform_company using (true) with check (true)', t);
    execute format('grant select on %I to platform_app', t);
    execute format('grant select, insert, update, delete on %I to platform_company', t);
  end loop;
end $$;

-- what a lesson is, in one place
create view lesson_info with (security_invoker = true) as
  select l.id, upper(l.id) as lesson_id, l.title, l.version, l.place, l.unit, u.title as unit_title, u.place as unit_place, u.subject, u.key_stage, u.year_group,
         coalesce(l.tier, u.tier) as tier, coalesce(l.science_route, u.science_route) as science_route,
         coalesce((select array_agg(s.specification order by s.specification) from lesson_specifications s where s.lesson_id = l.id),
                  (select array_agg(s.specification order by s.specification) from unit_specifications s where s.unit = l.unit), '{}') as specifications
    from lessons l join units u on u.id = l.unit;
comment on view lesson_info is 'Each lesson with its unit''s subject, key stage, year group, tier and specifications (its own tier and specifications, where it has them).';
grant select on lesson_info to platform_app, platform_company;

-- ===== classes =====
-- (the owner's own rows are hidden from it by the school rules, so they're lifted while the rows already here are labelled)

alter table classes no force row level security;
alter table students no force row level security;
alter table lesson_completion no force row level security;

alter table classes
  add column subject       text references subjects (id),
  add column key_stage     smallint check (key_stage between 1 and 5),
  add column specification text,
  add column tier          text check (tier in ('foundation', 'higher')),
  add column science_route text check (science_route in ('combined', 'separate'));
update classes set subject = 'maths',
  key_stage = case when year_group between 7 and 9 then 3 when year_group between 10 and 11 then 4 when year_group between 12 and 13 then 5 end;
alter table classes
  alter column subject set not null,
  drop constraint classes_school_id_academic_year_name_key,
  add unique (school_id, academic_year, subject, name),
  add foreign key (specification, subject) references specifications (id, subject);
comment on table classes is 'From: Classes tab. Serves: class lists everywhere. academic_year is the year it starts (2026 = 2026/27). Two classes can share a name if they''re in different subjects.';
comment on column classes.year_group is 'Empty: not known. Never worked out from the name, except once, by the import.';
comment on column classes.key_stage is 'Stated, not worked out from the year: some schools start GCSE in Year 9. Empty: not known.';
comment on column classes.specification is 'What the class is studying for, from GCSE upwards. It says the exam board too.';
comment on column classes.tier is 'Foundation or Higher, where the subject has tiers. A label only: a student can move to a class in the other tier and keep everything they''ve done (J, 27 Dec 2026).';

-- ===== a student's levels, for each subject =====

create table student_levels (
  id                        uuid primary key default gen_random_uuid(),
  school_id                 text not null references schools (id) on delete cascade,
  student_id                text not null,
  subject                   text not null references subjects (id),
  level                     smallint check (level between 0 and 3),
  level_set_by_staff_id     uuid,
  level_set_by_label        text,
  level_set_at              timestamptz,
  gap_level                 smallint not null default 2 check (gap_level between 0 and 3),
  gap_level_set_by_staff_id uuid,
  gap_level_set_by_label    text,
  gap_level_set_at          timestamptz,
  created_at                timestamptz not null default now(),
  unique (student_id, subject),
  foreign key (school_id, student_id) references students (school_id, id) on delete cascade,
  foreign key (school_id, level_set_by_staff_id) references staff (school_id, id),
  foreign key (school_id, gap_level_set_by_staff_id) references staff (school_id, id)
);
create index student_levels_student on student_levels (school_id, student_id);
comment on table student_levels is 'From: Students tab "Level" and Gap targets, as maths. Serves: a student''s two settings, separate for each subject (J, 27 Dec 2026) and independent of each other (J, 21 Dec 2026). No row: their class''s level, and Expected in Mind the Gap.';
comment on column student_levels.level is 'The standard the student must reach for a lesson to count as done; falling short sends them to Mind the Gap. 0 Not set (nothing expected), 1 Emerging (Green), 2 Expected (Green and Yellow; Red only where the setting doneExpectedRed is on), 3 Exceeding (Yellow and Red). Empty: the class''s level (class setting "level"). From the Students tab "Level", as stored.';
comment on column student_levels.gap_level is 'The standard the student must reach to clear Mind the Gap once sent there. 0 Mind the Gap off for this subject, 1 Emerging, 2 Expected (the default), 3 Exceeding. From Gap targets: Target + 1; no row = 2.';
insert into student_levels (school_id, student_id, subject, level, level_set_by_staff_id, level_set_by_label, level_set_at, gap_level, gap_level_set_by_staff_id, gap_level_set_by_label, gap_level_set_at)
  select school_id, id, 'maths', level, level_set_by_staff_id, level_set_by_label, level_set_at, gap_level, gap_level_set_by_staff_id, gap_level_set_by_label, gap_level_set_at
    from students where level is not null or gap_level <> 2 or gap_level_set_at is not null;
select protect_school_table('student_levels');
alter table students
  drop column level, drop column level_set_by_staff_id, drop column level_set_by_label, drop column level_set_at,
  drop column gap_level, drop column gap_level_set_by_staff_id, drop column gap_level_set_by_label, drop column gap_level_set_at;
comment on table students is 'From: Classes + Students tabs. Serves: every table that is about a student links here. id = today''s Student ID, permanent. Their levels are in student_levels, one row for each subject. email: "Forgot my code" reset emails. Deleting a student deletes all their rows.';
comment on column gap.cleared_level is 'The Mind the Gap level they cleared it at.';
comment on table gap is 'From: Gap tab. Serves: Mind the Gap. One row per student per topic (objective), such as U5-L8#1. (Gap targets go to student_levels.gap_level.)';
comment on column gap.level is 'The level they''re working at in this topic: 1 Emerging, 2 Expected, 3 Exceeding. Never above their Mind the Gap level when it starts. From the Gap tab "Level", plus 1.';
comment on column gap.reached is 'The highest level they''ve had 5 in a row at since it was last added: 0 none yet, 1 to 3. At or above their Mind the Gap level, the topic is cleared.';
comment on column gap.held is 'Flagged while Mind the Gap was off for the student in that subject: {reason: {lesson, at, level, provisional, up}}. Not on their list. Staff can add it (step 6 shows them when it''s switched back on).';

-- ===== any number of classes =====

-- the classes each student is in now: one row each, however many enrolment rows there are for it
create view class_students with (security_invoker = true) as
  select e.school_id, e.student_id, e.class_id, c.subject, max(e.from_at) as joined
    from enrolments e join classes c on c.id = e.class_id where e.until_at is null group by e.school_id, e.student_id, e.class_id, c.subject;
comment on view class_students is 'Who is in which class now, from enrolments with no end. joined: when they (last) joined it.';
grant select on class_students to platform_app, platform_company;

alter table lesson_checks add column class_id uuid, add foreign key (school_id, class_id) references classes (school_id, id);
comment on column lesson_checks.class_id is 'The class the student last opened the lesson for, once they or the page have said. Only matters for a student in more than one class in the subject: see lesson_classes().';

-- What subject a lesson is, for this student. p_lesson may be a topic: U5-L3#1 is about U5-L3. A lesson that isn't in the
-- catalogue (one from before it, brought in by the import) counts as their first subject, or their last ones' if they've left.
create function subject_for(p_student text, p_lesson text) returns text
language sql stable
as $$
  select coalesce(
    (select u.subject from lessons l join units u on u.id = l.unit where l.id = lower(split_part(p_lesson, '#', 1))),
    (select c.subject from enrolments e join classes c on c.id = e.class_id join subjects s on s.id = c.subject
      where e.student_id = p_student order by e.until_at is null desc, s.place limit 1))
$$;
create function gap_level_for(p_student text, p_topic text) returns smallint
language sql stable
as $$
  select coalesce((select v.gap_level from student_levels v where v.student_id = p_student and v.subject = subject_for(p_student, p_topic)), 2)::smallint
$$;

-- The classes a student does this lesson in: those they're in now, in its subject. The first is the one it belongs to:
-- its settings, Do Now and live lesson are the ones that apply, and work is handed in to it. That's the class they last
-- opened it for; else one that has set it or been taught it; else the one they joined last. One row with no class if none.
create function lesson_classes(p_student text, p_lesson text) returns table (class_id uuid, subject text, n bigint)
language sql stable
as $$
  with s as (select subject_for(p_student, p_lesson) as subject),
       mine as (select m.class_id, m.subject, m.joined from class_students m, s where m.student_id = p_student and m.subject = s.subject)
  select m.class_id, m.subject, row_number() over (order by
      coalesce(m.class_id = (select k.class_id from lesson_checks k where k.student_id = p_student and k.lesson_id = p_lesson), false) desc,
      (exists (select 1 from set_lessons x where x.class_id = m.class_id and upper(x.lesson_id) = p_lesson)
        or exists (select 1 from taught x where x.class_id = m.class_id and upper(x.lesson_id) = p_lesson)) desc,
      m.joined desc, m.class_id) from mine m
  union all select null, s.subject, 1 from s where not exists (select 1 from mine)
$$;

-- ===== when a lesson became complete, for each class =====
-- Each class has its own settings for what counts as complete, so each class's answer is kept.

create table lesson_completed (
  id           uuid primary key default gen_random_uuid(),
  school_id    text not null references schools (id) on delete cascade,
  student_id   text not null,
  lesson_id    text not null,
  class_id     uuid,
  completed_at timestamptz not null,
  level        smallint not null check (level between 1 and 3),
  rules        jsonb not null,
  created_at   timestamptz not null default now(),
  unique nulls not distinct (student_id, lesson_id, class_id),
  foreign key (school_id, student_id) references students (school_id, id) on delete cascade,
  foreign key (school_id, class_id) references classes (school_id, id)
);
create index lesson_completed_student on lesson_completed (school_id, student_id);
comment on table lesson_completed is 'New (27 Dec 2026; it was part of lesson_completion). Serves: when a student''s lesson became complete by a class''s own settings, their level and the numbers then. Complete stays complete, whatever changes later. No class: they were in none.';
insert into lesson_completed (school_id, student_id, lesson_id, completed_at, level, rules)
  select school_id, student_id, lesson_id, completed_at, completed_level, completed_rules from lesson_completion where completed_at is not null;
select protect_school_table('lesson_completed');
create function lesson_stays_completed() returns trigger
language plpgsql
as $$
begin
  new.completed_at := old.completed_at;
  new.level := old.level;
  new.rules := old.rules;
  return new;
end $$;
create trigger stays_complete before update on lesson_completed for each row execute function lesson_stays_completed();

drop trigger stays_complete on lesson_completion;
drop function lesson_stays_complete();
alter table lesson_completion drop column completed_at, drop column completed_level, drop column completed_rules;
comment on table lesson_completion is 'New (step 4, part 3). Serves: how much of each section of a lesson a student has done, by their last counted save. Judged by a class''s settings whenever they''re needed; once complete it''s in lesson_completed.';

-- When this student's lesson was complete, as this class sees it: by its own settings, or before they joined it (complete
-- stays complete when they change class). No class: any.
create function completed_for(p_student text, p_lesson text, p_class uuid) returns timestamptz
language sql stable
as $$
  select min(d.completed_at) from lesson_completed d
   where d.student_id = p_student and d.lesson_id = p_lesson
     and (p_class is null or d.class_id is null or d.class_id = p_class
       or d.completed_at < (select max(e.from_at) from enrolments e where e.student_id = p_student and e.class_id = p_class and e.until_at is null))
$$;

alter table classes force row level security;
alter table students force row level security;
alter table lesson_completion force row level security;

revoke all on function subject_for(text, text), gap_level_for(text, text), lesson_classes(text, text), completed_for(text, text, uuid) from public;
grant execute on function subject_for(text, text), gap_level_for(text, text), lesson_classes(text, text), completed_for(text, text, uuid) to platform_app, platform_company;
