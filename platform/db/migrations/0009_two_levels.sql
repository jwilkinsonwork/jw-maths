-- Every student has two independent settings (J, 21 Dec 2026). They are not one level, and they never conflict.
--   level:     the standard a student must reach for a lesson to count as done; falling short sends them to Mind the Gap.
--   gap_level: the standard a student must reach to clear Mind the Gap once they've been sent there.

alter table students
  add constraint students_level_values check (level between 0 and 3),
  add column gap_level                 smallint not null default 2 check (gap_level between 0 and 3),
  add column gap_level_set_by_staff_id uuid,
  add column gap_level_set_by_label    text,
  add column gap_level_set_at          timestamptz,
  add foreign key (school_id, gap_level_set_by_staff_id) references staff (school_id, id);

comment on column students.level is 'The standard the student must reach for a lesson to count as done; falling short sends them to Mind the Gap. 0 Not set (nothing expected), 1 Emerging (green), 2 Expected (all three tiers), 3 Exceeding (yellow and red). Empty: the class''s level (class setting "level"). From the Students tab "Level", as stored. Independent of gap_level (J, 21 Dec 2026).';
comment on column students.gap_level is 'The standard the student must reach to clear Mind the Gap once sent there. 0 Mind the Gap off for this student (new platform only), 1 Emerging, 2 Expected (the default), 3 Exceeding. From Gap targets: Target + 1; no row = 2. Independent of level (J, 21 Dec 2026).';
comment on table students is 'From: Classes + Students + Gap targets tabs. Serves: every table that is about a student links here. id = today''s Student ID, permanent. Two independent settings: level (lessons) and gap_level (Mind the Gap); see their column comments. email: "Forgot my code" reset emails. Deleting a student deletes all their rows.';

-- The Gap tab's own "Level" and "Reached" (per objective) keep Code.gs's internal scale, one below gap_level's numbers.
comment on column gap.level is 'Code.gs''s own scale for where this objective is in Mind the Gap now: 0 Emerging, 1 Expected, 2 Exceeding (one below students.gap_level''s numbers; reached and state use the same scale). From the Gap tab "Level". To be aligned when Mind the Gap''s server code is built (step 4).';
comment on table gap is 'From: Gap tab. Serves: Mind the Gap. One row per student per objective. (Gap targets go to students.gap_level.)';
