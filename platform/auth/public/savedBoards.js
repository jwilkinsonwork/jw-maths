// Shared boards that are kept (build step 5, part 4d): for the lesson, staff and book pages to copy, and used by live.js and the tests.
// Nothing here draws anything or talks to anything. Decisions: platform/DECISIONS.md, "Decided for part 4", 5 and 6, and "How part 4d works".
//
// Two different things are kept:
//   A saved board        the teacher pressed Save. It's on the server, one copy for each class, and only that class's students and teachers can open it.
//                        Always ask for it (joinLive's savedBoards and savedBoard): never put it in a hand-in or a student's work, because it goes
//                        when a teacher deletes it, or after 31 August
//   A student's own copy what they wrote on a board, and what the teacher wrote on theirs. It's in their work, in state.boards, and in their book
//
//   keepBoard       puts a student's own copy with the rest of theirs
//   savedScene      a saved board, to draw. ownScene: the same for a student's own copy
//   boardSVG        either of them as one picture made of lines, for a page that's kept as HTML, such as the book
//   bookBoards      the boards for a student's book: their own copies, with the teacher's saved board beside each
//   SAVING          the words. No icons in them: those are the page's own (Lucide)
import { unpackInk } from "./ink.js";
import { cleanWriting, objectSVG, BOX, HIGH, WIDE } from "./board.js";

export const KEEP = 8; // boards in a student's own work, as today
// list: state.boards. copy: what on("board-book") gave. -> the new list, or the same one if nothing has changed
export function keepBoard(list, copy) {
  const all = Array.isArray(list) ? list : [], rest = all.filter((b) => b.id !== copy.id);
  if (!copy.ink) return rest.length === all.length ? list : rest; // there's nothing of theirs on it any more
  return [...rest, copy].slice(-KEEP);
}

// pages: [somebody's writing], bottom to top. -> as B.frame() of a live board gives it, so the same code draws it
function scene(pages) {
  const all = pages.map((p) => cleanWriting(p, true)), last = all.reduce((a, { paper }) => (paper && paper.at > (a?.at ?? -Infinity) ? paper : a), null);
  return { layers: all.map(({ s }, i) => ({ name: `saved:${i}`, s, line: null })), paper: last?.is ?? "squared", objs: all.flatMap((p) => p.objs ?? []), changed: "all", fresh: [], more: false };
}
// r: the server's reply to /board/open. -> { board, and what to draw }
export const savedScene = (r) => ({ board: r.board, ...scene(r.layers.map(unpackInk).filter(Boolean)) });
// copy: one of state.boards. null: it's from today's platform, which kept a picture (img). Show that
export const ownScene = (copy) => (copy?.ink ? scene([unpackInk(copy.ink)].filter(Boolean)) : null);

// ---------- as lines, in HTML ----------

