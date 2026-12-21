-- Who's who. Every table here is a school table: school_id, row-level security, and references that include the school.
-- A reference to a student deletes with the student; a reference to a class or staff member blocks deleting them
-- (except where noted), so history isn't lost by accident. Deleting the school deletes everything.

create table staff (
  id           uuid primary key default gen_random_uuid(),
  school_id    text not null references schools (id) on delete cascade,
  name         text not null,
  username     text,
  email        text,
  role         text not null check (role in ('admin', 'leader', 'teacher')),
  firebase_uid text unique,
  active       boolean not null default true,
  created_at   timestamptz not null default now(),
  unique (school_id, id),
  unique (school_id, username)
);
comment on table staff is 'From: ACCOUNTS property. Serves: staff sign-in and roles; email for a forgotten key. Today''s staff keys are not carried over.';
select protect_school_table('staff');

create table permissions (
  id         uuid primary key default gen_random_uuid(),
  school_id  text not null references schools (id) on delete cascade,
  role       text check (role in ('leader', 'teacher')),
  staff_id   uuid,
  permission text not null,
  allowed    boolean not null,
  created_at timestamptz not null default now(),
  check ((role is null) <> (staff_id is null)),
  foreign key (school_id, staff_id) references staff (school_id, id) on delete cascade
);
create unique index permissions_per_role on permissions (school_id, role, permission) where staff_id is null;
create unique index permissions_per_person on permissions (school_id, staff_id, permission) where role is null;
comment on table permissions is 'From: PERMS property. Serves: Set-up -> Permissions (per role or per person; per person wins).';
select protect_school_table('permissions');

create table classes (
  id            uuid primary key default gen_random_uuid(),
  school_id     text not null references schools (id) on delete cascade,
  name          text not null,
  year_group    smallint,
  academic_year smallint not null check (academic_year between 2000 and 2100),
  created_at    timestamptz not null default now(),
  unique (school_id, id),
  unique (school_id, academic_year, name)
);
comment on table classes is 'From: Classes tab. Serves: class lists everywhere. academic_year is the year it starts (2026 = 2026/27).';
select protect_school_table('classes');

create table class_staff (
  id         uuid primary key default gen_random_uuid(),
  school_id  text not null references schools (id) on delete cascade,
  class_id   uuid not null,
  staff_id   uuid not null,
  created_at timestamptz not null default now(),
  unique (class_id, staff_id),
  foreign key (school_id, class_id) references classes (school_id, id) on delete cascade,
  foreign key (school_id, staff_id) references staff (school_id, id) on delete cascade
);
comment on table class_staff is 'From: CLASS_OWNERS property. Serves: which classes are a teacher''s. More than one teacher per class.';
select protect_school_table('class_staff');

create table students (
  id                    text primary key check (id ~ '^s[a-z0-9]{8}$'),
  school_id             text not null references schools (id) on delete cascade,
  name                  text not null,
  level                 smallint,
  level_set_by_staff_id uuid,
  level_set_by_label    text,
  level_set_at          timestamptz,
  email                 text,
  left_at               timestamptz,
  created_at            timestamptz not null default now(),
  unique (school_id, id),
  foreign key (school_id, level_set_by_staff_id) references staff (school_id, id)
);
comment on table students is 'From: Classes + Students tabs. Serves: every table that is about a student links here. id = today''s Student ID, permanent. level: values not fixed yet (a rule is added once J confirms them); status: provisional (step 9 category rename). email: "Forgot my code" reset emails. Deleting a student deletes all their rows.';
comment on column students.level is 'Values to be confirmed by J. No rule yet.';
select protect_school_table('students');

create table student_codes (
  id           uuid primary key default gen_random_uuid(),
  school_id    text not null references schools (id) on delete cascade,
  student_id   text not null unique,
  sign_in_code text not null unique,
  parent_code  text unique,
  updated_at   timestamptz not null default now(),
  created_at   timestamptz not null default now(),
  foreign key (school_id, student_id) references students (school_id, id) on delete cascade
);
comment on table student_codes is 'From: Classes "Book code", Students "Parent code". Serves: student and parent sign-in, the codes list. Stored readable; unique across all schools. Only the school admin and staff granted "Manage students and sign-in codes" may see them (server code).';
select protect_school_table('student_codes');

create table student_groups (
  id              uuid primary key default gen_random_uuid(),
  school_id       text not null references schools (id) on delete cascade,
  student_id      text not null,
  group_name      text not null check (length(group_name) between 1 and 40),
  set_by_staff_id uuid,
  set_by_label    text,
  set_at          timestamptz not null default now(),
  created_at      timestamptz not null default now(),
  unique (student_id, group_name),
  foreign key (school_id, student_id) references students (school_id, id) on delete cascade,
  foreign key (school_id, set_by_staff_id) references staff (school_id, id)
);
comment on table student_groups is 'From: Students "Groups". Serves: the department view filters; Rest breaks pauses a unit test instead of ending it. Sensitive (PP, SEND, EAL): visible only to staff with the groups permission (server code).';
select protect_school_table('student_groups');

create table enrolments (
  id         uuid primary key default gen_random_uuid(),
  school_id  text not null references schools (id) on delete cascade,
  student_id text not null,
  class_id   uuid not null,
  name_then  text,
  from_at    timestamptz not null,
  until_at   timestamptz,
  created_at timestamptz not null default now(),
  check (until_at is null or until_at >= from_at),
  foreign key (school_id, student_id) references students (school_id, id) on delete cascade,
  foreign key (school_id, class_id) references classes (school_id, id)
);
create index enrolments_student on enrolments (school_id, student_id);
create index enrolments_class on enrolments (school_id, class_id);
comment on table enrolments is 'From: Student history tab. Serves: class history; records from earlier classes (Do Now mix, own lessons). Current class = until_at empty.';
select protect_school_table('enrolments');
