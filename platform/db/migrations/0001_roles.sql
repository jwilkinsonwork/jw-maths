-- run as: admin
-- Database roles. Roles belong to the whole PostgreSQL server, so they are only created when missing.
--   platform_owner   owns every table and function; migrations run as it. Server code never uses it.
--   platform_app     what the school sites' server code uses: one school per transaction.
--   platform_company what the company console uses: a school only after open_school().
-- Neither platform_app nor platform_company can skip row-level security (NOBYPASSRLS), and neither owns anything.
-- Never make one login a member of both platform_app and platform_company.

do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'platform_owner') then
    create role platform_owner nologin;
  end if;
  if not exists (select 1 from pg_roles where rolname = 'platform_app') then
    create role platform_app nologin nobypassrls;
  end if;
  if not exists (select 1 from pg_roles where rolname = 'platform_company') then
    create role platform_company nologin nobypassrls;
  end if;
end $$;

-- the migration runner acts as the owner
grant platform_owner to current_user;

grant usage, create on schema public to platform_owner;
grant usage on schema public to platform_app, platform_company;
revoke create on schema public from public;

-- functions the owner makes are not callable by everyone unless granted
alter default privileges for role platform_owner revoke execute on functions from public;
