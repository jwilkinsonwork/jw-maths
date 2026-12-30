// Colour sums: contrast (WCAG 2), how different two colours look (CIEDE2000), and how they look to someone
// who is colour-blind (Machado, Oliveira and Fernandes 2009, the full effect).
const lin = (c) => (c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
const rad = (d) => (d * Math.PI) / 180;

/** "#RRGGBB" or "rgb(r g b / a)" to [r, g, b, a]. */
export function parse(colour) {
  const hex = /^#([0-9a-f]{6})$/i.exec(colour.trim());
  if (hex) return [0, 2, 4].map((i) => parseInt(hex[1].slice(i, i + 2), 16)).concat(1);
  const m = /^rgb\((\d+) (\d+) (\d+) \/ ([\d.]+)\)$/.exec(colour.trim());
  if (!m) throw new Error(`Can't read this colour: ${colour}`);
  return m.slice(1).map(Number);
}

/** What you see when a see-through colour lies on a solid one. */
export const over = (top, under) => { const a = parse2(top), b = parse2(under); return [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3])).concat(1); };
const parse2 = (c) => (Array.isArray(c) ? c : parse(c));

const light = (c) => { const [r, g, b] = parse2(c).map(lin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export function contrast(a, b) {
  const [x, y] = [light(a), light(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

/** A reading overlay on a colour: it darkens a light page (multiply) and lightens a dark one (screen). */
export const overlaid = (c, tint, dark) => { const t = parse2(tint); return parse2(c).slice(0, 3).map((v, i) => (dark ? 255 - ((255 - v) * (255 - t[i])) / 255 : (v * t[i]) / 255)).concat(1); };

const EYES = {
  deuteranopia: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
  protanopia: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
};
function lab(c, eyes) {
  let v = parse2(c).slice(0, 3).map(lin);
  if (eyes) v = EYES[eyes].map((row) => Math.min(1, Math.max(0, row.reduce((s, k, i) => s + k * v[i], 0))));
  const [r, g, b] = v, f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const x = f((0.4124564 * r + 0.3575761 * g + 0.1804375 * b) / 0.95047), y = f(0.2126729 * r + 0.7151522 * g + 0.072175 * b), z = f((0.0193339 * r + 0.119192 * g + 0.9503041 * b) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}

/** How different two colours look: about 2 is only just noticeable, 10 or more is plainly different. */
export function difference(p, q, eyes) {
  const [L1, a1, b1] = lab(p, eyes), [L2, a2, b2] = lab(q, eyes);
  const mean = (Math.hypot(a1, b1) + Math.hypot(a2, b2)) / 2, G = 0.5 * (1 - Math.sqrt(mean ** 7 / (mean ** 7 + 25 ** 7)));
  const A1 = a1 * (1 + G), A2 = a2 * (1 + G), C1 = Math.hypot(A1, b1), C2 = Math.hypot(A2, b2);
  const hue = (a, b) => (a || b ? ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360 : 0), h1 = hue(A1, b1), h2 = hue(A2, b2);
  const dh = C1 * C2 ? ((((h2 - h1 + 180) % 360) + 360) % 360) - 180 : 0, dH = 2 * Math.sqrt(C1 * C2) * Math.sin(rad(dh / 2));
  const Lm = (L1 + L2) / 2, Cm = (C1 + C2) / 2, hm = !(C1 * C2) ? h1 + h2 : Math.abs(h1 - h2) <= 180 ? (h1 + h2) / 2 : (h1 + h2 + (h1 + h2 < 360 ? 360 : -360)) / 2;
  const T = 1 - 0.17 * Math.cos(rad(hm - 30)) + 0.24 * Math.cos(rad(2 * hm)) + 0.32 * Math.cos(rad(3 * hm + 6)) - 0.2 * Math.cos(rad(4 * hm - 63));
  const Rt = -Math.sin(rad(60 * Math.exp(-(((hm - 275) / 25) ** 2)))) * 2 * Math.sqrt(Cm ** 7 / (Cm ** 7 + 25 ** 7));
  const l = (L2 - L1) / (1 + (0.015 * (Lm - 50) ** 2) / Math.sqrt(20 + (Lm - 50) ** 2)), c = (C2 - C1) / (1 + 0.045 * Cm), h = dH / (1 + 0.015 * Cm * T);
  return Math.sqrt(l * l + c * c + h * h + Rt * c * h);
}
