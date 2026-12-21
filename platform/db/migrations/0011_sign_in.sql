-- Build step 3: sign-in (J, 21 Dec 2026; platform/DECISIONS.md "21 Dec 2026: build step 3").
--   Students and parents type a code; the code alone finds the school.
--   Staff sign in with their school's own Google or Microsoft account, matched to a staff row in that school.
--   The company signs in with its own Google account and an authenticator-app code.
-- Nothing is visible before a school is set, so sign-in works through a few narrow functions owned by platform_signin
-- (0010). start_request(account) is the only thing that sets the school for a signed-in account: server code passes the
-- signed-in account, never a school id.

-- ===== each school's own Google Workspace domains and Microsoft tenants =====

create table sign_in_orgs (
  id         uuid primary key default gen_random_uuid(),
  school_id  text not null references schools (id) on delete cascade,
  provider   text not null check (provider in ('google', 'microsoft')),
  org        text not null,
  created_at timestamptz not null default now(),
  check (org = lower(btrim(org))),
  check (provider <> 'google' or org ~ '^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$'),
  check (provider <> 'microsoft' or org ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'),
  unique (school_id, provider, org)
);
comment on table sign_in_orgs is 'New (step 3). Serves: staff sign-in. The school''s own Google Workspace domain(s) (provider google, org = the domain) and Microsoft tenant(s) (provider microsoft, org = the tenant id). A staff sign-in must come from one of these as well as match a staff row; personal accounts are refused (J, 21 Dec 2026). Set by the company when the school is set up.';
select protect_school_table('sign_in_orgs');

-- ===== staff: which account a staff row is tied to =====

alter table staff
  add column signed_in_with      text check (signed_in_with in ('google', 'microsoft')),
  add column provider_account_id text,
  add column bound_at            timestamptz,
  add column signed_out_before   timestamptz;
comment on column staff.firebase_uid is 'The sign-in account this staff row is tied to. Set by the first good sign-in (email matches this row and the account is from the school''s own Google Workspace or Microsoft tenant); after that only this account works. Clear it (with signed_in_with, provider_account_id and bound_at) to let the person tie a new account.';
comment on column staff.provider_account_id is 'The Google or Microsoft account''s own permanent id (Google: sub; Microsoft: the tenant''s user oid), recorded with firebase_uid at the first good sign-in and checked at every sign-in. Firebase can fold a different Google account with the same email into an existing sign-in account; this keeps "only that account works" true.';

alter table company_users add column provider_account_id text;
comment on column company_users.provider_account_id is 'The Google account''s own permanent id (sub), recorded with firebase_uid at the first good sign-in and checked whenever the sign-in passes it (the console''s second step is the other guard).';
comment on column staff.signed_out_before is 'Sign-ins made before this time no longer work ("sign out everywhere").';

-- ===== student and parent codes: changing a code signs out everywhere =====

alter table student_codes
  add column student_signed_out_before timestamptz,
  add column parent_signed_out_before  timestamptz;
comment on column student_codes.student_signed_out_before is 'Student sign-ins made before this time no longer work. Set when the sign-in code changes (as today: the old code stops working at once).';
comment on column student_codes.parent_signed_out_before is 'Parent sign-ins made before this time no longer work. Set when the parent code changes.';

create function student_codes_sign_out() returns trigger
language plpgsql
as $$
begin
  if new.sign_in_code is distinct from old.sign_in_code then
    new.student_signed_out_before := now();
  end if;
  if new.parent_code is distinct from old.parent_code then
    new.parent_signed_out_before := now();
  end if;
  return new;
end $$;
create trigger sign_out_on_new_code before update on student_codes
  for each row execute function student_codes_sign_out();

-- ===== the sign-in log =====
-- One row per attempt: codes, staff and company sign-ins. Never the typed code. A wrong code has no school.

create table sign_in_attempts (
  id              uuid primary key default gen_random_uuid(),
  at              timestamptz not null default now(),
  method          text not null check (method in ('code', 'google', 'microsoft')),
  kind            text check (kind in ('student', 'parent', 'staff', 'company')),
  outcome         text not null check (outcome in (
                    'ok', 'wrong', 'empty', 'wait', 'device-locked', 'network-locked',
                    'school-off', 'left', 'parent-off',
                    'not-staff', 'not-school-account', 'email-not-verified', 'no-email',
                    'bound-to-other-account', 'several-matches', 'staff-inactive', 'not-allowed')),
  school_id       text references schools (id) on delete cascade,
  student_id      text,
  staff_id        uuid,
  company_user_id uuid references company_users (id) on delete set null,
  device          text,
  network         text,
  browser         text,
  created_at      timestamptz not null default now(),
  check (school_id is not null or (student_id is null and staff_id is null)),
  foreign key (school_id, student_id) references students (school_id, id) on delete cascade,
  foreign key (school_id, staff_id) references staff (school_id, id) on delete set null (staff_id)
);
create index sign_in_attempts_device on sign_in_attempts (device, at);
create index sign_in_attempts_network on sign_in_attempts (network, at);
create index sign_in_attempts_school on sign_in_attempts (school_id, student_id);
comment on table sign_in_attempts is 'New (step 3). Serves: the wrong-guess limits and the sign-in log. Every attempt: time, method, outcome, school and person when matched, device id, network address, browser. Never the typed code. Written only by the sign-in functions. Kept: 90 days (J, 21 Dec 2026); the clean-up job comes in a later step.';

alter table sign_in_attempts enable row level security;
alter table sign_in_attempts force row level security;
-- a school sees its own school's attempts (step 6: the school admin's view, with names)
create policy app_own_school on sign_in_attempts for select to platform_app
  using (school_id = (select app_school_id()));
