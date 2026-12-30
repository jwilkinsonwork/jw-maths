// The design system keeps to J's palette and rules, and what's built is what's written.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { read, here, plain, written, values, otherBand } from "../scripts/tokens.js";
import { check, overlays } from "../scripts/contrast.js";
import { contrast, difference, over } from "../scripts/colour.js";
import { css, sample, iconNames, minify, katex } from "../scripts/build.js";
import { TEXT, SHAPES, DECORATIVE, LEVELS, ALIKE } from "../scripts/pairs.js";

const tokens = plain(read("tokens.css")), parts = plain(read("components.css"));
/** Every rule in a stylesheet, including those inside @media: [selector, declarations]. */
const rules = (s) => [...s.matchAll(/([^{};]+)\{([^{}]*)\}/g)].map((m) => [m[1].trim(), m[2]]);

test("the colour sums are right", () => {
  assert.equal(contrast("#000000", "#FFFFFF"), 21);
  assert.equal(contrast("#777777", "#FFFFFF").toFixed(2), "4.48");
  assert.deepEqual(over("rgb(255 255 255 / .5)", "#000000"), [127.5, 127.5, 127.5, 1]);
  // the usual reference values: pure red and green are 86.6 apart, black and white 100
  assert.equal(difference("#FF0000", "#FF0000"), 0);
  assert.ok(Math.abs(difference("#FF0000", "#00FF00") - 86.6) < 0.1 && Math.abs(difference("#FFFFFF", "#000000") - 100) < 0.1);
});

test("every pair passes in light, dark and the other dark mode, and only the level colours J knows about look alike", () => {
  const { pairs, alike, failed } = check(), has = (mode, ink, on) => pairs.some((p) => p.mode === mode && p.ink === ink && p.on === on);
  assert.deepEqual(failed, []);
  assert.equal(pairs.length, 2 * (TEXT.length + SHAPES.length) + [...TEXT, ...SHAPES].filter(([, on]) => /band$/.test(on)).length);
  assert.equal(alike.length, ALIKE.light.length + ALIKE.dark.length);
  // the pairs J asked for by name (30 Dec 2026)
  for (const mode of ["light", "dark"]) for (const [ink, on] of [["not-yet", "card"], ["problem", "card"], ["done", "card"], ["done", "done-tint"], ...LEVELS.flatMap((l) => [[`level-${l}`, `level-${l}-tint`], [`level-${l}`, "card"]])]) assert.ok(has(mode, ink, on), `${mode}: ${ink} on ${on}`);
  for (const mode of ["dark", "dark, other band"]) for (const ink of ["on-band", "accent"]) assert.ok(has(mode, ink, "band"), `${mode}: ${ink}`);
});

test("all text stays readable under every reading overlay", () => {
  const all = overlays(), { light, dark } = values();
  assert.equal(all.length, 2 * 5 * TEXT.length);
  assert.deepEqual(all.filter((o) => o.ratio < 4.5), []);
  // the two shades of "done" J replaced for this on 30 Dec 2026
  for (const [mode, sets] of [["light", { light: { ...light, done: "#1A7656" }, dark }], ["dark", { light, dark: { ...dark, done: "#5AAA87" } }]]) {
    const { failed } = check(sets);
    assert.ok(failed.length && failed.every((f) => f.ink === "done" && f.on === "done-tint" && f.mode.startsWith(mode) && f.mode.endsWith("overlay")), mode);
  }
});

test("the check does fail: a colour that's too pale, a level that looks like a status, a band that's too light", () => {
  const { light, dark } = values();
  assert.ok(check({ light: { ...light, done: "#1C7C5B" }, dark }).failed.some((f) => f.ink === "done" && f.on === "done-tint"), "the shade J replaced on 30 Dec 2026");
  assert.ok(check({ light: { ...light, "level-green-tint": light["done-tint"] }, dark }).failed.some((f) => f.pair === "level-green-tint and done-tint"));
  assert.ok(check({ light: { ...light, "level-red": "#7A1024" }, dark }).failed.some((f) => f.gone && f.pair === "level-red and problem"), "a pair that no longer looks alike has to come off the list");
  assert.ok(check(undefined, undefined, "#7C9CF0").failed.every((f) => f.mode === "dark, other band"));
  assert.ok(check(undefined, undefined, "#7C9CF0").failed.length > 0);
  assert.ok(check(undefined, { "Unit 5": { light: "#7C9CF0", dark: "#10204A" } }).failed.every((f) => f.mode === "light, Unit 5"));
  assert.ok(check(undefined, { "Unit 5": { light: "#7C9CF0", dark: "#10204A" } }).failed.length > 0);
});

