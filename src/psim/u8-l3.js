// U8-L3: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  const CUR = [["£", "€", 1.2], ["£", "$", 1.25], ["£", "€", 1.15], ["£", "$", 1.3], ["€", "£", 0.85]];
  S["bronze-2"] = (v) => { const r = P.rng(v), dp = r() < 0.6, k = P.int(r, 2, 9), c = P.int(r, 2, 9) * (r() < 0.5 ? 1 : 5);
    return { q: `A straight-line graph goes through (0, ${dp ? 0 : c}) and (4, ${4 * k + (dp ? 0 : c)}). Does it show direct proportion? How can you tell?`, a: dp ? "Yes: it is a straight line through (0, 0)" : `No: it is straight but doesn't go through (0, 0); it starts at ${c}`, parts: [P.yn(dp, "Direct proportion?")], hint: "Direct proportion graphs are straight lines through the origin." }; };
  S["gold-0"] = (v) => { const r = P.rng(v), f = P.int(r, 2, 15), p = P.int(r, 5, 20);
    return { q: `Explain why a phone plan of £${f} a month plus ${p}p a minute is not a direct proportion. Sketch its graph: where does it cross the cost axis?`, a: `It is a straight line, but it starts at (0, ${f}): 0 minutes still costs £${f}`, parts: [P.num(f, "Crosses the cost axis at (£)"), P.yn(false, "Direct proportion?")], hint: "What does 0 minutes cost?" }; };
  S["gold-1"] = (v) => { const r = P.rng(v), [a, b, k] = P.pick(r, CUR), fee = P.int(r, 2, 5), x = P.int(r, 2, 9) * 10;
    return { q: `A graph converts ${a} to ${b} at ${a}1 = ${b}${k}. A bank charges ${b}${fee} to change money. What do you get for ${a}${x} now? Is it still direct proportion?`, a: `${x} × ${k} − ${fee} = ${b}${P.f(P.r(x * k - fee, 2))}. No: the line moves down ${fee}, so it no longer goes through (0, 0)`,
      parts: [P.num(P.r(x * k - fee, 2), `You get (${b})`), P.yn(false, "Still direct proportion?")], hint: "Convert first, then take off the charge." }; };
  S["gold-3"] = S["gold-3"] || ((v) => { const r = P.rng(v), n = P.pick(r, [12, 10, 20, 15, 18, 24]), cm = P.pick(r, [30, 25, 50, 40, 45, 60]), x = P.r(n * 2.54, 2), more = x > cm;
    return { q: `1 inch = 2.54 cm. Sketch an inch–cm graph. Is ${n} inches longer than ${cm} cm?`, a: `${n} × 2.54 = ${P.f(x)} cm: ${more ? "yes" : "no"}`, parts: [P.num(x, `${n} inches in cm`), P.yn(more, "Longer?")], hint: "Multiply the inches by 2.54." }; });
  S["gold-4"] = P.bank([
    { q: "Is the area of a circle directly proportional to its radius? Explain with a sketch.", a: "No: doubling the radius makes the area 4 times as big. The graph is a curve (area ∝ r²).", parts: [P.yn(false, "Directly proportional?")], ms: ["No", "Doubling r multiplies the area by 4 (a curve, not a straight line)"] },
    { q: "Is the perimeter of a square directly proportional to its side length? Explain.", a: "Yes: perimeter = 4 × side, a straight line through (0, 0).", parts: [P.yn(true, "Directly proportional?")] },
    { q: "Is the area of a square directly proportional to its side length? Explain.", a: "No: area = side², so doubling the side makes the area 4 times as big.", parts: [P.yn(false, "Directly proportional?")] },
    { q: "Is the circumference of a circle directly proportional to its diameter? Explain.", a: "Yes: C = π × d, a straight line through (0, 0).", parts: [P.yn(true, "Directly proportional?")] },
    { q: "Is the volume of a cube directly proportional to its edge length? Explain.", a: "No: volume = edge³, so doubling the edge makes it 8 times as big.", parts: [P.yn(false, "Directly proportional?")] },
    { q: "Is the cost of apples directly proportional to the mass, if they cost £2 per kg? Explain.", a: "Yes: cost = 2 × mass, a straight line through (0, 0).", parts: [P.yn(true, "Directly proportional?")] },
    { q: "Is a person's height directly proportional to their age? Explain.", a: "No: people stop growing, and a baby isn't 0 cm tall.", parts: [P.yn(false, "Directly proportional?")] },
    { q: "Is the area of a rectangle with width 5 cm directly proportional to its length? Explain.", a: "Yes: area = 5 × length.", parts: [P.yn(true, "Directly proportional?")] },
  ]);
  S["silver-1"] = (v) => { const r = P.rng(v), [a, b, k] = P.pick(r, CUR), x = P.int(r, 20, 90), y = Math.round(x * k) + P.pick(r, [-4, -3, -2, 2, 3, 4]), xin = P.r(x * k, 2), more = xin > y ? 0 : 1;
    return { q: `A conversion graph shows ${a}1 = ${b}${k}. Which is more, ${a}${x} or ${b}${y}?`, a: `${a}${x} = ${b}${P.f(xin)}: ${more ? b + y : a + x} is more`, parts: [P.num(xin, `${a}${x} in ${b}`), P.choice([`${a}${x}`, `${b}${y}`], more, "More")], hint: "Change one amount into the other currency, then compare." }; };
  S["silver-3"] = (v) => { const r = P.rng(v), [a, b, k] = P.pick(r, CUR), x = P.int(r, 2, 10) * 10;
    return { q: `A conversion graph goes through (0, 0) and (${x}, ${P.f(P.r(x * k, 2))}), with ${a} across and ${b} up. What is the constant of proportionality from ${a} to ${b}?`, a: `${P.f(P.r(x * k, 2))} ÷ ${x} = ${k}`, parts: [P.num(k, "Constant")], hint: "Divide the y value by the x value." }; };
  return S; })();