-- the company sees attempts with no school at any time, and a school's full rows only while that school is open;
-- every school's attempts without person links are in company_sign_in_attempts below
create policy company_reads on sign_in_attempts for select to platform_company
  using (school_id is null or school_id = (select company_school_id()));
create policy signin_reads on sign_in_attempts for select to platform_signin using (true);
create policy signin_writes on sign_in_attempts for insert to platform_signin with check (true);
create policy owner_reads on sign_in_attempts for select to platform_owner using (true);   -- for company_sign_in_attempts
grant select on sign_in_attempts to platform_app, platform_company;
grant select, insert on sign_in_attempts to platform_signin;
-- rows removed with a student the company deletes are logged like every other row (step 1)
create trigger log_company_changes after insert or update or delete on sign_in_attempts
  for each row execute function log_company_change();

create view company_sign_in_attempts with (security_barrier = true) as
  select school_id as school, method, kind, outcome, device, network, browser, at
    from sign_in_attempts;
comment on view company_sign_in_attempts is 'Company only. Every school''s sign-in attempts without opening the school, and without person links: school, method, kind, outcome, device, network, browser, time (J, 21 Dec 2026).';
revoke all on company_sign_in_attempts from public;
grant select on company_sign_in_attempts to platform_company;

-- ===== locks =====

create table sign_in_locks (
  id           uuid primary key default gen_random_uuid(),
  kind         text not null check (kind in ('device', 'network')),
  key          text not null,
  locked_at    timestamptz not null default now(),
  locked_until timestamptz not null,
  cleared_at   timestamptz,
  cleared_by   uuid references company_users (id),
  created_at   timestamptz not null default now(),
  check (locked_until > locked_at)
);
create index sign_in_locks_key on sign_in_locks (kind, key, locked_until);
comment on table sign_in_locks is 'New (step 3). Serves: the wrong-guess locks, per device and per network. A lock ends by itself at locked_until; the company can clear one early (cleared_at, cleared_by). No school, no person.';

alter table sign_in_locks enable row level security;
create policy signin_all on sign_in_locks to platform_signin using (true) with check (true);
create policy company_reads on sign_in_locks for select to platform_company using (true);
create policy company_clears on sign_in_locks for update to platform_company using (true) with check (true);
grant select, insert on sign_in_locks to platform_signin;
grant select, update (cleared_at, cleared_by) on sign_in_locks to platform_company;

-- ===== company console sessions (for the 30-minute idle rule) =====

