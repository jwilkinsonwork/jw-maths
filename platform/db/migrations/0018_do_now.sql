-- Build step 4, part 6: Do Now for each class (platform/DECISIONS.md, "How part 6 works", 25 Dec 2026).
-- The server makes each class's Do Now and keeps its own copy of the questions. The rules are in platform/auth/src
-- (doNowRules.js, doNow.js); what an answer does to the strengths record and Mind the Gap is in checks.js.

-- ===== the questions a Do Now can bring back from earlier lessons =====
-- Loaded from the published Do Now bank (dist/recap-....json) by platform/db/scripts/do_now_bank.js.

create table do_now_questions (
  lesson_id    text not null check (lesson_id ~ '^(Y[0-9]+-)?U[0-9]+-L[0-9]+$'),
  question     text not null,
  lesson_title text not null,
  label        text not null,
  versions     jsonb not null check (jsonb_typeof(versions) = 'array' and jsonb_array_length(versions) > 0),
  created_at   timestamptz not null default now(),
  primary key (lesson_id, question)
);
comment on table do_now_questions is 'New (step 4, part 6). From: the published Do Now bank, read by platform/db/scripts/do_now_bank.js. Serves: each lesson''s questions that "Our mistakes" and "Mix" can bring back, with new numbers.';
comment on column do_now_questions.question is 'The question''s id in its own lesson: a0-green-1 (activity), tp-bronze-0 (practice) or exA0 (exit ticket A). Its colour is its level; an exit ticket question has none.';
comment on column do_now_questions.label is 'Which question it is, in words: "L.O.1 green Q2".';
comment on column do_now_questions.versions is '[{q: the question, a: the answer, p: [parts, as the lesson page marks them], g: graph, line: number line}]. A class gets the next one each time the question comes back, then the last one again.';

alter table do_now_questions enable row level security;
create policy app_reads on do_now_questions for select to platform_app using (true);
create policy company_all on do_now_questions to platform_company using (true) with check (true);
grant select on do_now_questions to platform_app;
grant select, insert, update, delete on do_now_questions to platform_company;

-- ===== each class's Do Now for each lesson, and its re-check cycle =====

alter table do_now_sets
  alter column mode set not null,
  alter column questions set not null,
  add constraint do_now_sets_mode check (mode in ('spaced', 'mistakes', 'mix')),
  add constraint do_now_sets_lesson check (lesson_id = upper(lesson_id)),
  add constraint do_now_sets_one unique (class_id, lesson_id);
comment on table do_now_sets is 'From: Do Now sets tab. Serves: the Do Now a class has for a lesson. One for each class and lesson, made when the class''s teacher, the school admin or one of its students first asks, then the same for everyone until a teacher switches it.';
comment on column do_now_sets.mode is 'spaced: the lesson''s own four questions. mistakes: this class''s recent mistakes. mix: one each from last lesson, last week, last month and last year.';
comment on column do_now_sets.questions is 'Four places, each null (the lesson''s own question) or {src: "U5-L3|a0-green-1", why: tag | mistake | again | check, ver, tag: the words above it, was: the question''s place in the cycle before this, ev: 1 once the class''s answers have moved it on, and its own copy: q, a, parts, graph, line}. Imported ones have no copy: theirs is read from do_now_questions.';
comment on column do_now_sets.made_at is 'Changes when a teacher switches it, which is how a page notices.';
comment on column do_now_sets.checked_at is 'When all its questions had moved on in the cycle.';

alter table do_now_cycle
  alter column times_shown set default 0,
  add constraint do_now_cycle_status check (status in ('Showing', 'Checking', 'Resting', 'Secured', 'Done', 'Reteach')),
  add constraint do_now_cycle_one unique (class_id, question);
comment on table do_now_cycle is 'From: Do Now cycle tab. Serves: where each question a class has been given again has got to. Showing, then Secured if the class got it right (back once after 2 weeks, Checking, then Done) or Resting if not (back after 2 lessons). Still wrong after 3 times: Reteach, listed for the teacher.';
comment on column do_now_cycle.question is 'U5-L3|a0-green-1: the lesson, then the question''s id in it.';
comment on column do_now_cycle.status is 'Empty: the Do Now it was in was switched before anyone''s answers counted, and it had never been shown before that.';
comment on column do_now_cycle.last_pct_wrong is 'Percent of the class who got it wrong first time, the last time it was judged.';

alter table lesson_checks add column do_now jsonb;
comment on column lesson_checks.do_now is 'How the student did on each question their class''s Do Now brought back: {"U5-L3|a0-green-1": 1 right first time, 2 right later, 3 not yet}, read by the server at each save. Moves the class''s questions on in do_now_cycle. Empty: not read yet (imported work: the hand-in''s own results are used).';
comment on column lesson_checks.answered is '{question: when the server first saw it answered, in milliseconds}, by the server''s clock (a device''s can be wrong). Once a topic is cleared in Mind the Gap, only questions first answered after that count. A Do Now question brought back from an earlier lesson is "dn0 U5-L3|a0-green-1", so a switched Do Now starts afresh.';
comment on column mastery_evidence.source is 'lesson, exit (Exit ticket A), exitB, donow (half a lesson''s weight, and only on a topic with other evidence), test, gap (cleared in Mind the Gap), teacher (their judgement). From before the switch-over: marked, fix, check, relearn, revise.';

-- ===== the company's defaults =====

insert into company_settings (key, value) values
  ('dnMode', '"spaced"'), -- the Do Now a class usually has: "spaced", "mistakes" or "mix"
  ('dnThr', '30')         -- a class mistake: this percent or more got it wrong first time
on conflict (key) do nothing;
