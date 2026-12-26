-- Build step 5, part 1 (J, 25 Dec 2026): who may use a class's live lesson, and the record of opening and closing lessons.
--
-- Live lessons run on Firebase's live database, which can't read this one. So the server gives each signed-in person a
-- "pass" there, saying which school, class and day it's for. live_passes is this side's list of those passes, so that a
-- pass can be taken away the moment someone's access changes, whatever changes it.
--
-- The permanent record of lessons opened and closed is sign_ins ("Opened lesson", "Closed lesson"), as today. Nothing
-- in the live database is needed to read it, and the nightly clearing never touches it.

-- ===== the passes given out =====

create table live_passes (
  id           uuid primary key default gen_random_uuid(),
  school_id    text not null references schools (id) on delete cascade,
  person       text not null unique,
  student_id   text,
  uid          text not null,
  day          date not null,
  watching     boolean not null default false,
  until_at     timestamptz not null,
  remove_since timestamptz,
  created_at   timestamptz not null default now(),
  foreign key (school_id, student_id) references students (school_id, id) on delete cascade
);
create index live_passes_school on live_passes (school_id);
create index live_passes_until on live_passes (until_at);
create index live_passes_remove on live_passes (remove_since) where remove_since is not null;
comment on table live_passes is 'New (step 5). Serves: taking a live-lesson pass away as soon as access changes. One row per person who has a pass in the live database. The row goes once the pass has been removed there. Holds no lesson work.';
comment on column live_passes.person is 'The student id, or the staff id as text. Not a link for staff, so that a deleted staff member''s pass can still be removed.';
comment on column live_passes.watching is 'A leader''s pass that includes a class they don''t teach (Leader learning walk).';
comment on column live_passes.until_at is 'The next midnight in London, or when the student leaves if that''s sooner. The live database''s rules refuse the pass from then on.';
comment on column live_passes.remove_since is 'Set by the database when the person''s access changes: the pass must be removed from the live database. Empty: the pass stands.';

alter table live_passes enable row level security;
alter table live_passes force row level security;
create policy app_own_school on live_passes to platform_app
  using (school_id = (select app_school_id())) with check (school_id = (select app_school_id()));
create policy owner_marks on live_passes to platform_owner using (true) with check (true); -- for the functions below
grant select, insert, update, delete on live_passes to platform_app;

-- ===== taking passes away =====
-- Giving a pass and changing someone's access wait for each other, school by school: otherwise a pass could be written a
-- moment after the change that should have stopped it. Giving one holds the school's lock in shared mode; a change
-- holds it alone.

create function live_lock_key(p_school text) returns bigint
language sql immutable
as $$ select hashtextextended('live lessons ' || p_school, 19) $$;

-- called by the request wrapper before it gives a pass, straight after start_request. After 5 seconds it gives up.
create function live_hold() returns void
language plpgsql volatile set search_path = public, pg_temp set lock_timeout = '5s'
as $$
begin
  perform pg_advisory_xact_lock_shared(live_lock_key(app_school_id()));
  -- whoever it is has to be checked again now: until start_request is called again, this transaction can read nothing
  perform set_config('app.school_id', '', true), set_config('app.account', '', true);
end $$;

-- p_person null: everyone in the school. p_watching: only passes that include a learning walk.
create function live_access_changed(p_school text, p_person text, p_watching boolean) returns void
language plpgsql volatile security definer set search_path = public, pg_temp
as $$
begin
  perform pg_advisory_xact_lock(live_lock_key(p_school));
  update live_passes set remove_since = clock_timestamp()
   where school_id = p_school and remove_since is null
     and (p_person is null or person = p_person) and (watching or not p_watching);
end $$;

-- In the database, so that no screen, script or import can forget: whatever makes the change, the pass is marked.
create function live_access_trigger() returns trigger
language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  if tg_table_name = 'class_staff' then      -- taken off a class
    perform live_access_changed(old.school_id, old.staff_id::text, false);
  elsif tg_table_name = 'enrolments' then    -- moved class, or put in one
    if tg_op <> 'INSERT' then perform live_access_changed(old.school_id, old.student_id, false); end if;
    if tg_op <> 'DELETE' then perform live_access_changed(new.school_id, new.student_id, false); end if;
  elsif tg_table_name = 'students' then      -- left (or a new leaving date). A deleted student's row above goes with them: deleteStudentLive removes the pass
    perform live_access_changed(new.school_id, new.id, false);
  elsif tg_table_name = 'student_codes' then -- a new code, or signed out everywhere
    perform live_access_changed(old.school_id, old.student_id, false);
  elsif tg_table_name = 'staff' then         -- switched off, another role, signed out, or deleted
    perform live_access_changed(old.school_id, old.id::text, false);
  elsif tg_table_name = 'schools' then       -- the school switched off
    perform live_access_changed(new.id, null, false);
  elsif tg_table_name = 'settings' then      -- Leader learning walk, for this school
    perform live_access_changed(case when tg_op = 'DELETE' then old.school_id else new.school_id end, null, true);
  elsif tg_table_name = 'company_settings' then -- the company's default or lock for it
    perform live_access_changed(s.id, null, true) from (select id from schools order by id) s;
  end if;
  return null;