create table console_sessions (
  company_user_id uuid not null references company_users (id) on delete cascade,
  auth_time       timestamptz not null,
  last_seen_at    timestamptz not null,
  created_at      timestamptz not null default now(),
  primary key (company_user_id, auth_time)
);
comment on table console_sessions is 'New (step 3). Serves: the company console''s sign-in length: signed out after 30 minutes idle or 8 hours (J, 21 Dec 2026). One row per console sign-in.';
alter table console_sessions enable row level security;
create policy signin_all on console_sessions to platform_signin using (true) with check (true);
grant select, insert, update on console_sessions to platform_signin;

-- ===== the limit numbers: a company setting, so they can change without new code =====

insert into company_settings (key, value) values ('sign_in_limits', '{
  "device":  {"slow_after": 5, "slow_window_minutes": 15, "first_wait_seconds": 30, "max_wait_seconds": 300,
              "lock_after": 10, "lock_window_minutes": 60, "lock_minutes": 15},
  "network": {"slow_after": 100, "slow_window_minutes": 10, "slow_seconds": 5,
              "lock_after": 300, "lock_window_minutes": 10, "lock_minutes": 10},
  "known_device_days": 30,
  "shared_code_devices": 8,
  "shared_code_hours": 24
}'::jsonb);

-- ===== what the sign-in functions may read (and, to tie a first sign-in, change) =====
-- Each rule is for platform_signin only; nothing logs in as it.

create policy signin_reads on students for select to platform_signin using (true);
create policy signin_reads on student_codes for select to platform_signin using (true);
create policy signin_reads on staff for select to platform_signin using (true);
create policy signin_binds on staff for update to platform_signin using (true) with check (true);
create policy signin_reads on settings for select to platform_signin using (scope = 'school' and key = 'parentOn');
create policy signin_reads on sign_in_orgs for select to platform_signin using (true);
create policy signin_reads on schools for select to platform_signin using (true);
create policy signin_reads on company_users for select to platform_signin using (true);
create policy signin_binds on company_users for update to platform_signin using (true) with check (true);
create policy signin_reads on company_settings for select to platform_signin using (key = 'sign_in_limits');
grant select on students, student_codes, staff, settings, sign_in_orgs, schools, company_users, company_settings to platform_signin;
grant update (firebase_uid, signed_in_with, provider_account_id, bound_at) on staff to platform_signin;
grant update (firebase_uid, provider_account_id) on company_users to platform_signin;

-- ===== the sign-in functions =====

-- the limit numbers: the agreed ones, unless the company setting changes them
create function sign_in_limits() returns jsonb
language sql stable security definer set search_path = public, pg_temp
as $$
  with d as (select '{
    "device":  {"slow_after": 5, "slow_window_minutes": 15, "first_wait_seconds": 30, "max_wait_seconds": 300,
                "lock_after": 10, "lock_window_minutes": 60, "lock_minutes": 15},
    "network": {"slow_after": 100, "slow_window_minutes": 10, "slow_seconds": 5,
                "lock_after": 300, "lock_window_minutes": 10, "lock_minutes": 10},
    "known_device_days": 30, "shared_code_devices": 8, "shared_code_hours": 24}'::jsonb as v),
  s as (select coalesce((select value from company_settings where key = 'sign_in_limits'), '{}'::jsonb) as v)
  select d.v || s.v
         || jsonb_build_object('device', (d.v -> 'device') || coalesce(s.v -> 'device', '{}'::jsonb),
                               'network', (d.v -> 'network') || coalesce(s.v -> 'network', '{}'::jsonb))
    from d, s
$$;

-- when the last lock on this device or network ended (or was cleared); -infinity if none
create function sign_in_last_lock_end(p_kind text, p_key text) returns timestamptz
language sql stable security definer set search_path = public, pg_temp
as $$
  select coalesce(max(least(coalesce(l.cleared_at, l.locked_until), l.locked_until)), '-infinity'::timestamptz)
    from sign_in_locks l
   where l.kind = p_kind and l.key = p_key and least(coalesce(l.cleared_at, l.locked_until), l.locked_until) <= now()
$$;

-- whether the school's parent access setting is on (off unless set, as today)
create function sign_in_parent_access(p_school text) returns boolean
language sql stable security definer set search_path = public, pg_temp
as $$
  select coalesce((select s.value = 'true'::jsonb from settings s
                    where s.school_id = p_school and s.scope = 'school' and s.key = 'parentOn'), false)
