// U4-L1: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {}, nz = (r, a, b) => { let v; do v = P.int(r, a, b); while (v === 0); return v; };
  // Gold 1: the other two vertices of a square, on a given side of the one shown
  S["gold-0"] = (v) => { const r = P.rng(v), a = P.int(r, -5, 3), b = P.int(r, -5, 3), s = P.int(r, 2, 6), across = r() < 0.5, k = P.pick(r, [1, -1]);
    const A = [a, b], B = across ? [a + s, b] : [a, b + s], d = across ? [0, k * s] : [k * s, 0], C = [B[0] + d[0], B[1] + d[1]], D = [A[0] + d[0], A[1] + d[1]];
    const side = across ? (k > 0 ? "above" : "below") : k > 0 ? "to the right of" : "to the left of";
    return { q: `A square has vertices A${XY4(...A)} and B${XY4(...B)}. The rest of the square is ${side} AB. Find the other two vertices.`, a: `next to A: ${XY4(...D)}; next to B: ${XY4(...C)}`,
      parts: [PT4(...D, "Next to A"), PT4(...C, "Next to B")], hint: `AB is ${s} long, so go ${s} ${across ? (k > 0 ? "up" : "down") : k > 0 ? "right" : "left"} from A and from B.` }; };
  // Gold 2: the point that fits x + y = s and y = x + c
  S["gold-1"] = (v) => { const r = P.rng(v), x = P.int(r, -4, 6), c = nz(r, -5, 6), y = x + c, s = x + y;
    return { q: `Find the point where x + y = ${NEG4(s)} and y is ${c > 0 ? `${c} more` : `${-c} less`} than x.`, a: XY4(x, y), parts: [PT4(x, y)], hint: "Try a value of x, work out y from the second rule, then check the first. Adjust x until both fit." }; };
  // Gold 3: is a point on the line y = mx + c (described in words)?
  S["gold-2"] = (v) => { const r = P.rng(v), m = P.int(r, 2, 4), c = nz(r, -4, 5), f = (x) => m * x + c, px = nz(r, -5, 6), yes = r() < 0.5, py = yes ? f(px) : f(px) + nz(r, -3, 3);
    const rule = `y is ${Math.abs(c)} ${c > 0 ? "more" : "less"} than ${m === 2 ? "double" : `${m} times`} x`;
    return { q: `${XY4(1, f(1))} and ${XY4(2, f(2))} are on a line where ${rule}. Is ${XY4(px, py)} on it too?`, a: `${yes ? "Yes" : "No"}: when x = ${NEG4(px)}, y = ${NEG4(f(px))}`,
      parts: [P.num(f(px), `y when x = ${NEG4(px)}`), P.yn(yes, "On the line?")], hint: `Work out y for x = ${NEG4(px)} using the rule, then compare.` }; };
  return S;
})();
