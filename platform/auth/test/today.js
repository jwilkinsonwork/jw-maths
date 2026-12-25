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
