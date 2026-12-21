-- Build step 4, part 3: when a lesson counts as complete (platform/DECISIONS.md, 21 Dec 2026).
-- The rules belong to types of lesson section (platform/auth/src/completion.js) and their numbers are settings.
-- lesson_versions says which questions are in which section. lesson_completion holds how much of each section a student
-- has done, and when the lesson became complete. Every change to a setting is recorded: who, when, from what, to what.

comment on column students.level is 'The standard the student must reach for a lesson to count as done; falling short sends them to Mind the Gap. 0 Not set (nothing expected), 1 Emerging (Green), 2 Expected (Green and Yellow; Red only where the setting doneExpectedRed is on), 3 Exceeding (Yellow and Red). Empty: the class''s level (class setting "level"). From the Students tab "Level", as stored. Independent of gap_level (J, 21 Dec 2026).';
comment on column students.gap_level is 'The standard the student must reach to clear Mind the Gap once sent there. 0 Mind the Gap off for this student (new platform only), 1 Emerging, 2 Expected (the default), 3 Exceeding. From Gap targets: Target + 1; no row = 2. Independent of level (J, 21 Dec 2026).';

-- ===== which questions are in which section =====

comment on table lesson_versions is 'New (step 4). From: the published pages, read by platform/db/scripts/lesson_catalogue.js. Serves: what a student could have seen in each version of a lesson, and which questions belong to which section (completion). content: {sections (tabs), slides, questions, parts}. Rows are kept when a lesson changes.';
comment on column lesson_versions.content is 'parts: [{type: donow | keywords | concept | activity | practice | exitA, colour: green | yellow | red (activity and practice), lo: 1, 2 ... (concept and activity), questions: [ids]}]. Only the sections completion can use.';

-- ===== how far each student has got, and when a lesson became complete =====

create table lesson_completion (
  id              uuid primary key default gen_random_uuid(),
  school_id       text not null references schools (id) on delete cascade,
  student_id      text not null,
  lesson_id       text not null,
  version         text not null,
  save_no         integer not null,
  started         boolean not null default false,
  counts          jsonb,
  completed_at    timestamptz,
  completed_level smallint check (completed_level between 1 and 3),
  completed_rules jsonb,
  created_at      timestamptz not null default now(),
  unique (student_id, lesson_id),
  check ((completed_at is null) = (completed_level is null) and (completed_at is null) = (completed_rules is null)),
  foreign key (school_id, student_id) references students (school_id, id) on delete cascade
);
create index lesson_completion_student on lesson_completion (school_id, student_id);
comment on table lesson_completion is 'New (step 4, part 3). Serves: lesson statuses, and what the student still has to do. One row per student per lesson, worked out from their saved work at each save.';
comment on column lesson_completion.version is 'The lesson version the student last worked on, which the lesson is judged on.';
comment on column lesson_completion.save_no is 'The save the counts are from (lesson_progress.save_no). A different number there means they need working out again.';
comment on column lesson_completion.counts is 'Per section: [{type, colour, lo, of, done, right, wrong}]. right and wrong leave out answers not marked yet. Empty: the version isn''t in lesson_versions with its parts yet.';
comment on column lesson_completion.completed_at is 'When the lesson first met the rules. Never taken back: a later change of level, setting or saved copy leaves it complete.';
comment on column lesson_completion.completed_rules is 'The numbers that applied when it became complete.';
select protect_school_table('lesson_completion');

-- complete stays complete, whatever updates the row
create function lesson_stays_complete() returns trigger
language plpgsql
as $$
begin
  if old.completed_at is not null then
    new.completed_at := old.completed_at;
    new.completed_level := old.completed_level;
    new.completed_rules := old.completed_rules;
  end if;
  return new;
end $$;
create trigger stays_complete before update on lesson_completion
  for each row execute function lesson_stays_complete();

-- ===== the company's defaults (the top of the settings chain) =====

insert into company_settings (key, value) values
  ('level', '1'),                  -- a class with no level set: Emerging
  ('doneGreen', '70'),             -- the set numbers, in percent: Green for Emerging, Yellow for Expected, Red for Exceeding
  ('doneYellow', '70'),
  ('doneRed', '70'),
  ('doneExpectedRed', 'false'),    -- whether Expected also needs Red
  ('donePassMark', '0'),           -- percent right; 0 = no pass mark
  ('doneDoNow', '[50, 75, 100]');  -- percent of the Do Now for Emerging, Expected and Exceeding; company only

