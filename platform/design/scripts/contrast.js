// The contrast check: npm run contrast. Fails if any pair in pairs.js is under 4.5:1 for text, or 3:1 for icons,
// edges and shapes, in light or dark mode, and if a question level could be mistaken for a status.
import { pathToFileURL } from "node:url";
import { contrast, difference, over, overlaid } from "./colour.js";
import { read, plain, values } from "./tokens.js";
import { TEXT, SHAPES, DECORATIVE, UNIT_BANDS, LEVELS } from "./pairs.js";

// How different a level must look from every status, and from every other level (about 10 is plainly different)
export const APART = { fill: 12, tint: 7.5, text: 9.5 };
const STATUS = { fill: ["done", "missed", "live", "due", "info", "extra"], tint: ["done-tint", "due-tint", "info-tint", "extra-tint", "upcoming"], text: ["done", "due", "info", "extra", "muted", "button"] };

const colour = (set, name) => { const [top, under] = name.split(" over "); if (!set[top]) throw new Error(`No token called --ds-${top}`); return under ? over(set[top], set[under]) : set[top]; };

export function check(sets = values(), bands = UNIT_BANDS) {
  const pairs = [], one = (mode, set, kind, need) => ([ink, on]) => { const b = colour(set, on), a = over(colour(set, ink), b); pairs.push({ mode, ink, on, kind, need, ratio: contrast(a, b) }); };
  for (const [mode, set] of Object.entries(sets)) {
    TEXT.forEach(one(mode, set, "text", 4.5));
    SHAPES.forEach(one(mode, set, "shape", 3));
    for (const [unit, band] of Object.entries(bands)) {
      const own = { ...set, band: band[mode] };
      TEXT.filter(([, on]) => /band$/.test(on)).forEach(one(`${mode}, ${unit}`, own, "text", 4.5));
      SHAPES.filter(([, on]) => /band$/.test(on)).forEach(one(`${mode}, ${unit}`, own, "shape", 3));
    }
  }
  const apart = [];
  for (const [mode, set] of Object.entries(sets)) for (const level of LEVELS) for (const part of ["fill", "tint", "text"]) {
    const name = (l) => `level-${l}${part === "fill" ? "" : `-${part}`}`, near = (names) => names.map((n) => ({ to: n, by: difference(set[name(level)], set[n]) })).sort((a, b) => a.by - b.by)[0];
    apart.push({ mode, level, part, need: APART[part], status: near(STATUS[part]), other: near(LEVELS.filter((l) => l !== level).map(name)) });
  }
  return { pairs, apart, failed: [...pairs.filter((p) => p.ratio < p.need), ...apart.filter((a) => Math.min(a.status.by, a.other.by) < a.need)] };
}

/** The lowest text contrast with each reading overlay on. For information: the overlays are today's own colours. */
export function overlays(sets = values()) {
  const s = plain(read("tokens.css")), out = [];
  for (const [, dark, name, tint] of s.matchAll(/html(\.jw-dark)?\.ov-(\w+) \{ --ds-overlay: (#\w+); \}/g)) {
    const set = sets[dark ? "dark" : "light"];
    const all = TEXT.map(([ink, on]) => { const b = colour(set, on); return { pair: `${ink} on ${on}`, ratio: contrast(overlaid(over(colour(set, ink), b), tint, !!dark), overlaid(b, tint, !!dark)) }; });
    all.sort((a, b) => a.ratio - b.ratio);
    out.push({ mode: dark ? "dark" : "light", name, ...all.find((a) => !a.pair.startsWith("level-")), level: all.find((a) => a.pair.startsWith("level-")) });
  }
  return out;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const sets = values(), { pairs, apart, failed } = check(sets), n = (x) => (Math.floor(x * 100) / 100).toFixed(2);
  if (process.argv.includes("--all")) for (const p of pairs) console.log(`${p.ratio < p.need ? "FAIL" : "ok  "} ${n(p.ratio).padStart(5)} (needs ${p.need})  ${p.mode}: ${p.ink} on ${p.on}`);
  for (const mode of ["light", "dark"]) for (const kind of ["text", "shape"]) { const of = pairs.filter((p) => p.mode === mode && p.kind === kind), low = of.reduce((a, b) => (b.ratio < a.ratio ? b : a)); console.log(`${mode}, ${kind}: ${of.length} pairs, lowest ${n(low.ratio)}:1 (${low.ink} on ${low.on}), needs ${low.need}:1`); }
  console.log("\nQuestion levels (proposed): the nearest status, and the nearest other level. 10 or more is plainly different");
  for (const a of apart) console.log(`${a.mode.padEnd(5)} ${a.level.padEnd(6)} ${a.part.padEnd(4)}  ${a.status.by.toFixed(1).padStart(4)} from ${a.status.to.padEnd(10)}  ${a.other.by.toFixed(1).padStart(4)} from ${a.other.to}`);
  console.log("\nDecorative, so not checked:");
  for (const [ink, on, why] of DECORATIVE) console.log(`  ${ink} on ${on}: ${["light", "dark"].map((m) => n(contrast(over(sets[m][ink], sets[m][on]), sets[m][on]))).join(" and ")}. ${why}`);
  console.log("\nLowest text contrast with a reading overlay on (for information):");
  for (const o of overlays(sets)) console.log(`  ${o.mode}, ${o.name}: ${n(o.ratio)}:1 (${o.pair}); proposed levels ${n(o.level.ratio)}:1 (${o.level.pair})`);
  for (const f of failed) console.log(f.ink ? `FAIL ${f.mode}: ${f.ink} on ${f.on} is ${n(f.ratio)}:1, needs ${f.need}:1` : `FAIL ${f.mode}: the ${f.part} for ${f.level} is too like another colour (${f.status.to} ${f.status.by.toFixed(1)}, ${f.other.to} ${f.other.by.toFixed(1)}, needs ${f.need})`);
  console.log(failed.length ? `\n${failed.length} failed` : `\nAll ${pairs.length} pairs pass`);
  process.exitCode = failed.length ? 1 : 0;
}
