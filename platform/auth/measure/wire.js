// How writing travels. Measured side by side: today's messages, and the format proposed for part 4.
//
// Proposed: a page of writing is a list that's only ever added to. Each send is ONE write holding everything since the last
// one, as one short string, so nothing is sent twice. A number is one character if it's from -16 to 15, two up to 527, and so
// on. Each point is how far it moved (half units), how the width changed, and how many milliseconds later it was.
const A = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
const V = Object.fromEntries([...A].map((c, i) => [c, i]));
const num = (n) => { let v = n < 0 ? -n * 2 - 1 : n * 2, s = ""; do { const d = v & 31; v >>>= 5; s += A[v ? d | 32 : d]; } while (v); return s; };

export function pack(pieces, { timing = true } = {}) { // pieces: what between() gives
  let last = 0;
  return pieces.map(({ n, s, from, to, ended }) => {
    let [x, y, q, t] = from ? s.pts.slice(4 * from - 4, 4 * from) : [0, 0, 20, last], out = num(n) + num(from) + num(to - from) + (ended ? "." : "~") + (from ? "" : `${s.c}${num(s.w)}`);
    if (timing && !from) out += num(s.pts[3] - (last || s.pts[3])); // the wait since the last stroke in this send
    for (let i = from; i < to; i++) {
      const [X, Y, Q, T] = s.pts.slice(4 * i, 4 * i + 4);
      out += num(Math.round((X - x) * 2)) + num(Math.round((Y - y) * 2)) + num(Q - q) + (timing ? num(i || from ? T - t : 0) : "");
      [x, y, q, t] = [X, Y, Q, T];
    }
    last = t;
    return out;
  }).join("");
}
// a check that nothing is lost: -> [{ n, from, ended, c, w, pts: [x, y, q, ms after the one before] }]
export function unpack(text, sofar = {}) {
  let i = 0; const out = [];
  const get = () => { let v = 0, k = 0, d; do { d = V[text[i++]]; v |= (d & 31) << k; k += 5; } while (d & 32); return v & 1 ? -((v + 1) >> 1) : v >> 1; };
  while (i < text.length) {
    const n = get(), from = get(), count = get(), ended = text[i++] === ".", s = (sofar[n] = sofar[n] || { pts: [] });
    if (!from) { s.c = text.slice(i, i + 7); i += 7; s.w = get(); s.wait = get(); }
    let [x, y, q] = from ? s.pts.slice(4 * from - 4, 4 * from - 1) : [0, 0, 20];
    for (let k = 0; k < count; k++) { x += get() / 2; y += get() / 2; q += get(); s.pts.push(x, y, q, get()); }
    out.push({ n, from, ended, s });
  }
  return out;
}
