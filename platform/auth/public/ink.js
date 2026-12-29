// Writing that travels as it's written (build step 5, part 4a): for the lesson and staff pages to copy, and used by the server
// and the tests. Nothing here draws anything or talks to anything. Decisions: platform/DECISIONS.md, "Pen strokes use two speeds".
//
// A page of writing is an object with its pen strokes in s, as today's lesson page keeps it:
//   { s: [{ c, w, p: [x, y, x, y ...], q: [each point's width] }], ... }      q is there only for ink that varies
// It travels as the whole page once, and then as pieces, each holding only what's new since the last. Nothing is sent twice.
// The line being drawn goes point by point, with when each was written. In the live database:
//   { id, at, data: the whole page, more: { <id>: { 0: { at, d }, 1: { at, d } ... } } }, or { id, at, long: true } if it's too much
// id changes each time the whole page is sent, so a piece can never be added to a page it doesn't belong to.
//
//   inkWriter   for the page that's written on: what to send
//   inkReader   for everyone else: the page as it is now, from what's in the live database
//   player      gives the page to draw as it was written: a moment behind, at the same speed, never guessing
export const NEAR = 125, FAR = 1500; // milliseconds between sends: what someone is watching, and everything else (J, 28 Dec 2026)
export const LONGEST_PIECE = 4000, PIECES = 1000; // the live database's rules hold these too

// ---------- how it's written down ----------
//
// The whole page is written as one piece added to an empty one. A piece is the time since the last one (the whole page: the time
// by the writer's clock), then any of these:
//   A   a line begins: when, its style, how many points, the points. Each point: how far it moved in half units, how its width
//       changed, and how many milliseconds after the one before
//   B   more of that line
//   C   the pen lifted: when, which of the points were kept (today's pen drops those that add nothing), and any added at the end
//   D   the line isn't wanted after all
//   S   strokes taken out and put in: where, how many out, how many in, and those
//   K   strokes given another style (locked, once they've been marked): where, how many, the style
//   R   everything on the page but its strokes: typing, maths, pictures, paper. Only what changed, as JSON
//   T   when what comes next happened, for S, K and R
//   M   something on the page that moves, such as how far they've scrolled: its name, how many places it has been, and when it was
//       at each. Drawn as it moved, at the same speed
// A number is one character from -16 to 15, two up to 527, and so on. Text has its length in front.
const A = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_", V = Object.fromEntries([...A].map((c, i) => [c, i]));
const num = (n) => { let v = n < 0 ? -n * 2 - 1 : n * 2, s = ""; do { const d = v & 31; v >>>= 5; s += A[v ? d | 32 : d]; } while (v); return s; };
const text = (s) => num(s.length) + s;

const styleOf = ({ p, q, ...more }) => JSON.stringify(more); // a stroke, but for its points
const small = (n) => Number.isInteger(n) && Math.abs(n) < 1e6;
// whether its points can be written down exactly: to half a unit, as today's pen gives them. If not, the stroke goes as JSON
const plain = ({ p, q }) => Array.isArray(p) && p.length % 2 === 0 && p.every((x) => small(2 * x)) && (q === undefined || (Array.isArray(q) && 2 * q.length === p.length && q.every(small)));
// two lists or two pieces of text: [where they start to differ, how much is out, what's in]
function change(a, b, same = (x, y) => x === y) {
  const most = Math.min(a.length, b.length);
  let i = 0, j = 0;
  while (i < most && same(a[i], b[i])) i++;
  while (j < most - i && same(a[a.length - 1 - j], b[b.length - 1 - j])) j++;
  return [i, a.length - i - j, b.slice(i, b.length - j)];
}
// a stroke's points in one number (or as JSON, for an unusual one), so that a page that moves a stroke's own points is noticed
function sumOf(s) {
  if (!plain(s)) return JSON.stringify([s.p, s.q]);
  let h = s.q ? 1 : 0;
  for (const x of s.p) h = (Math.imul(h, 31) + 2 * x) | 0;
  if (s.q) for (const x of s.q) h = (Math.imul(h, 31) + x) | 0;
  return h;
}
const sameList = (a, b) => a === b || (a?.length === b?.length && !!a && a.every((x, i) => x === b[i]));
const samePoints = (a, b) => a.sum === b.sum && a.p?.length === b.p?.length && (typeof a.sum === "string" || (sameList(a.p, b.p) && sameList(a.q, b.q)));

