// Shared boards, worked out (build step 5, part 4c): for the lesson and staff pages to copy, and used by liveBoards.js and the tests, which
// compare it with today's lesson page. Nothing here talks to anything, and only drawPaper draws. Decisions: platform/DECISIONS.md, "How part 4c works".
//
//   rubOut          the rubber: only what's under it
//   drawPaper       the paper, on a canvas
//   gridFrom, tableFrom, added, dragged, objectSVG, handlesOf     grids, dots and tables
//   history         undo
//   layersOf        whose writing a screen shows, bottom to top
//   sharing         how often each student sends, when several are writing on one board
//   writingNow      "writing now", "has written", "nothing yet" and "closed it"
//   cleanWriting    somebody's writing, before the server saves it
//   boardsOf        the shared boards a class has open. boardsToday: and those that have ended since midnight, which can still be saved
//   pickFrom        who can be put on a board
//   headingOf, viewLine, askTo, STATUS, LAG, MODES, PICK     the words. No icons in them: those are the page's own (Lucide)
//
// A board is 1600 wide and 1000 high, whatever the screen. A stroke is { c, w, p: [x, y ...] }, as in the notepads. A grid, dots or a table is
// { id, k: "grid" | "sq" | "iso" | "table", x, y, w, h, ... }.
//
// Each person writes on their own layer, so nobody writes over anyone else. A layer's name:
//   "t:<staff>"            a teacher's, on everyone's board, with their grids, tables and paper
//   "p:<student>:<staff>"  a teacher's, on one student's board only
//   "s:<student>"          a student's own. In "copy" (I do, you do) only they and the staff see it. In "collab" (Work together) everyone does
//   "c:<student>"          what a student writes while they're called to the board, which everyone sees
import { studentsOf } from "./liveClass.js";
import { NEAR, FAR } from "./ink.js";

export const WIDE = 1600, HIGH = 1000, BOX = 40;
export const TEACHER_PENS = ["#0B5D2A", "#1E8E3E", "#7CC242", "#111111", "#1565C0", "#C62828"], STUDENT_PENS = ["#1D2C7A", "#111111", "#1565C0", "#7A2BB5", "#B0186E", "#B05A00"]; // a teacher starts with the second, a student with the first
export const SIZES = [[2, "Fine"], [4, "Medium"], [7, "Thick"], [11, "Marker"]]; // starts with Medium
export const PAPERS = [["plain", "Plain"], ["lined", "Lined"], ["squared", "Squared"], ["dots", "Square dots"], ["iso", "Isometric dots"]]; // starts with squared
export const MOST_CLASSES = 4; // on one board: the database's rules hold this too

// ---------- the tools ----------

// size: the pen's. -> the strokes with what's under the rubber gone, or null if there was nothing there
export function rubOut(strokes, x, y, size) {
  const r = size * 3 + 14, out = [];
  let changed = false;
  for (const s of strokes) {
    let seg = [];
    const p = s.p, keep = () => { if (seg.length >= 2) out.push({ c: s.c, w: s.w, p: seg }); };
    for (let i = 0; i < p.length; i += 2) {
      if ((p[i] - x) ** 2 + (p[i + 1] - y) ** 2 <= r * r) { changed = true; keep(); seg = []; } else seg.push(p[i], p[i + 1]);
    }
    keep();
  }
  return changed ? out : null;
}

export const UNDO = 50; // steps
export function history(most = UNDO) {
  const steps = [];
  return { add(step) { steps.push(step); if (steps.length > most) steps.shift(); }, back: () => steps.pop() ?? null, get size() { return steps.length; } };
}

