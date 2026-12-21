-- Company tables (no school_id: they hold no school's data), company access, and the functions
-- every school table's rules use.

-- ===== company tables =====

create table schools (
  id           text primary key check (id ~ '^[a-z0-9]{1,12}$'),
  name         text not null,
  status       text not null default 'active' check (status in ('active', 'off', 'deleted')),
  off_at       timestamptz,
  delete_after timestamptz,
  created_at   timestamptz not null default now()
);
comment on table schools is 'From: SCHOOLS property. Serves: the school list, subscription on/off, the 90-day deletion. Deleting a school row deletes all its rows (company_access and company_log rows are kept, with the school link and personal details removed).';

create table company_users (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  email        text,
  firebase_uid text unique,
  created_at   timestamptz not null default now()
);
comment on table company_users is 'From: CO_USER. Serves: company console sign-in.';

create table company_settings (
  key        text primary key,
  value      jsonb,
  locked     boolean not null default false,
  created_at timestamptz not null default now()
);
comment on table company_settings is 'From: CO_DEFAULTS, CO_LOCKS. Serves: company defaults and locks (top of the settings chain).';

create table lessons (
  id         text primary key,
  year       smallint,
  unit       text,
  title      text,
  version    text,
  created_at timestamptz not null default now()
);
comment on table lessons is 'From: manifest. Serves: the lesson list and current versions. Other tables keep lesson ids as plain text (not checked against this table).';

-- ===== the school a request is for =====

-- platform_app: server code sets app.school_id with set_config(..., true) at the start of each transaction,
-- from the signed-in user only. Nothing set = no school = no rows.
create function app_school_id() returns text
language sql stable
as $$ select nullif(current_setting('app.school_id', true), '') $$;

-- ===== company access =====

create table company_access (
  id                 uuid primary key default gen_random_uuid(),
  school_id          text references schools (id) on delete set null,
  company_user_id    uuid not null references company_users (id),
  reason             text,
  opened_at          timestamptz not null default now(),
  expires_at         timestamptz not null,
  details_removed_at timestamptz,
  created_at         timestamptz not null default now()
);
create index company_access_school on company_access (school_id);
comment on table company_access is 'New. Serves: the record of every company opening of a school (open_school). 60 minutes each. Kept when the school is deleted, with the school link and the reason removed.';

-- the opening the company role is working in: app.company_access must name an opening that has not expired
create function current_company_access() returns uuid
language plpgsql stable security definer set search_path = public, pg_temp
as $$
declare
  v text := nullif(current_setting('app.company_access', true), '');
  r uuid;
begin
  if v is null or v !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    return null;
  end if;
  select id into r from company_access
   where id = v::uuid and school_id is not null and expires_at > now();
  return r;
end $$;

-- the school the company role has opened (null = none)
create function company_school_id() returns text
language plpgsql stable security definer set search_path = public, pg_temp
as $$
declare r text;
begin
  select school_id into r from company_access where id = current_company_access();
  return r;
end $$;

-- the only way in: writes the access row first, then makes the school's rows visible for this transaction.
-- Later transactions set app.company_access to the returned id (set_config(..., true)) until it expires.
create function open_school(p_school text, p_company_user uuid, p_reason text) returns uuid
language plpgsql volatile security definer set search_path = public, pg_temp
as $$
declare v_id uuid;
begin
  if coalesce(btrim(p_reason), '') = '' then
    raise exception 'Give a reason for opening this school''s data.' using errcode = '22023';
  end if;
  if not exists (select 1 from schools where id = p_school and status <> 'deleted') then
    raise exception 'No such school: %', p_school using errcode = '22023';
  end if;
  if not exists (select 1 from company_users where id = p_company_user) then
    raise exception 'Unknown company user.' using errcode = '22023';
  end if;
  insert into company_access (school_id, company_user_id, reason, opened_at, expires_at)
  values (p_school, p_company_user, btrim(p_reason), now(), now() + interval '60 minutes')
  returning id into v_id;
  perform set_config('app.company_access', v_id::text, true);
  return v_id;
end $$;

-- when the school is deleted, the access row stays but loses the school link and the reason
create function company_access_remove_details() returns trigger
language plpgsql
as $$
begin
  if old.school_id is not null and new.school_id is null then
    new.reason := null;
    new.details_removed_at := now();
  end if;
  return new;
end $$;
create trigger remove_details before update on company_access
  for each row execute function company_access_remove_details();

alter table company_access enable row level security;
alter table company_access force row level security;
create policy app_own_school on company_access for select to platform_app
  using (school_id = (select app_school_id()));
create policy company_reads on company_access for select to platform_company using (true);
create policy owner_reads on company_access for select to platform_owner using (true);   -- for the functions above
create policy owner_writes on company_access for insert to platform_owner with check (true);
grant select on company_access to platform_app, platform_company;

-- ===== the automatic company change log (company_log itself is created after students) =====

-- Every change the company role makes while a school is open: table, row, action and the names of changed columns (no values).
-- A deletion is logged without a student link (the student may be the thing being deleted), so deleting a student
-- logs the student row and each row removed with it, none linked to them. Nothing is logged for a school being deleted.
create function log_company_change() returns trigger
language plpgsql security definer set search_path = public, pg_temp
as $$
declare
  v_access  uuid;
  v_school  text;
  v_user    uuid;
  r         jsonb;
  v_student text;
  v_row     text;
  v_cols    text;
begin
  if not pg_has_role(session_user, 'platform_company', 'member') then
    return null;
  end if;
  v_access := current_company_access();
  if v_access is null then
    return null;
  end if;
  select school_id, company_user_id into v_school, v_user from company_access where id = v_access;
  if not exists (select 1 from schools where id = v_school) then
    return null; -- the school itself is being deleted
  end if;
  r := case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end;
  if r ->> 'school_id' is distinct from v_school then
    return null; -- not this school's row (an error reported before sign-in has no school)
  end if;
  if tg_table_name = 'students' then
    v_student := r ->> 'id';
    v_row := r ->> 'id';
  else
    v_student := r ->> 'student_id';
    v_row := r ->> 'id';
  end if;
  if tg_op = 'DELETE' then
    v_student := null;                                   -- no link to a deleted row's student
    if tg_table_name = 'students' then v_row := null; end if;
  end if;
  if tg_op = 'UPDATE' then
    select string_agg(n.key, ', ' order by n.key) into v_cols
      from jsonb_each(to_jsonb(new)) n
     where n.value is distinct from (to_jsonb(old) -> n.key);
  end if;
  insert into company_log (school_id, company_user_id, access_id, student_id, table_name, row_id, action, details)
  values (v_school, v_user, v_access, v_student, tg_table_name, v_row, lower(tg_op),
          case when v_cols is not null then 'Changed: ' || v_cols end);
  return null;
end $$;

-- ===== the rules every ordinary school table gets =====

create function protect_school_table(t regclass) returns void
language plpgsql
as $$
begin
  execute format('alter table %s enable row level security', t);
  execute format('alter table %s force row level security', t);
  execute format('create policy app_own_school on %s to platform_app '
                 'using (school_id = (select app_school_id())) with check (school_id = (select app_school_id()))', t);
  execute format('create policy company_open_school on %s to platform_company '
                 'using (school_id = (select company_school_id())) with check (school_id = (select company_school_id()))', t);
  execute format('grant select, insert, update, delete on %s to platform_app, platform_company', t);
  execute format('create trigger log_company_changes after insert or update or delete on %s '
                 'for each row execute function log_company_change()', t);
end $$;

-- ===== rules for the company tables =====

alter table schools enable row level security;
create policy app_own_school on schools for select to platform_app using (id = (select app_school_id()));
create policy company_all on schools to platform_company using (true) with check (true);
grant select on schools to platform_app;
grant select, insert, update, delete on schools to platform_company;

alter table company_users enable row level security;
create policy company_reads on company_users for select to platform_company using (true);
grant select on company_users to platform_company;

alter table company_settings enable row level security;
create policy app_reads on company_settings for select to platform_app using (true);
create policy company_all on company_settings to platform_company using (true) with check (true);
grant select on company_settings to platform_app;
grant select, insert, update, delete on company_settings to platform_company;

alter table lessons enable row level security;
create policy app_reads on lessons for select to platform_app using (true);
create policy company_all on lessons to platform_company using (true) with check (true);
grant select on lessons to platform_app;
grant select, insert, update, delete on lessons to platform_company;

grant execute on function app_school_id() to platform_app, platform_company;
grant execute on function company_school_id() to platform_company;
grant execute on function open_school(text, uuid, text) to platform_company;