$$;

-- A code sign-in: the wrong-guess limits, then the code, then the log. Returns what happened; the school and student
-- only when the sign-in is good. p_device is the browser's device id; p_network the address the server saw.
create function code_sign_in(p_code text, p_device text, p_network text, p_browser text)
returns table (outcome text, kind text, school_id text, student_id text, wait_seconds integer, slow_seconds integer)
language plpgsql volatile security definer set search_path = public, pg_temp
as $$
declare
  lim       jsonb := sign_in_limits();
  d         jsonb := lim -> 'device';
  n         jsonb := lim -> 'network';
  v_code    text := lower(regexp_replace(coalesce(p_code, ''), '\s', '', 'g'));
  v_out     text;
  v_kind    text;
  v_school  text;
  v_student text;
  v_until   timestamptz;
  v_since   timestamptz;
  v_count   integer;
  v_last    timestamptz;
  v_wait    integer;
  v_slow    integer := 0;
  v_status  text;
  v_left    timestamptz;
  v_matched boolean := false;
  v_known   boolean;
begin
  if p_device is null or p_device !~ '^[A-Za-z0-9_-]{16,64}$' then
    raise exception 'A device id is required.' using errcode = '22023';
  end if;
  if coalesce(p_network, '') = '' or length(p_network) > 64 then
    raise exception 'A network address is required.' using errcode = '22023';
  end if;
  -- one attempt at a time per device, so its count can't be raced
  perform pg_advisory_xact_lock(hashtextextended('sign-in device ' || p_device, 0));

  -- 1. this device is locked
  select max(l.locked_until) into v_until from sign_in_locks l
   where l.kind = 'device' and l.key = p_device and l.cleared_at is null and l.locked_until > now();
  if v_until is not null then
    v_out := 'device-locked';
    v_wait := ceil(extract(epoch from v_until - now()));
  end if;

  -- a known device: signed in properly in the last 30 days. Its network's lock and slow-down don't apply to it
  -- (J, 21 Dec 2026), so one student can't lock out or slow down a school; its own device limits still do.
  v_known := exists (select 1 from sign_in_attempts a
                      where a.device = p_device and a.outcome = 'ok'
                        and a.at > now() - make_interval(days => (lim ->> 'known_device_days')::int));

  -- 2. this network is locked, and this isn't a known device
  if v_out is null then
    select max(l.locked_until) into v_until from sign_in_locks l
     where l.kind = 'network' and l.key = p_network and l.cleared_at is null and l.locked_until > now();
    if v_until is not null and not v_known then
      v_out := 'network-locked';
      v_wait := ceil(extract(epoch from v_until - now()));
    end if;
  end if;

  -- 3. this device must wait before its next try: after 5 wrong in 15 minutes, 30 s, doubling each time, to 5 minutes
  if v_out is null then
    v_since := greatest(now() - make_interval(mins => (d ->> 'slow_window_minutes')::int), sign_in_last_lock_end('device', p_device));
    select count(*), max(a.at) into v_count, v_last from sign_in_attempts a
     where a.device = p_device and a.outcome = 'wrong' and a.at > v_since;
    if v_count >= (d ->> 'slow_after')::int then
      v_wait := least((d ->> 'first_wait_seconds')::int * power(2, least(v_count - (d ->> 'slow_after')::int, 20))::bigint,
                      (d ->> 'max_wait_seconds')::int);
      if v_last + make_interval(secs => v_wait) > now() then
        v_out := 'wait';
        v_wait := ceil(extract(epoch from v_last + make_interval(secs => v_wait) - now()));
      else
        v_wait := null;
      end if;
    end if;
  end if;

  -- 4. check the code
  if v_out is null then
    -- a network with many wrong tries: every try from it waits (the server holds its answer), except from a known device
    if not v_known then
      v_since := greatest(now() - make_interval(mins => (n ->> 'slow_window_minutes')::int), sign_in_last_lock_end('network', p_network));
      select count(*) into v_count from sign_in_attempts a
       where a.network = p_network and a.outcome = 'wrong' and a.at > v_since;
      if v_count >= (n ->> 'slow_after')::int then
        v_slow := (n ->> 'slow_seconds')::int;
      end if;
    end if;

    if v_code = '' then
      v_out := 'empty';
    elsif length(v_code) > 40 then
      v_out := 'wrong';
    else
      select c.school_id, c.student_id, 'student' into v_school, v_student, v_kind
        from student_codes c where c.sign_in_code = v_code;
      if v_school is null then
        select c.school_id, c.student_id, 'parent' into v_school, v_student, v_kind
          from student_codes c where c.parent_code = v_code;
      end if;
      if v_school is null then
        v_out := 'wrong';
      else
        v_matched := true;
        select s.status into v_status from schools s where s.id = v_school;
        select st.left_at into v_left from students st where st.school_id = v_school and st.id = v_student;
        if v_status is distinct from 'active' then
          v_out := 'school-off';
        elsif v_left is not null and v_left <= now() then
          v_out := 'left';
        elsif v_kind = 'parent' and not sign_in_parent_access(v_school) then
          v_out := 'parent-off';
        else
          v_out := 'ok';
        end if;
      end if;
    end if;
  end if;

  insert into sign_in_attempts (method, kind, outcome, school_id, student_id, device, network, browser)
  values ('code', case when v_matched then v_kind end, v_out,
          case when v_matched then v_school end, case when v_matched then v_student end,
          p_device, p_network, left(p_browser, 200));

  -- 5. after a wrong try: lock the device (10 wrong in an hour: 15 minutes) or the network (300 in 10 minutes: 10 minutes)
  if v_out = 'wrong' then
    v_since := greatest(now() - make_interval(mins => (n ->> 'lock_window_minutes')::int), sign_in_last_lock_end('network', p_network));
    select count(*) into v_count from sign_in_attempts a
     where a.network = p_network and a.outcome = 'wrong' and a.at > v_since;
    if v_count >= (n ->> 'lock_after')::int and not exists (
         select 1 from sign_in_locks l where l.kind = 'network' and l.key = p_network and l.cleared_at is null and l.locked_until > now()) then
      insert into sign_in_locks (kind, key, locked_until)
      values ('network', p_network, now() + make_interval(mins => (n ->> 'lock_minutes')::int));
      if not exists (select 1 from sign_in_attempts a where a.device = p_device and a.outcome = 'ok'
                        and a.at > now() - make_interval(days => (lim ->> 'known_device_days')::int)) then
        v_out := 'network-locked';
        v_wait := (n ->> 'lock_minutes')::int * 60;
      end if;
    end if;
    v_since := greatest(now() - make_interval(mins => (d ->> 'lock_window_minutes')::int), sign_in_last_lock_end('device', p_device));
    select count(*) into v_count from sign_in_attempts a
     where a.device = p_device and a.outcome = 'wrong' and a.at > v_since;
    if v_count >= (d ->> 'lock_after')::int then
      insert into sign_in_locks (kind, key, locked_until)
      values ('device', p_device, now() + make_interval(mins => (d ->> 'lock_minutes')::int));
      v_out := 'device-locked';
      v_wait := (d ->> 'lock_minutes')::int * 60;
    end if;
  end if;

  return query select v_out, case when v_out = 'ok' then v_kind end,
                      case when v_out = 'ok' then v_school end, case when v_out = 'ok' then v_student end,
                      v_wait, v_slow;
