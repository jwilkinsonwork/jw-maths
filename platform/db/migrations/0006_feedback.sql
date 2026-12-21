-- Feedback. All provisional (step 9: To mark / Relearn / Redo, notifications): straight copies of today's tabs
-- with only the school, student, class and staff links added.

create table marks (
  id          uuid primary key default gen_random_uuid(),
  school_id   text not null references schools (id) on delete cascade,
  student_id  text not null,
  class_id    uuid,
  lesson_id   text not null,
  question    text not null,
  verdict     smallint not null,
  by_staff_id uuid,
  by_label    text,
  at          timestamptz not null default now(),
  created_at  timestamptz not null default now(),
  unique (student_id, lesson_id, question),
  foreign key (school_id, student_id) references students (school_id, id) on delete cascade,
  foreign key (school_id, class_id) references classes (school_id, id),
  foreign key (school_id, by_staff_id) references staff (school_id, id)
);
comment on table marks is 'From: Marks tab. Serves: the teacher''s pass/fail per question; written exit-ticket marks feed mastery and Mind the Gap. Status: provisional (step 9).';
select protect_school_table('marks');

create table question_feedback (
  id           uuid primary key default gen_random_uuid(),
  school_id    text not null references schools (id) on delete cascade,
  student_id   text not null,
  class_id     uuid,
  lesson_id    text not null,
  chapter      text,
  question_key text,
  kind         text not null,
  text         text,
  ink          text,
  status       text,
  question     text,
  answer       text,
  by_staff_id  uuid,
  by_label     text,
  at           timestamptz not null default now(),
  created_at   timestamptz not null default now(),
  foreign key (school_id, student_id) references students (school_id, id) on delete cascade,
  foreign key (school_id, class_id) references classes (school_id, id),
  foreign key (school_id, by_staff_id) references staff (school_id, id)
);
create index question_feedback_student on question_feedback (school_id, student_id, lesson_id);
comment on table question_feedback is 'From: Question feedback tab. One tab, several features by kind: To mark actions (fb, ok, redo, fix), Feedback page replies (reply, redoans), Fix my mistakes (fix, fixans, fixmark), skip requests (skip), Relearn results (relearn). Status: provisional (step 9); kinds fix, fixans, fixmark, skip: retire?.';
select protect_school_table('question_feedback');

create table redo (
  id              uuid primary key default gen_random_uuid(),
  school_id       text not null references schools (id) on delete cascade,
  student_id      text not null,
  class_id        uuid,
  lesson_id       text not null,
  lesson_title    text,
  parts           text[],
  question_names  jsonb,
  note            text,
  status          text,
  set_by_staff_id uuid,
  set_by_label    text,
  set_at          timestamptz not null default now(),
  done_at         timestamptz,
  created_at      timestamptz not null default now(),
  foreign key (school_id, student_id) references students (school_id, id) on delete cascade,
  foreign key (school_id, class_id) references classes (school_id, id),
  foreign key (school_id, set_by_staff_id) references staff (school_id, id)
);
create index redo_student on redo (school_id, student_id, lesson_id);
comment on table redo is 'From: Redo tab. Serves: teacher redo requests (whole lesson, parts, one question); Relearn (the harder-question flag, parts dropped once relearned); daily auto-set rows (set_by_label auto / auto:wrong). Status: provisional (step 9); auto rows: retire? (daily auto-set).';
select protect_school_table('redo');

create table tags (
  id            uuid primary key default gen_random_uuid(),
  school_id     text not null references schools (id) on delete cascade,
  student_id    text not null,
  class_id      uuid,
  lesson_id     text not null,
  question      text,
  answer        text,
  misconception text,
  why           text,
  status        text,
  by_staff_id   uuid,
  by_label      text,
  at            timestamptz not null default now(),
  done_at       timestamptz,
  created_at    timestamptz not null default now(),
  foreign key (school_id, student_id) references students (school_id, id) on delete cascade,
  foreign key (school_id, class_id) references classes (school_id, id),
  foreign key (school_id, by_staff_id) references staff (school_id, id)
);
create index tags_student on tags (school_id, student_id);
comment on table tags is 'From: Tags tab. Serves: misconception tags from To mark; the student gets the explanation and a question to fix it. Status: provisional (step 9).';
select protect_school_table('tags');

create table stuck (
  id             uuid primary key default gen_random_uuid(),
  school_id      text not null references schools (id) on delete cascade,
  student_id     text not null,
  class_id       uuid,
  lesson_id      text not null,
  question       text,
  question_key   text,
  wrong_in_a_row integer,
  status         text,
  flagged_at     timestamptz not null default now(),
  seen_at        timestamptz,
  created_at     timestamptz not null default now(),
  foreign key (school_id, student_id) references students (school_id, id) on delete cascade,
  foreign key (school_id, class_id) references classes (school_id, id)
);
create index stuck_student on stuck (school_id, student_id);
comment on table stuck is 'From: Stuck tab. Serves: To mark: a student keeps getting a practice question''s similar questions wrong; flagged until the teacher marks it seen. Status: provisional (step 9).';
select protect_school_table('stuck');

create table notes (
  id               uuid primary key default gen_random_uuid(),
  school_id        text not null references schools (id) on delete cascade,
  class_id         uuid not null,
  student_id       text,
  lesson_id        text,
  text             text not null,
  needs_answer     boolean not null default false,
  sent_by_staff_id uuid,
  sent_by_label    text,
  sent_at          timestamptz not null default now(),
  created_at       timestamptz not null default now(),
  unique (school_id, id),
  foreign key (school_id, class_id) references classes (school_id, id),
  foreign key (school_id, student_id) references students (school_id, id) on delete cascade,
  foreign key (school_id, sent_by_staff_id) references staff (school_id, id)
);
create index notes_class on notes (school_id, class_id);
create index notes_student on notes (school_id, student_id);
comment on table notes is 'From: Notes tab. Serves: teacher notes on the student home page (parents see them too). student_id empty = whole class. Status: provisional (step 9: notifications).';
select protect_school_table('notes');

create table note_replies (
  id          uuid primary key default gen_random_uuid(),
  school_id   text not null references schools (id) on delete cascade,
  note_id     uuid not null,
  student_id  text not null,
  answer      text,
  answered_at timestamptz,
  seen_at     timestamptz,
  created_at  timestamptz not null default now(),
  unique (note_id, student_id),
  foreign key (school_id, note_id) references notes (school_id, id) on delete cascade,
  foreign key (school_id, student_id) references students (school_id, id) on delete cascade
);
create index note_replies_student on note_replies (school_id, student_id);
comment on table note_replies is 'From: Note replies tab. Serves: student answers to notes and "seen". Status: provisional (step 9: notifications).';
select protect_school_table('note_replies');

create table book_questions (
  id               uuid primary key default gen_random_uuid(),
  school_id        text not null references schools (id) on delete cascade,
  student_id       text not null,
  class_id         uuid,
  lesson_id        text not null,
  attempt          smallint,
  question_id      text,
  question         text,
  model_answer     text,
  final_answer     text,
  auto_check       text,
  handwriting_path text,
  status           text,
  feedback         text,
  marked_at        timestamptz,
  submitted_at     timestamptz not null default now(),
  created_at       timestamptz not null default now(),
  foreign key (school_id, student_id) references students (school_id, id) on delete cascade,
  foreign key (school_id, class_id) references classes (school_id, id)
);
create index book_questions_student on book_questions (school_id, student_id);
comment on table book_questions is 'From: Book questions tab. Serves: none since 16 Dec 2026; marked ones still show as history on the Feedback page. Status: retire?; provisional.';
select protect_school_table('book_questions');
