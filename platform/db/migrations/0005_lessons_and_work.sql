-- Lessons and work. "Provisional (step 9)" tables are straight copies of today's tabs with only the
-- school, student, class and staff links added; step 9 is likely to redesign them.

create table set_lessons (
  id              uuid primary key default gen_random_uuid(),
  school_id       text not null references schools (id) on delete cascade,
  class_id        uuid not null,
  lesson_id       text not null,
  lesson_title    text,
  unit            text,
  due             timestamptz,
  set_by_staff_id uuid,
  set_by_label    text,
  set_at          timestamptz not null default now(),
  created_at      timestamptz not null default now(),
  foreign key (school_id, class_id) references classes (school_id, id),
  foreign key (school_id, set_by_staff_id) references staff (school_id, id)
);
create index set_lessons_class on set_lessons (school_id, class_id);
comment on table set_lessons is 'From: Set lessons tab. Serves: setting lessons and due dates; Outstanding work; the home page "due" card; the lesson''s "what you must do" check; daily auto-set. Status: provisional (step 9: lesson status grid).';
select protect_school_table('set_lessons');

create table lesson_progress (
  id           uuid primary key default gen_random_uuid(),
  school_id    text not null references schools (id) on delete cascade,
  student_id   text not null,
  lesson_id    text not null,
  state        text,
  whiteboard   text,
  storage_path text,
  saved_at     timestamptz not null default now(),
  created_at   timestamptz not null default now(),
  unique (student_id, lesson_id),
  foreign key (school_id, student_id) references students (school_id, id) on delete cascade
);
comment on table lesson_progress is 'From: Drive save files. Serves: resuming a lesson, the live view, the teacher''s question view. state is kept exactly as the page sends it; over 1 MB goes to Cloud Storage (storage_path).';
select protect_school_table('lesson_progress');

create table handins (
  id           uuid primary key default gen_random_uuid(),
  school_id    text not null references schools (id) on delete cascade,
  student_id   text not null,
  class_id     uuid,
  lesson_id    text not null,
  unit         text,
  unit_title   text,
  lesson_title text,
  draft        boolean not null default false,
  summary      text,
  stats        jsonb,
  results      jsonb,
  book_path    text,
  handed_in_at timestamptz not null default now(),
  created_at   timestamptz not null default now(),
  foreign key (school_id, student_id) references students (school_id, id) on delete cascade,
  foreign key (school_id, class_id) references classes (school_id, id)
);
create index handins_student on handins (school_id, student_id, lesson_id);
create unique index handins_one_draft on handins (student_id, lesson_id) where draft;
comment on table handins is 'From: Books + Results tabs. Serves: hand-in books (book_path: Cloud Storage), class figures, analysis, Do Now, Outstanding work. The latest hand-in per student per lesson is today''s Results row. One draft ("in progress") row per student per lesson.';
select protect_school_table('handins');

create table unit_tests (
  id                  uuid primary key default gen_random_uuid(),
  school_id           text not null references schools (id) on delete cascade,
  student_id          text not null,
  class_id            uuid,
  unit                text not null,
  unit_name           text,
  attempt             smallint,
  outcome             text not null check (outcome in ('finished', 'stopped')),
  score               numeric,
  out_of              numeric,
  score_at_time_limit numeric,
  seconds             integer,
  calculator          boolean,
  details             jsonb,
  steps               jsonb,
  why_stopped         text,
  reached             integer,
  answered            integer,
  started_at          timestamptz,
  ended_at            timestamptz,
  created_at          timestamptz not null default now(),
  foreign key (school_id, student_id) references students (school_id, id) on delete cascade,
  foreign key (school_id, class_id) references classes (school_id, id)
);
create index unit_tests_student on unit_tests (school_id, student_id);
comment on table unit_tests is 'From: Unit tests + Test voids tabs. Serves: unit tests and their results; feeds mastery and Mind the Gap. outcome stopped = today''s Test voids.';
select protect_school_table('unit_tests');

create table do_now_sets (
  id         uuid primary key default gen_random_uuid(),
  school_id  text not null references schools (id) on delete cascade,
  class_id   uuid not null,
  lesson_id  text not null,
  mode       text,
  questions  jsonb,
  made_at    timestamptz not null default now(),
  checked_at timestamptz,
  created_at timestamptz not null default now(),
  foreign key (school_id, class_id) references classes (school_id, id)
);
create index do_now_sets_class on do_now_sets (school_id, class_id);
comment on table do_now_sets is 'From: Do Now sets tab. Serves: Do Now.';
select protect_school_table('do_now_sets');

create table do_now_cycle (
  id             uuid primary key default gen_random_uuid(),
  school_id      text not null references schools (id) on delete cascade,
  class_id       uuid not null,
  question       text not null,
  lesson_title   text,
  which_question text,
  status         text,
  times_shown    integer,
  last_shown     timestamptz,
  last_pct_wrong numeric,
  next_check     timestamptz,
  updated_at     timestamptz,
  created_at     timestamptz not null default now(),
  foreign key (school_id, class_id) references classes (school_id, id)
);
create index do_now_cycle_class on do_now_cycle (school_id, class_id);
comment on table do_now_cycle is 'From: Do Now cycle tab. Serves: Do Now re-checks (secured, back after 2 weeks as a check, done).';
select protect_school_table('do_now_cycle');

create table taught (
  id         uuid primary key default gen_random_uuid(),
  school_id  text not null references schools (id) on delete cascade,
  class_id   uuid not null,
  lesson_id  text not null,
  at         timestamptz not null default now(),
  created_at timestamptz not null default now(),
  foreign key (school_id, class_id) references classes (school_id, id)
);
create index taught_class on taught (school_id, class_id);
comment on table taught is 'From: Taught tab. Serves: Do Now (which lessons a class has done); Outstanding work and daily auto-set (taught live counts as set). Status: provisional (step 9); retire? (daily auto-set, Outstanding work). Do Now must keep working whatever step 9 decides.';
select protect_school_table('taught');

create table not_counted (
  id          uuid primary key default gen_random_uuid(),
  school_id   text not null references schools (id) on delete cascade,
  class_id    uuid not null,
  lesson_id   text not null,
  by_staff_id uuid,
  by_label    text,
  at          timestamptz not null default now(),
  created_at  timestamptz not null default now(),
  foreign key (school_id, class_id) references classes (school_id, id),
  foreign key (school_id, by_staff_id) references staff (school_id, id)
);
create index not_counted_class on not_counted (school_id, class_id);
comment on table not_counted is 'From: Not counted tab. Serves: the teacher removing an automatically counted lesson from Outstanding work. Status: provisional (step 9); retire? (Outstanding work, daily auto-set).';
select protect_school_table('not_counted');

create table excused (
  id          uuid primary key default gen_random_uuid(),
  school_id   text not null references schools (id) on delete cascade,
  student_id  text not null,
  lesson_id   text not null,
  by_staff_id uuid,
  by_label    text,
  at          timestamptz not null default now(),
  created_at  timestamptz not null default now(),
  foreign key (school_id, student_id) references students (school_id, id) on delete cascade,
  foreign key (school_id, by_staff_id) references staff (school_id, id)
);
create index excused_student on excused (school_id, student_id);
comment on table excused is 'From: Excused tab. Serves: excusing one student from one lesson, used by Outstanding work, the lesson''s "what you must do" and hand-in check, and the class question view for pass/fail. Status: provisional (step 9); retire? (Outstanding work).';
select protect_school_table('excused');
