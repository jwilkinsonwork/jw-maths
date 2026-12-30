// How each site is built. One site at a time (scripts/build.js runs all three), because each has its own address and its own
// rules about what it may load.
//   site: "staff", "student" or "company"
//   accounts: who can sign in, for the staff site (src/accounts/): "testing", "local" or "server". See README.md
import { existsSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { icon } from "../design/scripts/build.js";

const here = (p) => fileURLToPath(new URL(p, import.meta.url)), REPO = here("../../");
export const TOTEX = `${REPO}src/shared/totex.js`, PIECES = `${REPO}src/u11lib/mathfmt_u11.js`;

// The lessons' own maths code, read from src/ as the site is built. toTex is null until the lessons chat has made its file:
// then maths shows in the plain maths font, and a test fails (test/maths.test.js).
const lessonMaths = (totex) => ({
  name: "lesson-maths",
  resolveId: (id) => (id === "virtual:lesson-maths" ? "\0lesson-maths" : null),
  load: (id) => (id !== "\0lesson-maths" ? null
    : `import find from ${JSON.stringify(PIECES)};\nexport const pieces = find.pieces;\n${existsSync(totex) ? `import tex from ${JSON.stringify(totex)};\nexport const toTex = tex.toTex;` : "export const toTex = null;"}`),
});

// What's on the page until its code has arrived: the same as src/shared/Loading.jsx, so it carries on turning
const LOADING = `<main class="site-narrow"><div class="ds-loading" role="status">${icon("loader-circle")}<span class="ds-sr">Loading</span></div></main>`;

// A page may only load from our own site. Firebase's sign-in has to talk to Google, so a build that uses it may do that too.
const OURS = "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'self'"; // KaTeX places its symbols with style="…"
const ALSO = {
  testing: "",
  local: "; connect-src 'self' http://127.0.0.1:9099",
  server: "; script-src 'self' https://apis.google.com; connect-src 'self' https://identitytoolkit.googleapis.com https://securetoken.googleapis.com; frame-src 'self' https://ks-learn-dev.firebaseapp.com",
};
const LICENCES = { lucide: "icons/LICENSE", katex: "katex/LICENSE", lexend: "fonts/OFL-Lexend.txt", "atkinson-hyperlegible": "fonts/OFL-Atkinson-Hyperlegible.txt", "stix-two-text": "fonts/OFL-STIX-Two-Text.txt" };

// early.js puts the person's dark mode and text size on the page before anything is drawn, so it never flashes white. It has
// to run before the page's own code, so it's a plain script at the top. The licences go out with what they cover.
function pageHead(base, accounts) {
  const early = readFileSync(here("src/shared/early.js")), file = `assets/early-${createHash("sha256").update(early).digest("hex").slice(0, 8)}.js`;
  return {
    name: "page-head", apply: "build",
    generateBundle() {
      this.emitFile({ type: "asset", fileName: file, source: early });
      for (const [name, path] of Object.entries(LICENCES)) this.emitFile({ type: "asset", fileName: `licences/${name}.txt`, source: readFileSync(here(`../design/${path}`)) });
      this.emitFile({ type: "asset", fileName: "licences/preact.txt", source: readFileSync(here("node_modules/preact/LICENSE")) });
    },
    transformIndexHtml: (html) => ({
      html: html.replace('<div id="page"></div>', `<div id="page">${LOADING}</div>`),
      tags: [
        { tag: "meta", attrs: { "http-equiv": "Content-Security-Policy", content: OURS + ALSO[accounts] }, injectTo: "head-prepend" },
        { tag: "script", attrs: { src: base + file }, injectTo: "head-prepend" },
      ],
    }),
  };
}

export function siteConfig(site, { accounts = "testing", outDir = here(`build/${accounts}/${site}`), totex = TOTEX } = {}) {
  const base = `/${site}/`;
  return {
    configFile: false, root: here(site), base, publicDir: false, logLevel: "warn",
    resolve: { alias: { "#accounts": here(`src/accounts/${accounts}.js`), "#design": here("../design") } },
    oxc: { jsx: { runtime: "automatic", importSource: "preact" } },
    plugins: [lessonMaths(totex), pageHead(base, accounts)],
    // design.css is already minified, and has to stay as it was tested. No file is folded into another
    build: { outDir, emptyOutDir: true, assetsInlineLimit: 0, cssMinify: false, target: "es2022", modulePreload: { polyfill: false } },
  };
}