// k: how big the board is drawn (1: 1600 across)
export function drawPaper(ctx, kind, k) {
  ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, WIDE * k, HIGH * k);
  const line = (x1, y1, x2, y2, c) => { ctx.strokeStyle = c; ctx.lineWidth = Math.max(1, k); ctx.beginPath(); ctx.moveTo(x1 * k, y1 * k); ctx.lineTo(x2 * k, y2 * k); ctx.stroke(); };
  const dot = (x, y) => { ctx.beginPath(); ctx.arc(x * k, y * k, 2.6 * k, 0, 7); ctx.fill(); };
  if (kind === "lined") for (let y = BOX * 2; y < HIGH; y += BOX) line(0, y, WIDE, y, "rgba(110,150,205,.6)");
  if (kind === "squared") { for (let y = BOX; y < HIGH; y += BOX) line(0, y, WIDE, y, "#DCE5F2"); for (let x = BOX; x < WIDE; x += BOX) line(x, 0, x, HIGH, "#DCE5F2"); }
  if (kind === "dots" || kind === "iso") ctx.fillStyle = "#7C86A2";
  if (kind === "dots") for (let y = BOX; y < HIGH; y += BOX) for (let x = BOX; x < WIDE; x += BOX) dot(x, y);
  if (kind === "iso") { const dx = BOX * Math.sqrt(3) / 2; for (let i = 0, x = BOX / 2; x < WIDE; x += dx, i++) for (let y = i % 2 ? BOX : BOX / 2; y < HIGH; y += BOX) dot(x, y); }
}

// ---------- grids, dots and tables ----------

// ready-made grids: [name, x from, x to, y from, y to, a line every (x, y), a number every (x, y)]
export const GRIDS = [["−6 to 6", [-6, 6, -6, 6, 1, 1, 1, 1]], ["−10 to 10", [-10, 10, -10, 10, 1, 1, 2, 2]], ["0 to 10", [0, 10, 0, 10, 1, 1, 1, 1]], ["0 to 20", [0, 20, 0, 20, 1, 1, 2, 2]],
  ["0 to 100 (tens)", [0, 100, 0, 100, 10, 10, 10, 10]], ["x 0–10, y 0–50", [0, 10, 0, 50, 1, 5, 1, 5]]].map(([name, [x0, x1, y0, y1, xs, ys, xn, yn]]) => ({ name, x0, x1, y0, y1, xs, ys, xn, yn, eq: x0 === y0 && x1 === y1 }));
export const START_GRID = { x0: -6, x1: 6, y0: -6, y1: 6, xs: 1, ys: 1, xn: 1, yn: 1, eq: true, xl: "x", yl: "y" }; // what the boxes say to begin with
const NUMBERS = ["x0", "x1", "y0", "y1", "xs", "ys", "xn", "yn"];
// given: what's in the boxes, as typed. was: the grid that's being changed. -> { error: the words } or { grid }, with its size
export function gridFrom(given, was = null) {
  const g = Object.fromEntries(NUMBERS.map((k) => [k, parseFloat(String(given[k]).replace("−", "-"))]));
  if (!Object.values(g).every(Number.isFinite)) return { error: "Fill in every box with a number." };
  if (g.x1 <= g.x0 || g.y1 <= g.y0) return { error: "Each axis needs 'To' bigger than 'From'." };
  if (g.xs <= 0 || g.ys <= 0 || g.xn <= 0 || g.yn <= 0) return { error: "The 'every' boxes must be more than 0." };
  if ((g.x1 - g.x0) / g.xs > 60 || (g.y1 - g.y0) / g.ys > 60) return { error: "That's more than 60 grid lines on one axis. Make 'Grid line every' bigger." };
  if ((g.x1 - g.x0) / g.xn > 30 || (g.y1 - g.y0) / g.yn > 30) return { error: "That's more than 30 numbers on one axis. Make 'Number every' bigger." };
  Object.assign(g, { eq: !!given.eq, xl: String(given.xl ?? "").trim().slice(0, 30), yl: String(given.yl ?? "").trim().slice(0, 30) });
  if (g.eq) {
    const tall = (g.y1 - g.y0) / (g.x1 - g.x0);
    let w = was ? was.w : 600, h = Math.round(w * tall + 90);
    if (h > 860) { h = 860; w = Math.round((h - 90) / tall + 110); }
    g.w = Math.max(240, Math.min(1500, w)); g.h = Math.max(200, h);
    if (was) { g.w = Math.min(g.w, WIDE - was.x); g.h = Math.min(g.h, HIGH - was.y); }
  } else if (!was) Object.assign(g, { w: 640, h: 520 });
  if (!was) return { grid: g };
  const { r, ...rest } = was; // how today's oldest boards kept a grid
  return { grid: { ...rest, ...g } };
}
export const gridSpec = (o) => { if (o.x0 != null) return o; const r = o.r || 6; return { ...START_GRID, x0: -r, x1: r, y0: -r, y1: r }; };

