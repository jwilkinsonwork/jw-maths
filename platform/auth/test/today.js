// Today's code, read from src/ and run here so the tests can compare the new server with it. It's only ever read.
import vm from "node:vm";
import { readFileSync } from "node:fs";

// Today's code says U5-L1 where the new platform says MA-Y8-U5-L1. These change every name in what's given to it, and in
// what it gives back. The label over a Do Now question changes with them: "U5 L1 Rounding" is now "Unit 5, Lesson 1: Rounding"
const everywhere = (f) => function go(x) {
  if (typeof x === "string") return f(x);
  if (Array.isArray(x)) return [...x].map(go);
  return Object.prototype.toString.call(x) === "[object Object]" ? Object.fromEntries(Object.entries(x).map(([k, v]) => [go(k), go(v)])) : x;
};
export const toToday = everywhere((s) => s.replace(/\bMA-(Y8-)?(?=(Y\d+-)?U\d)/g, "").replace(/\bma-y8-(?=u\d)/g, ""));
export const fromToday = everywhere((s) => s.replace(/(?<![\w-])(Y\d+-)?U(\d+)(-L\d+|$)/g, (_, y, u, l) => `MA-${y || "Y8-"}U${u}${l}`).replace(/(?<= · )U(\d+) L(\d+) /, "Unit $1, Lesson $2: "));
const translated = (w) => new Proxy(w, {
  get: (o, k) => (typeof o[k] === "function" ? (...a) => fromToday(o[k](...toToday(a))) : o[k]),
  set: (o, k, v) => { o[k] = typeof v === "function" ? (...a) => toToday(v(...fromToday(a))) : v; return true; },
});

const source = (name) => readFileSync(new URL(`../../../src/${name}`, import.meta.url), "utf8");
const part = (date, zone, options) => Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: zone, ...options }).formatToParts(date).map((p) => [p.type, p.value]));

// Code.gs's own functions, with pretend date and settings services
export function codeGs({ holidays = [] } = {}) {
  const ctx = {
    console,
    PropertiesService: { getScriptProperties: () => ({ getProperty: () => null, setProperty: () => {} }) }, // it looks for its key as it loads
    Utilities: {
      formatDate(d, zone, how) {
        const p = part(d, zone, { year: "numeric", month: "2-digit", day: "2-digit" }), day = `${p.year}-${p.month}-${p.day}`;
        if (how === "yyyy-MM-dd") return day;
        if (how === "yyyy-MM-dd-u") return `${day}-${new Date(`${day}T12:00:00Z`).getUTCDay() || 7}`;
        if (how === "u|HH:mm|yyyy-MM-dd") { const c = part(d, zone, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }); return `${new Date(`${day}T12:00:00Z`).getUTCDay() || 7}|${c.hour}:${c.minute}|${day}`; }
        const off = part(d, zone, { timeZoneName: "longOffset" }).timeZoneName.replace("GMT", "").replace(":", "") || "+0000"; // "Z"
        return off;
      },
    },
  };
  vm.createContext(ctx);
  vm.runInContext(source("live/Code.gs"), ctx);
  ctx.holidays = () => holidays;
  return ctx;
}

// home.js's marking of a Mind the Gap answer
export function pageMarking() {
  const js = source("home.js");
  const from = js.indexOf("const SUPD = "), to = js.indexOf("const FX = {};", from);
  const line = (start) => { const i = js.indexOf(start); if (i < 0) throw new Error(`home.js has no ${start}`); return js.slice(i, js.indexOf("\n", i)); };
  if (from < 0 || to < 0) throw new Error("home.js's marking has moved");
  return vm.runInNewContext(`${js.slice(from, to)}\n${line("function fracText(")}\n${line("const rightAns = ")}\n({ numOf, partOK, rightAns })`);
}