// ---------- the page that's written on ----------

// longest: how many characters may be sent before it's too much to send live. now: a clock that never jumps
export function inkWriter({ longest = 95_000, now = () => performance.now(), makeId = () => Math.random().toString(36).slice(2, 8).padEnd(6, "0") } = {}) {
  let id = null, n = 0, size = 0, sentAt = 0, long = false; // size: of the pieces since the whole page
  let last = "", clock = 0; // as the reader will have them: the style before this one, and the time so far
  let had = null; // the page as the others have it: { s: [{ p, q, sum, k: its style }], rest: Map of name -> { json, parts } }. null: they need all of it
  let steps = []; // where things on the page have been since the last send: { t, k, v }. on: it moves there. Otherwise it's just that from then
  let lines = []; // drawn since the last send: { p: the page's own list, k, ink, open, odd, t, pts: [[x, y, width, when]], out: how many have gone }

  const when = (t) => { const s = num(t - clock); clock = t; return s; };
  const style = (k, ink) => { const is = (ink ? "q" : "n") + text(k), s = is === last ? "=" : is; last = is; return s; };
  function points(p, q) {
    let x = 0, y = 0, w = 0, s = "";
    for (let i = 0; i < p.length; i += 2) { s += num((p[i] - x) * 2) + num((p[i + 1] - y) * 2); [x, y] = [p[i], p[i + 1]]; if (q) { s += num(q[i / 2] - w); w = q[i / 2]; } }
    return s;
  }
  const stroke = (s) => (plain(s) ? style(styleOf(s), !!s.q) + num(s.p.length / 2) + points(s.p, s.q) : "j" + text(JSON.stringify(s)));
  // what's new of a line that's being drawn
  function soFar(l) {
    const pts = l.pts.slice(l.out);
    if (!pts.length || l.odd) return "";
    let s = l.out ? "B" + num(pts.length) : "A" + when(pts[0][3]) + style(l.k, l.ink) + num(pts.length), [x, y, w] = l.out ? l.pts[l.out - 1] : [0, 0, 0];
    for (const [X, Y, W, T] of pts) { s += num((X - x) * 2) + num((Y - y) * 2) + (l.ink ? num(W - w) : "") + when(T); [x, y, w] = [X, Y, W]; }
    l.out = l.pts.length;
    return s;
  }
  // which of a line's points the finished stroke kept, and where any added at the end start. null if this stroke isn't that line
  function keptOf(l, s) {
    if (l.odd || l.k !== styleOf(s) || l.ink !== !!s.q || !plain(s)) return null;
    let mask = "", i = 0;
    for (let j = 0; j < l.pts.length; j += 6) {
      let bits = 0;
      l.pts.slice(j, j + 6).forEach(([x, y, w], b) => { if (s.p[2 * i] === x && s.p[2 * i + 1] === y && (!l.ink || s.q[i] === w)) { bits |= 1 << b; i++; } });
      mask += A[bits];
    }
    return s.p.length / 2 - i > 3 ? null : { mask, from: i };
  }

  // the strokes: what's gone and what's new. Lines drawn since the last send are finished off, so none of a line goes twice
  function strokes(given) {
    const s = given.map((x) => ({ is: x, p: x.p, q: x.q, sum: sumOf(x), k: styleOf(x) }));
    const open = lines.at(-1)?.open ? lines.at(-1) : null, [start, gone, news] = change(had.s, s, samePoints), add = news.map((x) => x.is), drawn = [];
    let left = add.length, out = "";
    if (start + gone === had.s.length) for (let i = lines.length - 1; i >= 0 && left; i--) { const kept = keptOf(lines[i], add[left - 1]); if (kept) drawn.unshift({ l: lines[i], s: add[--left], ...kept }); }
    const isDrawn = (l) => drawn.some((d) => d.l === l);
    if (lines.some((l) => l.out && l !== open && !isDrawn(l))) out += "D" + when(clock);
    if (gone || left) out += "S" + num(start) + num(gone) + num(left) + add.slice(0, left).map(stroke).join("");
    for (const { l, s: x, mask, from } of drawn) out += soFar(l) + "C" + when(l.t) + text(mask) + num(x.p.length / 2 - from) + points(x.p.slice(2 * from), x.q?.slice(from));
    lines = open && !isDrawn(open) ? [open] : [];
    const is = s.map((x) => x.k), was = [...had.s.slice(0, start), ...add.map((x) => ({ k: styleOf(x) })), ...had.s.slice(start + gone)].map((x) => x.k);
    for (let i = 0; i < is.length; i++) {
      if (was[i] === is[i]) continue;
      let j = i + 1; while (j < is.length && was[j] !== is[j] && is[j] === is[i]) j++;
      out += "K" + num(i) + num(j - i) + text(is[i]);
      i = j - 1;
    }
    had.s = s.map(({ is, ...x }) => x);
    return out;
  }
  // and everything else on the page
  function others(rest) {
    const next = new Map(), news = [];
    for (const [k, v] of Object.entries(rest)) {
      const json = JSON.stringify(v), was = had.rest.get(k);
      if (json === undefined) continue;
      const is = was?.json === json ? was : { json, parts: typeof v === "string" ? v : Array.isArray(v) ? v.map((x) => JSON.stringify(x) ?? "null") : null };
      next.set(k, is);
      if (is === was) continue;
      if (is.parts === null || typeof is.parts !== typeof was?.parts || was.parts === null) { news.push([k, v]); continue; }
      const [start, gone, add] = change(was.parts, is.parts);
      news.push([k, start, gone, typeof add === "string" ? add : add.map((x) => JSON.parse(x))]);
    }
    for (const k of had.rest.keys()) if (!next.has(k)) news.push([k]);
    had.rest = next;
    return news.length ? "R" + text(JSON.stringify(news)) : "";
  }
  const everything = ({ s = [], ...rest }, at) => { const ink = strokes(s), was = [last, clock], t = at === undefined ? "" : "T" + when(at), r = others(rest); if (!r) [last, clock] = was; return ink + (r && t + r); };
  // where things have been. The rest of the page is sent after this is noted, so none of it goes twice
  const note = () => { for (const { k, v } of steps) had.rest.set(k, { json: JSON.stringify(v), parts: typeof v === "string" ? v : Array.isArray(v) ? v.map((x) => JSON.stringify(x) ?? "null") : null }); };
  function been() {
    let s = "";
    const paths = new Map();
    for (const x of steps) if (x.on) paths.set(x.k, [...(paths.get(x.k) || []), x]);
    for (const [k, all] of paths) { let v = 0; s += "M" + text(k) + num(all.length); for (const x of all) { s += when(x.t) + num(x.v - v); v = x.v; } }
    for (const x of steps) if (!x.on) s += "T" + when(x.t) + "R" + text(JSON.stringify([[x.k, x.v]]));
    return s;
  }

  return {
    get id() { return id; },
    get long() { return long; },
    get midway() { return lines.length > 0; }, // it's following a line, so it has to be told of the rest of it
    // The line being drawn, as far as it's got, each time the pen moves (cur in today's page). None: the pen has lifted
    pen(line, t = now()) {
      const was = lines.at(-1), N = line ? line.p.length >> 1 : 0;
      if (was?.open && was.p !== line?.p) was.open = false;
      if (!line) return;
      const l = was?.open ? was : { p: line.p, k: styleOf(line), ink: !!line.q, open: true, odd: false, t, pts: [], out: 0 }, from = l.pts.length;
      if (l !== was) lines.push(l);
      for (let i = from; i < N; i++) { // the points since the last time, spread over the time since then
        const at = [line.p[2 * i], line.p[2 * i + 1], l.ink ? line.q[i] : 0, Math.round(from ? l.t + ((t - l.t) * (i - from + 1)) / (N - from) : t)];
        if (!small(2 * at[0]) || !small(2 * at[1]) || !small(at[2])) l.odd = true; // it goes when it's finished
        l.pts.push(at);
      }
      l.t = Math.round(t);
    },
    // Where things on the page are, each time any of them changes: { <name>: value }. moving: the names of those that move there, such as how
    // far they've scrolled. What next() is given must have the same ones in it
    moved(values, moving = [], t = now()) {
      if (!had) return; // all of it goes next time
      for (const [k, v] of Object.entries(values)) {
        const was = steps.findLast((x) => x.k === k), json = JSON.stringify(v);
        if (json === undefined || (was ? JSON.stringify(was.v) : had.rest.get(k)?.json) === json) continue;
        steps.push({ t: Math.round(t), k, v, on: moving.includes(k) && small(v) });
      }
    },
    // What to send now: { id, data }, the whole page; { id, n, d }, a piece; { id, long: true }, too much; or null, nothing new.
    // give: a function giving the page. changed: whether anything but the line being drawn, or what moved, may have. all: send the whole
    // page anyway. at: when the page's own things (all but its strokes) last changed. Left out: just after the last stroke
    next(give, { changed = true, all = false, at } = {}) {
      const t = Math.round(now()), finish = lines.some((l) => !l.open);
      let page = changed || finish || all || !had ? give() : null; // first: if the page can't be had, nothing here has changed
      if (had && !all && n < PIECES) {
        let d = num(t - sentAt);
        const nothing = d.length;
        clock = sentAt;
        note();
        if (page) d += everything(page, at === undefined ? at : Math.round(at));
        if (lines.length) d += soFar(lines[0]);
        d += been();
        steps = [];
        if (d.length === nothing) return null;
        if (d.length <= LONGEST_PIECE && size + d.length <= longest / 2) { sentAt = t; size += d.length; return { id, n: n++, d }; }
      }
      // all of it, with the line that's being drawn so far
      page ??= give();
      lines = lines.filter((l) => l.open);
      for (const l of lines) l.out = 0;
      steps = [];
      had = { s: [], rest: new Map() }; last = ""; clock = sentAt = t;
      const data = num(t) + everything(page) + (lines.length ? soFar(lines[0]) : "");
      if (data.length > longest) { had = null; for (const l of lines) l.out = 0; if (long) return null; long = true; id = makeId(); return { id, long }; } // said once, until it fits again
      long = false; id = makeId(); n = 0; size = data.length;
      return { id, data };
    },
    again() { had = null; long = false; steps = []; }, // what was sent didn't arrive: all of it goes next time
  };
}

