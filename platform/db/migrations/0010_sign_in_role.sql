-- run as: admin
-- Build step 3 (sign-in). platform_signin owns the sign-in functions in 0011 (code sign-in, the staff and company match,
-- start_request, console_request). Nothing logs in as it, it can't skip row-level security, and it owns no tables:
-- it reads (and, to tie a first sign-in to its row, updates) only through its own narrow rules, added in 0011.
-- Server code never gets this role; it calls the functions, which run as it.

do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'platform_signin') then
    create role platform_signin nologin nobypassrls;
  end if;
end $$;

-- the owner hands the sign-in functions to this role (alter function ... owner to platform_signin)
grant platform_signin to platform_owner;
grant usage, create on schema public to platform_signin;
