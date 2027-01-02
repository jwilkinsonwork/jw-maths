-- "Don't count it", J, 2 Jan 2027 (build step 6b, seventh round).

-- Opening a lesson counts as being there only from the next school day after it was dismissed (point 2). The midnight, in London,
-- that starts the next day after this one that isn't a weekend, in a holiday, or a day the school's hours say is closed.
-- The server's own rule for school hours is inSchoolHours in platform/auth/src/london.js: the two must agree about which days count.
-- It stops at the first one it finds, which is nearly always tomorrow.
create function next_school_day(p_school text, p_after timestamptz) returns timestamptz
language plpgsql stable
as $$
declare
  the_hours    jsonb := (select value from settings where school_id = p_school and scope = 'school' and key = 'hours');
  the_holidays jsonb := (select value from settings where school_id = p_school and scope = 'school' and key = 'holidays');
  today        date := (p_after at time zone 'Europe/London')::date;
  d            date;
begin
  if jsonb_typeof(the_holidays) is distinct from 'array' then the_holidays := '[]'; end if;
  for n in 1..366 loop
    d := today + n;
    if extract(isodow from d) < 6 and (the_hours -> extract(isodow from d)::int::text) is distinct from '[]'::jsonb
       and not exists (select 1 from jsonb_array_elements(the_holidays) h
                        where h ->> 'from' ~ '^\d{4}-\d\d-\d\d$' and h ->> 'to' ~ '^\d{4}-\d\d-\d\d$' and to_char(d, 'YYYY-MM-DD') between h ->> 'from' and h ->> 'to') then
      return d::timestamp at time zone 'Europe/London';
    end if;
  end loop;
  return (today + 1)::timestamp at time zone 'Europe/London'; -- the school is never open: any later day
end
$$;
revoke all on function next_school_day(text, timestamptz) from public;
grant execute on function next_school_day(text, timestamptz) to platform_app, platform_company;

-- Undo puts back exactly what was there, and it can now come after the lesson has been noticed again (point 3). By then a teacher may
-- have said who was absent from the later one, in place of what they'd said before.
alter table not_counted_kept add column absence jsonb;
comment on column not_counted_kept.absence is 'What the teacher had said about them, from absences, before they said something else after the dismissal: { mark, by_staff_id, at }, or {} for nothing. Empty: they''ve said nothing since.';
comment on column not_counted_kept.topics is 'Their row of gap for each topic that changed because of the dismissal, or because the lesson then counted again, before it did, as gapRules.js has it: { topic: row, or null if there wasn''t one }.';
