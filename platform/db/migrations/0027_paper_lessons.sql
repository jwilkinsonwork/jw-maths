-- Lessons done on paper (build step 6b). J, 31 Dec 2026: "Mark as taught" offers "Hand in online" (the default) or "Done on
-- paper". A paper lesson has no online deadline, nobody is listed as missing for it, and its status reads "on paper".

alter table taught add column paper boolean not null default false;
alter table taught add constraint taught_paper check (not paper or how = 'button');
alter table taught add column online_from timestamptz;
comment on column taught.paper is 'button: the teacher said it was done on paper. It then has no deadline for the class, even if the lesson was also noticed live, handed in, or set with a date.';
comment on column taught.online_from is 'button: when it was last changed from "Done on paper" to "Hand in online". A deadline that had passed by then moves to 8am the next Monday, so nobody is suddenly late.';
comment on column taught.by_staff_id is 'button: who tapped it, or last changed what they chose.';
