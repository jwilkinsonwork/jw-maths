// The teacher's marking on notepads, worked out (build step 5, part 3c): for the lesson and staff pages to copy, and used by the
// server and the tests. Nothing here draws anything or talks to anything.
//
// One notepad's marking: { <staff id>: { ink: { at, data, final }, mark: { v: "right" | "wrong" | "none", at }, label } }, as the live
// database and the server both give it. data: {"s": [pen strokes], "w": [words and stamps]}, as today's page draws them.
//
//   merge      two copies of one notepad's marking: whichever of each person's is newer
//   standing   the ✓ or ✗ that counts
//   feedback   what today's lesson page draws on the notepad: { s, w, at, final }
//   handedIn   whether a written exit ticket has been handed in
export const LONGEST = 98_000;  // characters of one person's marking on one notepad, as today
export const EXIT = /^ex[AB][0-9]{1,2}$/; // the notepads that take a ✓ or ✗
export const WRITING = 25_000;  // "Your teacher is writing" shows for this long after the last of it, as today
export const FULL = "This page can't hold any more marking. Rub something out to add more.";
export const SAID = { sending: "Sending…", live: "● Live on their screen", waiting: "Couldn't reach the live server. Trying again…", finished: "✓ Finished", full: FULL }; // the teacher's page, as today
export const askAnyway = (name) => `${name} hasn't handed this in. Mark it anyway?`;
// ✓ and ✗ as today's page puts them on a notepad: the lesson page reads a student's result from this stamp
const STAMP = { right: { x: 590, y: 44, s: "✓ Correct", c: "#1E8E3E", z: 34, k: 1 }, wrong: { x: 590, y: 44, s: "✗ Not yet", c: "#C62828", z: 34, k: 1 } };

const list = (v) => (Array.isArray(v) ? v : []);
export function read(data) {
  try { const o = JSON.parse(data); return { s: list(o?.s), w: list(o?.w) }; } catch { return { s: [], w: [] }; }
}
const newer = (a, b) => (b && !(a && a.at >= b.at) ? b : a);
export function merge(a, b) {
  const out = { ...a };
  for (const [who, x] of Object.entries(b || {})) {
    const was = out[who] || {}, ink = newer(was.ink, x.ink), mark = newer(was.mark, x.mark), label = x.label || was.label;
    out[who] = { ...(ink && { ink }), ...(mark && { mark }), ...(label && { label }) };
  }
  return out;
}
// -> { v, at, by } or null. Pressed last, of those that haven't been rubbed out
export const standing = (marking) => Object.entries(marking || {}).filter(([, x]) => x.mark && x.mark.v !== "none").map(([by, x]) => ({ ...x.mark, by })).sort((a, b) => b.at - a.at)[0] ?? null;

// -> null if there's none. final false: somebody is writing now. ends: when that stops being true, if nothing else happens
export function feedback(marking, now) {
  const all = Object.entries(marking || {}).sort(([a], [b]) => (a < b ? -1 : 1)), inks = all.map(([, x]) => x.ink).filter(Boolean), v = standing(marking);
  const times = all.flatMap(([, x]) => [x.ink?.at, x.mark?.at]).filter(Boolean);
  if (!times.length) return null;
  const writing = inks.filter((i) => !i.final && now - i.at < WRITING), pages = inks.map((i) => read(i.data));
  return {
    s: pages.flatMap((p) => p.s), w: [...pages.flatMap((p) => p.w), ...(v ? [STAMP[v.v]] : [])], at: Math.max(...times), final: writing.length ? 0 : 1,
    ends: writing.length ? Math.max(...writing.map((i) => i.at)) + WRITING : null,
  };
}

// pad: the student's notepad. Handing in an exit ticket locks what's written on it, as today's marking screen reads it
export const handedIn = (pad) => !!pad?.cr || list(pad?.s).some((x) => x?.lk);
