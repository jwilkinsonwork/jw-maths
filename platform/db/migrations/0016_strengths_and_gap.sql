-- Build step 4, part 4: the strengths record and Mind the Gap (platform/DECISIONS.md, "How part 4 works", 23-25 Dec 2026).
-- Fed by hand-ins and due dates. The rules are in platform/auth/src (strengths.js, gap.js, checks.js, due.js); their
-- numbers are settings. Mind the Gap's questions and answers are held here, so the server marks every answer itself.

-- ===== the questions Mind the Gap can ask, and their answers =====
-- Loaded from the published pages by platform/db/scripts/gap_banks.js. A unit has questions once it has rows here.

create table gap_topics (
  id         text primary key check (id ~ '^U[0-9]+-L[0-9]+#[1-9][0-9]*$'),
  unit       text not null,
  lesson_id  text not null,
  title      text not null,
  types      jsonb not null default '[]',
  slots      jsonb not null default '{}',
  preview    jsonb not null default '[]',
  created_at timestamptz not null default now()
);
create index gap_topics_unit on gap_topics (unit);
comment on table gap_topics is 'New (step 4, part 4). From: the published Mind the Gap pages, read by platform/db/scripts/gap_banks.js. Serves: which topics (one L.O. of one lesson, such as U5-L8#1) Mind the Gap has questions for. A weak topic with no row here is kept, hidden, until it has one.';
comment on column gap_topics.types is 'The names of the kinds of question, in order. gap_questions.type is a place in this list, from 0.';
comment on column gap_topics.slots is 'Which kind of question each of the lesson''s own activity questions is: {"0-green-1": 2}.';

create table gap_questions (
  topic_id   text not null references gap_topics (id) on delete cascade,
  id         text not null,
  level      smallint not null check (level between 1 and 3),
  type       smallint check (type >= 0),
  question   text not null,
  svg        text,
  parts      jsonb not null,
  answer     text,
  how        text,
  created_at timestamptz not null default now(),
  primary key (topic_id, id)
);
create index gap_questions_pick on gap_questions (topic_id, level);
comment on table gap_questions is 'New (step 4, part 4). From: as gap_topics. Serves: Mind the Gap''s questions, and the answers the server marks them with. level: 1 Emerging, 2 Expected, 3 Exceeding (the published page counts from 0).';
comment on column gap_questions.parts is '[{t: num | yn | choice | ratio | ex, l: label, o: options, v: the answer, k: the exact form it must be in, alt: other right values}]. The page is sent only t, l and o.';
comment on column gap_questions.type is 'Empty: none of the topic''s named kinds.';

alter table gap_topics enable row level security;
alter table gap_questions enable row level security;
create policy app_reads on gap_topics for select to platform_app using (true);
create policy app_reads on gap_questions for select to platform_app using (true);
create policy company_all on gap_topics to platform_company using (true) with check (true);
create policy company_all on gap_questions to platform_company using (true) with check (true);
grant select on gap_topics, gap_questions to platform_app;
grant select, insert, update, delete on gap_topics, gap_questions to platform_company;

-- ===== what each lesson question is about =====

comment on column lesson_versions.content is 'parts: [{type: donow | keywords | concept | activity | practice | exitA, colour: green | yellow | red (activity and practice), lo: 1, 2 ... (concept and activity), questions: [ids]}]. Only the sections completion can use. topics (part 4): {objectives: [the L.O.s'' words], practice: {question: L.O.}, problems: {question: L.O.}, donow: [["U5-L7#2", type] or null, one for each Do Now question], types: {activity question: type}, exitA: [type], exitB: [type]}: which topic each question is about, for the strengths record and Mind the Gap. A type is a place in gap_topics.types, or null.';

-- ===== when a lesson was opened, and when its work was checked =====

alter table schools add column due_checks_from timestamptz;
comment on column schools.due_checks_from is 'Work is checked when its due date passes only for due dates from this moment on (J, 25 Dec 2026: nothing due before the switch-over is judged until J decides). Empty: no work is checked at a due date yet, only at a hand-in.';

create table lesson_checks (
  id          uuid primary key default gen_random_uuid(),
  school_id   text not null references schools (id) on delete cascade,
  student_id  text not null,
  lesson_id   text not null,
  opened_at   timestamptz not null,
  checked_at  timestamptz,
  checked_why text check (checked_why in ('handed-in', 'due')),
  save_no     integer,
  answered    jsonb not null default '{}',
  created_at  timestamptz not null default now(),
  unique (student_id, lesson_id),
  check ((checked_at is null) = (checked_why is null)),
  foreign key (school_id, student_id) references students (school_id, id) on delete cascade
);
create index lesson_checks_student on lesson_checks (school_id, student_id);
comment on table lesson_checks is 'New (step 4, part 4). Serves: when a student first opened a lesson (which gives a late opener their own due date), and when their work was first checked for the strengths record and Mind the Gap: at the hand-in or the due date, whichever came first. No row: never opened, so never sent to Mind the Gap for it. (Step 5: a student in the live lesson gets a row too.)';
comment on column lesson_checks.save_no is 'The save last checked (lesson_progress.save_no). After the first check, every later save is checked too. Emptied by code that saves a mark or excuses a student: the lesson is checked again before anyone next reads a list or a record.';
comment on column lesson_checks.answered is '{question: when the server first saw it answered, in milliseconds}, by the server''s clock (a device''s can be wrong). Once a topic is cleared in Mind the Gap, only questions first answered after that count.';
select protect_school_table('lesson_checks');