const R = 4; // the most a corner is rounded, as today's pen draws it (lesson.html, PEN.draw)
const to = (n) => String(Math.round(n * 100) / 100);
function strokeSVG({ c, w, p, q }) {
  const n = p.length >> 1, X = (i) => p[2 * i], Y = (i) => p[2 * i + 1], wide = (i) => to(w * (q ? q[i] / 20 : 1)), out = [];
  const near = (i, j) => { const dx = X(j) - X(i), dy = Y(j) - Y(i), t = Math.min(0.5, R / (Math.hypot(dx, dy) || 1)); return `${to(X(i) + dx * t)} ${to(Y(i) + dy * t)}`; };
  let d = "", now = null, at = `${to(X(0))} ${to(Y(0))}`;
  const end = () => { if (d) out.push(`<path d="${d}" stroke="${c}" stroke-width="${now}"/>`); };
  const go = (i) => { if (wide(i) !== now) { end(); now = wide(i); d = `M${at}`; } }; // one path for each width
  if (n === 1) { go(0); d += "l0.1 0"; } else {
    for (let i = 1; i < n - 1; i++) { go(i); d += `L${near(i, i - 1)}Q${to(X(i))} ${to(Y(i))} ${near(i, i + 1)}`; at = near(i, i + 1); }
    go(n - 1); d += `L${to(X(n - 1))} ${to(Y(n - 1))}`;
  }
  end();
  return out.join("");
}
// the same paper as drawPaper() in board.js
function paperSVG(kind) {
  const line = (x1, y1, x2, y2, c) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="1"/>`, dot = (x, y) => `<circle cx="${to(x)}" cy="${y}" r="2.6"/>`;
  let g = "";
  if (kind === "lined") for (let y = BOX * 2; y < HIGH; y += BOX) g += line(0, y, WIDE, y, "rgba(110,150,205,.6)");
  if (kind === "squared") { for (let y = BOX; y < HIGH; y += BOX) g += line(0, y, WIDE, y, "#DCE5F2"); for (let x = BOX; x < WIDE; x += BOX) g += line(x, 0, x, HIGH, "#DCE5F2"); }
  if (kind === "dots") for (let y = BOX; y < HIGH; y += BOX) for (let x = BOX; x < WIDE; x += BOX) g += dot(x, y);
  if (kind === "iso") { const dx = BOX * Math.sqrt(3) / 2; for (let i = 0, x = BOX / 2; x < WIDE; x += dx, i++) for (let y = i % 2 ? BOX : BOX / 2; y < HIGH; y += BOX) g += dot(x, y); }
  return `<rect width="${WIDE}" height="${HIGH}" fill="#fff"/><g fill="#7C86A2">${g}</g>`;
}
// what savedScene or ownScene gave. behind: SVG to go on the paper and under the rest, such as the slide. label: said by a screen reader
export const boardSVG = ({ layers, paper, objs }, { behind = "", label = "Shared board" } = {}) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDE} ${HIGH}" role="img" aria-label="${String(label).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)}">${paperSVG(paper)}${behind}${objs.map(objectSVG).join("")}<g fill="none" stroke-linecap="round" stroke-linejoin="round">${layers.flatMap((l) => l.s).map(strokeSVG).join("")}</g></svg>`;

// ---------- in a student's book ----------

const PART = /^L\.O\.(\d+) · /; // a board started from a slide says which part of the lesson it was in, as today
// own: state.boards. saved: savedBoards().boards for that lesson. -> [{ id, at, title, part, slide, own, saved }], the oldest first. part: 0 goes under
// "Working with my teacher (boards)", as today, and the rest at the start of that part. own: their own copy, or null. saved: the teacher's, or null
export function bookBoards(own, saved = []) {
  const all = new Map();
  for (const b of Array.isArray(own) ? own : []) all.set(b.id, { id: b.id, at: b.at, title: b.title ?? "", slide: b.slide ?? "", own: b, saved: null });
  for (const b of saved) { const was = all.get(b.board); if (was) was.saved = b; else all.set(b.board, { id: b.board, at: Date.parse(b.at), title: b.title ?? "", slide: b.slide ?? "", own: null, saved: b }); }
  return [...all.values()].map((b) => ({ ...b, part: Number(PART.exec(b.title)?.[1] ?? 0), title: b.title.replace(PART, "") })).sort((a, b) => a.at - b.at);
}

// ---------- the words ----------

export const SAVING = {
  save: "Save this board", saved: "Saved", always: "Save all my boards", remove: "Delete",
  who: (cls) => `Only ${cls}'s students and teachers can open it, in this lesson, until 31 August.`,
  ask: (cls) => ({ ask: `Delete this saved board? ${cls}'s students won't be able to open it any more.`, yes: "Delete it", no: "Keep it" }),
  failed: {
    gone: "That board isn't there any more.", empty: "There's nothing on that board to save.",
    "one-student": "A board for one student isn't saved for the class. What's on it is kept with that student's work.",
    server: "That didn't go through. Check the internet connection and try again.",
  },
};