export const START_TABLE = { rows: 3, cols: 4, head: true };
export function tableFrom({ rows, cols, head }, was = null) {
  const R = Math.max(1, Math.min(12, +rows || 3)), C = Math.max(1, Math.min(10, +cols || 3)), t = { rows: R, cols: C, head: !!head };
  return was ? { ...was, ...t } : { ...t, w: Math.min(1400, C * 150), h: Math.min(900, R * 70) };
}

const START = { grid: [560, 560], sq: [560, 400], iso: [560, 420], table: [600, 300] };
// objs: this teacher's own, bottom to top. more: what gridFrom or tableFrom gave. -> all of them, with a new one on top
export const added = (objs, kind, more = {}, id = `o${Date.now().toString(36)}`) => [...objs, { id, k: kind, x: 60 + (objs.length % 4) * 60, y: 60 + (objs.length % 4) * 40, w: START[kind][0], h: START[kind][1], ...more }];
// o: as it was when the drag began. dx, dy: how far since. resize: by its corner
export function dragged(o, dx, dy, resize = false) {
  const to = resize ? { w: Math.max(120, Math.min(WIDE - o.x, o.w + dx)), h: Math.max(100, Math.min(HIGH - o.y, o.h + dy)) } : { x: Math.max(0, Math.min(WIDE - o.w, o.x + dx)), y: Math.max(0, Math.min(HIGH - o.h, o.y + dy)) };
  const n = { ...o, ...to };
  return { ...n, x: Math.round(n.x), y: Math.round(n.y), w: Math.round(n.w), h: Math.round(n.h) };
}
// where the selected one's handles go, for the page to draw with its own icons: { what: "resize" | "edit" | "delete", x, y (the middle), r }
export const handlesOf = (o) => [{ what: "resize", x: o.x + o.w, y: o.y + o.h, r: 16 }, ...(o.k === "grid" || o.k === "table" ? [{ what: "edit", x: o.x, y: o.y, r: 19 }] : []), { what: "delete", x: o.x + o.w, y: o.y, r: 17 }];

