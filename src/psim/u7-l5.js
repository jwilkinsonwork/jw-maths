// U7-L5: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  const pair = (r) => { const t = P.int(r, 2, 4), w = P.int(r, 3, 6), c = P.int(r, w + 4, 25); return { t, w, c }; };
  S["bronze-2"] = (v) => { const r = P.rng(v), { t, c } = pair(r), who = P.pick(r, ["cyclist", "rider", "rower"]);
    return { q: `A ${who}'s distance–time graph is a straight line from (0, 0) to (${t}, ${c * t}), in hours and km. What is the ${who}'s speed?`, a: `${c * t} ÷ ${t} = ${c} km/h`, parts: [P.num(c, "Speed (km/h)")], hint: "Speed = distance ÷ time." }; };
  S["bronze-3"] = (v) => { const r = P.rng(v), { t, w } = pair(r), who = P.pick(r, ["walker", "hiker", "jogger"]);
    return { q: `A ${who}'s distance–time graph is a straight line from (0, 0) to (${t}, ${w * t}), in hours and km. What is the ${who}'s speed?`, a: `${w * t} ÷ ${t} = ${w} km/h`, parts: [P.num(w, "Speed (km/h)")], hint: "Speed = distance ÷ time." }; };
  S["silver-2"] = (v) => { const r = P.rng(v), { t, w, c } = pair(r);
    return { q: `A cyclist's line goes from (0, 0) to (${t}, ${c * t}) and a walker's line goes from (0, 0) to (${t}, ${w * t}), in hours and km. How much faster is the cyclist than the walker?`, a: `${c} − ${w} = ${c - w} km/h`, parts: [P.num(c - w, "Faster by (km/h)")], hint: "Find each speed first, then subtract." }; };
  S["gold-1"] = (v) => { const r = P.rng(v); let w, c, h; do { w = P.int(r, 3, 6); c = P.int(r, w + 2, 20); h = P.pick(r, [0.5, 1, 1, 1.5, 2]); } while (!Number.isInteger(w * h * 60 / (c - w)));
    const mins = w * h * 60 / (c - w), lead = w * h;
    return { q: `A walker at ${w} km/h sets off ${h === 1 ? "1 hour" : h + " hours"} before a cyclist at ${c} km/h on the same route. Sketch both lines. How many minutes after the cyclist sets off does the cyclist catch up?`,
      a: `The walker is ${P.f(lead)} km ahead. The gap closes at ${c} − ${w} = ${c - w} km/h: ${P.f(lead)} ÷ ${c - w} hours = ${mins} minutes`, parts: [P.num(mins, "Minutes")], hint: "How far ahead is the walker when the cyclist starts? The gap shrinks by the difference in speeds each hour." }; };
  S["gold-3"] = P.mix((v) => { const r = P.rng(v), [d, what] = P.pick(r, [[150, "the Sun"], [228, "Mars at its average distance"], [108, "Venus at its average distance"], [60, "a planet 60 million km away"], [90, "a comet 90 million km away"]]), t = d * 1e6 / 3e5;
    return { q: `Light travels at 300 000 km per second. How long does it take to travel ${d} million km from ${what}? Give your answer in seconds.`, a: `${P.f(d * 1e6)} ÷ 300 000 = ${P.f(t)} seconds (about ${Math.round(t / 60)} minutes)`, parts: [P.num(t, "Seconds")], hint: "Write the distance in full, then divide by the speed. Cancel the zeros first." }; },
    (v) => { const r = P.rng(v), d = P.int(r, 2, 9) * 340, t = d / 340;
      return { q: `Sound travels at 340 metres per second. You hear thunder ${P.f(d)} m away. How many seconds after the flash do you hear it?`, a: `${P.f(d)} ÷ 340 = ${t} seconds`, parts: [P.num(t, "Seconds")], hint: "Time = distance ÷ speed." }; });
  return S; })();
