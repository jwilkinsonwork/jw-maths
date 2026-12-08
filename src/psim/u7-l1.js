// U7-L1: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  S["gold-1"] = (v) => { const r = P.rng(v), [what, per, n] = P.pick(r, [["A year at a gym", "monthly charge", 12], ["A year of phone contract", "monthly charge", 12], ["A 10-week swimming course", "weekly charge", 10], ["A 6-month music course", "monthly charge", 6], ["A year of streaming", "monthly charge", 12]]);
    const m = P.int(r, 5, 25), j = P.int(r, 2, 9) * 5, tot = m * n + j;
    return { q: `${what} costs £${tot}, including a £${j} joining fee. What is the ${per}?`, a: `${tot} − ${j} = ${tot - j}, and ${tot - j} ÷ ${n} = £${m}`,
      parts: [P.num(m, per[0].toUpperCase() + per.slice(1) + " (£)")], hint: "Take off the one-off fee first, then share what's left between the months (or weeks)." }; };
  S["gold-2"] = (v) => { const r = P.rng(v); let a, b, c; do { a = P.int(r, 2, 6); c = P.int(r, a + 1, 9); b = (c - a) * P.int(r, 2, 8); } while (b > 60);
    const meet = b / (c - a), x = P.pick(r, [meet - P.int(r, 1, meet - 1 || 1), meet + P.int(r, 1, 5)]), y1 = a * x + b, y2 = c * x, hi = y1 > y2 ? 0 : 1;
    return { q: `Two lines are y = ${a}x + ${b} and y = ${c}x. Which is higher when x = ${x}? At what value of x do they meet?`,
      a: `${hi ? `y = ${c}x` : `y = ${a}x + ${b}`} (${hi ? y2 : y1}, against ${hi ? y1 : y2}). They meet at x = ${meet}`,
      parts: [P.choice([`y = ${a}x + ${b}`, `y = ${c}x`], hi, `Higher when x = ${x}`), P.num(meet, "They meet at x =")], hint: `Put x = ${x} into both. To find where they meet, set ${a}x + ${b} = ${c}x.` }; };
  S["gold-3"] = (v) => { const r = P.rng(v), [what, u, verb, per] = P.pick(r, [["A candle", "cm", "burns", "an hour"], ["A tank holds", "litres", "drains", "a minute"], ["A phone battery is at", "%", "loses", "an hour"], ["A pile of sand is", "kg", "is used up at", "a day"]]);
    const rate = P.int(r, 2, 9), t = P.int(r, 3, 15), h = rate * t;
    return { q: what === "A candle" ? `A candle is ${h} cm tall and burns ${rate} cm an hour. When does it burn out?` : what === "A tank holds" ? `A tank holds ${h} litres and drains at ${rate} litres a minute. When is it empty?` : what === "A phone battery is at" ? `A phone battery is at ${h}% and loses ${rate}% an hour. When is it flat?` : `A pile of sand is ${h} kg and ${rate} kg is used each day. When is it used up?`,
      a: `${h} ÷ ${rate} = ${t} ${what === "A tank holds" ? "minutes" : what === "A pile of sand is" ? "days" : "hours"}`, parts: [P.num(t, what === "A tank holds" ? "Minutes" : what === "A pile of sand is" ? "Days" : "Hours")], hint: "How many lots of the rate fit into the starting amount?" }; };
  return S; })();