end $$;

-- A staff or company sign-in with Google or Microsoft, called from Firebase's blocking checks.
-- p_uid: the Firebase account; p_email: the account's email; p_org: the Google Workspace domain (hd) or the Microsoft
-- tenant id (tid) from the provider's own sign-in token. With p_bind, a good first sign-in ties the row to p_uid.
-- Lets in: a company account (Google only); a staff row already tied to p_uid; or exactly one untied, active staff row
-- whose email matches, in a school that is on and lists p_org for this provider. An email domain alone never lets anyone in.
create function staff_sign_in(p_uid text, p_provider text, p_email text, p_email_verified boolean, p_org text,
                              p_account text, p_bind boolean, p_network text, p_browser text)
returns table (outcome text, kind text, school_id text, staff_id uuid, company_user_id uuid)
language plpgsql volatile security definer set search_path = public, pg_temp
as $$
declare
  v_email   text := lower(btrim(coalesce(p_email, '')));
  v_org     text := lower(btrim(coalesce(p_org, '')));
  v_account text := nullif(btrim(coalesce(p_account, '')), '');
  v_out     text;
  v_kind    text;
  v_school  text;
  v_staff   uuid;
  v_company uuid;
  v_n       integer;
  r         record;
begin
  if p_uid is null or p_uid = '' then
    raise exception 'An account is required.' using errcode = '22023';
  end if;

  if p_provider not in ('google', 'microsoft') then
    v_out := 'not-allowed';
  end if;

  -- a company account already tied to this sign-in account
  if v_out is null then
    select c.* into r from company_users c where c.firebase_uid = p_uid;
    if found then
      v_company := r.id;
      v_kind := 'company';
      if p_provider <> 'google' then
        v_out := 'not-allowed';
      -- checked when the sign-in passes the Google account's id (it doesn't after the second step)
      elsif v_account is not null and r.provider_account_id is distinct from v_account then
        v_out := 'bound-to-other-account';
      else
        v_out := 'ok';
      end if;
    end if;
  end if;

  -- a staff row already tied to this sign-in account
  if v_out is null then
    select s.* into r from staff s where s.firebase_uid = p_uid;
    if found then
      v_kind := 'staff';
      v_school := r.school_id;
      v_staff := r.id;
      if not r.active then
        v_out := 'staff-inactive';
      elsif (select status from schools where id = r.school_id) is distinct from 'active' then
        v_out := 'school-off';
      elsif r.signed_in_with is distinct from p_provider then
        v_out := 'bound-to-other-account';
      elsif not exists (select 1 from sign_in_orgs o where o.school_id = r.school_id and o.provider = p_provider and o.org = v_org) then
        v_out := 'not-school-account';
      elsif v_account is null or r.provider_account_id is distinct from v_account then
        v_out := 'bound-to-other-account';
      else
        v_out := 'ok';
      end if;
    end if;
  end if;

  -- not tied yet: the email must match
  if v_out is null and v_email = '' then
    v_out := 'no-email';
  end if;

  -- a company account's first sign-in (a Google account used only for the company, with a verified email)
  if v_out is null then
    select c.id into v_company from company_users c where lower(c.email) = v_email and c.firebase_uid is null;
    if v_company is not null then
      v_kind := 'company';
      if exists (select 1 from staff s where lower(s.email) = v_email) then
        v_out := 'several-matches';
      elsif p_provider <> 'google' then
        v_out := 'not-allowed';
      elsif not coalesce(p_email_verified, false) then
        v_out := 'email-not-verified';
      elsif v_account is null then
        v_out := 'not-allowed';
      else
        v_out := 'ok';
        if p_bind then
          update company_users set firebase_uid = p_uid, provider_account_id = v_account where id = v_company;
        end if;
      end if;
    end if;
  end if;

  -- a staff member's first sign-in
  if v_out is null then
    v_kind := 'staff';
    select count(*) into v_n from staff s where lower(s.email) = v_email;
    if v_n = 0 then
      v_out := 'not-staff';
    elsif v_n > 1 then
      v_out := 'several-matches';
    else
      select s.* into r from staff s where lower(s.email) = v_email;
      v_school := r.school_id;
      v_staff := r.id;
      if r.firebase_uid is not null then
        v_out := 'bound-to-other-account';
      elsif not r.active then
        v_out := 'staff-inactive';
      elsif (select status from schools where id = r.school_id) is distinct from 'active' then
        v_out := 'school-off';
      elsif not exists (select 1 from sign_in_orgs o where o.school_id = r.school_id and o.provider = p_provider and o.org = v_org) then
        v_out := 'not-school-account';
      elsif p_provider = 'google' and not coalesce(p_email_verified, false) then
        v_out := 'email-not-verified';
      elsif v_account is null then
        v_out := 'not-allowed';  -- the provider's own account id is needed to tie the row
      else
        v_out := 'ok';
        if p_bind then
          update staff set firebase_uid = p_uid, signed_in_with = p_provider, provider_account_id = v_account, bound_at = now()
           where id = r.id;
        end if;
      end if;
    end if;
  end if;

  -- log: every sign-in (p_bind), and every refusal
  if p_bind or v_out <> 'ok' then
    insert into sign_in_attempts (method, kind, outcome, school_id, staff_id, company_user_id, network, browser)
    values (case when p_provider in ('google', 'microsoft') then p_provider else 'google' end, v_kind, v_out,
            v_school, v_staff, v_company, left(p_network, 64), left(p_browser, 200));
  end if;

  return query select v_out, v_kind,
                      case when v_out = 'ok' then v_school end, case when v_out = 'ok' then v_staff end,
                      case when v_out = 'ok' then v_company end;
