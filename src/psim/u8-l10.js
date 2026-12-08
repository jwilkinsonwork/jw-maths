// U8-L10: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  // four cards: two direct, one inverse, one neither, in a shuffled order
  const CARDS = (r) => { const a = P.int(r, 2, 9); let b; do { b = P.int(r, 2, 9); } while (b === a); const k = P.pick(r, [6, 8, 12, 20, 24]), c = P.int(r, 1, 9);
    const list = P.shuffle(r, [{ e: `y = ${a * b}x`, t: "d", k: a * b }, { e: `y = ${b}x`, t: "d", k: b }, { e: `y = ${k}/x`, t: "i", k }, { e: `y = x + ${c}`, t: "n", c }]);
    list.forEach((x, i) => (x.n = "ABCD"[i])); return { list, a, b, s: list.map((x) => `${x.n}: ${x.e}`).join("; ") }; };
  S["gold-0"] = (v) => { const r = P.rng(v), c = CARDS(r), inv = c.list.find((x) => x.t === "i");
    return { q: `Cards: ${c.s}. Which card's graph never touches the axes?`, a: `${inv.n}: ${inv.e} is inverse proportion`, parts: [P.choice(["A", "B", "C", "D"], inv.n, "Card")], hint: "Which one is inverse proportion?" }; };
  S["gold-2"] = (v) => { const r = P.rng(v), c = CARDS(r), d = c.list.filter((x) => x.t === "d").sort((x, y) => y.k - x.k);
    return { q: `Cards: ${c.s}. Cards ${d[0].n} and ${d[1].n}: for the same x, how many times bigger is ${d[0].n}'s y?`, a: `${d[0].k} ÷ ${d[1].k} = ${d[0].k / d[1].k} times`, parts: [P.num(d[0].k / d[1].k, "Times bigger")], hint: "Compare the constants." }; };
  S["gold-4"] = (v) => { const r = P.rng(v), c = CARDS(r), n = c.list.find((x) => x.t === "n");
    return { q: `Cards: ${c.s}. Card ${n.n}: find y when x = 1 and when x = 2. Do these two points show it isn't direct proportion?`, a: `(1, ${1 + n.c}) and (2, ${2 + n.c}): x doubled but y didn't, so it isn't direct proportion`, parts: [P.num(1 + n.c, "y when x = 1"), P.num(2 + n.c, "y when x = 2"), P.yn(true, "Shows it isn't direct?")], hint: "In direct proportion, doubling x doubles y." }; };
  S["silver-0"] = (v) => { const r = P.rng(v), c = CARDS(r), n = c.list.find((x) => x.t === "n");
    return { q: `Cards: ${c.s}. Card ${n.n} shows neither direct nor inverse proportion. Why?`, a: "y ÷ x changes and x × y changes too", parts: [P.choice(["y ÷ x and x × y both change", "Its graph is curved", "It goes through (0, 0)", "y ÷ x stays the same"], 0, "Because")], hint: `Try x = 1 and x = 2 in ${n.e}. Work out y ÷ x and x × y.` }; };
  return S; })();
