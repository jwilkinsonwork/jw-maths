-- Build step 4, part 2: handing in, and the student's book (platform/DECISIONS.md, 21 Dec 2026).
-- Each hand-in made on the new platform has the page's own id (so a retry counts once), the lesson version and what was
-- seen, the answers themselves, and who handed it in when a teacher did. Once made, the school sites can't change it.

alter table handins
  add column handin_key    text,
  add column version       text,
  add column page_version  text,
  add column seen          jsonb not null default '{}',
  add column save_no       integer,
  add column work_path     text,
  add column work_saved_at timestamptz,
  add column by_staff_id   uuid,
  add foreign key (school_id, by_staff_id) references staff (school_id, id),
  add constraint handins_draft_plain check (not draft or (handin_key is null and by_staff_id is null)),
  add constraint handins_complete check (handin_key is null
    or (version is not null and work_path is not null and work_saved_at is not null and book_path is not null));
create unique index handins_once on handins (student_id, lesson_id, handin_key) where handin_key is not null;

comment on column handins.handin_key is 'The id the page made when Hand in was pressed, sent again with every retry. Empty: imported, or an in-progress copy.';
comment on column handins.version is 'The lesson version the student''s answers came from.';
comment on column handins.page_version is 'The lesson version of the page that drew the book page and results. Differs from version only when a teacher handed in from a newer page.';
comment on column handins.seen is 'What the student had seen by then, by lesson version (as lesson_progress.seen).';
comment on column handins.save_no is 'The save these answers are (lesson_progress.save_no). Empty: imported, or a slow hand-in overtaken by the same page''s next save.';
comment on column handins.work_path is 'The answers handed in ({state, whiteboard}), in Cloud Storage beside the book page (book_path).';
comment on column handins.work_saved_at is 'When those answers were saved.';
comment on column handins.by_staff_id is 'Set when staff handed in the student''s last saved work: shown as "handed in by [teacher]".';
comment on column handins.results is 'Right first time, tries and minutes per part and per question, worked out from stats as Code.gs does. Class figures come from each student''s latest hand-in.';

-- A hand-in made on the new platform is a record: the school sites' server code can't change or delete it. It goes only
-- with its student or school (the cascade runs as the tables' owner). Imported rows and in-progress copies can change:
-- the nightly import rewrites the first, and the student's page the second.
create function handins_fixed() returns trigger
language plpgsql
as $$
begin
  if old.handin_key is not null and current_user <> 'platform_owner' and pg_has_role(current_user, 'platform_app', 'member')
     and not (select rolsuper from pg_roles where rolname = current_user) then
    raise exception 'A hand-in can''t be changed once it''s made.' using errcode = '42501';
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end $$;
create trigger handins_fixed before update or delete on handins
  for each row execute function handins_fixed();
