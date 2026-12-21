-- Staff accounts that may be shared (J, 21 Dec 2026): flagged, never locked, when one account is used on more than
-- 3 devices within the same 15 minutes. Both numbers are in the company setting sign_in_limits.
-- A "device" is one browser: its random id, sent by the staff pages with every request (it proves nothing).

create or replace function sign_in_limits() returns jsonb
language sql stable security definer set search_path = public, pg_temp
as $$
  with d as (select '{
    "device":  {"slow_after": 5, "slow_window_minutes": 15, "first_wait_seconds": 30, "max_wait_seconds": 300,
                "lock_after": 10, "lock_window_minutes": 60, "lock_minutes": 15},
    "network": {"slow_after": 100, "slow_window_minutes": 10, "slow_seconds": 5,
                "lock_after": 300, "lock_window_minutes": 10, "lock_minutes": 10},
    "known_device_days": 30, "shared_code_devices": 8, "shared_code_hours": 24,
    "shared_staff_devices": 3, "shared_staff_minutes": 15}'::jsonb as v),
  s as (select coalesce((select value from company_settings where key = 'sign_in_limits'), '{}'::jsonb) as v)
  select d.v || s.v
         || jsonb_build_object('device', (d.v -> 'device') || coalesce(s.v -> 'device', '{}'::jsonb),
                               'network', (d.v -> 'network') || coalesce(s.v -> 'network', '{}'::jsonb))
    from d, s
$$;
update company_settings set value = '{"shared_staff_devices": 3, "shared_staff_minutes": 15}'::jsonb || value where key = 'sign_in_limits';

create table staff_devices (
  id           uuid primary key default gen_random_uuid(),
  school_id    text not null references schools (id) on delete cascade,
  staff_id     uuid not null,
  device       text not null check (device ~ '^[A-Za-z0-9_-]{16,64}$'),
  browser      text,
  last_seen_at timestamptz not null default now(),
  created_at   timestamptz not null default now(),
  unique (staff_id, device),
  foreign key (school_id, staff_id) references staff (school_id, id) on delete cascade
);
comment on table staff_devices is 'New (step 4). Serves: noticing staff accounts that may be shared. When each staff account last used each device (to the minute). Rows older than 90 days are deleted.';
select protect_school_table('staff_devices');

create table staff_shared_flags (
  id         uuid primary key default gen_random_uuid(),
  school_id  text not null references schools (id) on delete cascade,
  staff_id   uuid not null,
  day        date not null,
  devices    integer not null,
  first_at   timestamptz not null default now(),
  last_at    timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (staff_id, day),
  foreign key (school_id, staff_id) references staff (school_id, id) on delete cascade
);
comment on table staff_shared_flags is 'New (step 4). Serves: the "may be shared" flag on staff accounts, for the school admin (step 6) and the company (step 7). One row per staff member per UK day it happened, with the most devices used within the same 15 minutes. A flag, not a lock. Rows older than 90 days are deleted.';
select protect_school_table('staff_shared_flags');

-- the company sees every school's flags without opening the school, and without saying who
create policy owner_reads on staff_shared_flags for select to platform_owner using (true);
create view company_staff_shared_flags with (security_barrier = true) as
  select school_id as school, day, devices, first_at, last_at from staff_shared_flags;
comment on view company_staff_shared_flags is 'Company only. Staff accounts that may be shared, in every school, without opening the school and without naming the person.';
revoke all on company_staff_shared_flags from public;
grant select on company_staff_shared_flags to platform_company;

-- Called by the request wrapper after start_request. Runs as the caller, so it can only touch the current school's
-- rows, and the staff member comes from the signed-in account. Writes at most once a minute for each device.
create function staff_device_seen(p_device text, p_browser text) returns void
language plpgsql volatile set search_path = public, pg_temp
as $$
declare
  v_staff  uuid;
  v_n      integer;
  v_limits jsonb;
begin
  if current_setting('app.account_kind', true) is distinct from 'staff' or p_device is null or p_device !~ '^[A-Za-z0-9_-]{16,64}$' then
    return;
  end if;
  v_staff := current_setting('app.person_id')::uuid;
  if exists (select 1 from staff_devices where staff_id = v_staff and device = p_device and last_seen_at > now() - interval '1 minute') then
    return;
  end if;
  insert into staff_devices (school_id, staff_id, device, browser) values (app_school_id(), v_staff, p_device, left(p_browser, 200))
    on conflict (staff_id, device) do update set last_seen_at = greatest(staff_devices.last_seen_at, excluded.last_seen_at), browser = excluded.browser;
  delete from staff_devices where staff_id = v_staff and last_seen_at < now() - interval '90 days';
  v_limits := sign_in_limits();
  select count(*) into v_n from staff_devices
   where staff_id = v_staff and last_seen_at > now() - make_interval(mins => (v_limits ->> 'shared_staff_minutes')::int);
  if v_n > (v_limits ->> 'shared_staff_devices')::int then
    insert into staff_shared_flags (school_id, staff_id, day, devices)
    values (app_school_id(), v_staff, (now() at time zone 'Europe/London')::date, v_n)
    on conflict (staff_id, day) do update set devices = greatest(staff_shared_flags.devices, excluded.devices), last_at = excluded.last_at;
  end if;
end $$;
revoke all on function staff_device_seen(text, text) from public;
grant execute on function staff_device_seen(text, text) to platform_app;