end $$;

-- Starts a request for a signed-in account: finds its school, role and person, checks the account may still be used,
-- and sets the school for this transaction (app.school_id) from that alone. The only way server code sets the school.
-- Refuses (SQLSTATE 28000, the reason in the hint) a company account, an unknown account, a school that is off,
-- a student who has left, a code changed since sign-in, parent access off, or a sign-in that has run out:
-- students and staff at midnight UK time, parents after 30 days.
create function start_request(p_uid text, p_auth_time timestamptz)
returns table (kind text, school_id text, person_id text, role text)
language plpgsql volatile security definer set search_path = public, pg_temp
as $$
declare
  v_today   timestamptz := (date_trunc('day', now() at time zone 'Europe/London')) at time zone 'Europe/London';
  v_kind    text;
  v_school  text;
  v_person  text;
  v_role    text;
  v_status  text;
  v_left    timestamptz;
  v_code    text;
  v_out     timestamptz;
  v_active  boolean;
  v_reason  text;
begin
  if coalesce(current_setting('app.school_id', true), '') <> '' or coalesce(current_setting('app.account', true), '') <> '' then
    v_reason := 'already-started';
  elsif coalesce(p_uid, '') = '' or p_auth_time is null then
    v_reason := 'not-signed-in';
  elsif p_uid ~ '^(stu|par)_s[a-z0-9]{8}$' then
    v_kind := case when left(p_uid, 4) = 'stu_' then 'student' else 'parent' end;
    v_person := substr(p_uid, 5);
    select st.school_id, st.left_at, sc.status,
           case when v_kind = 'student' then c.sign_in_code else c.parent_code end,
           case when v_kind = 'student' then c.student_signed_out_before else c.parent_signed_out_before end
      into v_school, v_left, v_status, v_code, v_out
      from students st
      join schools sc on sc.id = st.school_id
      left join student_codes c on c.school_id = st.school_id and c.student_id = st.id
     where st.id = v_person;
    if v_school is null then
      v_reason := 'no-account';
    elsif v_status is distinct from 'active' then
      v_reason := 'school-off';
    elsif v_left is not null and v_left <= now() then
      v_reason := 'left';
    elsif v_code is null then
      v_reason := 'no-code';
    elsif v_out is not null and p_auth_time < date_trunc('second', v_out) then
      v_reason := 'signed-out';
    elsif v_kind = 'student' and p_auth_time < v_today then
      v_reason := 'expired';
    elsif v_kind = 'parent' and p_auth_time < now() - interval '30 days' then
      v_reason := 'expired';
    elsif v_kind = 'parent' and not sign_in_parent_access(v_school) then
      v_reason := 'parent-off';
    end if;
    v_role := v_kind;
  elsif exists (select 1 from company_users c where c.firebase_uid = p_uid) then
    v_reason := 'company-account';
  else
    v_kind := 'staff';
    select s.school_id, s.id::text, s.role, s.active, s.signed_out_before, sc.status
      into v_school, v_person, v_role, v_active, v_out, v_status
      from staff s join schools sc on sc.id = s.school_id
     where s.firebase_uid = p_uid;
    if v_school is null then
      v_reason := 'no-account';
    elsif not v_active then
      v_reason := 'staff-inactive';
    elsif v_status is distinct from 'active' then
      v_reason := 'school-off';
    elsif v_out is not null and p_auth_time < date_trunc('second', v_out) then
      v_reason := 'signed-out';
    elsif p_auth_time < v_today then
      v_reason := 'expired';
    end if;
  end if;

  if v_reason is not null then
    raise exception 'Not signed in (%).', v_reason using errcode = '28000', hint = v_reason;
  end if;

  perform set_config('app.school_id', v_school, true);
  perform set_config('app.account', p_uid, true);
  perform set_config('app.account_kind', v_kind, true);
  perform set_config('app.person_id', v_person, true);
  perform set_config('app.role', v_role, true);
  return query select v_kind, v_school, v_person, v_role;
