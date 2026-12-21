-- Progress, and the archive.

create table mastery_evidence (
  id          uuid primary key default gen_random_uuid(),
  school_id   text not null references schools (id) on delete cascade,
  student_id  text not null,
  class_id    uuid,
  objective   text not null,
  source      text,
  got_right   numeric,
  out_of      numeric,
  ref         text,
  detail      text,
  by_staff_id uuid,
  by_label    text,
  at          timestamptz not null default now(),
  created_at  timestamptz not null default now(),
  foreign key (school_id, student_id) references students (school_id, id) on delete cascade,
  foreign key (school_id, class_id) references classes (school_id, id),
  foreign key (school_id, by_staff_id) references staff (school_id, id)
);
create index mastery_evidence_student on mastery_evidence (school_id, student_id, objective);
comment on table mastery_evidence is 'From: Mastery evidence tab. Serves: the history behind each objective''s status (never changed).';
select protect_school_table('mastery_evidence');

create table mastery (
  id         uuid primary key default gen_random_uuid(),
  school_id  text not null references schools (id) on delete cascade,
  student_id text not null,
  objective  text not null,
  title      text,
  status     text,
  score      numeric,
  flagged_at timestamptz,
  due        timestamptz,
  state      jsonb,
  updated_at timestamptz,
  created_at timestamptz not null default now(),
  unique (student_id, objective),
  foreign key (school_id, student_id) references students (school_id, id) on delete cascade
);
comment on table mastery is 'From: Mastery tab. Serves: the Strengths and weaknesses profile, the class objective grid, Revise. One row per student per objective.';
select protect_school_table('mastery');

create table gap (
  id         uuid primary key default gen_random_uuid(),
  school_id  text not null references schools (id) on delete cascade,
  student_id text not null,
  objective  text not null,
  in_list    boolean,
  level      smallint,
  reached    smallint,
  reasons    jsonb,
  state      jsonb,
  updated_at timestamptz,
  created_at timestamptz not null default now(),
  unique (student_id, objective),
  foreign key (school_id, student_id) references students (school_id, id) on delete cascade
);
comment on table gap is 'From: Gap tab. Serves: Mind the Gap. One row per student per objective. (Gap targets move to students.level: values and import rule to be confirmed by J.)';
select protect_school_table('gap');

create table revision (
  id         uuid primary key default gen_random_uuid(),
  school_id  text not null references schools (id) on delete cascade,
  student_id text not null,
  class_id   uuid,
  unit       text,
  lesson_id  text not null,
  question   text not null,
  status     text,
  at         timestamptz not null default now(),
  created_at timestamptz not null default now(),
  foreign key (school_id, student_id) references students (school_id, id) on delete cascade,
  foreign key (school_id, class_id) references classes (school_id, id)
);
create index revision_student on revision (school_id, student_id);
comment on table revision is 'From: Revision tab. Serves: "My mistakes" (Revise) on the student home page: the student marks a revised question got it / not yet; feeds mastery. Not on the retire list; overlaps Mind the Gap (open: J to decide whether Revise stays).';
select protect_school_table('revision');

create table archive (
  id          uuid primary key default gen_random_uuid(),
  school_id   text not null references schools (id) on delete cascade,
  source      text not null,
  student_id  text,
  class_id    uuid,
  row         jsonb not null,
  imported_at timestamptz not null default now(),
  created_at  timestamptz not null default now(),
  foreign key (school_id, student_id) references students (school_id, id) on delete cascade,
  foreign key (school_id, class_id) references classes (school_id, id)
);
create index archive_student on archive (school_id, student_id);
comment on table archive is 'Serves: old data with no table of its own (e.g. the older Hand-in log), and later the rows of any feature J decides to retire. A row about a student must carry student_id (the import lists any it cannot link), so it is deleted with the student.';
select protect_school_table('archive');
