// The design system keeps to J's palette and rules, and what's built is what's written.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { read, here, plain, written, values } from "../scripts/tokens.js";
import { check } from "../scripts/contrast.js";
import { contrast, difference, over } from "../scripts/colour.js";
import { css, sample, iconNames, minify } from "../scripts/build.js";
import { TEXT, SHAPES, DECORATIVE, LEVELS } from "../scripts/pairs.js";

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

test("every pair passes in light and dark, and no level looks like a status", () => {
  const { pairs, apart, failed } = check();
  assert.deepEqual(failed, []);
  assert.equal(pairs.length, 2 * (TEXT.length + SHAPES.length));
  assert.equal(apart.length, 2 * LEVELS.length * 3);
});

test("the check does fail: a colour that's too pale, a level that looks like a status, a unit colour that's too light", () => {
  const { light, dark } = values();
  assert.ok(check({ light: { ...light, done: "#1C7C5B" }, dark }).failed.some((f) => f.ink === "done" && f.on === "done-tint"), "the shade J replaced on 30 Dec 2026");
  assert.ok(check({ light, dark: { ...dark, "level-gold": dark.due } }).failed.some((f) => f.level === "gold" && f.part === "fill"));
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
});

test("components take every colour from a token, and only pairs that are checked", () => {
  assert.doesNotMatch(parts, /#[0-9a-f]{3,8}\b|\b(rgb|hsl)a?\(/i, "no colour written in components.css");
  assert.doesNotMatch(parts, /--ds-level-/, "the proposed level colours aren't used until J agrees them");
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
    const s = read(file).replace(/\/\*![\s\S]*?\*\//, "");
    assert.doesNotMatch(s, /https?:|@import|\ssrc="\/\/|googleapis|gstatic/, file);
  }
  const used = [...new Set([...css().matchAll(/url\("fonts\/([^"]+)"\)/g)].map((m) => m[1]))].sort();
  assert.deepEqual(readdirSync(here("fonts/")).filter((f) => f.endsWith(".woff2")).sort(), used);
  for (const f of used) assert.equal(readFileSync(here(`fonts/${f}`)).subarray(0, 4).toString("latin1"), "wOF2", f);
  for (const [f, who] of [["OFL-Lexend.txt", "The Lexend Project Authors"], ["OFL-Atkinson-Hyperlegible.txt", "Braille Institute of America"]]) {
    assert.match(read(`fonts/${f}`), new RegExp(`${who}[\\s\\S]*SIL OPEN FONT LICENSE Version 1.1`));
    assert.match(css(), new RegExp(`/\\*![\\s\\S]*${who}[\\s\\S]*\\*/`), "the notice stays in the built file");
  }
});

test("the icons are Lucide's, with its licence, and they're the ones the inventory lists", () => {
  assert.match(read("icons/LICENSE"), /^ISC License[\s\S]*Lucide Icons and Contributors[\s\S]*Cole Bemis/);
  const table = read("INVENTORY.md").split("## Emojis and signs")[1], named = [...new Set([...table.matchAll(/`([a-z0-9-]+)`/g)].map((m) => m[1]))].sort();
  assert.deepEqual(iconNames(), named);
  for (const n of named) assert.match(read(`icons/${n}.svg`), /@license lucide-static/);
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