-- today's list holds only the lessons taught live; the new server also adds a row when more than half the class has handed in
alter table taught add column how text not null default 'live' check (how in ('live', 'handed'));
comment on column taught.how is 'live: 3 or more of the class in the lesson live at once. handed: more than half the class has handed it in. Either gives the lesson an automatic due date, 8am the next Monday, unless the class has no deadline (class setting "due").';

-- ===== Mind the Gap: one scale, and what the new rules need =====
-- Today's "Level" counts from 0 (Emerging); from here on it is 1 Emerging, 2 Expected, 3 Exceeding, as reached and
-- students.gap_level already are. No school has real rows yet: the import writes the new scale.

alter table gap
  add column added_at      timestamptz,
  add column cleared_at    timestamptz,
  add column cleared_level smallint check (cleared_level between 1 and 3),
  add column removed_at    timestamptz,
  add column waiting       boolean not null default false,
  add column held          jsonb,
  add column question      text,
  add constraint gap_level_scale check (level between 1 and 3),
  add constraint gap_reached_scale check (reached between 0 and 3),
  add constraint gap_cleared check ((cleared_at is null) = (cleared_level is null));
comment on table gap is 'From: Gap tab. Serves: Mind the Gap. One row per student per topic (objective), such as U5-L8#1. (Gap targets go to students.gap_level.)';
comment on column gap.in_list is 'On the student''s list. A cleared topic stays on it until the student removes it, but isn''t in their total.';
comment on column gap.level is 'The level they''re working at in this topic: 1 Emerging, 2 Expected, 3 Exceeding. Never above students.gap_level when it starts. From the Gap tab "Level", plus 1.';
comment on column gap.reached is 'The highest level they''ve had 5 in a row at since it was last added: 0 none yet, 1 to 3. At or above students.gap_level, the topic is cleared.';
comment on column gap.reasons is 'Why it''s on the list: {reason: {lesson, at, stays}}. Reasons: unfinished-green, unfinished-yellow, unfinished-red, exit-missing, wrong-green, wrong-yellow, wrong-red, exit-wrong, donow:<lesson>, test:<id>. stays: added under "stays until cleared" (setting gapStays). An imported topic keeps "lesson" until that lesson is next checked here.';
comment on column gap.waiting is 'The unit has no Mind the Gap questions yet, so the student doesn''t see it. It appears by itself once gap_topics has the topic.';
comment on column gap.held is 'Flagged while Mind the Gap was off for the student (gap_level 0): {reason: {lesson, at, level, provisional, up}}. Not on their list. Staff can add it (step 6 shows them when it''s switched back on).';
comment on column gap.question is 'The question they''ve been given and not answered yet (gap_questions.id). They get the same one again until they answer it.';
comment on column gap.state is '{prov: the level is a starting guess, tries: wrong answers at that guess, run: right in a row, typ: {"level:type": [rights, weight]}, up: kinds to ask first, seen: [question ids], n: answers, ok: right answers, last: {the last answer''s result, for a retry}, hist: [[time, what, why, level]]}.';

-- ===== the strengths record =====

alter table mastery
  add column cleared_at    timestamptz,
  add column cleared_level smallint check (cleared_level between 1 and 3),
  add constraint mastery_cleared check ((cleared_at is null) = (cleared_level is null));
comment on column mastery.cleared_at is 'When they last cleared the topic in Mind the Gap. Answers from before it stay in mastery_evidence but no longer count.';
comment on column mastery.cleared_level is 'The level they cleared it at, shown beside the status: "Secure (Emerging)".';
create index mastery_student on mastery (school_id, student_id);
create index mastery_evidence_ref on mastery_evidence (student_id, ref);

-- ===== the company's defaults =====

insert into company_settings (key, value) values
  ('gapF', '70'),       -- percent of the questions they answered that must be right first time (each colour, each L.O.)
  ('gapStays', 'false'),-- a topic added for unfinished work: false = comes off once it's finished; true = stays until cleared
  ('due', '"monday"')   -- a class's automatic due dates: "monday" (8am the next Monday) or "none"
on conflict (key) do nothing;