// ---------- everyone else ----------

const copyOf = (l) => l && { ...l, p: [...l.p], ...(l.q ? { q: [...l.q] } : {}) };
// A page as far as it has been read: { page, line: the one being drawn, or null }. Nothing in it is ever changed, only replaced
const blank = () => ({ page: { s: [] }, line: null });
const cut = (list, start, gone, add) => (typeof list === "string" ? list.slice(0, start) + add + list.slice(start + gone) : [...list.slice(0, start), ...add, ...list.slice(start + gone)]);
const KINDS = {
  A: (x, { k, ink }) => { x.line = { ...k, p: [], ...(ink ? { q: [] } : {}) }; },
  P: (x, { at }) => { if (!x.line) return; x.line.p.push(at[0], at[1]); x.line.q?.push(at[2]); }, // the one thing that's added to: the line itself
  C(x, { mask, p, q }) {
    if (!x.line) return;
    const { p: P, q: Q, ...k } = x.line, keep = (i) => (V[mask[Math.floor(i / 6)]] >> i % 6) & 1, s = { ...k, p: [...P.filter((_, i) => keep(i >> 1)), ...p], ...(Q ? { q: [...Q.filter((_, i) => keep(i)), ...q] } : {}) };
    x.page = { ...x.page, s: [...x.page.s, s] }; x.line = null;
  },
  D: (x) => { x.line = null; },
  all: (x, { page, line }) => { x.page = page; x.line = copyOf(line); },
  N: (x, { k, v }) => { x.page = having(x.page, k, v); }, // it has got as far as this
  S: (x, { start, gone, add }) => { x.page = { ...x.page, s: cut(x.page.s, start, gone, add) }; },
  K: (x, { start, many, k }) => { x.page = { ...x.page, s: x.page.s.map((s, i) => (i < start || i >= start + many ? s : { ...k, p: s.p, ...("q" in s ? { q: s.q } : {}) })) }; },
  R(x, { news }) {
    const page = { ...x.page };
    for (const [k, ...v] of news) if (k !== "s") { if (!v.length) delete page[k]; else Object.defineProperty(page, k, { value: v.length === 1 ? v[0] : cut(page[k], ...v), enumerable: true, configurable: true, writable: true }); }
    x.page = page;
  },
};
const having = (page, k, v) => (k === "s" ? page : Object.defineProperty({ ...page }, k, { value: v, enumerable: true, configurable: true, writable: true }));
const step = (x, op) => { KINDS[op.a](x, op); return x; };

