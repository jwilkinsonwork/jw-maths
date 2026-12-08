// U7-L3: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  S["gold-2"] = (v) => { const r = P.rng(v), t1 = P.int(r, 2, 4), t2 = t1 + P.int(r, 1, 3), t3 = t2 + P.int(r, 2, 5), h = P.int(r, 4, 20) * 5, e = P.pick(r, [0, 0, P.int(r, 1, 6) * 5]);
    const avg = P.r(e / t3, 4), nice = Number.isInteger(e / t3 * 10);
    if (!nice) return S["gold-2"](v + 1000);
    return { q: `A tank graph goes (0, 0) → (${t1}, ${h}) → (${t2}, ${h}) → (${t3}, ${e}), in minutes and litres. What is the average rate for the whole ${t3} minutes?`,
      a: `Overall change ${e} − 0 = ${e} litres in ${t3} minutes: ${P.f(avg)} litres a minute${e ? "" : " (it starts and ends empty)"}`, parts: [P.num(avg, "Average rate (litres a minute)")], hint: "Average rate = overall change ÷ total time. Only the start and end matter." }; };
  const SC = [
    ["A bath is filled, someone gets in, then it is drained.", "Up; a sudden jump up; flat; down"],
    ["A kettle is filled from the tap, then boiled, then poured out.", "Up; flat; down"],
    ["A swimming pool is full. A diver jumps in and climbs out, then the pool is slowly drained.", "Flat; a sudden jump up; a sudden drop back; down slowly"],
    ["A sink fills, the tap is turned off, then the plug is pulled and it drains fast.", "Up; flat; down steeply"],
    ["A rain gauge collects rain in a shower, then nothing for an hour, then in a heavy storm.", "Up; flat; up more steeply"],
    ["A fish tank is half emptied for cleaning, then refilled to the top.", "Down; up"],
    ["A water tower is filled slowly overnight, then used quickly in the morning.", "Up slowly; down steeply"],
    ["A bucket under a leaking tap fills steadily, then is emptied in one go.", "Up steadily; a sudden drop to 0"],
    ["A paddling pool is filled with a hose, then a dog jumps in and straight back out.", "Up; a sudden jump up; a sudden drop back"],
    ["A water butt fills in the rain until it is full, stays full, then is used to water plants.", "Up; flat; down"],
  ];
  const WR = ["Up; flat; down", "Up; a sudden jump up; flat; down", "Flat; a sudden jump up; a sudden drop back; down slowly", "Up; flat; down steeply", "Up; flat; up more steeply", "Down; up", "Up slowly; down steeply", "Down; flat; up", "Up; down; up", "Up steadily; a sudden drop to 0", "Up; a sudden jump up; a sudden drop back"];
  S["gold-3"] = (v) => { const r = P.rng(v), [s, g] = SC[v % SC.length], opts = P.shuffle(r, [g, ...P.shuffle(r, WR.filter((w) => w !== g)).slice(0, 3)]);
    return { q: `${s} Sketch the graph of the water level against time. Which list describes the sections of your graph, in order?`, a: g,
      parts: [P.choice(opts, g, "The sections")], hint: "Take each event in turn: is the level going up, staying the same, or going down? Is it sudden?" }; };
  S["gold-4"] = (v) => { const r = P.rng(v), a = P.int(r, 2, 9), t1 = P.int(r, 2, 8), b = P.int(r, 1, 9), t2 = P.int(r, 2, 8), [u, per] = P.pick(r, [["cm", "an hour"], ["°C", "a minute"], ["litres", "a minute"], ["m", "a second"]]), up = r() < 0.5;
    const c = up ? -a * t1 + b * t2 : a * t1 - b * t2, s1 = up ? -a : a, s2 = up ? b : -b;
    return { q: `A rate of ${s1 > 0 ? "+" : "−"}${Math.abs(s1)} ${u} ${per} for ${t1} ${per.split(" ")[1]}s, then ${s2 > 0 ? "+" : "−"}${Math.abs(s2)} ${u} ${per} for ${t2} ${per.split(" ")[1]}s. What is the overall change?`,
      a: `${s1 * t1 > 0 ? "+" : "−"}${Math.abs(s1 * t1)} ${s2 * t2 > 0 ? "+" : "−"} ${Math.abs(s2 * t2)} = ${c < 0 ? "−" : ""}${Math.abs(c)} ${u}`, parts: [P.num(c, `Overall change (${u})`)], hint: "Find the change in each part (rate × time), then add them. A negative rate gives a negative change." }; };
  return S; })();