// home.js's unit tests: building one, marking it, and the message about steps. Its Math.random is random() here, and what
// it keeps on the computer (the kinds asked lately, and how each was last shown) is given as recent and shownLast.
export function pageTests({ random = Math.random, recent = [], shownLast = {} } = {}) {
  const js = source("home.js");
  const cut = (from, to) => { const a = js.indexOf(from), b = js.indexOf(to, a); if (a < 0 || b < 0) throw new Error(`home.js's unit tests have moved (${from})`); return js.slice(a, b); };
  const code = [
    cut("const TEST_N = ", "const unitKey = "),
    "const tHist = () => 'hist', tVer = () => 'ver', lsGet = (k, d) => (k === 'hist' ? RECENT : k === 'ver' ? LAST : d);",
    cut("const rnd = ", "  // ---- marking: every box"), cut("const SUPD = ", "const mmss = "), cut("function diagGroup(", "const groupCard = "), cut("function voidRec(", "async function sendVoids("),
    cut("const pid = ", "\n"), cut("const classYear = ", "\n"),
    "const visible = (links, cls, published) => { const me = { cls }, D = { links }, CAT = [], inside = (id) => published.has(pid(id));", cut("function visibleLessons() {", "function status(id)"), "return visibleLessons().map((x) => x.id); };",
    // what the page sends when a test is handed in, and what it keeps on the computer about it
    "const result = (st) => { ", cut("const end = Date.now(), secs = Math.round(elapsed(st)", "lsSet(tHist(st.unit)"), "return res; };",
    "({ buildTest, markParts, partsOf, showAns, rightAns, sameVal, formOK, diagGroup, voidRec, visible, fxOf, result })",
  ].join("\n");
  return vm.runInNewContext(`Math.random = RANDOM;\n${code}`, { RANDOM: random, RECENT: recent, LAST: shownLast, elapsed: (st) => st.elapsed });
}
// a published unit test page's questions, as home.js reads them
export function pageBank(unit) {
  unit = toToday(unit);
  const dist = new URL("../../../dist/", import.meta.url), files = JSON.parse(readFileSync(new URL("manifest.json", dist), "utf8")).files;
  const t = readFileSync(new URL(files[`${unit.toLowerCase()}-test`].file, dist), "utf8");
  return JSON.parse(t.slice(t.indexOf('id="bank">') + 10, t.lastIndexOf("</script>")));
}
// the same random numbers every time, for both
export function dice(seed) {
  return () => { seed = (seed + 0x6d2b79f5) | 0; let x = Math.imul(seed ^ (seed >>> 15), 1 | seed); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
}

// Code.gs's Do Now for one made-up class, 8X2, on pretend sheets. names: the students in it now, by name. rec() is one
// student's record of a lesson; place(lesson, dn) can move its Do Now results before they're read; bank: { "MA-Y8-U1-L1": { t, u, i: { question: { l, v } } } }, as published
export function doNowToday(bank, names) {
  class Sheet {
    constructor() { this.v = []; }
    getDataRange() { return { getValues: () => this.v.map((r) => [...r]) }; }
    appendRow(r) { this.v.push([...r]); }
    getLastRow() { return this.v.length; }
    getRange(r, c, nr = 1, nc = 1) {
      return {
        setValues: (rows) => rows.forEach((row, i) => row.forEach((x, j) => { this.v[r - 1 + i][c - 1 + j] = x; })),
        getValues: () => this.v.slice(r - 1, r - 1 + nr).map((row) => row.slice(c - 1, c - 1 + nc)),
      };
    }
  }
  bank = toToday(bank);
  const sheets = {}, kept = new Map(), book = [], stats = {}, rule = {}, ctx = codeGs();
  const w = { now: 0, names, rule, sheets, place: (lesson, dn) => dn };
  const records = { getSheetByName: (n) => sheets[n] || null, insertSheet: (n) => (sheets[n] = new Sheet()) };
  ctx.Date = class extends Date { constructor(...a) { super(...(a.length ? a : [w.now])); } static now() { return w.now; } };
  vm.runInContext("Date = this.Date", ctx);
  const one = (x) => { let left = 1; return { hasNext: () => left > 0, next: () => { left--; return x; } }; };
  Object.assign(ctx, {
    records: () => records, manifest: () => ({ recap: { v: "1" } }), pagesFolder: () => ({ getFilesByName: () => one({ getBlob: () => ({ getDataAsString: () => JSON.stringify(bank) }) }) }),
    scache: () => ({ get: (k) => kept.get(k) ?? null, put: (k, v) => kept.set(k, v), getAll: (ks) => Object.fromEntries(ks.filter((k) => kept.has(k)).map((k) => [k, kept.get(k)])), putAll: (o) => Object.entries(o).forEach(([k, v]) => kept.set(k, v)), remove: (k) => kept.delete(k) }),
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock: () => {} }) },
    classLists: () => ({ "8X2": w.names }), classRules: () => ({ "8X2": rule }), classPairs: () => Object.fromEntries(w.names.map((n) => [`8X2|${ctx.nameKey(n)}`, n])),
    bookIndex: () => book, rowStats: (rows) => Object.fromEntries(rows.map((r) => [r[7], JSON.stringify({ ...stats[r[7]], dn: w.place(r[5], stats[r[7]].dn) })])), who: () => ({ role: "owner", user: "x" }), mayEdit: () => true, canRead: () => true,
  });
  const plain = (x) => JSON.parse(JSON.stringify(x)), ms = (v) => (v ? new Date(v).getTime() : 0);
  return translated(Object.assign(w, {
    rec: (name, lesson, s) => { const id = `f${book.length}`; book.push([w.now, "", "", "8X2", name, lesson, "", id, "Handed in"]); stats[id] = s; },
    taught: (lesson) => ctx.sheetOf("Taught", ctx.TAUGHT_HEAD || [""]).appendRow([new Date(w.now), "8X2", lesson]),
    tag: (name, lesson, question) => ctx.sheetOf("Tags", [""]).appendRow([new Date(w.now), lesson, question, "", "A mix-up", "", "8X2", name, "x", `t${w.now}`, "open", ""]),
    tick: (name, src) => ctx.tagDone({ cls: "8X2", name, src }),
    openTags: () => (sheets.Tags?.v.slice(1) || []).filter((r) => r[10] !== "done").length,
    get: (lesson) => plain(ctx.dnSet({ cls: "8X2", lesson })), change: (lesson, mode) => plain(ctx.dnMode({ cls: "8X2", lesson, mode: mode || "" })),
    info: () => plain(ctx.dnInfo({ "8X2": 1 })["8X2"]), retaught: (src) => plain(ctx.dnReteachDone({ cls: "8X2", src })),
    cycle: () => (sheets["Do Now cycle"]?.v.slice(1) || []).map((r) => ({ question: r[1], title: r[2], label: r[3], status: r[4], shown: r[5], last: ms(r[6]), pct: r[7] === "" ? null : r[7], next: ms(r[8]) })),
    sets: () => (sheets["Do Now sets"]?.v.slice(1) || []).map((r) => ({ lesson: r[1], made: ms(r[2]), mode: r[3], questions: JSON.parse(r[4]), checked: ms(r[5]) })),
  }));
}

