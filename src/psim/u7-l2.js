// U7-L2: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  const CTX = [["water in a tank", "litres", "minutes", "the amount of water in the tank at the start"], ["money in a savings jar", "£", "weeks", "the money in the jar at the start"], ["height of a plant", "cm", "weeks", "the height of the plant when the measuring started"], ["temperature of an oven", "°C", "minutes", "the temperature of the oven at the start"], ["fuel in a car", "litres", "hours", "the fuel in the car at the start"]];
  S["bronze-2"] = (v) => { const r = P.rng(v), [what, u, t, mean] = P.pick(r, CTX), y0 = P.int(r, 2, 30) * (u === "°C" ? 5 : 1), k = P.int(r, 2, 6), x1 = P.int(r, 2, 8), up = what !== "fuel in a car";
    const y1 = up ? y0 + k * x1 : Math.max(0, y0 + 40 - k * x1);
    const Y0 = up ? y0 : y0 + 40;
    return { q: `A graph shows the ${what} (${u}) against time (${t}). It is a straight line through (0, ${Y0}) and (${x1}, ${y1}). What is the y-intercept, and what does it mean?`,
      a: `(0, ${Y0}): ${mean} was ${u === "£" ? "£" + Y0 : Y0 + " " + u}`, parts: [P.num(Y0, "y-intercept"), P.choice([mean[0].toUpperCase() + mean.slice(1), `How much it changes each ${t.slice(0, -1)}`, `How long it takes to finish`], 0, "It means")], hint: "The y-intercept is where the line crosses the y-axis, when time is 0." }; };
  S["gold-4"] = (v) => { const r = P.rng(v), y = P.int(r, 2, 9) * 10, x = P.int(r, 6, 20), [ctx, u] = P.pick(r, [["a tank of water", "litres"], ["a car's fuel", "litres"], ["a phone's battery", "%"], ["a bag of rice", "kg"]]);
    return { q: `Sketch a graph with a y-intercept of ${y}, a flat section and an x-intercept at ${x}. Tell a story about ${ctx} that fits it.`, a: `e.g. ${ctx} starts at ${y} ${u}, stays the same for a while, then goes down steadily to 0 at ${x}`,
      ms: [`Starts at (0, ${y}) on the y-axis`, "A flat (horizontal) section", `Reaches 0 at x = ${x}`, "A story that matches each section in order"], hint: "A flat section means nothing changes for that time. Reaching the x-axis means the amount is 0." }; };
  return S; })();
