// The sums that follow from the measurements: classes for each database, a school's year of downloads, the school's network,
// and saved boards. `node measure/sums.js`. Every assumption is here to change.
import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { writing, between, PEN } from "./writing.js";
import { pack } from "./wire.js";

const R = Object.fromEntries(JSON.parse(readFileSync(new URL("./results.json", import.meta.url))).map((r) => [r.name, r]));
const get = (name) => { if (!R[name]) throw new Error(`no result for ${name}`); return R[name]; };
const LIMIT = { writes: 1000, written: 64e6 / 60, messages: 100000 }; // Google's, for one database
const A = {
  classes: 30, lessons: 3, weeks: 39,         // a school: 30 classes, each with 3 lessons a week taught live
  live: 25, open: 10, board: 15, together: 5, notepad: 10, // minutes of each lesson: Live screens showing, a student opened large, the teacher's board, a board everyone writes on, a notepad being marked
  busy: 0.5,                                   // of those minutes, how much anyone is really writing
  dollar: 1, pound: 0.8,                       // $ for each GB downloaded; £ for each $
};
const wall = get("Live screens: everyone every 1.5 s"), kb = (n) => (n / 1000).toFixed(0);
const extra = (r) => ({ writes: r.writes - wall.writes, written: r.written - wall.written, download: r.download - wall.download, messages: r.messages - wall.messages });

console.log("Classes at once on one database, everyone writing without a pause:");
const plan = (n) => { const o = extra(get(`Live screens: every 1.5 s, one open at ${n} a second`)), b = get(`the teacher's board to 30, ${n} a second`); return { writes: wall.writes + o.writes + b.writes, written: wall.written + o.written + b.written, messages: wall.messages + o.messages + b.messages }; };
const rows = { "today's speeds: Live screens": get("today: Live screens, 30 writing and scrolling, one open"), "today's speeds: a board all 30 write on": get("today: a board all 30 write on"), "everyone every 1.5 s": wall, "that, one open and the teacher's board at 4 a second": plan(4), "that, one open and the teacher's board at 8 a second": plan(8), "everyone 4 times a second": get("Live screens: everyone 4 times a second"), "a board all 30 write on, 4 a second": get("a board all 30 write on, 4 a second"), "a board all 30 write on, held to 20 a second in all": get("a board all 30 write on, every 1.5 s") };
for (const [name, r] of Object.entries(rows)) { const by = { writes: LIMIT.writes / r.writes, bytes: LIMIT.written / r.written, messages: LIMIT.messages / r.messages }, least = Object.entries(by).sort((a, b) => a[1] - b[1])[0]; console.log(`  ${name}: ${r.writes.toFixed(0)} writes/s -> ${Math.floor(least[1])} classes (stopped by ${least[0]})`); }

console.log("\nDownloads for one school's year:");
const lessons = A.classes * A.lessons * A.weeks;
const year = (parts) => parts.reduce((n, [name, mins, less]) => n + (get(name).download - (less ? wall.download : 0)) * mins * 60 * A.busy, 0) * lessons;
const show = (name, parts) => { const gb = year(parts) / 1e9; console.log(`  ${name}: ${gb.toFixed(0)} GB, about £${(gb * A.dollar * A.pound).toFixed(0)}`); };
const ours = (n, together) => [["Live screens: everyone every 1.5 s", A.live], [`Live screens: every 1.5 s, one open at ${n} a second`, A.open, true], [`the teacher's board to 30, ${n} a second`, A.board], [`one notepad, teacher and student both writing, ${n} a second`, A.notepad], [together, A.together]];
console.log(`  (${lessons.toLocaleString("en-GB")} lessons; everyone writing ${A.busy * 100}% of the time)`);
show("near real time at 4 a second", ours(4, "a board all 30 write on, every 1.5 s"));
show("near real time at 8 a second", ours(8, "a board all 30 write on, every 1.5 s"));
show("4 a second, and a shared board with no limit", ours(4, "a board all 30 write on, 4 a second"));
show("today's speeds", [["today: Live screens, 30 writing and scrolling, one open", A.live], ["today: the teacher's board to 30", A.board], ["today: a board all 30 write on", A.together]]);
for (const n of [4, 8]) console.log(`  each part at ${n}: ${ours(n, "a board all 30 write on, every 1.5 s").map((p) => `${p[0].split(",")[0]} £${(year([p]) / 1e9 * A.dollar * A.pound).toFixed(0)}`).join("; ")}`);

console.log("\nThe school's network, one class:");
for (const name of ["Live screens: every 1.5 s, one open at 4 a second", "the teacher's board to 30, 4 a second", "the teacher's board to 30, 8 a second", "a board all 30 write on, every 1.5 s", "a board all 30 write on, 4 a second", "today: Live screens, 30 writing and scrolling, one open", "today: a board all 30 write on"]) { const r = get(name), ip = 60 * r.messages; console.log(`  ${name}: ${kb(r.download)} KB/s down, ${(((r.download + ip) * 8) / 1e6).toFixed(2)} Mbit/s with the network's own wrapping`); }

console.log("\nThe timing on each point:"); { const a = wall, b = get("Live screens: every 1.5 s, no timing on the points"); console.log(`  adds ${((a.written / b.written - 1) * 100).toFixed(0)}% (${((a.written - b.written) / 30).toFixed(0)} bytes a second for each writer)`); }

console.log("\nSaved boards:");
const w = writing(A.board * 60 * A.busy, { seed: 5, wide: 1600, gap: 70, size: 34, w: 5 });
const tidied = w.map((s) => { const o = { c: s.c, w: s.w, p: [], q: [] }; for (let i = 0; i < s.pts.length; i += 4) { o.p.push(s.pts[i], s.pts[i + 1]); o.q.push(s.pts[i + 2]); } PEN.tidy(o); return { ...s, pts: o.q.flatMap((q, i) => [o.p[2 * i], o.p[2 * i + 1], q, 0]) }; });
const text = pack(between(tidied, -1, 1), { timing: false }), one = text.length, zipped = gzipSync(text).length;
console.log(`  one board, ${A.board} minutes with the pen ${A.busy * 100}% busy: ${w.length} strokes, ${kb(one)} KB (${kb(zipped)} KB compressed). Every lesson of the year saved: ${((one * lessons) / 1e6).toFixed(0)} MB a school`);