const esc = (t) => String(t || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const shown = (v) => String(+(+v).toFixed(6)).replace("-", "−");
const steps = (a, b, by) => { const out = []; for (let k = Math.ceil(a / by - 1e-9); k * by <= b + 1e-9; k++) out.push(+(k * by).toFixed(8)); return out; };
function gridSVG(o) {
  const { x, y, w, h } = o, P = gridSpec(o), nx = P.x1 - P.x0, ny = P.y1 - P.y0, fs = Math.max(13, Math.min(22, Math.sqrt(w * h) / 30, h / 14)), font = 'font-family="Nunito,sans-serif" font-weight="700" fill="#4A5070"';
  const longX = (P.xl || "").length > 2, longY = (P.yl || "").length > 2, digits = Math.max(...[P.y0, P.y1].map((v) => shown(v).length));
  const left = fs * (0.7 * digits + 1) + (longY ? fs * 1.6 : 0), below = fs * 2 + (longX ? fs * 1.5 : 0), above = fs * (longY ? 0.9 : 1.8), right = fs * (longX ? 0.9 : 1.8);
  let px = (w - left - right) / nx, py = (h - above - below) / ny, g = "";
  if (P.eq) px = py = Math.min(px, py);
  const ox = x + left + (w - left - right - nx * px) / 2, oy = y + above + (h - above - below - ny * py) / 2, X = (v) => ox + (v - P.x0) * px, Y = (v) => oy + (P.y1 - v) * py;
  const line = (x1, y1, x2, y2, c, t) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${t}"/>`;
  for (const v of steps(P.x0, P.x1, P.xs)) g += line(X(v), Y(P.y0), X(v), Y(P.y1), "#C9D6E8", 1.2);
  for (const v of steps(P.y0, P.y1, P.ys)) g += line(X(P.x0), Y(v), X(P.x1), Y(v), "#C9D6E8", 1.2);
  g += `<rect x="${X(P.x0)}" y="${Y(P.y1)}" width="${nx * px}" height="${ny * py}" fill="none" stroke="#C9D6E8" stroke-width="1.2"/>`;
  // fewer numbers, if they'd be on top of each other
  const wide = Math.max(...[P.x0, P.x1, P.x0 + P.xn].map((v) => shown(v).length)) * fs * 0.62 + 6;
  let xn = P.xn, yn = P.yn;
  while (xn * px < wide) xn += P.xn;
  while (yn * py < fs * 1.15) yn += P.yn;
  const ax = P.y0 <= 0 && P.y1 >= 0 ? 0 : P.y0, ay = P.x0 <= 0 && P.x1 >= 0 ? 0 : P.x0, origin = ax === 0 && ay === 0;
  g += line(X(P.x0), Y(ax), X(P.x1), Y(ax), "#23264A", 2.4) + line(X(ay), Y(P.y0), X(ay), Y(P.y1), "#23264A", 2.4);
  for (const v of steps(P.x0, P.x1, xn)) if (!(origin && v === 0)) g += `<text x="${X(v)}" y="${Y(ax) + fs + 3}" font-size="${fs}" text-anchor="middle" ${font}>${shown(v)}</text>`;
  for (const v of steps(P.y0, P.y1, yn)) if (!(origin && v === 0)) g += `<text x="${X(ay) - 5}" y="${Y(v) + fs / 3}" font-size="${fs}" text-anchor="end" ${font}>${shown(v)}</text>`;
  if (origin) g += `<text x="${X(0) - 5}" y="${Y(0) + fs + 3}" font-size="${fs}" text-anchor="end" ${font}>0</text>`;
  const long = 'text-anchor="middle" fill="#23264A" font-weight="800" font-family="Nunito,sans-serif"', short = 'font-style="italic" fill="#23264A"';
  if (P.xl) g += longX ? `<text x="${X(P.x0) + nx * px / 2}" y="${Y(ax) + fs * 2.6 + 3}" font-size="${fs * 1.1}" ${long}>${esc(P.xl)}</text>` : `<text x="${X(P.x1) + 6}" y="${Y(ax) + 5}" font-size="${fs * 1.3}" ${short}>${esc(P.xl)}</text>`;
  if (P.yl) {
    const cy = Y(P.y1) + ny * py / 2, lx = X(ay) - fs * (0.7 * digits + 1.2);
    g += longY ? `<text x="${lx}" y="${cy}" font-size="${fs * 1.1}" ${long} transform="rotate(-90 ${lx} ${cy})">${esc(P.yl)}</text>` : `<text x="${X(ay) + 6}" y="${Y(P.y1) - 4}" font-size="${fs * 1.3}" ${short}>${esc(P.yl)}</text>`;
  }
  return g;
}
// one of them as SVG, in the board's own units
export function objectSVG(o) {
  const { k, x, y, w, h } = o, dot = (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="3" fill="#4A5070"/>`;
  let g = "";
  if (k === "grid") g = gridSVG(o);
  else if (k === "sq") { for (let yy = y + BOX / 2; yy < y + h; yy += BOX) for (let xx = x + BOX / 2; xx < x + w; xx += BOX) g += dot(xx, yy); }
  else if (k === "iso") { const dx = BOX * Math.sqrt(3) / 2; for (let i = 0, xx = x + BOX / 2; xx < x + w; xx += dx, i++) for (let yy = y + (i % 2 ? BOX : BOX / 2); yy < y + h; yy += BOX) g += dot(xx, yy); }
  else if (k === "table") {
    const R = o.rows || 3, C = o.cols || 3;
    g = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#23264A" stroke-width="2.4"/>`;
    for (let i = 1; i < R; i++) g += `<line x1="${x}" y1="${y + (h * i) / R}" x2="${x + w}" y2="${y + (h * i) / R}" stroke="#23264A" stroke-width="${i === 1 && o.head ? 3 : 1.6}"/>`;
    for (let j = 1; j < C; j++) g += `<line x1="${x + (w * j) / C}" y1="${y}" x2="${x + (w * j) / C}" y2="${y + h}" stroke="#23264A" stroke-width="1.6"/>`;
  }
  const frame = k === "table" ? "" : `<rect class="frame" x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#B9C2D6" stroke-width="1.5"/>`;
  return `<g class="sb-obj" data-id="${esc(o.id)}"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff" fill-opacity="0.94"/>${frame}${g}</g>`;
}
// What another teacher's page sent, before it's drawn: numbers kept within reason, and nothing it shouldn't have
const num = (v, least, most, or) => (Number.isFinite(v) ? Math.max(least, Math.min(most, v)) : or);
export function cleanObjects(list) {
  return (Array.isArray(list) ? list : []).slice(0, 60).flatMap((o) => {
    if (!o || !Object.hasOwn(START, o.k)) return [];
    const at = { id: String(o.id).slice(0, 24), k: o.k, x: num(o.x, 0, WIDE, 60), y: num(o.y, 0, HIGH, 60), w: num(o.w, 1, WIDE, START[o.k][0]), h: num(o.h, 1, HIGH, START[o.k][1]) };
    if (o.k === "table") return [{ ...at, rows: num(o.rows, 1, 12, 3), cols: num(o.cols, 1, 10, 3), head: !!o.head }];
    if (o.k !== "grid") return [at];
    const { grid } = gridFrom(gridSpec(o));
    return [{ ...at, ...(grid ? { ...grid, w: at.w, h: at.h } : START_GRID) }];
  });
}

// One person's writing on a board, before it's saved: only what a board can draw. staff: a teacher's, with grids, tables and paper too
export function cleanWriting(page, staff = false) {
  const s = (Array.isArray(page?.s) ? page.s : []).flatMap((x) => {
    if (!Array.isArray(x?.p) || x.p.length < 2 || !x.p.every(Number.isFinite)) return [];
    const p = x.p.slice(0, x.p.length & ~1).map((v) => num(Math.round(2 * v) / 2, -WIDE, 2 * WIDE)), wide = Array.isArray(x.q) && 2 * x.q.length === p.length && x.q.every(Number.isFinite); // q: how wide the ink is at each point
    return [{ c: /^#[0-9a-f]{6}$/i.test(x.c) ? x.c : "#111111", w: num(x.w, 1, 40, 4), p, ...(wide ? { q: x.q.map((v) => num(Math.round(v), 0, 100)) } : {}) }];
  });
  if (!staff) return { s };
  const objs = cleanObjects(page?.objs), paper = PAPERS.some(([k]) => k === page?.paper?.is) && Number.isFinite(page.paper.at) ? { is: page.paper.is, at: page.paper.at } : null;
  return { s, ...(objs.length ? { objs } : {}), ...(paper ? { paper } : {}) };
}

// ---------- whose writing is where ----------

// have: the names of the layers there are. who: everyone on the board. me: a student's own id. view: the student whose board a teacher has
// opened. up: whether this student is called to the board. -> the names of those this screen shows, bottom to top
export function layersOf(have, { teacher, mode, who = [], me = null, view = null, up = false }) {
  const all = [...have].sort(), of = (kind) => all.filter((n) => n.startsWith(`${kind}:`)), out = [...of("t"), ...of("c")], ps = (id) => of("p").filter((n) => n.startsWith(`p:${id}:`));
  if (teacher) return [...out, ...(mode === "collab" ? who.map((id) => `s:${id}`).filter((n) => all.includes(n)) : view ? of("s").filter((n) => n === `s:${view}`) : []), ...(view ? ps(view) : [])];
  if (up) return out;
  return [...out, ...(mode === "collab" ? of("s").filter((n) => n !== `s:${me}`) : []), ...ps(me), ...of("s").filter((n) => n === `s:${me}`)];
}

// ---------- how often ----------

export const CEILING = 20; // sends a second for everyone writing on one board, but for its teachers (J, 28 Dec 2026)
// writers: how many are writing at the moment. -> how long each waits between sends. near: as often as anything goes
export const sharing = (writers, near = NEAR) => Math.max(near, Math.round((1000 * writers) / CEILING));
// how long after someone's last writing they still count as writing: long enough for them to have sent again
export const stillWriting = (every, far = FAR) => Math.max(1.6 * far, 1.5 * every);

// ---------- the students at the side ----------

export const JUST = 6000; // "writing now" for this long, as today
export const writingNow = ({ closed, wroteAt, has }, now) => (closed ? ["closed", "closed it"] : wroteAt && now - wroteAt < JUST ? ["writing", "writing now"] : has ? ["done", "has written"] : ["none", "nothing yet"]);

// c: a class, as /live/open gave it. value: what's in it. -> [{ id, by, at, title, all, mine }], the newest first. me: this member of staff
export const boardsOf = (value, me) => Object.entries(value?.boards || {}).filter(([, b]) => !b.ended).map(([id, b]) => ({ id, by: b.by, at: b.at, title: b.title ?? "", all: b.all === true, mine: b.by === me })).sort((a, b) => b.at - a.at);

// Every board the class has been on today, for saving one after it has ended: [{ id, by, at, title, all, mine, ended }], the newest first. Not one
// that was only ever for one student: those are never saved for the class
export const boardsToday = (value, me) => Object.entries(value?.boards || {}).filter(([, b]) => !b.one).map(([id, b]) => ({ id, by: b.by, at: b.at, title: b.title ?? "", all: b.all === true, mine: b.by === me, ended: b.ended ?? null })).sort((a, b) => b.at - a.at);
// Everyone in these classes who's in the lesson now, by name: classes: [{ c, value }]. on: those on the board already, who aren't listed.
// -> [{ id, name, cls, can }]. can: false for "Live blocked", who are listed and can't be picked
export const pickFrom = (classes, now, on = []) => classes.flatMap(({ c, value }) => studentsOf(c, value, now)).filter((s) => s.status !== "gone" && !on.includes(s.id))
  .map((s) => ({ id: s.id, name: s.name, cls: s.cls, can: !s.blocked })).sort((a, b) => a.name.localeCompare(b.name));

// ---------- the words ----------

const students = (n) => `${n} student${n === 1 ? "" : "s"}`;
export const firstOf = (name) => { const i = name.indexOf(","); return (i >= 0 ? name.slice(i + 1) : name).trim().split(" ")[0] || name; }; // "Cole, Nia" -> Nia
export const MODES = {
  copy: { name: "I do, you do", choose: "What you write appears on every student's board. What each student writes stays on their own board. The rest of the class can't see it.", tip: "Your writing goes on every board. Each student's writing stays on their own board." },
  collab: { name: "Work together", choose: "One board for everyone. Everyone sees everyone's writing as it happens.", tip: "Everyone writes on one board and sees everyone's writing." },
};
export const PICK = {
  title: (adding) => (adding ? "Add students to the board" : "Shared board"), how: "How should the board work?", who: "Who's on it?",
  only: (adding) => `Only students connected right now are listed.${adding ? " Students already on the board aren't shown." : ""}`, blocked: "Live blocked",
  nobody: (cls) => `Nobody${cls ? ` in ${cls}` : ""} is connected right now.`, gone: "Those students aren't connected any more.",
  go: (n, adding) => (n ? `${adding ? "Add" : "Start the board with"} ${students(n)}` : "Choose at least one student"), classes: `A board can have up to ${MOST_CLASSES} classes on it.`,
};
export const askTo = {
  start: (n, slide) => (slide ? { ask: "You already have a board open. Close it for everyone and open the whiteboard for this slide?", yes: "Close it and open this one", no: "Keep the open board" }
    : { ask: `You already have a shared board open with ${students(n)}. Close it and start this one?`, yes: "Close it and start this one", no: "Keep the open board" }),
  join: (n, name) => ({ ask: `You have a shared board open with ${students(n)}. Add ${name} to it?`, yes: "Add them", no: "Not now" }),
  end: (n) => (n > 1 ? { ask: `Close the board for all ${n} students? It closes on their screens too.`, yes: "Close the board", no: "Cancel" } : null), // null: no need to ask
  wipe: (name) => ({ ask: `Clear everything ${name} has written on the board?`, yes: "Clear it", no: "Cancel" }),
  off: (name) => ({ ask: `Take ${name} off the board? It closes on their screen.`, yes: "Take them off", no: "Cancel" }),
};
// the top of the board, and the line under it. who: [{ name, cls: the class's name }]
export function headingOf({ teacher, mode, up, bg, title, who = [] }) {
  if (teacher) return { title: bg ? `${title || "Whiteboard"}: whiteboard` : who.length === 1 ? `Shared board with ${who[0].name} (${who[0].cls})` : "Shared board" };
  if (up) return { title: "You're at the board", says: "Everyone can see what you write now, on your teacher's screen and theirs. Your own board is kept: you'll go back to it when your teacher is done." };
  if (bg) return { title: `${title || "Whiteboard"}: your turn`, says: "Do the We do on this board. Your teacher can see it, and it goes in your book when you hand in." };
  if (mode === "collab") return { title: "Class board: everyone writes together", says: "Everyone on this board can see what you write." };
  return { title: "Your teacher's board", says: "Your teacher's writing appears here. What you write stays on your board. The rest of the class can't see it." };
}
// The line over a teacher's board: what they're looking at. who, up and view: as in B.is -> { kind, say, buttons }
export function viewLine({ mode, who, up = [], view = null }) {
  const name = (id) => who.find((w) => w.id === id)?.name ?? "";
  if (up.length && !view) return { kind: "at", say: `At the board: ${up.map(name).join(", ")}. Everyone can see what they write.`, buttons: up.map((id) => ({ what: "back", id, label: `Send ${firstOf(name(id))} back` })) };
  if (who.length <= 1) return { kind: "", say: who.length ? `You and ${who[0].name} both see everything on this board.` : "", buttons: [] };
  if (!view) return { kind: "all", say: `Your board. What you write goes on all ${who.length} boards. ${mode === "collab" ? "Everyone's writing is shown." : "Students' writing stays on their own boards:"} click a student to look at theirs.`, buttons: [{ what: "all", label: "See all boards" }] };
  return { kind: "one", say: `${name(view)}'s board (${who.findIndex((w) => w.id === view) + 1} of ${who.length}) · Your pen writes on`,
    buttons: [{ what: "theirs", label: `Only ${firstOf(name(view))}'s board` }, { what: "everyone", label: "Everyone's boards" }, { what: "wipe", label: `Clear ${firstOf(name(view))}'s writing` }, { what: "all", label: "See all" }, { what: "mine", label: "Back to my board" }] };
}
export const STATUS = {
  connecting: () => "Connecting…", lost: () => "Can't reach the live server. Trying again…", ended: () => "This board has ended.",
  full: ({ teacher }) => (teacher ? "This board is full. Clear some writing to keep sending." : "Your board is full. Rub out or clear some writing."),
  live: ({ teacher, who = [] }) => (!teacher ? "Live with your teacher" : who.length === 1 ? "Live on their screen" : `Live on ${who.length} screens`),
};
export const LAG = { student: ["", "Catching up", "Not responding"], teacher: ["", "", "your teacher's board isn't updating"] }; // on a student's tile; and on a student's own screen, after STATUS
export const OPEN = { say: "Your teacher's board is open", button: "Open it" }; // when a student has closed it
