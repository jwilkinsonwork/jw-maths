-- Saved boards (build step 5, part 4d). J's decisions of 28 Dec 2026: platform/DECISIONS.md, "Decided for part 4", 5 and 6.
-- A teacher can save a shared board for the class it was on. Only that class's students and teachers can open it: no leader and no
-- school admin, unless they teach the class. It's kept until 31 August, then deleted.

create table saved_boards (
  id                uuid primary key default gen_random_uuid(),
  school_id         text not null references schools (id) on delete cascade,
  class_id          uuid not null,
  lesson_id         text not null,
  board             text not null check (board ~ '^[a-z0-9]{8,24}$'),
  title             text check (length(title) <= 60),
  slide             text check (length(slide) <= 40),
  mode              text not null check (mode in ('copy', 'collab')),
  started_at        timestamptz not null,
  saved_by_staff_id uuid,
  read_at           timestamptz not null,
  finished          boolean not null default false,
  empty             boolean not null,
  keep_until        date not null,
  created_at        timestamptz not null default now(),
  unique (school_id, id),
  unique (class_id, board),
  foreign key (school_id, class_id) references classes (school_id, id) on delete cascade,
  foreign key (school_id, saved_by_staff_id) references staff (school_id, id) on delete set null (saved_by_staff_id)
);
create index saved_boards_lesson on saved_boards (school_id, lesson_id);
create index saved_boards_until on saved_boards (keep_until);
comment on table saved_boards is 'New (step 5, part 4d). From: a teacher pressing Save on a shared board, or saving all of theirs. Serves: that class''s students and teachers opening it again in the lesson. One row for each class that was on the board, each with its own copy, so deleting one leaves the other. Nobody else in the school can read it, by its own rule below. Goes after 31 August.';
comment on column saved_boards.board is 'Its id in the live lesson, so that saving it again updates this copy.';
comment on column saved_boards.slide is 'The slide it was started from, if it was: the lesson shows it behind the board.';
comment on column saved_boards.read_at is 'When this copy was read from the live lesson. An older copy never replaces a newer one.';
comment on column saved_boards.finished is 'The board had ended, so this copy is all of it. Until then the once-a-minute check has it on its list.';
comment on column saved_boards.empty is 'Nothing was on it when this copy was read. Students aren''t shown it, and it goes if there''s still nothing when it ends.';
comment on column saved_boards.keep_until is 'The last day it can be opened: 31 August at the end of the school year it was made in.';

create table saved_board_ink (
  id             uuid primary key default gen_random_uuid(),
  school_id      text not null references schools (id) on delete cascade,
  saved_board_id uuid not null,
  place          smallint not null,
  staff_id       uuid,
  student_id     text,
  ink            text not null check (length(ink) <= 200000),
  created_at     timestamptz not null default now(),
  unique (saved_board_id, place),
  check (staff_id is null or student_id is null),
  foreign key (school_id, saved_board_id) references saved_boards (school_id, id) on delete cascade,
  foreign key (school_id, student_id) references students (school_id, id) on delete cascade,
  foreign key (school_id, staff_id) references staff (school_id, id) on delete set null (staff_id)
);
create index saved_board_ink_school on saved_board_ink (school_id, student_id);
comment on table saved_board_ink is 'New (step 5, part 4d). Serves: what''s written on a saved board, one row for each person who wrote on it, as strokes. Whose it is never leaves the server: it''s kept so that deleting a student takes their writing off every board.';
comment on column saved_board_ink.place is 'The order they''re drawn in, bottom first.';
comment on column saved_board_ink.staff_id is 'The teacher who wrote it. Empty: a student did, or that member of staff has been deleted.';
comment on column saved_board_ink.ink is 'A page of writing as it travels in a live lesson (platform/auth/public/ink.js), with the teacher''s grids, tables and paper.';

select protect_school_table('saved_boards'), protect_school_table('saved_board_ink');

-- ===== only the class =====
-- Held here as well as in the server's code, so that no report or screen added later can show one to anybody else.

create function in_this_class(p_class uuid) returns boolean
language sql stable set search_path = public, pg_temp
as $$
  select case current_setting('app.account_kind', true)
    when 'staff' then exists (select 1 from class_staff where class_id = p_class and staff_id::text = current_setting('app.person_id', true))
    when 'student' then exists (select 1 from enrolments where class_id = p_class and student_id = current_setting('app.person_id', true) and until_at is null)
    when 'job' then true
    else false end
$$;
revoke all on function in_this_class(uuid) from public;
grant execute on function in_this_class(uuid) to platform_app;
comment on function in_this_class is 'Whether the person asking is one of this class''s teachers or students now. The server''s own jobs count, inside the one school they''re in.';

create policy only_the_class on saved_boards as restrictive to platform_app using (in_this_class(class_id)) with check (in_this_class(class_id));
create policy only_the_class on saved_board_ink as restrictive to platform_app
  using (exists (select 1 from saved_boards b where b.id = saved_board_id)) with check (exists (select 1 from saved_boards b where b.id = saved_board_id));

-- ===== saving all of theirs =====

alter table staff add column save_boards boolean not null default false;
comment on column staff.save_boards is 'New (step 5, part 4d). They''ve turned on saving for all their boards. Theirs to change, and only for boards they start.';

-- ===== the server's own jobs =====

-- The once-a-minute check: saves a board that has ended since a teacher pressed Save. Its school may have nobody in a lesson any more,
-- so start_school_job won't do. Refuses if a school is set already, or if that school has no saved copy of this board.
create function start_board_job(p_school text, p_board text) returns void
language plpgsql volatile set search_path = public, pg_temp
as $$
begin
  if coalesce(current_setting('app.school_id', true), '') <> '' or coalesce(current_setting('app.account', true), '') <> '' then
    raise exception 'Already started.' using errcode = '28000', hint = 'already-started';
  end if;
  perform set_config('app.school_id', p_school, true), set_config('app.account_kind', 'job', true);
  if not exists (select 1 from saved_boards where school_id = p_school and board = p_board) then
    raise exception 'No such board saved there.' using errcode = '28000', hint = 'no-board';
  end if;
end $$;

-- Every night, in every school: boards past their last day. It takes no date, so nothing can use it to delete one early.
create policy owner_clears on saved_boards to platform_owner using (true) with check (false);
create function clear_old_saved_boards() returns bigint
language sql volatile security definer set search_path = public, pg_temp
as $$
  with gone as (delete from saved_boards where keep_until < (now() at time zone 'Europe/London')::date returning 1) select count(*) from gone
$$;
revoke all on function start_board_job(text, text), clear_old_saved_boards() from public;
grant execute on function start_board_job(text, text), clear_old_saved_boards() to platform_app;
