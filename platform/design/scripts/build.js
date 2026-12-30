// npm run build: makes design.css (tokens and components, minified) and sample.html (from sample.template.html).
// Both are committed, because GitHub's deploy and the lesson build only copy them. The tests fail if either is out of date.
import { readdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
import { read, here, values } from "./tokens.js";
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

/** A Lucide icon, ready to go in a page. The words beside it say what it means, so screen readers skip it. */
export function icon(name, extra = "") {
  const svg = read(`icons/${name}.svg`).replace(/<!--[\s\S]*?-->/, "").replace(/\s+/g, " ").replace(/> </g, "><").trim();
  return svg.replace(/^<svg [^>]*>/, `<svg class="ds-icon${extra && ` ${extra}`}" viewBox="0 0 24 24" aria-hidden="true">`).replace(/ \/>/g, "/>");
}

// The colour tables on the sample page, written from the tokens so they can't drift from them
const NAMES = [
  ["ground", "Page background"], ["card", "Cards"], ["subtle", "Quiet areas, coming up"], ["border", "Decorative lines"], ["text", "Text"], ["muted", "Muted text, field edges"],
  ["menu", "Top menu and band"], ["button", "Buttons and links"], ["accent", "Accent, live now"], ["done", "Done, correct"], ["done-tint", "Done, tint"], ["due", "Due, overdue, missed"], ["due-tint", "Due, tint"],
  ["info", "Info"], ["info-tint", "Info, tint"], ["extra", "Extra"], ["extra-tint", "Extra, tint"],
];
const swatch = (v) => `<td><span class="s-swatch"><i style="background:${v}"></i>${v}</span></td>`;
const cap = (s) => s[0].toUpperCase() + s.slice(1);

export function sample() {
  const { light, dark } = values(), sheet = css();
  const both = (html) => ["light", "dark"].map((m) => { const s = m === "light" ? light : dark; return `<div class="s-mode" style="${Object.entries(s).filter(([k]) => !/^(font|size|weight|line|letter|word|space|pad|overlap|touch|radius|speed|shadow)/.test(k)).map(([k, v]) => `--ds-${k}:${v}`).join(";")}"><h3 class="ds-h3">${cap(m)}</h3>${html(s)}</div>`; }).join("");
  const made = {
    colours: NAMES.map(([k, what]) => `<tr><th scope="row">${what}</th><td><code>--ds-${k}</code></td>${swatch(light[k])}${swatch(dark[k])}</tr>`).join("\n"),
    levels: both((s) => {
      const statuses = [["done", "Done"], ["missed", "Missed"], ["live", "Live now"], ["upcoming", "Coming up"]].map(([c, w]) => `<span class="ds-chip ds-chip--${c}">${w}</span>`).join("") + `<span class="ds-chip ds-chip--due">Due Friday</span>`;
      const level = (l) => `<div class="s-level"><span class="s-fill" style="background:var(--ds-level-${l});color:var(--ds-level-${l}-on)">${cap(l)} 3</span><span class="s-fill" style="background:var(--ds-level-${l}-tint);color:var(--ds-level-${l}-text)">${cap(l)}</span><b style="color:var(--ds-level-${l}-text)">${cap(l)}</b><span class="ds-muted">${contrast(s[`level-${l}-on`], s[`level-${l}`]).toFixed(1)}, ${contrast(s[`level-${l}-text`], s[`level-${l}-tint`]).toFixed(1)}, ${contrast(s[`level-${l}-text`], s.card).toFixed(1)}</span></div>`;
      return `<p class="ds-muted">Statuses (agreed)</p><div class="ds-row">${statuses}</div><p class="ds-muted">Activity questions (proposed)</p>${LEVELS.slice(0, 3).map(level).join("")}<p class="ds-muted">Practice (proposed)</p>${LEVELS.slice(3).map(level).join("")}`;
    }),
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
