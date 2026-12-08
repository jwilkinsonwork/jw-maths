// U11-L12: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  S["bronze-4"] = (v) => { const r = P.rng(v), [a, b, c] = P.shuffle(r, "PQRSTXYZABC".split("")).slice(0, 3), good = `∠${a}${b}${c}`;
    const opts = P.shuffle(r, [good, `∠${b}${a}${c}`, `∠${a}${c}${b}`, `∠${b}${c}${a}`]);
    return { q: `In triangle ${a}${b}${c}, which name is for the angle at ${b}? Write another name for it.`, a: `${good} (or ∠${c}${b}${a}): the middle letter is the vertex`, parts: [P.choice(opts, good, "Angle at " + b)], hint: "The middle letter is where the angle is." }; };
  S["gold-3"] = P.bank([
    { q: "Why is '∠A' not enough to name an angle when a diagonal is drawn from A?", a: "More than one angle meets at A, so you need three letters to say which.", parts: [P.choice(["More than one angle meets at A", "A is not a vertex", "Angles need two letters"], 0, "Because")] },
    { q: "In quadrilateral ABCD with diagonal AC, how many angles are there at A?", a: "3: ∠DAC, ∠CAB and the whole angle ∠DAB", parts: [P.num(3, "Angles at A")] },
    { q: "In triangle ABC, is '∠B' enough to name the angle at B? Why?", a: "Yes: only one angle meets at B.", parts: [P.yn(true, "Enough?")] },
    { q: "Pentagon ABCDE has diagonals AC and AD. Which angle is ∠CAD?", a: "The middle angle at A, between the two diagonals.", parts: [P.choice(["The middle angle at A", "The angle at C", "The angle at D"], 0, "∠CAD is")] },
    { q: "Write the three-letter name for the angle at B between sides AB and BC.", a: "∠ABC (or ∠CBA)", parts: [P.choice(["∠ABC", "∠BAC", "∠ACB"], 0, "Name")] },
    { q: "Why does the middle letter matter in ∠PQR?", a: "It is the vertex: the point where the angle is.", parts: [P.choice(["It is the vertex", "It is the longest side", "It is the biggest angle"], 0, "Because")] },
  ]);
  return S; })();
