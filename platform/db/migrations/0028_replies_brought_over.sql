-- Replies to notes brought over from today's system count as already opened (J, 31 Dec 2026). Today's system never recorded who had
-- read one, so without this every old reply would show as new.

alter table note_replies add column opened_before timestamptz;
comment on column note_replies.opened_before is 'Only the import fills this in: an answer given up to this time counts as already opened, for every teacher of the class. If the student answers again later, that answer is new.';