end $$;

create trigger live_access after update or delete on class_staff for each row execute function live_access_trigger();
create trigger live_access after insert or update or delete on enrolments for each row execute function live_access_trigger();
create trigger live_access after update on students for each row
  when (old.left_at is distinct from new.left_at) execute function live_access_trigger();
create trigger live_access after update on student_codes for each row
  when (old.sign_in_code is distinct from new.sign_in_code or old.student_signed_out_before is distinct from new.student_signed_out_before)
  execute function live_access_trigger();
create trigger live_access_deleted after delete on student_codes for each row execute function live_access_trigger();
create trigger live_access after update on staff for each row
  when (old.active is distinct from new.active or old.role is distinct from new.role
     or old.firebase_uid is distinct from new.firebase_uid or old.signed_out_before is distinct from new.signed_out_before)
  execute function live_access_trigger();
create trigger live_access_deleted after delete on staff for each row execute function live_access_trigger();
create trigger live_access after update on schools for each row
  when (old.status is distinct from new.status) execute function live_access_trigger();
create trigger live_access after insert or update on settings for each row
  when (new.key = 'leaderWalk') execute function live_access_trigger();
create trigger live_access_deleted after delete on settings for each row
  when (old.key = 'leaderWalk') execute function live_access_trigger();
create trigger live_access after insert or update on company_settings for each row
  when (new.key = 'leaderWalk') execute function live_access_trigger();

-- The server removes the marked passes from the live database: straight after the request that made the change, and once
-- a minute for anything left (a change made outside a request, or a try that failed). Every school's, because the
-- once-a-minute check has no signed-in person. It gets ids only, and holds the rows until it has finished.
create function live_passes_to_remove(p_limit integer)
returns table (id uuid, school_id text, person text, uid text, day text)
language sql volatile security definer set search_path = public, pg_temp
as $$
  select p.id, p.school_id, p.person, p.uid, to_char(p.day, 'YYYY-MM-DD') from live_passes p
   where p.remove_since is not null or p.until_at <= now()
   order by p.remove_since nulls last, p.until_at limit p_limit for update skip locked
$$;
create function live_passes_removed(p_ids uuid[]) returns void
language sql volatile security definer set search_path = public, pg_temp
as $$ delete from live_passes where id = any (p_ids) and (remove_since is not null or until_at <= now()) $$;

revoke all on function live_lock_key(text), live_hold(), live_access_changed(text, text, boolean), live_access_trigger(),
  live_passes_to_remove(integer), live_passes_removed(uuid[]) from public;
grant execute on function live_lock_key(text), live_hold(), live_passes_to_remove(integer), live_passes_removed(uuid[]) to platform_app;

-- ===== a student's visit to a lesson =====

create table lesson_visits (
  id              uuid primary key default gen_random_uuid(),
  school_id       text not null references schools (id) on delete cascade,
  student_id      text not null,
  class_id        uuid,
  lesson_id       text not null,
  started_at      timestamptz not null,
  seen_at         timestamptz not null,
  left_at         timestamptz,
  cant_connect_at timestamptz,
  created_at      timestamptz not null default now(),
  unique nulls not distinct (student_id, lesson_id, class_id),
  foreign key (school_id, student_id) references students (school_id, id) on delete cascade,
  foreign key (school_id, class_id) references classes (school_id, id) on delete cascade
);
create index lesson_visits_class on lesson_visits (class_id, lesson_id);
comment on table lesson_visits is 'From: Code.gs''s check-ins. Serves: working out when "Opened lesson" and "Closed lesson" go in sign_ins, and the minutes. One row per student, lesson and class, reused: it''s the latest visit only, never the record. The record is sign_ins.';
comment on column lesson_visits.cant_connect_at is 'When their page said it couldn''t reach the live database. Empty: it hasn''t, since the page last opened.';
select protect_school_table('lesson_visits');

-- ===== checking a school's connection =====

create table connection_checks (
  id          uuid primary key default gen_random_uuid(),
  school_id   text not null references schools (id) on delete cascade,
  by_staff_id uuid,
  worked      boolean not null,
  at          timestamptz not null default now(),
  created_at  timestamptz not null default now(),
  foreign key (school_id, by_staff_id) references staff (school_id, id) on delete set null (by_staff_id)
);
create index connection_checks_school on connection_checks (school_id, at);
comment on table connection_checks is 'New (step 5). Serves: checking, when a school is set up, that its network lets lessons reach the live database. One row per check, made from a computer in the school.';
select protect_school_table('connection_checks');

-- ===== Leader learning walk =====

insert into company_settings (key, value) values
  ('leaderWalk', 'false') -- whether leaders may look at the live lessons of classes they don't teach. Each school's admin decides
on conflict (key) do nothing;
