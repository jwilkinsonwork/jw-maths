// npm run build: makes design.css (tokens and components, minified) and sample.html (from sample.template.html).
// Both are committed, because GitHub's deploy and the lesson build only copy them. The tests fail if either is out of date.
import { readdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
import { read, here, values, otherBand } from "./tokens.js";
import { contrast } from "./colour.js";
import { LEVELS } from "./pairs.js";

/** Takes out comments (except the licence notice, which starts "/*!") and spare spaces. */
export function minify(css) {
  const kept = [];
  return css.replace(/\/\*!?[\s\S]*?\*\//g, (c) => (c.startsWith("/*!") ? `\u0000${kept.push(c) - 1}\u0000` : " "))
    .replace(/\s+/g, " ").replace(/ ?([{};,]) ?/g, "$1").replace(/([{;][\w-]+): /g, "$1:").replace(/;}/g, "}")
    .replace(/ ?\u0000(\d+)\u0000 ?/g, (_, i) => `${kept[i]}\n`).trim() + "\n";
}
export const css = () => minify(`${read("tokens.css")}\n${read("components.css")}`);

/** KaTeX, the version the lessons use, from our own copy. */
export const katex = (() => { const m = { exports: {} }; new Function("module", "exports", read("katex/katex.min.js"))(m, m.exports); return m.exports; })();

/** A Lucide icon, ready to go in a page. The words beside it say what it means, so screen readers skip it. */
export function icon(name, extra = "") {
  const svg = read(`icons/${name}.svg`).replace(/<!--[\s\S]*?-->/, "").replace(/\s+/g, " ").replace(/> </g, "><").trim();
  return svg.replace(/^<svg [^>]*>/, `<svg class="ds-icon${extra && ` ${extra}`}" viewBox="0 0 24 24" aria-hidden="true">`).replace(/ \/>/g, "/>");
}

// The colour tables on the sample page, written from the tokens so they can't drift from them
const NAMES = [
  ["ground", "Page background"], ["card", "Cards"], ["subtle", "Quiet areas, coming up"], ["border", "Decorative lines"], ["text", "Text"], ["muted", "Muted text, field edges"],
  ["menu", "Top menu and band"], ["button", "Buttons and links"], ["accent", "Accent, live now"], ["done", "Done, correct"], ["done-tint", "Done, tint"], ["due", "Due, overdue, missed"], ["due-tint", "Due, tint"],
  ["info", "Info"], ["info-tint", "Info, tint"], ["extra", "Extra"], ["extra-tint", "Extra, tint"], ["problem", "The red: \"Not yet\" marks, errors, delete"],
];
const swatch = (v) => `<td><span class="s-swatch"><i style="background:${v}"></i>${v}</span></td>`;
const cap = (s) => s[0].toUpperCase() + s.slice(1);

export function sample() {
  const { light, dark } = values(), sheet = css();
  // a part of the page that stays light or dark, whichever the page is in
  const fixed = (set) => Object.entries(set).filter(([k]) => !/^(font|size|weight|line|letter|word|space|pad|overlap|touch|radius|speed|shadow)/.test(k)).map(([k, v]) => `--ds-${k}:${v}`).join(";");
  const n = (a, b) => contrast(a, b).toFixed(2);
  const levels = (s, title) => {
    const chip = (kind, words) => `<span class="ds-chip ds-chip--${kind}">${words}</span>`;
    const row = (l) => `<div class="s-level">${chip(`level-${l}`, cap(l))}<b style="color:var(--ds-level-${l})">${cap(l)}</b><span class="ds-muted">${n(s[`level-${l}`], s[`level-${l}-tint`])} and ${n(s[`level-${l}`], s.card)}</span></div>`;
    return `<div class="s-mode" style="${fixed(s)}"><h3 class="ds-h3">${title}</h3>
<p class="ds-muted">Statuses</p><div class="ds-row">${chip("done", "Done")}${chip("missed", "Missed")}${chip("live", "Live now")}${chip("upcoming", "Coming up")}${chip("due", "Due Friday")}</div>
<p class="ds-muted">Levels</p><div class="ds-row">${LEVELS.map((l) => chip(`level-${l}`, cap(l))).join("")}</div>
<p class="ds-muted">The red, for these only</p><div class="ds-row"><span class="ds-mark ds-mark--not-yet">✗ Not yet</span><span class="ds-error">${icon("triangle-alert", "ds-icon--small")}There's no 31 February</span></div>
<p class="ds-muted">Each level: on its pale colour and on a card</p>${LEVELS.map(row).join("")}</div>`;
  };
  const band = (colour, title) => `<div class="s-band" style="${fixed({ ...dark, band: colour })}"><p class="s-band-title"><b>${title}</b><span class="ds-muted">${colour}. Against the page ${n(colour, dark.ground)}, white text ${n("#FFFFFF", colour)}, the button ${n(dark.accent, colour)}</span></p>
<div class="ds-band"><div class="ds-topnav"><span class="ds-topnav-brand">[Name]</span><div class="ds-topnav-links"><a href="#bands" aria-current="page">Home</a><a href="#bands">Lessons</a><a href="#bands">My book</a></div></div>
<div class="ds-band-body"><div class="ds-band-words"><p class="ds-band-greeting">Good morning, Alex</p><span class="ds-band-now"><i class="ds-dot"></i>Do next: your class is live</span><h3 class="ds-band-title">Unit 3, Lesson 2: Inequalities and substitution</h3><a class="ds-btn ds-btn--accent ds-btn--large" href="#bands">Join the lesson${icon("arrow-right")}</a></div></div></div>
<div class="ds-bento"><section class="ds-tile"><span class="ds-muted">Learning streak</span><b class="ds-h2">6 school days</b></section><section class="ds-tile"><span class="ds-muted">Mind the Gap</span><b class="ds-h2">3 topics at target</b></section></div></div>`;
  // drawn here, so the page needs only KaTeX's styles and fonts
  const tex = (t) => katex.renderToString(t, { throwOnError: true });
  const maths = (s, title) => `<div class="s-mode" style="${fixed(s)}"><h3 class="ds-h3">${title}</h3>
<p class="ds-text">Work out the value of ${tex("3x^{2} - \\tfrac{2}{3}y")} when ${tex("x = 4")} and ${tex("y = 6")}.</p>
<div class="ds-row"><span>${tex("3 \\times  4^{2} - \\tfrac{2}{3} \\times  6 = 44")}</span><span class="ds-mark ds-mark--correct">✓ Correct</span></div>
<div class="ds-row"><span>${tex("3 \\times  4^{2} - \\tfrac{2}{3} \\times  6 = 140")}</span><span class="ds-mark ds-mark--not-yet">✗ Not yet</span></div>
<p class="ds-muted">Formulas</p><div class="ds-row" style="gap:2rem">${tex("\\dfrac{2x + 1}{3} \\ge 5")}${tex("c = \\sqrt{a^2 + b^2}")}</div>
<p class="ds-muted">When KaTeX can't draw it: <span class="ds-maths" style="color:var(--ds-text)">3x² − ⅔y</span></p></div>`;
  const made = {
    maths: maths(light, "Light") + maths(dark, "Dark"),
    colours: NAMES.map(([k, what]) => `<tr><th scope="row">${what}</th><td><code>--ds-${k}</code></td>${swatch(light[k])}${swatch(dark[k])}</tr>`).join("\n"),
    levels: levels(light, "Light") + levels(dark, "Dark"),
    bands: band(dark.band, "Dark mode") + band(otherBand(), "The other dark mode (name to agree)"),
    icons: iconNames().map((n) => `<span class="s-icon">${icon(n)}<span>${n}</span></span>`).join("\n"),
    version: createHash("sha256").update(sheet).digest("hex").slice(0, 10),
  };
  return read("sample.template.html").replace(/\{\{icon:([\w-]+)(?: ([\w -]+))?\}\}/g, (_, n, extra) => icon(n, extra ?? "")).replace(/\{\{(\w+)\}\}/g, (m, k) => { if (!(k in made)) throw new Error(`Nothing to put in ${m}`); return made[k]; });
}
export const iconNames = () => readdirSync(here("icons/")).filter((f) => f.endsWith(".svg")).map((f) => f.slice(0, -4)).sort();

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const out = css();
  writeFileSync(here("design.css"), out);
  writeFileSync(here("sample.html"), sample());
  console.log(`design.css ${(out.length / 1024).toFixed(1)} KB, sample.html written`);
}