// Code.gs's "Leaving lessons": what the page sends, and what staff are shown. hours: the school's; on: whether it's switched on
export function leavingToday({ hours, holidays = [], on = true }) {
  const rows = [], ctx = codeGs({ holidays });
  Object.assign(ctx, {
    settings: () => ({ offtab: on, hours }), canRead: () => true, who: () => ({ role: "owner" }), maySee: () => true, Session: { getScriptTimeZone: () => "Europe/London" },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock: () => {} }) }, rowsOf: () => rows,
    sheetOf: () => ({ getLastRow: () => rows.length, getRange: () => ({ setValues: (v) => rows.push(...v) }) }),
  });
  return { store: (off, lesson) => [...ctx.offStore({ off }, "8X2", "Test Student", lesson)], rows: () => JSON.parse(JSON.stringify(ctx.offRows({}))) };
}
// lesson.html's OFF: noticing that a student has left. page: { document, window, screen, localStorage, addEventListener, inView, ...the clock and timers }
export function noticingToday(page) {
  const js = source("lesson.html"), from = js.indexOf("const OFF = (() => {"), to = js.indexOf("window.__live = (() => {", from);
  if (from < 0 || to < 0) throw new Error("lesson.html's OFF has moved");
  return vm.runInNewContext(`${js.slice(from, to)}\nOFF`, { L: { id: "MA-Y8-U1-L1" }, ...page });
}
