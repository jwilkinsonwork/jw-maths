// U5-L5: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  S["gold-2"] = (v) => { const r = P.rng(v), d = [P.int(r, 1, 9), P.pick(r, [0, 0, P.int(r, 1, 9)]), P.int(r, 1, 9)];
    const rng = P.shuffle(r, [[1, "between 1 and 10"], [10, "between 10 and 100"], [100, "between 100 and 1000"], [0.1, "between 0.1 and 1"], [0.01, "between 0.01 and 0.1"], [0.001, "between 0.001 and 0.01"]]).slice(0, 2);
    const val = (e) => P.r((d[0] + d[1] / 10 + d[2] / 100) * e, 8);
    return { q: `Two numbers have ${d.join(", ")} as their significant figures, in that order. One is ${rng[0][1]}; the other is ${rng[1][1]}. Write them both.`,
      a: `${P.f(val(rng[0][0]))} and ${P.f(val(rng[1][0]))}`, parts: [P.num(val(rng[0][0]), rng[0][1][0].toUpperCase() + rng[0][1].slice(1)), P.num(val(rng[1][0]), rng[1][1][0].toUpperCase() + rng[1][1].slice(1))],
      hint: "Keep the digits in the same order. Use zeros as placeholders to put the first significant figure in the right column." }; };
  S["gold-3"] = (v) => { const r = P.rng(v), a = P.int(r, 1, 9), b = P.int(r, 1, 9), c = P.int(r, 1, 9);
    const kinds = [[`${a}0${b}`, 2], [`${a}.0${b}`, 2], [`0.${a}0${b}`, 2], [`${a}${b}0${c}`, 3], [`${a}.${b}0${c}`, 3]], [good, pos] = P.pick(r, kinds);
    const bad = P.shuffle(r, [`0.0${a}${b}`, `0.00${b}${c}`, `0.${a}${c}`, `0.0${c}`]).slice(0, 3), opts = P.shuffle(r, [good, ...bad]);
    return { q: `Lily says 'Zeros are never significant.' Which of these numbers has a zero that is a significant figure? ${opts.join(", ")}. Which significant figure is that zero?`,
      a: `${good}: the 0 is the ${["", "1st", "2nd", "3rd", "4th"][pos]} significant figure, because it comes after the first non-zero digit and before another one. Zeros before the first non-zero digit are not significant.`,
      parts: [P.choice(opts, good, "This number"), P.num(pos, "The zero is significant figure number")], hint: "Zeros at the front (like in 0.03) only hold place value. A zero between two non-zero digits is significant." }; };
  return S; })();
