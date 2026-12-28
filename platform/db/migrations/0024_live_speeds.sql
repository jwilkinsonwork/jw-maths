-- How often writing is sent during a live lesson (build step 5, part 4a). J's decisions of 28 Dec 2026 (platform/DECISIONS.md): only J can
-- change these, in the company console, within limits, and one school can be set differently. Empty: the platform's own speeds.
-- The app's own login can only read schools, so no school's page or server request can change them.
alter table schools
  add column live_near smallint check (live_near between 4 and 10),
  add column live_every_ms smallint check (live_every_ms between 1000 and 3000);
comment on column schools.live_near is 'New. How many times a second writing is sent when somebody is watching it: a notepad a teacher has open, a student opened large, the teacher''s board. Empty: 8. Changed only in the company console.';
comment on column schools.live_every_ms is 'New. How often everything else is sent, in milliseconds. Empty: 1500. Changed only in the company console.';