end $$;

-- Starts a company console request: the account must be a company account, signed in with the second step, within
-- 8 hours, and used in the last 30 minutes (J, 21 Dec 2026). Returns the company user; sets app.company_user.
-- Refuses with SQLSTATE 28000, the reason in the hint.
create function console_request(p_uid text, p_auth_time timestamptz, p_second_step boolean)
returns uuid
language plpgsql volatile security definer set search_path = public, pg_temp
as $$
declare
  v_user   uuid;
  v_seen   timestamptz;
  v_reason text;
begin
  select c.id into v_user from company_users c where c.firebase_uid = p_uid and coalesce(p_uid, '') <> '';
  if v_user is null then
    v_reason := 'not-company';
  elsif not coalesce(p_second_step, false) then
    v_reason := 'no-second-step';
  elsif p_auth_time is null or p_auth_time < now() - interval '8 hours' then
    v_reason := 'expired';
  else
    select s.last_seen_at into v_seen from console_sessions s
     where s.company_user_id = v_user and s.auth_time = p_auth_time for update;
    if v_seen is not null and v_seen < now() - interval '30 minutes' then
      v_reason := 'idle';
    end if;
  end if;
  if v_reason is not null then
    raise exception 'Not signed in to the console (%).', v_reason using errcode = '28000', hint = v_reason;
  end if;
  insert into console_sessions (company_user_id, auth_time, last_seen_at) values (v_user, p_auth_time, now())
    on conflict (company_user_id, auth_time) do update set last_seen_at = excluded.last_seen_at;
  perform set_config('app.company_user', v_user::text, true);
  return v_user;
