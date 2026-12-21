-- Settings and logs.

-- ===== company_log: the record of company actions in a school =====
-- Rows are written by server code (readable entries) and automatically by log_company_change() (row by row).
-- Kept when the student or school is deleted: the link and personal details are removed instead.

create table company_log (
  id                 uuid primary key default gen_random_uuid(),
  school_id          text references schools (id) on delete set null,
  company_user_id    uuid references company_users (id),
  access_id          uuid references company_access (id),
  student_id         text,
  table_name         text,
  row_id             text,
  action             text not null,
  details            text,
  result             text,
  at                 timestamptz not null default now(),
  details_removed_at timestamptz,
  created_at         timestamptz not null default now(),
  foreign key (school_id, student_id) references students (school_id, id) on delete set null (student_id)
);
create index company_log_school on company_log (school_id);
create index company_log_student on company_log (school_id, student_id);
comment on table company_log is 'From: Company actions tab. Serves: the school admin''s view of company actions. Server code must set student_id on entries about a student, so they can be cleaned. Kept when the student or school is deleted, with the link and personal details removed.';

create function company_log_remove_details() returns trigger
language plpgsql
as $$
begin
  if (old.student_id is not null and new.student_id is null)
     or (old.school_id is not null and new.school_id is null) then
    new.student_id := null;
    new.row_id := null;
    new.details := null;
    new.details_removed_at := now();
  end if;
  return new;
end $$;
create trigger remove_details before update on company_log
  for each row execute function company_log_remove_details();

alter table company_log enable row level security;
alter table company_log force row level security;
create policy app_own_school on company_log for select to platform_app
  using (school_id = (select app_school_id()));
create policy company_reads on company_log for select to platform_company using (true);
create policy company_writes on company_log for insert to platform_company
  with check (school_id = (select company_school_id()));
create policy owner_reads on company_log for select to platform_owner using (true);   -- for log_company_change()
create policy owner_writes on company_log for insert to platform_owner with check (true);
grant select on company_log to platform_app;
grant select, insert on company_log to platform_company;

-- the company deleting a whole school: one entry with no school link
create function log_school_deleted() returns trigger
language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  if pg_has_role(session_user, 'platform_company', 'member') then
    insert into company_log (school_id, table_name, action) values (null, 'schools', 'delete');
  end if;
  return null;
end $$;
create trigger log_school_deleted after delete on schools
  for each row execute function log_school_deleted();

-- ===== settings =====

create table settings (
  id         uuid primary key default gen_random_uuid(),
  school_id  text not null references schools (id) on delete cascade,
  scope      text not null check (scope in ('school', 'class', 'staff')),
  class_id   uuid,
  staff_id   uuid,
  key        text not null,
  value      jsonb,
  created_at timestamptz not null default now(),
  check ((scope = 'school' and class_id is null and staff_id is null)
      or (scope = 'class' and class_id is not null and staff_id is null)
      or (scope = 'staff' and staff_id is not null and class_id is null)),
  unique nulls not distinct (school_id, scope, class_id, staff_id, key),
  foreign key (school_id, class_id) references classes (school_id, id) on delete cascade,
  foreign key (school_id, staff_id) references staff (school_id, id) on delete cascade
);
comment on table settings is 'From: SETTINGS, CLASS_RULES, HOLIDAYS. Serves: school settings, class rules (Do Now mode, due day, thresholds), holidays, school hours. Company level is company_settings.';
select protect_school_table('settings');

-- ===== errors =====
-- A page can report an error before anyone signs in, so school_id may be empty; those rows only the company sees.

create table errors (
  id         uuid primary key default gen_random_uuid(),
  school_id  text references schools (id) on delete cascade,
  place      text,
  version    text,
  message    text,
  detail     text,
  student_id text,
  staff_id   uuid,
  device     text,
  at         timestamptz not null default now(),
  created_at timestamptz not null default now(),
  check (school_id is not null or (student_id is null and staff_id is null)),
  foreign key (school_id, student_id) references students (school_id, id) on delete cascade,
  foreign key (school_id, staff_id) references staff (school_id, id) on delete set null (staff_id)
);
create index errors_school on errors (school_id, student_id);
comment on table errors is 'From: Errors tab. Serves: the error list. Who it happened to is a student or staff link, not a typed name. Kept: 90 days (J, 21 Dec 2026); the clean-up job comes in a later step.';

alter table errors enable row level security;
alter table errors force row level security;
create policy app_own_school on errors for select to platform_app
  using (school_id = (select app_school_id()));
create policy app_reports on errors for insert to platform_app
  with check (school_id is not distinct from (select app_school_id()));
-- the company sees errors with no school at any time, and a school's errors only while that school is open
create policy company_reads on errors for select to platform_company
  using (school_id is null or school_id = (select company_school_id()));
create policy company_clears on errors for delete to platform_company
  using (school_id is null or school_id = (select company_school_id()));
grant select, insert on errors to platform_app;
grant select, delete on errors to platform_company;
create trigger log_company_changes after insert or update or delete on errors
  for each row execute function log_company_change();

-- ===== sign-ins and leaving lessons =====

create table sign_ins (
  id         uuid primary key default gen_random_uuid(),
  school_id  text not null references schools (id) on delete cascade,
  student_id text not null,
  class_id   uuid,
  what       text,
  lesson_id  text,
  minutes    integer,
  at         timestamptz not null default now(),
  created_at timestamptz not null default now(),
  foreign key (school_id, student_id) references students (school_id, id) on delete cascade,
  foreign key (school_id, class_id) references classes (school_id, id)
);
create index sign_ins_student on sign_ins (school_id, student_id);
comment on table sign_ins is 'From: Sign-ins tab. Serves: the staff Sign-ins report (sign-ins, lessons opened, minutes). Kept: this academic year plus last (J, 21 Dec 2026); the clean-up job comes in a later step.';
select protect_school_table('sign_ins');

create table leaving_lessons (
  id              uuid primary key default gen_random_uuid(),
  school_id       text not null references schools (id) on delete cascade,
  student_id      text not null,
  class_id        uuid,
  lesson_id       text,
  section         text,
  kind            text,
  seconds         integer,
  question        text,
  window_narrowed boolean,
  left_at         timestamptz not null,
  back_at         timestamptz,
  created_at      timestamptz not null default now(),
  foreign key (school_id, student_id) references students (school_id, id) on delete cascade,
  foreign key (school_id, class_id) references classes (school_id, id)
);
create index leaving_lessons_student on leaving_lessons (school_id, student_id);
comment on table leaving_lessons is 'From: Leaving lessons tab. Serves: the "leaving the lesson" report (school hours, when the setting is on). Kept: this academic year plus last (J, 21 Dec 2026); the clean-up job comes in a later step.';
select protect_school_table('leaving_lessons');
