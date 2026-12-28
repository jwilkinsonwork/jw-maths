-- One form of lesson id for every subject (platform/DECISIONS.md, 27 Dec 2026): MA-Y8-U5-L1, MA-Y7-U6-L1, SCI-Y7-U6-L1, and
-- MA-Y8-U5 for a unit. Today's names (U5-L1) stay in today's system: platform/db/lesson_ids.json gives each one its id here,
-- and the import and the loaders change them as they read them.
--
-- An id is still only a name. These rules check its form, so a lesson can't be saved here under today's name by mistake and
-- its history split in two. Nothing reads a unit, year or subject out of one, and an id never changes.

-- Lessons and question banks loaded under today's names (test databases only: there's no real data yet). Run the loaders
-- again to put them back under their ids. No school's records are touched.
delete from lesson_versions where lesson_id !~ '^[a-z]{2,8}-y[1-9][0-9]?-u[1-9][0-9]?-l[1-9][0-9]?$';
delete from do_now_questions where lesson_id !~ '^[A-Z]{2,8}-Y[1-9][0-9]?-U[1-9][0-9]?-L[1-9][0-9]?$';
delete from test_questions where unit !~ '^[A-Z]{2,8}-Y[1-9][0-9]?-U[1-9][0-9]?$' or lesson_id !~ '^[A-Z]{2,8}-Y[1-9][0-9]?-U[1-9][0-9]?-L[1-9][0-9]?$';
delete from gap_topics where unit !~ '^[A-Z]{2,8}-Y[1-9][0-9]?-U[1-9][0-9]?$' or lesson_id !~ '^[A-Z]{2,8}-Y[1-9][0-9]?-U[1-9][0-9]?-L[1-9][0-9]?$';
delete from lessons where id !~ '^[a-z]{2,8}-y[1-9][0-9]?-u[1-9][0-9]?-l[1-9][0-9]?$' or unit !~ '^[A-Z]{2,8}-Y[1-9][0-9]?-U[1-9][0-9]?$';
delete from units where id !~ '^[A-Z]{2,8}-Y[1-9][0-9]?-U[1-9][0-9]?$';

alter table units drop constraint units_id_check, add constraint units_id_check check (id ~ '^[A-Z]{2,8}-Y[1-9][0-9]?-U[1-9][0-9]?$');
alter table lessons add constraint lessons_id_check check (id ~ '^[a-z]{2,8}-y[1-9][0-9]?-u[1-9][0-9]?-l[1-9][0-9]?$');
alter table gap_topics drop constraint gap_topics_id_check, add constraint gap_topics_id_check check (id ~ '^[A-Z]{2,8}-Y[1-9][0-9]?-U[1-9][0-9]?-L[1-9][0-9]?#[1-9][0-9]?$');
alter table test_questions drop constraint test_questions_lesson_id_check, add constraint test_questions_lesson_id_check check (lesson_id ~ '^[A-Z]{2,8}-Y[1-9][0-9]?-U[1-9][0-9]?-L[1-9][0-9]?$');
alter table do_now_questions drop constraint do_now_questions_lesson_id_check, add constraint do_now_questions_lesson_id_check check (lesson_id ~ '^[A-Z]{2,8}-Y[1-9][0-9]?-U[1-9][0-9]?-L[1-9][0-9]?$');

comment on column units.id is 'Subject, year, unit: MA-Y8-U5. Only a name, and it never changes: if the unit moves to another year, year_group does.';
comment on column lessons.id is 'MA-Y8-U5-L1, in small letters here and in capitals everywhere else. Only a name, and it never changes. People see "Unit 5, Lesson 1" and the title, never this. Every lesson in platform/db/lesson_ids.json has a row; one that isn''t published has no version.';
comment on column gap_topics.id is 'One L.O. of one lesson: MA-Y8-U5-L8#1.';

-- the examples in these, brought up to date
comment on table gap_topics is 'New (step 4, part 4). From: the published Mind the Gap pages, read by platform/db/scripts/gap_banks.js. Serves: which topics (one L.O. of one lesson, such as MA-Y8-U5-L8#1) Mind the Gap has questions for. A weak topic with no row here is kept, hidden, until it has one.';
comment on column lesson_versions.content is 'parts: [{type: donow | keywords | concept | activity | practice | exitA, colour: green | yellow | red (activity and practice), lo: 1, 2 ... (concept and activity), questions: [ids]}]. Only the sections completion can use. topics (part 4): {objectives: [the L.O.s'' words], practice: {question: L.O.}, problems: {question: L.O.}, donow: [["MA-Y8-U5-L7#2", type] or null, one for each Do Now question], types: {activity question: type}, exitA: [type], exitB: [type]}: which topic each question is about, for the strengths record and Mind the Gap. A type is a place in gap_topics.types, or null.';
comment on table gap is 'From: Gap tab. Serves: Mind the Gap. One row per student per topic (objective), such as MA-Y8-U5-L8#1. (Gap targets go to student_levels.gap_level.)';
comment on column test_questions.kind is 'The kind of question, such as MA-Y8-U5-L1|0-green-2 (X|... for more than one topic), as today''s "Steps" column names it. A test never has two of one kind.';
comment on column do_now_sets.questions is 'Four places, each null (the lesson''s own question) or {src: "MA-Y8-U5-L3|a0-green-1", why: tag | mistake | again | check, ver, tag: the words above it, was: the question''s place in the cycle before this, ev: 1 once the class''s answers have moved it on, and its own copy: q, a, parts, graph, line}. Imported ones have no copy: theirs is read from do_now_questions.';
comment on column do_now_cycle.question is 'MA-Y8-U5-L3|a0-green-1: the lesson, then the question''s id in it.';
comment on column lesson_checks.do_now is 'How the student did on each question their class''s Do Now brought back: {"MA-Y8-U5-L3|a0-green-1": 1 right first time, 2 right later, 3 not yet}, read by the server at each save. Moves the class''s questions on in do_now_cycle. Empty: not read yet (imported work: the hand-in''s own results are used).';
comment on column lesson_checks.answered is '{question: when the server first saw it answered, in milliseconds}, by the server''s clock (a device''s can be wrong). Once a topic is cleared in Mind the Gap, only questions first answered after that count. A Do Now question brought back from an earlier lesson is "dn0 MA-Y8-U5-L3|a0-green-1", so a switched Do Now starts afresh.';
