// U5-L8: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  S["gold-1"] = (v) => { const r = P.rng(v); let a, b;
    do { a = P.int(r, 121, 189) / 10; b = P.int(r, 211, 389) / 10; } while (Math.abs(a - 15) < 0.4 || Math.abs(b - Math.round(b / 5) * 5) > 1.2);
    const s1 = (x) => { const e = 10 ** Math.floor(Math.log10(x)); return Math.round(x / e) * e; }, n5 = (x) => Math.round(x / 5) * 5;
    const e1 = s1(a) * s1(b), e2 = n5(a) * n5(b), x = P.r(a * b, 2), closer = Math.abs(e1 - x) < Math.abs(e2 - x) ? 0 : 1;
    return { q: `Two estimates for a ${P.f(a)} by ${P.f(b)} rectangle: ${s1(a)} × ${s1(b)} and ${n5(a)} × ${n5(b)}. Work out both. Which is closer to the exact area, and why?`,
      a: `${s1(a)} × ${s1(b)} = ${e1}; ${n5(a)} × ${n5(b)} = ${e2}; exact ${P.f(x)}. ${closer ? `${n5(a)} × ${n5(b)}` : `${s1(a)} × ${s1(b)}`} is closer: ${closer ? `rounding ${P.f(a)} to ${s1(a)} changes it by a lot compared with its size` : "its roundings happen to cancel out"}.`,
      parts: [P.num(e1, `${s1(a)} × ${s1(b)}`), P.num(e2, `${n5(a)} × ${n5(b)}`), P.choice([`${s1(a)} × ${s1(b)}`, `${n5(a)} × ${n5(b)}`], closer, "Closer")], hint: "Compare each estimate with the exact area. Look at how far each number was moved by rounding." }; };
  S["gold-4"] = P.mix((v) => { const r = P.rng(v), a = P.int(r, 3, 9), b = P.int(r, 2, a), need = P.r((a + 0.5) * (b + 0.5), 2), give = P.pick(r, [a * b + 1, a * b + 3, Math.ceil(need) + 1]), ok = give >= need;
    return { q: `A patio is ${a} metres by ${b} metres, each to the nearest metre. Is paving for ${give} square metres definitely enough? Use the upper bounds.`,
      a: `Upper bounds ${a}.5 and ${b}.5: ${a}.5 × ${b}.5 = ${P.f(need)} m². ${ok ? "Yes" : "No"}: the real area could be up to ${P.f(need)} m².`,
      parts: [P.num(need, "Largest possible area (m²)"), P.yn(ok, "Definitely enough?")], hint: "Use the upper bound of each length: half a metre more. You need enough for the biggest the patio could be." }; },
    P.bank([
      { q: "Explain why you use upper bounds, not the rounded lengths, to check there is definitely enough paint for a wall.", a: "The real lengths could be up to half a step bigger, so the real area could be bigger than the rounded area. Only the upper bounds give the biggest it could be.", ms: ["The real lengths could be bigger than the rounded lengths", "So the real area could be bigger: use the upper bounds to find the biggest it could be"] },
      { q: "A rope is 8 m to the nearest metre. Explain why 8 m of rope from the shop might not be enough to replace it.", a: "The rope could be up to 8.5 m long, so 8 m might be too short.", ms: ["The real length could be up to 8.5 m", "8 m is less than that, so it might not be enough"] },
      { q: "To check that a box will fit through a door, should you use the upper or lower bound of the door's width? Explain.", a: "The lower bound: the door could be as narrow as that, so the box must fit through the narrowest it could be.", ms: ["Lower bound of the door", "The door could be that narrow, so the box must fit the smallest possible door"] },
      { q: "Explain why multiplying two upper bounds gives the largest possible area.", a: "Both lengths are as big as they can be, and making either length bigger makes the area bigger.", ms: ["Both lengths are as big as they could be", "Bigger lengths always give a bigger area"] },
      { q: "A bag holds 5 kg, to the nearest kg. Explain why you can't be sure 5 kg of potatoes will fit.", a: "The bag might only hold 4.5 kg (the lower bound), which is less than 5 kg.", ms: ["The bag could hold as little as 4.5 kg", "5 kg is more than that, so it might not fit"] },
      { q: "A garden is 6 m by 4 m, each to the nearest metre. Explain why 24 m² of turf might not be enough.", a: "The real lengths could be up to 6.5 m and 4.5 m, giving 29.25 m², more than 24 m².", ms: ["Upper bounds 6.5 and 4.5", "6.5 × 4.5 = 29.25, which is more than 24"] },
      { q: "When is it safe to use the lower bounds instead of the upper bounds? Give an example.", a: "When you need to be sure something is at least big enough to hold or fit, e.g. checking a shelf is long enough for books, you use the lower bound of the shelf.", ms: ["Use lower bounds when the thing must be big enough for something else", "A suitable example"] },
      { q: "A carpet is 3 m by 2 m to the nearest metre. Will the real area always be more than 6 m²? Explain.", a: "No: the lengths could be as small as 2.5 m and 1.5 m, giving 3.75 m², or as big as 3.5 m and 2.5 m, giving 8.75 m².", ms: ["The area could be less than 6 m² (lower bounds 2.5 × 1.5)", "It could also be more (upper bounds 3.5 × 2.5)"] },
    ]));
  // silver-2: area, divide by what one pack covers, round up (no extra steps)
  S["silver-2"] = (v) => { const r = P.rng(v); let w, h, c, A, n;
    do { w = P.int(r, 31, 69) / 10; h = P.int(r, 21, 49) / 10; c = P.pick(r, [1.5, 2, 2.5, 3]); A = P.r(w * h, 2); n = A / c; } while (Math.abs(n - Math.round(n)) < 0.05);
    const it = P.pick(r, [["floor", "A pack of tiles", "packs"], ["floor", "A pack of laminate", "packs"], ["patio", "A pack of paving slabs", "packs"], ["lawn", "A roll of turf", "rolls"]]), N = Math.ceil(n);
    return { q: `A ${it[0]} is ${P.f(w)} metres by ${P.f(h)} metres. ${it[1]} covers ${P.f(c)} square metres. How many ${it[2]} must you buy?`,
      a: `${P.f(w)} × ${P.f(h)} = ${P.f(A)}; ${P.f(A)} ÷ ${P.f(c)} = ${P.f(P.r(n, 2))}…, so ${N} ${it[2]}`,
      parts: [P.num(A, "Area (m²)"), P.num(N, it[2][0].toUpperCase() + it[2].slice(1))], hint: "Find the area, divide by what one covers, then round up: you can't buy part of one." }; };
  // silver-3: largest area from lengths to the nearest metre
  S["silver-3"] = (v) => { const r = P.rng(v), a = P.int(r, 4, 12), b = P.int(r, 3, Math.min(9, a)), it = P.pick(r, ["room", "garden", "patio", "classroom", "yard"]), A = P.r((a + 0.5) * (b + 0.5), 2);
    return { q: `A ${it} is ${a} metres by ${b} metres, each to the nearest metre. What is the largest its area could be?`,
      a: `${a}.5 × ${b}.5 = ${P.f(A)} square metres`, parts: [P.num(A, "Largest area (m²)")], hint: "Use the upper bound of each length: half a metre more." }; };
  return S; })();