test("the palette is exactly DECISIONS.md's", () => {
  const doc = readFileSync(here("../DECISIONS.md"), "utf8"), w = written(), v = values();
  for (const mode of ["light", "dark"]) {
    const line = new RegExp(`^  - ${mode}: (ground #.*)$`, "m").exec(doc)[1], hex = "(#[0-9A-F]{6})";
    const find = (words) => { const m = new RegExp(`${words} ${hex}`).exec(line); assert.ok(m, `${mode}: ${words}`); return m[1]; };
    const names = { ground: "ground", card: "card", subtle: "subtle", border: "border", text: ", text", muted: "muted text", accent: "accent", "on-accent": "text on accent", done: "done", due: mode === "light" ? "due and overdue" : "due", info: "info", extra: "extra", ...(mode === "light" ? { menu: "menu/band/buttons", button: "menu/band/buttons" } : { menu: "menu", button: "buttons", "on-button": "text on them" }) };
    for (const [token, words] of Object.entries(names)) assert.equal(w[mode][token], find(words), `${mode} ${token}`);
    for (const c of ["done", "due", "info", "extra"]) assert.equal(w[mode][`${c}-tint`], find(`${names[c]} #[0-9A-F]{6} \\(tint`), `${mode} ${c}-tint`);
    // the status blocks and chips, as drawn
    assert.deepEqual([v[mode]["on-done"], v[mode].missed, v[mode]["on-missed"], v[mode].live, v[mode]["on-live"], v[mode].upcoming, v[mode]["on-upcoming"]], [w[mode].card, w[mode].due, w[mode].card, w[mode].accent, "#0D1B2A", w[mode].subtle, w[mode].text]);
  }
  assert.equal(v.light["on-done"], "#FFFFFF");
  assert.deepEqual(Object.keys(w.dark).filter((k) => !(k in w.light)), [], "nothing is dark only");
  // the level table, the red and the two dark bands
  for (const l of LEVELS) {
    const [, ...c] = new RegExp(`^\\| ${l} \\| (#\\w{6}) \\| (#\\w{6}) \\| (#\\w{6}) \\| (#\\w{6}) \\|$`, "im").exec(doc);
    assert.deepEqual([w.light[`level-${l}-tint`], w.light[`level-${l}`], w.dark[`level-${l}-tint`], w.dark[`level-${l}`]], c, l);
  }
  const [, red, darkRed] = /light (#\w{6}) \(6\.47:1 on white\), dark (#\w{6}) \(7\.7:1 on the dark card\)/i.exec(doc);
  assert.deepEqual([w.light.problem, w.dark.problem, v.light["not-yet"], v.dark["not-yet"]], [red, darkRed, red, darkRed]);
  assert.deepEqual([v.dark.band, otherBand()], [/today's band (#\w{6})/.exec(doc)[1], /alternative dark mode uses band (#\w{6})/i.exec(doc)[1]]);
});

test("components take every colour from a token, and only pairs that are checked", () => {
  assert.doesNotMatch(parts, /#[0-9a-f]{3,8}\b|\b(rgb|hsl)a?\(/i, "no colour written in components.css");
  const known = values().light, listed = new Set([...TEXT, ...SHAPES, ...DECORATIVE].flatMap(([a, b]) => [a, ...b.split(" over ")])), both = new Set([...TEXT, ...SHAPES].map(([a, b]) => `${a} on ${b.split(" over ")[0]}`));
  for (const [, name] of parts.matchAll(/var\(--ds-([\w-]+)\)/g)) assert.ok(name in known, `--ds-${name} isn't in tokens.css`);
  const get = (d, prop) => new RegExp(`(?:^|[;\\s])${prop}:\\s*var\\(--ds-([\\w-]+)\\)`).exec(d)?.[1];
  let n = 0;
  for (const [selector, d] of rules(parts)) {
    const ink = get(d, "color"), on = get(d, "background");
    for (const c of [ink, on, get(d, "fill"), get(d, "stroke")]) if (c && c !== "scrim") assert.ok(listed.has(c), `${selector}: ${c} isn't in pairs.js`);
    if (ink && on) { n++; assert.ok(both.has(`${ink} on ${on}`), `${selector}: ${ink} on ${on} isn't in pairs.js`); }
  }
  assert.ok(n > 30);
});

test("level colours are only for levels, and the red only for marks, errors and delete, never as a fill", () => {
  const red = [".ds-btn--problem", ".ds-error", '.ds-input[aria-invalid="true"]', ".ds-msg--problem", ".ds-msg--problem > .ds-icon", ".ds-mark--not-yet"], seen = [];
  for (const [selector, d] of rules(parts)) {
    if (d.includes("--ds-level-")) { const l = /^\.ds-chip--level-(\w+)$/.exec(selector)?.[1]; assert.ok(LEVELS.includes(l) && [...d.matchAll(/--ds-level-(\w+)/g)].every((m) => m[1] === l), selector); }
    if (/--ds-(problem|not-yet)\b/.test(d)) { seen.push(selector); assert.doesNotMatch(d, /(background|fill|box-shadow)[^;]*--ds-(problem|not-yet)/, selector); }
  }
  assert.deepEqual(seen.sort(), red.sort());
  for (const [name, value] of Object.entries(written().light)) if (/var\(--ds-(level-|problem|not-yet)/.test(value)) assert.equal(name, "not-yet", "no other token borrows these colours");
});

test("loading it changes nothing on a page until the page uses it", () => {
  for (const [selector] of rules(parts)) {
    if (/^(to|from|\d+%)$/.test(selector)) continue;
    for (const s of selector.split(/,(?![^(\[]*[)\]])/)) assert.match(s, /\.ds[\s:-]|\.ds$|\[class[\^*]="\s?ds-"\]/, `"${s.trim()}" could match something on today's pages`);
  }
  for (const [selector] of rules(tokens)) assert.match(selector, /^(@font-face|:root|html(\.jw-dark)?[.:][\w.:,() -]+)$/, selector);
  for (const [, name] of `${tokens}${parts}`.matchAll(/(?:^|[{;\s])(--[\w-]+):/g)) assert.match(name, /^--ds-/);
  assert.deepEqual([...parts.matchAll(/@keyframes ([\w-]+)/g)].map((m) => m[1]), ["ds-turn"]);
});

test("nothing comes from anyone else's server, and every font file is there with its licence", () => {
  for (const file of ["design.css", "sample.html"]) {
    const s = read(file).replace(/\/\*![\s\S]*?\*\//, "").replace(/ xmlns=["']http:\/\/www\.w3\.org\/(1998\/Math\/MathML|2000\/svg)["']/g, ""); // names, never requests
    assert.doesNotMatch(s, /https?:|@import|\ssrc="\/\/|googleapis|gstatic/, file);
  }
  const used = [...new Set([...css().matchAll(/url\("fonts\/([^"]+)"\)/g)].map((m) => m[1]))].sort();
  assert.deepEqual(readdirSync(here("fonts/")).filter((f) => f.endsWith(".woff2")).sort(), used);
  for (const f of used) assert.equal(readFileSync(here(`fonts/${f}`)).subarray(0, 4).toString("latin1"), "wOF2", f);
  for (const [f, who] of [["OFL-Lexend.txt", "The Lexend Project Authors"], ["OFL-Atkinson-Hyperlegible.txt", "Braille Institute of America"], ["OFL-STIX-Two-Text.txt", "The STIX Fonts Project Authors"]]) {
    assert.match(read(`fonts/${f}`), new RegExp(`${who}[\\s\\S]*SIL OPEN FONT LICENSE Version 1.1`));
    assert.match(css(), new RegExp(`/\\*![\\s\\S]*${who}[\\s\\S]*\\*/`), "the notice stays in the built file");
  }
});

test("maths is KaTeX, the version the lessons use, from our own files with its licence", () => {
  const sheet = read("katex/katex.min.css"), lessons = [...new Set([...readFileSync(here("../../src/lesson.html"), "utf8").matchAll(/KaTeX\/([\d.]+)\/katex\.min/g)].map((m) => m[1]))];
  assert.deepEqual(lessons, [katex.version], "a question must look the same in a lesson and on the sites");
  assert.match(sheet, new RegExp(`^/\\*! KaTeX ${katex.version.replaceAll(".", "\\.")} \\| MIT`));
  assert.match(read("katex/LICENSE"), /^The MIT License[\s\S]*Khan Academy/);
  assert.doesNotMatch(sheet.replace(/\/\*![\s\S]*?\*\//, ""), /https?:|url\(\/\/|@import/);
  const used = [...sheet.matchAll(/url\(([^)]+)\)/g)].map((m) => m[1]);
  assert.equal(used.length, 20);
  assert.deepEqual(readdirSync(here("katex/fonts/")).map((f) => `fonts/${f}`).sort(), used.sort());
  for (const f of used) assert.equal(readFileSync(here(`katex/${f}`)).subarray(0, 4).toString("latin1"), "wOF2", f);
  const html = read("sample.html");
  assert.ok(html.indexOf("katex/katex.min.css") < html.indexOf("design.css?v="), "design.css comes second");
  assert.equal((html.match(/class="katex"/g) ?? []).length, 14);
  assert.doesNotMatch(html, /katex-error/);
});

test("the icons are Lucide's, with its licence, and they're the ones the inventory lists", () => {
  assert.match(read("icons/LICENSE"), /^ISC License[\s\S]*Lucide Icons and Contributors[\s\S]*Cole Bemis/);
  const table = read("INVENTORY.md").split("## Emojis and signs")[1], named = [...new Set([...table.matchAll(/`([a-z0-9-]+)`/g)].map((m) => m[1]))].sort();
  assert.deepEqual(iconNames(), named);
  for (const n of named) assert.match(read(`icons/${n}.svg`), /@license lucide-static/);
});

test("something still loading: an icon that turns, keeps still when less movement is asked for, and says Loading to screen readers", () => {
  assert.match(css(), /\.ds-loading > \.ds-icon\{[^}]*animation:ds-turn /);
  assert.match(css().split("@media (prefers-reduced-motion: reduce)")[1], /^\{[^}]*\.ds-icon\{[^}]*animation:none !important/);
  assert.match(read("sample.html"), /<div class="ds-loading" role="status"><svg class="ds-icon"[^>]*>.*?<\/svg><span class="ds-sr">Loading<\/span><\/div>/);
});

test("no emojis (the inventory lists today's, so it's left out)", () => {
  for (const f of ["tokens.css", "components.css", "design.css", "sample.html", "README.md", "scripts/build.js", "scripts/contrast.js"]) assert.doesNotMatch(read(f).replace(/©/g, ""), /\p{Extended_Pictographic}/u, f);
});

test("design.css and sample.html are up to date: run npm run build", () => {
  assert.equal(read("design.css"), css());
  assert.equal(read("sample.html"), sample());
  assert.doesNotMatch(read("sample.html"), /\{\{/);
  assert.equal(minify("/*! keep */ a { color: red; }\n/* drop */ .b , .c:hover > i { margin: calc(1px + 2px) 0; }"), "/*! keep */\na{color:red}.b,.c:hover > i{margin:calc(1px + 2px) 0}\n");
});

test("the sample shows every part, and every class it uses exists", () => {
  const classes = new Set([...parts.matchAll(/\.(ds-[\w-]+)/g)].map((m) => m[1])), html = read("sample.html");
  const shown = new Set([...html.matchAll(/class="([^"]+)"/g)].flatMap((m) => m[1].split(/\s+/)).filter((c) => c.startsWith("ds-")));
  assert.deepEqual([...shown].filter((c) => !classes.has(c)), []);
  assert.deepEqual([...classes].filter((c) => !shown.has(c)), []);
  // and every part the inventory names was built
  const promised = new Set([...read("INVENTORY.md").matchAll(/`(ds-[\w-]+)`/g)].map((m) => m[1]));
  assert.deepEqual([...promised].filter((c) => !classes.has(c)), []);
  assert.ok(existsSync(here("README.md")));
});