// Reads the whole page and then its pieces in order. -> { sent: when it went, ops: [{ a: what, t: when, ... }] }, by the writer's
// clock. Fails if it makes no sense
function parser() {
  let clock = 0, last = null, sent = null, x = 0, y = 0, w = 0, ink = false; // x, y and w: where the line being drawn has got to
  return (s) => {
    let i = 0;
    const bad = () => { throw new Error("That isn't writing."); };
    const get = () => { let v = 0, k = 0, d; do { d = V[s[i++]]; if (d === undefined || k > 30) bad(); v += (d & 31) * 2 ** k; k += 5; } while (d & 32); return v % 2 ? -(v + 1) / 2 : v / 2; };
    const where = () => { const n = get(); return n < 0 ? bad() : n; }; // a place on the page, or how many strokes there
    const many = () => { const n = where(); return n > s.length ? bad() : n; }; // how many of something that's written here
    const take = () => { const n = many(); i += n; return i > s.length ? bad() : s.slice(i - n, i); };
    const when = () => (clock += get());
    const style = () => { const c = s[i++]; if (c === "=") return last ?? bad(); if (c !== "q" && c !== "n") bad(); return (last = { ink: c === "q", k: JSON.parse(take()) }); };
    const points = (n, width) => { const p = [], q = width ? [] : undefined; let [a, b, c] = [0, 0, 0]; for (let j = 0; j < n; j++) { a += get() / 2; b += get() / 2; p.push(a, b); if (width) q.push((c += get())); } return { p, q }; };
    const stroke = () => { if (s[i] === "j") { i++; return JSON.parse(take()); } const { ink: is, k } = style(), { p, q } = points(many(), is); return { ...k, p, ...(is ? { q } : {}) }; };
    const line = (ops) => { for (let n = many(); n > 0; n--) { x += get() / 2; y += get() / 2; if (ink) w += get(); ops.push({ a: "P", at: [x, y, w], t: when() }); } };
    if (sent === null) clock = sent = get(); else { clock = sent; sent += get(); }
    const ops = [];
    let mixed = false; // not written down in the order it happened
    while (i < s.length) {
      const a = s[i++];
      if (a === "A") { const t = when(), st = style(); ink = st.ink; x = y = w = 0; ops.push({ a, t, ...st }); line(ops); }
      else if (a === "B") line(ops);
      else if (a === "C") { const t = when(), mask = take(); ops.push({ a, t, mask, ...points(many(), ink) }); }
      else if (a === "D") ops.push({ a, t: when() });
      else if (a === "S") { const start = where(), gone = where(), add = Array.from({ length: many() }, stroke); ops.push({ a, t: clock, start, gone, add }); }
      else if (a === "K") ops.push({ a, t: clock, start: where(), many: where(), k: JSON.parse(take()) });
      else if (a === "R") ops.push({ a, t: clock, news: JSON.parse(take()) });
      else if (a === "T") { when(); mixed = true; }
      else if (a === "M") { const k = take(); let v = 0; mixed = true; for (let n = many(); n > 0; n--) { const t = when(); ops.push({ a: "N", t, k, v: (v += get()) }); } }
      else bad();
    }
    return { sent, ops: mixed ? ops.sort((x, y) => x.t - y.t) : ops };
  };
}

