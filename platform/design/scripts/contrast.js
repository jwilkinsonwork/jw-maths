// The contrast check: npm run contrast. Fails if any pair in pairs.js is under 4.5:1 for text, or 3:1 for icons,
// edges and shapes, in light or dark mode, if any text is under 4.5:1 with a reading overlay on, and if a question
// level looks like a status, the red or another level.
import { pathToFileURL } from "node:url";
import { contrast, difference, over, overlaid } from "./colour.js";
import { read, plain, values, otherBand } from "./tokens.js";
import { TEXT, SHAPES, DECORATIVE, UNIT_BANDS, LEVELS, ALIKE } from "./pairs.js";

// Colours closer than this look alike side by side (about 10 is plainly different)
export const APART = 9;
// What a level's pale colour and its name are compared with, besides the other levels
const NEAR = { "-tint": ["done", "missed", "live", "upcoming", "done-tint", "due-tint", "info-tint", "extra-tint"], "": ["done", "due", "info", "extra", "problem"] };

const colour = (set, name) => { const [top, under] = name.split(" over "); if (!set[top]) throw new Error(`No token called --ds-${top}`); return under ? over(set[top], set[under]) : set[top]; };

export function check(sets = values(), bands = UNIT_BANDS, other = otherBand()) {
  const pairs = [], one = (mode, set, kind, need) => ([ink, on]) => { const b = colour(set, on), a = over(colour(set, ink), b); pairs.push({ mode, ink, on, kind, need, ratio: contrast(a, b) }); };
  const both = (mode, set, which = () => true) => { TEXT.filter(which).forEach(one(mode, set, "text", 4.5)); SHAPES.filter(which).forEach(one(mode, set, "shape", 3)); };
  const withBand = (mode, set, band) => both(mode, { ...set, band }, ([, on]) => /band$/.test(on));
  for (const [mode, set] of Object.entries(sets)) {
    both(mode, set);
    for (const [unit, band] of Object.entries(bands)) withBand(`${mode}, ${unit}`, set, band[mode]);
  }
  withBand("dark, other band", sets.dark, other);
  const alike = [];
  for (const [mode, set] of Object.entries(sets)) for (const [part, names] of Object.entries(NEAR)) LEVELS.forEach((level, i) => {
    for (const to of [...names, ...LEVELS.slice(i + 1).map((l) => `level-${l}${part}`)]) { const by = difference(set[`level-${level}${part}`], set[to]); if (by < APART) alike.push({ mode, pair: `level-${level}${part} and ${to}`, by, known: (ALIKE[mode] ?? []).includes(`level-${level}${part} and ${to}`) }); }
  });
  const gone = Object.entries(ALIKE).flatMap(([mode, list]) => list.filter((pair) => !alike.some((a) => a.mode === mode && a.pair === pair)).map((pair) => ({ mode, pair, gone: true })));
  return { pairs, alike, failed: [...pairs.filter((p) => p.ratio < p.need), ...overlays(sets).filter((o) => o.ratio < 4.5).map((o) => ({ ...o, mode: `${o.mode}, ${o.name} overlay`, need: 4.5 })), ...alike.filter((a) => !a.known), ...gone] };
}

/** Each reading overlay's lowest text contrast, for the level names, the red and everything else.
 *  The overlays are today's own colours. "Done" was changed so that every pair passes under all of them (J, 30 Dec 2026). */
export const kind = (ink) => (ink.startsWith("level-") ? "level names" : /^(problem|not-yet)$/.test(ink) ? "the red" : "the rest");
export function overlays(sets = values()) {
  const s = plain(read("tokens.css")), out = [];
  for (const [, dark, name, tint] of s.matchAll(/html(\.jw-dark)?\.ov-(\w+) \{ --ds-overlay: (#\w+); \}/g)) {
    const mode = dark ? "dark" : "light", set = sets[mode];
    for (const [ink, on] of TEXT) { const b = colour(set, on); out.push({ mode, name, ink, on, kind: kind(ink), ratio: contrast(overlaid(over(colour(set, ink), b), tint, !!dark), overlaid(b, tint, !!dark)) }); }
  }
  return out;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const sets = values(), { pairs, alike, failed } = check(sets), n = (x) => x.toFixed(2), low = (list) => list.reduce((a, b) => (b.ratio < a.ratio ? b : a));
  if (process.argv.includes("--all")) for (const p of pairs) console.log(`${p.ratio < p.need ? "FAIL" : "ok  "} ${n(p.ratio).padStart(5)} (needs ${p.need})  ${p.mode}: ${p.ink} on ${p.on}`);
  const groups = { "text": (p) => p.kind === "text" && kind(p.ink) === "the rest", "level names": (p) => kind(p.ink) === "level names", "the red": (p) => p.kind === "text" && kind(p.ink) === "the red", "icons, edges and shapes": (p) => p.kind === "shape" };
  for (const mode of [...new Set(pairs.map((p) => p.mode))]) for (const [name, fits] of Object.entries(groups)) { const of = pairs.filter((p) => p.mode === mode && fits(p)); if (of.length) { const l = low(of); console.log(`${mode}, ${name}: ${of.length} pairs, lowest ${n(l.ratio)}:1 (${l.ink} on ${l.on}), needs ${l.need}:1`); } }
  console.log(`\nLevel colours that look alike (under ${APART}; 10 or more is plainly different). The level's name tells them apart:`);
  for (const a of alike) console.log(`  ${a.mode}: ${a.pair}, ${a.by.toFixed(1)}`);
  console.log("\nDecorative, so not checked:");
  for (const [ink, on, why] of DECORATIVE) console.log(`  ${ink} on ${on}: ${["light", "dark"].map((m) => n(contrast(over(sets[m][ink], sets[m][on]), sets[m][on]))).join(" and ")}. ${why}`);
  console.log("\nLowest text contrast with a reading overlay on (needs 4.5:1):");
  const all = overlays(sets);
  for (const mode of ["light", "dark"]) for (const name of [...new Set(all.map((o) => o.name))]) console.log(`  ${mode}, ${name}: ${["level names", "the red", "the rest"].map((k) => { const l = low(all.filter((o) => o.mode === mode && o.name === name && o.kind === k)); return `${k} ${n(l.ratio)} (${l.ink} on ${l.on})`; }).join("; ")}`);
  for (const f of failed) console.log(f.ink ? `FAIL ${f.mode}: ${f.ink} on ${f.on} is ${n(f.ratio)}:1, needs ${f.need}:1` : f.gone ? `FAIL ${f.mode}: ${f.pair} aren't alike any more, so take them out of ALIKE in pairs.js` : `FAIL ${f.mode}: ${f.pair} look alike (${f.by.toFixed(1)}, needs ${APART})`);
  console.log(failed.length ? `\n${failed.length} failed` : `\nAll ${pairs.length} pairs pass, and all ${all.length} with a reading overlay on`);
  process.exitCode = failed.length ? 1 : 0;
}
