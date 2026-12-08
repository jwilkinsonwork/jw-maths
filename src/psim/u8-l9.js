// U8-L9: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  S["gold-1"] = (v) => { const r = P.rng(v), x = P.int(r, 2, 6), y = P.int(r, 2, 9) * x;
    return { q: `You only know that x = ${x} goes with y = ${y}. Could it be direct proportion? Could it be inverse proportion? Can you tell which from this one pair?`, a: `Both are possible: y = ${y / x}x or xy = ${x * y}. One pair isn't enough: you need two pairs to tell.`,
      parts: [P.yn(true, "Could be direct?"), P.yn(true, "Could be inverse?"), P.yn(false, "Can you tell which?")], hint: "Find a direct rule and an inverse rule that both fit the pair." }; };
  S["gold-2"] = P.bank([
    { q: "A recipe for 4 takes 1 hour to cook. How long does it take for 8 people?", a: "Trap: about the same time. Cooking time isn't proportional to the number of people.", parts: [P.choice(["2 hours", "30 minutes", "About 1 hour: it isn't proportional"], 2, "Answer")] },
    { q: "One washing machine takes 1 hour to wash a load. How long do 3 machines take to wash 3 loads at the same time?", a: "1 hour: they run at the same time.", parts: [P.num(1, "Hours")] },
    { q: "A singer takes 3 minutes to sing a song. How long do 4 singers take to sing it together?", a: "3 minutes: it isn't inverse proportion.", parts: [P.num(3, "Minutes")] },
    { q: "It takes 10 minutes to boil 1 egg. How long to boil 5 eggs in the same pan?", a: "About 10 minutes: they boil together.", parts: [P.num(10, "Minutes")] },
    { q: "A 1 kg cake bakes in 40 minutes. Is a 2 kg cake's baking time exactly 80 minutes? Explain.", a: "No: baking time isn't directly proportional to the mass.", parts: [P.yn(false, "Exactly 80 minutes?")] },
    { q: "2 people take 6 hours to paint a fence. How long do 3 people take, working at the same rate?", a: "4 hours: this one is inverse proportion (12 person-hours).", parts: [P.num(4, "Hours")] },
    { q: "A train journey takes 2 hours. How long does it take if 3 friends travel together?", a: "2 hours: the number of people doesn't change the time.", parts: [P.num(2, "Hours")] },
    { q: "6 pencils cost £1.50. How much do 10 pencils cost?", a: "£2.50: this one is direct proportion.", parts: [P.num(2.5, "£")] },
  ]);
  S["gold-3"] = (v) => { const r = P.rng(v), k = P.pick(r, [24, 36, 48, 60, 72, 30, 40]), x0 = P.pick(r, [2, 3, 4, 6].filter((d) => k % d === 0)), xs = P.shuffle(r, [1, 2, 3, 4, 5, 6, 8, 10, 12].filter((d) => k % d === 0 && d !== x0)).slice(0, 3).sort((a, b) => a - b);
    return { q: `In an inverse proportion, y = ${k / x0} when x = ${x0}. Find y when x = ${xs.join(", when x = ")}. Then write one more pair of your own.`, a: `x × y = ${k}: ${xs.map((x) => `(${x}, ${k / x})`).join(", ")}`, parts: xs.map((x) => P.num(k / x, `y when x = ${x}`)), hint: `x × y = ${x0} × ${k / x0} = ${k} for every pair.` }; };
  S["silver-0"] = (v) => { const r = P.rng(v), k = P.pick(r, [2, 3, 4, 5, 1.5, 2.5, 6, 8]), xs = P.shuffle(r, [1, 2, 4, 5, 6, 10]).slice(0, 3).sort((a, b) => a - b);
    return { q: `A table shows direct proportion: ${xs.map((x) => `x = ${x}, y = ${P.f(k * x)}`).join("; ")}. What is the constant?`, a: `y ÷ x = ${P.f(k)}`, parts: [P.num(k, "Constant")], hint: "In direct proportion, y ÷ x is always the same." }; };
  S["silver-1"] = (v) => { const r = P.rng(v), k = P.pick(r, [24, 36, 40, 60, 48, 30, 72, 100]), xs = [1, 2, 4, 5, 6, 8, 10].filter((d) => k % d === 0), pick = P.shuffle(r, xs).slice(0, 3).sort((a, b) => a - b);
    return { q: `A table shows inverse proportion: ${pick.map((x) => `x = ${x}, y = ${k / x}`).join("; ")}. What is the constant?`, a: `x × y = ${k}`, parts: [P.num(k, "Constant")], hint: "In inverse proportion, x × y is always the same." }; };
  const SIT = [["the time to read a book and the reading speed", 1], ["the number of pages read and the time spent reading, at a steady speed", 0], ["the number of builders and the time to finish a job", 1], ["the length of a run and the time taken, at a steady speed", 0],
    ["the number of people sharing £60 equally and each share", 1], ["the number of litres of petrol and the cost", 0], ["the speed of a runner and the time to run 5 km", 1], ["the number of hours a light is on and the electricity used", 0]];
  S["silver-4"] = (v) => { const [s, k] = SIT[v % SIT.length]; return { q: `${s[0].toUpperCase() + s.slice(1)}: direct or inverse proportion?`, a: ["Direct", "Inverse"][k], parts: [P.choice(["Direct", "Inverse"], k, "It is")], hint: "If one doubles, does the other double or halve?" }; };
  return S; })();