// Follows one page of writing in the live database. read(get) each time it changes, with get(where) giving what's there now, or
// null. -> null if there's nothing there; { long: true } if it can't be shown live; or
//   { id, at, page, line, count: how many pieces came after the whole page, changed: whether anything but the line has, news }: news is for player()
export function inkReader() {
  let id = null, n = 0, now = null, parse = null, at = null, broken = false;
  return {
    read(get) {
      const is = get("id");
      if (is === null || is === undefined) { id = null; return null; }
      const news = { all: is !== id, sent: 0, ops: [] }; // all: the whole page has come again, and from is how it was before ops
      let changed = news.all;
      if (news.all) { id = is; n = 0; now = null; at = get("at"); broken = get("long") === true; }
      try {
        if (news.all && !broken) {
          parse = parser();
          const { sent, ops } = parse(get("data"));
          now = ops.reduce(step, blank()); news.sent = sent; news.from = { a: "all", t: sent, page: now.page, line: copyOf(now.line) };
        }
        for (let m; !broken && (m = get(`more/${id}/${n}`)); n++) {
          const { sent, ops } = parse(m.d);
          for (const op of ops) { step(now, op); if (!"APN".includes(op.a)) changed = true; }
          at = m.at; news.sent = sent;
          news.ops.push(...ops);
        }
      } catch (e) { broken = true; } // a page that has been tampered with: shown from the saved copy, as if it were too long
      if (news.all && !broken) news.now = { page: now.page, line: copyOf(now.line) };
      return broken ? { long: true, at } : { id, at, page: now.page, line: now.line, count: n, changed, news };
    },
  };
}
// the same, once, from plain data: { id, at, data, more }. (The live database gives numbered places as a list)
export const readInk = (v) => inkReader().read((where) => where.split("/").reduce((x, k) => x?.[k], v) ?? null);
// and the other way, for writing down a page that's finished
export const packInk = (page) => inkWriter({ longest: Infinity }).next(() => page).data;
// and back again: the page, or null if it isn't one
export const unpackInk = (data) => { try { return readInk({ id: "packed", at: 0, data })?.page ?? null; } catch { return null; } };

