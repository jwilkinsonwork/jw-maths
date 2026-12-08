// U8-L4: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  const G = (r) => { const [item, k] = P.pick(r, [["cheese", 2.5], ["coffee", 4], ["nuts", 1.25], ["fabric", 0.8], ["paint", 2], ["rope", 1.6], ["sweets", 5]]); return { item, k, x: P.int(r, 2, 8) * 2 }; };
  const desc = (g) => `A graph of cost (£) against mass (kg) for ${g.item} goes through (0, 0) and (${g.x}, ${P.f(g.k * g.x)}).`;
  S["bronze-2"] = (v) => { const g = G(P.rng(v)); return { q: `${desc(g)} Write the equation of the line.`, a: `cost = ${P.f(g.k)} × mass`, parts: [P.num(g.k, "cost = ? × mass")], hint: "The constant is the cost of 1 kg." }; };
  S["gold-0"] = (v) => { const g = G(P.rng(v)); return { q: `${desc(g)} It is redrawn with cost across and mass up. What is its gradient?`, a: `1 ÷ ${P.f(g.k)} = ${P.f(P.r(1 / g.k, 4))}`, parts: [P.num(P.r(1 / g.k, 4), "Gradient", { alt: [1 / g.k] })], hint: "Swapping the axes gives the reciprocal of the constant." }; };
  S["silver-0"] = (v) => { const r = P.rng(v), g = G(r), m = P.int(r, 2, 12) * (g.k === 1.25 || g.k === 0.8 ? 4 : 1), c = P.r(g.k * m, 2);
    return { q: `${desc(g)} What is the constant from cost to mass? What mass costs £${P.f(c)}?`, a: `1 ÷ ${P.f(g.k)} = ${P.f(P.r(1 / g.k, 4))}; ${P.f(c)} × ${P.f(P.r(1 / g.k, 4))} = ${m} kg`, parts: [P.num(P.r(1 / g.k, 4), "Constant from cost to mass", { alt: [1 / g.k] }), P.num(m, "Mass (kg)")], hint: "The constant from cost to mass is the reciprocal of the constant from mass to cost." }; };
  S["silver-1"] = (v) => { const r = P.rng(v), g = G(r), m = P.int(r, 3, 11); return { q: `${desc(g)} Where is the line when mass = ${m} kg?`, a: `(${m}, ${P.f(P.r(g.k * m, 2))})`, parts: [P.num(P.r(g.k * m, 2), "Cost (£)")], hint: "Multiply the mass by the constant." }; };
  S["silver-3"] = (v) => { const r = P.rng(v); let a, b; do { a = P.pick(r, [1.5, 2, 2.5, 3, 4, 0.5, 5, 3.5]); b = P.pick(r, [1.5, 2, 2.5, 3, 4, 0.5, 5, 3.5]); } while (a === b);
    return { q: `Which is steeper: y = ${a}x or y = ${b}x? How can you tell without drawing?`, a: `y = ${Math.max(a, b)}x: the bigger constant is the steeper line`, parts: [P.choice([`y = ${a}x`, `y = ${b}x`], a > b ? 0 : 1, "Steeper")], hint: "The constant is the gradient." }; };
  S["silver-4"] = (v) => { const r = P.rng(v); let a, b; do { a = P.int(r, 2, 9); b = P.int(r, 2, 11); } while (a === b || P.gcd(a, b) > 1);
    const ok = r() < 0.6, c = ok ? b : b + 1, d = ok ? a : a, prod = P.r(a * c / (b * d), 4);
    return { q: `Is ${c}/${d} the reciprocal of ${a}/${b}? Show it by multiplying.`, a: `${a}/${b} × ${c}/${d} = ${a * c}/${b * d}${ok ? " = 1: yes" : `, not 1: no (the reciprocal is ${b}/${a})`}`, parts: [P.num(prod, "The product", { alt: [a * c / (b * d)] }), P.yn(ok, "Reciprocals?")], hint: "Two numbers are reciprocals if they multiply to 1." }; };
  S["gold-2"] = (v) => { const r = P.rng(v), k = P.pick(r, [1.25, 2, 2.5, 4, 5, 8, 1.6, 0.5, 0.25, 0.8]), rec = P.r(1 / k, 4), big = k > 1;
    return { q: `Find the reciprocal of ${P.f(k)}. Explain why a constant ${big ? "greater" : "less"} than 1 has a reciprocal ${big ? "less" : "greater"} than 1.`, a: `${P.f(rec)}. They multiply to 1, so if one is ${big ? "above" : "below"} 1 the other must be ${big ? "below" : "above"} 1.`,
      parts: [P.num(rec, "Reciprocal"), P.choice(["Less than 1", "Greater than 1", "Equal to 1"], big ? 0 : 1, "The reciprocal is")], hint: "A number times its reciprocal is 1." }; };
  S["gold-4"] = P.bank([
    { q: "Can a constant of proportionality be its own reciprocal? Which one (positive)?", a: "1, giving y = x", parts: [P.num(1, "The constant")] },
    { q: "Which of these is its own reciprocal: 0.5, 1, 2, 10?", a: "1: 1 × 1 = 1", parts: [P.choice(["0.5", "1", "2", "10"], 1, "This one")] },
    { q: "The constant from x to y is the same as the constant from y to x. What is the constant? What does the graph look like?", a: "1: the line y = x", parts: [P.num(1, "The constant")] },
    { q: "Which number has no reciprocal: 0, 1, 0.5 or 4?", a: "0: nothing times 0 makes 1", parts: [P.choice(["0", "1", "0.5", "4"], 0, "This one")] },
    { q: "A constant is 3. Is its reciprocal bigger or smaller than 1? What is it?", a: "Smaller: ⅓", parts: [P.choice(["Bigger", "Smaller"], 1, "The reciprocal is"), P.num(1 / 3, "Reciprocal (as a decimal or fraction)", { alt: [0.333, 0.33] })] },
    { q: "Is there a constant (other than 1) whose reciprocal is the same? Explain.", a: "No positive one: if k × k = 1 then k = 1 (or −1, which isn't used for amounts)", parts: [P.yn(false, "Another one?")] },
  ]);
  return S; })();
