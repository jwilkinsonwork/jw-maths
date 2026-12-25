// Today's code, read from src/ and run here so the tests can compare the new server with it. It's only ever read.
import vm from "node:vm";
import { readFileSync } from "node:fs";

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
  const dist = new URL("../../../dist/", import.meta.url), files = JSON.parse(readFileSync(new URL("manifest.json", dist), "utf8")).files;
  const t = readFileSync(new URL(files[`${unit.toLowerCase()}-test`].file, dist), "utf8");
  return JSON.parse(t.slice(t.indexOf('id="bank">') + 10, t.lastIndexOf("</script>")));
}
// the same random numbers every time, for both
export function dice(seed) {
  return () => { seed = (seed + 0x6d2b79f5) | 0; let x = Math.imul(seed ^ (seed >>> 15), 1 | seed); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
}
