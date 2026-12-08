// U8-L8: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  // situations: direct, inverse or neither
  const SIT = [["pages printed and the time the printer runs", 0], ["the number of workers and the time to build a wall", 1], ["the speed of a car and the time for a fixed journey", 1], ["the number of tickets bought and the total cost", 0],
    ["the number of people sharing a pizza and the amount each gets", 1], ["the distance driven and the fuel used", 0], ["a person's age and their height", 2], ["the number of taps filling a bath and the time it takes", 1],
    ["the hours worked and the pay, at a fixed hourly rate", 0], ["the temperature and the number of ice creams sold", 2], ["the width of a rectangle with area 24 cm² and its length", 1], ["the number of chocolate bars and their mass", 0]];
  S["silver-3"] = (v) => { const r = P.rng(v), [s, k] = SIT[v % SIT.length];
    return { q: `Is '${s}' direct proportion, inverse proportion or neither?`, a: ["Direct", "Inverse", "Neither"][k], parts: [P.choice(["Direct", "Inverse", "Neither"], k, "It is")], hint: "If one doubles, does the other double, halve, or neither?" }; };
  S["gold-1"] = (v) => { const r = P.rng(v), x = [1, 2, 3, 4], a = P.int(r, 20, 40), d = P.int(r, 3, 6), ys = x.map((xx) => a - d * xx), prods = x.map((xx, i) => xx * ys[i]);
    return { q: `x is ${x.join(", ")} and y is ${ys.join(", ")}. As x goes up, y goes down. Is it inverse proportion? Work out x × y for the first two pairs.`, a: `x × y = ${prods[0]}, ${prods[1]}…: not the same, so not inverse proportion. 'More of one, less of the other' isn't enough; the product must stay the same.`,
      parts: [P.num(prods[0], "First x × y"), P.num(prods[1], "Second x × y"), P.yn(false, "Inverse proportion?")], hint: "Inverse proportion needs x × y to be the same every time." }; };
  return S; })();
