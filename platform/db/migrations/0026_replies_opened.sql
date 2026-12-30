-- When a teacher opens a student's reply to a note (build step 6b). J, 30 Dec 2026: a reply is new until the teacher opens it.
-- One row for each member of staff, so in a class with two teachers it stays new for the one who hasn't opened it.

alter table note_replies add unique (school_id, id);

create table note_replies_opened (
  id         uuid primary key default gen_random_uuid(),
  school_id  text not null references schools (id) on delete cascade,
  student_id text not null,
  reply_id   uuid not null,
  staff_id   uuid not null,
  opened_at  timestamptz not null,
  created_at timestamptz not null default now(),
  unique (reply_id, staff_id),
  foreign key (school_id, student_id) references students (school_id, id) on delete cascade,
  foreign key (school_id, reply_id) references note_replies (school_id, id) on delete cascade,
  foreign key (school_id, staff_id) references staff (school_id, id) on delete cascade
);
create index note_replies_opened_student on note_replies_opened (school_id, student_id);
create index note_replies_opened_staff on note_replies_opened (school_id, staff_id);
comment on table note_replies_opened is 'New (step 6b). From: a teacher opening a student''s reply to a note. Serves: which replies are new, on the staff Home. Status: provisional, with notes and note_replies (step 9: notifications).';
comment on column note_replies_opened.student_id is 'Whose reply it is, so that it goes when they do.';
comment on column note_replies_opened.opened_at is 'When they last opened it. If the student has answered again since, the reply is new again.';
select protect_school_table('note_replies_opened');