-- ===== who changed a setting, and when =====
-- Written by the database for every change, whatever makes it, so no screen or script can forget. Nobody can edit it.

create table setting_changes (
  id          uuid primary key default gen_random_uuid(),
  school_id   text not null references schools (id) on delete cascade,
  scope       text not null,
  class_id    uuid,
  staff_id    uuid,
  key         text not null,
  old_value   jsonb,
  new_value   jsonb,
  by_staff_id uuid,
  by_label    text,
  at          timestamptz not null default now(),
  created_at  timestamptz not null default now(),
  check (by_staff_id is not null or by_label is not null),
  foreign key (school_id, by_staff_id) references staff (school_id, id)
);
create index setting_changes_key on setting_changes (school_id, key, at);
comment on table setting_changes is 'New (step 4, part 3). Serves: showing who changed each setting and when. Written only by the database (record_setting_change), for every row of settings. Empty old_value: nothing was set, so the level above applied. Empty new_value: the setting was cleared. class_id and staff_id say whose setting it was; they aren''t links, so the record outlasts a deleted class.';
comment on column setting_changes.by_label is 'When it wasn''t a signed-in member of staff: "company" (with the school open) or "import" (today''s export, or a script).';

create function record_setting_change() returns trigger
language plpgsql security definer set search_path = public, pg_temp
as $$
declare
  r       settings;
  v_old   jsonb;
  v_new   jsonb;
  v_staff uuid;
  v_label text;
begin
  if tg_op <> 'INSERT' then v_old := old.value; r := old; end if;
  if tg_op <> 'DELETE' then v_new := new.value; r := new; end if;
  if v_old is not distinct from v_new then
    return null;
  end if;
  if not exists (select 1 from schools where id = r.school_id) then
    return null; -- the school itself is being deleted
  end if;
  if pg_has_role(session_user, 'platform_company', 'member') and current_company_access() is not null then
    v_label := 'company';
  elsif current_setting('app.account_kind', true) = 'staff' then
    v_staff := current_setting('app.person_id')::uuid;
  else
    v_label := 'import';
  end if;
  insert into setting_changes (school_id, scope, class_id, staff_id, key, old_value, new_value, by_staff_id, by_label)
  values (r.school_id, r.scope, r.class_id, r.staff_id, r.key, v_old, v_new, v_staff, v_label);
  return null;
end $$;
create trigger record_change after insert or update or delete on settings
  for each row execute function record_setting_change();

alter table setting_changes enable row level security;
alter table setting_changes force row level security;
create policy app_own_school on setting_changes for select to platform_app
  using (school_id = (select app_school_id()));
create policy company_open_school on setting_changes for select to platform_company
  using (school_id = (select company_school_id()));
create policy owner_writes on setting_changes for insert to platform_owner with check (true); -- for record_setting_change()
grant select on setting_changes to platform_app, platform_company;

create table company_setting_changes (
  id              uuid primary key default gen_random_uuid(),
  key             text not null,
  old_value       jsonb,
  new_value       jsonb,
  old_locked      boolean,
  new_locked      boolean,
  company_user_id uuid references company_users (id),
  at              timestamptz not null default now(),
  created_at      timestamptz not null default now()
);
create index company_setting_changes_key on company_setting_changes (key, at);
comment on table company_setting_changes is 'New (step 4, part 3). Serves: showing when a company default or lock changed. Written only by the database, for every change to company_settings after this migration. Schools see what changed and when, not which company user.';

create function record_company_setting_change() returns trigger
language plpgsql security definer set search_path = public, pg_temp
as $$
declare
  o company_settings;
  n company_settings;
begin
  if tg_op <> 'INSERT' then o := old; end if;
  if tg_op <> 'DELETE' then n := new; end if;
  if o.value is not distinct from n.value and o.locked is not distinct from n.locked then
    return null;
  end if;
  insert into company_setting_changes (key, old_value, new_value, old_locked, new_locked, company_user_id)
  values (coalesce(n.key, o.key), o.value, n.value, o.locked, n.locked, nullif(current_setting('app.company_user', true), '')::uuid);
  return null;
end $$;
create trigger record_change after insert or update or delete on company_settings
  for each row execute function record_company_setting_change();

alter table company_setting_changes enable row level security;
create policy app_reads on company_setting_changes for select to platform_app using (true);
create policy company_reads on company_setting_changes for select to platform_company using (true);
grant select (id, key, old_value, new_value, old_locked, new_locked, at) on company_setting_changes to platform_app;
grant select on company_setting_changes to platform_company;