// ---------- drawing it ----------

const SPARE = 80;      // how much later than expected a piece may come without the pen being seen to stop
const LATE = 1000;     // after a break, how far behind it may be left. Whatever is older is drawn at once
const LATELY = 3000;   // how long one slow piece is allowed for, before it catches up between strokes
const WAITING = 5000;  // how much may wait to be drawn. A page that draws nothing (its tab is hidden) mustn't fill the computer
const GLIDE = 120;     // the longest something takes between two of the places it's known to have been. Before that it was still
const COUNTS = ["v", "upd"]; // today's page counts its saves in these: there's nothing in them to draw

// Everyone's writing on one page, to be drawn as it was written. every: how often it's sent, or a function giving it. now is
// performance.now() throughout. still(name): whether there's nothing to draw when that changes on the page
//   set(who, page, line)   somebody's writing as it is, shown at once
//   add(who, news, now)    what inkReader said was new
//   hurry(who, now)        shows at once everything of theirs that has come
//   frame(now)             for each frame on the screen -> { people: Map of who -> { page, line, moving, version }, as they should be shown now, changed, fresh, more }
//     moving: { <name>: where it had got to by then }, for whatever is on its way between two of the places it's known to have been
//     version: another number whenever the page's own things have changed, but for its strokes and what moves
//     changed: "all": draw everything again. "ink": only writing has been added, and fresh is all there is to draw on top. null: nothing
//     fresh: strokes, or parts of them, as PEN.draw takes them. more: there's more to come
export function player({ every = NEAR, still = (k) => COUNTS.includes(k) } = {}) {
  const people = new Map(), often = () => (typeof every === "function" ? every() : every);
  let redraw = true, versions = 0;
  const set = (who, page, line = null) => { people.set(who, { version: ++versions, x: { page, line: copyOf(line) }, queue: [], late: null, waits: [], moved: {}, part: {} }); redraw = true; };
  // one person's, up to now. -> what there is to draw on top, or null: draw it all again
  function play(me, now) {
    const fresh = [];
    let drawn = me.x.line ? me.x.line.p.length / 2 : 0, all = false;
    const rest = () => { // the new part of the line, from two points back so that it joins on
      const l = me.x.line, from = Math.max(0, drawn - 2);
      if (l && l.p.length / 2 > drawn) { fresh.push({ ...l, p: l.p.slice(2 * from), ...(l.q ? { q: l.q.slice(from) } : {}) }); drawn = l.p.length / 2; }
    };
    let i = 0;
    for (; i < me.queue.length; i++) {
      const op = me.queue[i];
      // between strokes, and between one scroll and the next, it catches up. Never during one
      if (op.a === "A" || (!me.x.line && !(op.a === "N" && op.t - me.moved[op.k] < GLIDE))) me.late = Math.min(me.late, Math.max(...me.waits.map(([, w]) => w)));
      if (op.t + me.late > now) break;
      if (op.a === "C") rest();
      const strokes = me.x.page.s.length;
      step(me.x, op);
      if (op.a === "R" || op.a === "all") me.version = ++versions;
      if (op.a === "N") me.moved[op.k] = op.t;
      else if (op.a === "A") drawn = 0;
      else if (op.a === "all") { all = true; drawn = me.x.line ? me.x.line.p.length / 2 : 0; }
      else if (op.a === "C") { drawn = 0; const s = me.x.page.s.at(-1), from = Math.max(0, s ? s.p.length - op.p.length - 4 : 0); if (op.p.length && s) fresh.push({ ...s, p: s.p.slice(from), ...(s.q ? { q: s.q.slice(from / 2) } : {}) }); }
      else if (op.a === "S" && !op.gone && op.start === strokes) fresh.push(...op.add);
      else if (op.a !== "P" && !(op.a === "R" && op.news.every(([k]) => still(k)))) all = true;
    }
    me.queue.splice(0, i);
    rest();
    return all ? null : fresh;
  }
  function moving(me, now) {
    const t = now - me.late, seen = {}, out = {};
    for (const op of me.queue) {
      if (op.t - t > GLIDE) break;
      if (op.a !== "N" || seen[op.k]) continue;
      seen[op.k] = true;
      const from = me.x.page[op.k], start = Math.max(me.moved[op.k] ?? -Infinity, op.t - GLIDE);
      if (typeof from !== "number") continue;
      // a piece that comes late puts everything back a little. What's on the move waits for that, and never goes backwards
      const was = me.part[op.k], part = Math.max(was?.op === op ? was.part : 0, (t - start) / (op.t - start));
      if (!(part > 0)) continue;
      me.part[op.k] = { op, part };
      out[op.k] = from + (op.v - from) * part;
    }
    return out;
  }
  return {
    set,
    add(who, news, now) {
      if (!news.all && !news.ops.length) return;
      const wait = now - news.sent + often() + SPARE; // so that what's written just after this went isn't due before it can come
      const was = people.get(who);
      // The whole page again, part-way through writing: it takes over once what came before it has been drawn. Otherwise it's shown at once
      if (news.all && !(was?.queue.length && Math.abs(wait - was.late) < LATE)) return set(who, news.now.page, news.now.line);
      const me = people.get(who);
      if (news.all) me.queue.push(news.from);
      me.queue.push(...news.ops);
      me.waits = [...me.waits.filter(([at]) => at > now - LATELY), [now, wait]];
      me.late = Math.min(Math.max(me.late ?? wait, wait), wait + LATE);
      if (me.queue.length > WAITING) { play(me, now); redraw = true; }
    },
    hurry(who, now) { const me = people.get(who); if (me?.queue.length) { me.late = Math.min(me.late, now - me.queue.at(-1).t); play(me, now); redraw = true; } },
    frame(now) {
      const fresh = [];
      let all = redraw;
      redraw = false;
      for (const me of people.values()) { const f = play(me, now); if (f) fresh.push(...f); else all = true; }
      return { people: new Map([...people].map(([who, me]) => [who, { page: me.x.page, line: me.x.line, moving: moving(me, now), version: me.version }])), changed: all ? "all" : fresh.length ? "ink" : null, fresh: all ? [] : fresh, more: [...people.values()].some((me) => me.queue.length) };
    },
  };
}