end $$;

-- Codes that may be shared: signed in on more than 8 devices in the last 24 hours (since the code last changed).
-- A flag for staff who manage codes, not a lock (J, 21 Dec 2026). Runs as the caller: the current school's rows only.
create function codes_maybe_shared()
returns table (student_id text, kind text, devices bigint)
language sql stable
set search_path = public, pg_temp
as $$
  select a.student_id, a.kind, count(distinct a.device)
    from sign_in_attempts a
    join student_codes c on c.school_id = a.school_id and c.student_id = a.student_id
   where a.method = 'code' and a.outcome = 'ok' and a.school_id = app_school_id()
     and a.at > now() - make_interval(hours => (sign_in_limits() ->> 'shared_code_hours')::int)
     and a.at >= coalesce(case when a.kind = 'student' then c.student_signed_out_before else c.parent_signed_out_before end, '-infinity')
   group by a.student_id, a.kind
  having count(distinct a.device) > (sign_in_limits() ->> 'shared_code_devices')::int
$$;

-- hand the sign-in functions to platform_signin, and say who may call them
alter function sign_in_limits() owner to platform_signin;
alter function sign_in_last_lock_end(text, text) owner to platform_signin;
alter function sign_in_parent_access(text) owner to platform_signin;
alter function code_sign_in(text, text, text, text) owner to platform_signin;
alter function staff_sign_in(text, text, text, boolean, text, text, boolean, text, text) owner to platform_signin;
alter function start_request(text, timestamptz) owner to platform_signin;
alter function console_request(text, timestamptz, boolean) owner to platform_signin;

revoke all on function sign_in_limits(), sign_in_last_lock_end(text, text), sign_in_parent_access(text),
  code_sign_in(text, text, text, text), staff_sign_in(text, text, text, boolean, text, text, boolean, text, text),
  start_request(text, timestamptz), console_request(text, timestamptz, boolean), codes_maybe_shared() from public;
grant execute on function code_sign_in(text, text, text, text), staff_sign_in(text, text, text, boolean, text, text, boolean, text, text),
  start_request(text, timestamptz), codes_maybe_shared(), sign_in_limits() to platform_app;
grant execute on function console_request(text, timestamptz, boolean), sign_in_limits() to platform_company;
