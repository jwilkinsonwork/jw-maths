// Reads the colours out of tokens.css, for light and dark mode, with every var() followed to its value.
import { readFileSync } from "node:fs";

export const here = (file) => new URL(`../${file}`, import.meta.url);
export const read = (file) => readFileSync(here(file), "utf8");
export const plain = (css) => css.replace(/\/\*[\s\S]*?\*\//g, "");

const lines = (block) => Object.fromEntries([...block.matchAll(/(--ds-[\w-]+):\s*([^;]+);/g)].map((m) => [m[1].slice(5), m[2].trim()]));

/** { light, dark }: each token's own value, as written. */
export function written(css = read("tokens.css")) {
  const s = plain(css), light = lines(/:root \{([^}]*)\}/.exec(s)[1]), dark = lines(/html\.jw-dark \{([^}]*)\}/.exec(s)[1]);
  return { light, dark };
}

/** { light, dark }: every token, followed to its final value. */
export function values(css) {
  const { light, dark } = written(css);
  const follow = (set) => { const one = (v, n = 0) => { if (n > 9) throw new Error(`A token points at itself: ${v}`); return v.replace(/var\(--ds-([\w-]+)\)/g, (_, k) => { if (!(k in set)) throw new Error(`No token called --ds-${k}`); return one(set[k], n + 1); }); }; return Object.fromEntries(Object.entries(set).map(([k, v]) => [k, one(v)])); };
  return { light: follow(light), dark: follow({ ...light, ...dark }) };
}

/** The other dark mode's band, as written. */
export const otherBand = (css = read("tokens.css")) => /html\.jw-dark\.jw-dark-band \{ --ds-band: (#\w+); \}/.exec(plain(css))[1];
