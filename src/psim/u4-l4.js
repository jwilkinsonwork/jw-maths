// U4-L4: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  // Gold 3: integers with < and with ≤ between the same two numbers
  S["gold-2"] = (v) => { const r = P.rng(v), a = P.int(r, -5, 5), k = P.int(r, 1, 4);
    return { q: `How many integers satisfy ${NEG4(a)} < x < ${NEG4(a + k)}? How many satisfy ${NEG4(a)} ≤ x ≤ ${NEG4(a + k)}?`, a: `${k - 1}; ${k + 1}`, parts: [P.num(k - 1, "With <"), P.num(k + 1, "With ≤")], hint: "< leaves out both end numbers; ≤ includes them both. List them." }; };
  // Gold 5: lattice points inside, or on the edges of, an n by n square
  S["gold-4"] = (v) => { const r = P.rng(v), n = P.int(r, 3, 9), ins = r() < 0.5;
    return { q: `How many lattice points are ${ins ? "inside" : "on the edges of"} the square with vertices (0, 0), (${n}, 0), (${n}, ${n}) and (0, ${n})${ins ? ", not on its edges" : ""}?`, a: String(ins ? (n - 1) * (n - 1) : 4 * n), parts: [P.num(ins ? (n - 1) * (n - 1) : 4 * n, "How many")],
      hint: ins ? `Inside, x and y can each be 1 to ${n - 1}.` : `All: ${n + 1} × ${n + 1}. Take away the ones inside.` }; };
  return S;
})();
