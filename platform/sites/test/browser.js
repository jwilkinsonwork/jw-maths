// What the browser tests share: a built site, and a page that fails the test if it asks another server for anything.
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { serve } from "../scripts/serve.js";

const { chromium } = createRequire(import.meta.url)("playwright");
export const built = (accounts) => fileURLToPath(new URL(`../build/${accounts}`, import.meta.url));

/** accounts: which build, or a folder with one in it */
export async function open(accounts, options = {}) {
  const site = await serve(accounts.includes("/") ? accounts : built(accounts), options), browser = await chromium.launch(), allowed = [site.url, ...(options.allowed ?? [])];
  return {
    url: site.url, browser,
    /** settings: what's in this browser's storage. at: the clock. moves: they haven't asked for less movement. -> the page, with .outside (requests to anyone else) and .problems (errors on the page) */
    async page(path = "/staff/", { width = 1280, height = 900, settings = {}, at, zone = "Europe/London", moves = false } = {}) {
      const context = await browser.newContext({ viewport: { width, height }, timezoneId: zone, reducedMotion: moves ? "no-preference" : "reduce" });
      await context.addInitScript((all) => { if (!sessionStorage.getItem("set")) { sessionStorage.setItem("set", "1"); for (const [k, v] of Object.entries(all)) localStorage.setItem(k, v); } }, settings);
      const page = await context.newPage();
      page.outside = []; page.problems = [];
      page.on("request", (r) => { if (!/^(data|blob):/.test(r.url()) && !allowed.some((a) => r.url().startsWith(`${a}/`))) page.outside.push(r.url()); });
      page.on("pageerror", (e) => page.problems.push(String(e)));
      page.on("console", (m) => { if (m.type() === "error") page.problems.push(m.text()); }); // a request the page's own rules stopped says so here
      if (at) await page.clock.install({ time: new Date(at) });
      await page.goto(site.url + path);
      return page;
    },
    async stop() { await browser.close(); await site.stop(); },
  };
}
export const clean = (page) => { assert.deepEqual(page.outside, [], "asked another server"); assert.deepEqual(page.problems, [], "errors on the page"); };

export async function signIn(page, name) {
  await page.getByRole("button", { name }).click();
  await page.getByRole("heading", { level: 1, name: /^Good / }).waitFor();
  await page.locator(".ds-loading").first().waitFor({ state: "detached" });
}

/** Every piece of text you can see, with its contrast against what's behind it, below 4.5:1 (3:1 if it's large) */
export const tooFaint = (page) => page.evaluate(() => {
  const parse = (c) => { const m = /^rgba?\(([\d.]+), ([\d.]+), ([\d.]+)(?:, ([\d.]+))?\)$/.exec(c); return m && { rgb: m.slice(1, 4).map(Number), a: m[4] === undefined ? 1 : Number(m[4]) }; };
  const light = (rgb) => { const [r, g, b] = rgb.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const behind = (el) => { for (let e = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c?.a === 1) return c.rgb; if (c && c.a > 0) throw new Error("a see-through background"); } return [255, 255, 255]; };
  const found = [], walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let checked = 0;
  while (walk.nextNode()) {
    const el = walk.currentNode.parentElement, words = walk.currentNode.data.trim();
    if (!words || !el.checkVisibility({ visibilityProperty: true }) || el.closest(".ds-sr, .ds-skip, script, style")) continue;
    const s = getComputedStyle(el), a = light(parse(s.color).rgb), b = light(behind(el)), ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05), px = parseFloat(s.fontSize), large = px >= 24 || (px >= 18.66 && s.fontWeight >= 700);
    checked++;
    if (ratio < (large ? 3 : 4.5)) found.push(`${words}: ${ratio.toFixed(2)}`);
  }
  return { checked, found };
});

/** Anything wider than the window, or words cut off by the box they're in (a reply's first line is meant to be: it opens) */
export const spills = (page) => page.evaluate(() => {
  const out = [], wide = document.documentElement.clientWidth;
  if (document.documentElement.scrollWidth > wide) out.push(`the page is ${document.documentElement.scrollWidth} wide in a ${wide} window`);
  for (const el of document.querySelectorAll("#page *")) {
    if (!el.checkVisibility() || el.closest(".ds-sr, .ds-skip, svg")) continue;
    const r = el.getBoundingClientRect();
    if (r.right > wide + 1 || r.left < -1) out.push(`${el.tagName} ${el.className} goes past the edge`);
    if (el.matches("a, button, b, h1, h2, h3, span, p") && el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).display !== "inline" && !el.closest(".site-reply[aria-expanded=false]")) out.push(`${el.tagName} "${el.textContent.slice(0, 40)}" is cut off`);
  }
  return out;
});
