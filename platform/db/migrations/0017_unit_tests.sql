-- Build step 4, part 5: unit tests (platform/DECISIONS.md, "How part 5 works", 25 Dec 2026).
-- The server picks and marks every test, so the questions and answers are held here, and so is a test while it's being
-- taken. The rules are in platform/auth/src (tests.js, testViews.js, testBuild.js, testMarking.js, testResults.js).

-- ===== the questions unit tests can ask, and their answers =====
-- Loaded from the published pages by platform/db/scripts/test_banks.js. A unit has a test once it has rows here.

create table test_questions (
  id          text primary key,
  unit        text not null check (unit ~ '^U[0-9]+$'),
  place       integer not null,
  lesson_id   text check (lesson_id ~ '^U[0-9]+-L[0-9]+$'),
  needs       text[] not null default '{}',
  kind        text not null,
  level       smallint not null check (level between 1 and 3),
  lo          smallint check (lo >= 1),
  marks       smallint not null check (marks >= 1),
  skill       text,
  worded      boolean not null default false,
  cross_topic boolean not null default false,
  stepped     boolean not null default false,
  calculator  boolean not null default false,
  content     jsonb not null,
  created_at  timestamptz not null default now()
);
create index test_questions_unit on test_questions (unit, place);
comment on table test_questions is 'New (step 4, part 5). From: the published unit test pages, read by platform/db/scripts/test_banks.js. Serves: the questions a unit test is made from, and the answers the server marks them with. The page is sent a question''s answers only once the test is handed in.';
comment on column test_questions.place is 'Its order in the published page.';
comment on column test_questions.lesson_id is 'Empty: a problem on more than one topic. needs then says which lessons a student must have had.';
comment on column test_questions.kind is 'The kind of question, such as U5-L1|0-green-2 (X|... for more than one topic), as today''s "Steps" column names it. A test never has two of one kind.';
comment on column test_questions.level is '1 easy (Emerging), 2 medium (Expected), 3 hard (Exceeding).';
comment on column test_questions.lo is 'Which L.O. of the lesson. Empty: none given, or one the lesson hasn''t got, so the question counts in the score only (J, 25 Dec 2026).';
comment on column test_questions.skill is 'F fluency, R reasoning, P problem solving.';
comment on column test_questions.calculator is 'It needs a calculator, so it''s only asked in a calculator test.';
comment on column test_questions.content is '{text, svg, parts: [{t: num | yn | choice | ratio | ex, l: label, o: options, v: the answer ...}], steps: the same as parts, each step then the final answer (sk: the skill a step needs), or null, follow: works the final answer out from the student''s own steps, marking: all | each | dep, weights: marks for each part (each), depends: which part only counts when the rest are right (dep), hint, working, answer}.';

alter table test_questions enable row level security;
create policy app_reads on test_questions for select to platform_app using (true);
create policy company_all on test_questions to platform_company using (true) with check (true);
grant select on test_questions to platform_app;
grant select, insert, update, delete on test_questions to platform_company;

alter table lessons add column unit_title text;
comment on column lessons.unit_title is 'The unit''s name as its lessons give it, such as "Year 8 · Sequences". From: the published lessons, read by platform/db/scripts/lesson_catalogue.js.';

-- ===== a test while it's being taken, and what was handed in =====

alter table unit_tests
  drop constraint unit_tests_outcome_check,
  add constraint unit_tests_outcome_check check (outcome in ('running', 'paused', 'finished', 'stopped')),
  add column page             text,
  add column save_no          integer not null default 0,
  add column questions        jsonb,
  add column answers          jsonb,
  add column answers_at_limit jsonb,
  add column saved_at         timestamptz,
  add column arrived_at       timestamptz,
  add column recorded_at      timestamptz,
  add constraint unit_tests_open_whole check (outcome not in ('running', 'paused')
    or (page is not null and questions is not null and answers is not null and started_at is not null and saved_at is not null and ended_at is null));
-- a student has one open test in a unit, and sits one test at a time
create unique index unit_tests_open on unit_tests (student_id, unit) where outcome in ('running', 'paused');
create unique index unit_tests_running on unit_tests (student_id) where outcome = 'running';
create index unit_tests_to_record on unit_tests (student_id) where outcome = 'finished' and arrived_at is not null and recorded_at is null;

comment on table unit_tests is 'From: Unit tests + Test voids tabs; new tests are made by the server (step 4, part 5). Serves: unit tests and their results; feeds the strengths record and Mind the Gap. outcome: running and paused = being taken; finished = handed in; stopped = they left it, so it has no score (today''s Test voids). Staff are never told that a test is paused rather than running: that would show who has rest breaks (J, 25 Dec 2026).';
comment on column unit_tests.unit is 'U5: the import writes today''s "u5" this way.';
comment on column unit_tests.attempt is 'Today''s number, from the import only. Attempts are now counted when they''re shown, so they follow a student who changes class (J, 25 Dec 2026).';
comment on column unit_tests.score_at_time_limit is 'What they had at 30 minutes, never more than the final score. The same as the score if they finished in time.';
comment on column unit_tests.details is 'Finished: today''s "Details", [{l: lesson or X, o: L.O., s: slot, lv: easy | medium | hard, v: s stepped | p plain | "", m: marks, got, q: question, a: [their answers], r: [the right ones]}]. Stopped: {questions: how many}.';
comment on column unit_tests.steps is 'Today''s "Steps": for each question [easy | medium | hard, s | p | "", 1 if fully right, the step they first got wrong, kind of question].';
comment on column unit_tests.page is 'Which open page is taking the test: only that one can save to it. A new one takes over when a student with rest breaks carries on at another computer.';
comment on column unit_tests.save_no is 'The page''s own count of its saves, so one that arrives late never replaces a newer one.';
comment on column unit_tests.questions is 'The questions as they were asked, answers included: [{id, kind, lesson, lo, level, marks, shown: s | p | "", content}]. Never sent to the page before the hand-in.';
comment on column unit_tests.answers is 'What they''ve answered: for each question, one answer for each box (text, true or false, a place in the options, or null).';
comment on column unit_tests.answers_at_limit is 'The same when 30 minutes were up. Empty: they weren''t.';
comment on column unit_tests.seconds is 'How long they''ve taken, up to the last save. Pauses aren''t in it.';
comment on column unit_tests.saved_at is 'When the server last had their answers. For a test that''s paused, when they left it.';
comment on column unit_tests.arrived_at is 'When the hand-in reached the server. ended_at is when they handed it in, which is earlier if they were offline.';
comment on column unit_tests.recorded_at is 'When the strengths record and Mind the Gap were brought up to date from it. Empty with an arrived_at: something went wrong, and it''s tried again before anyone next reads either. Imported tests are in the imported records already.';
