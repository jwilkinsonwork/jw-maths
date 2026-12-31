// Y7-U1-L3: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {}, F = (h) => (h / 100).toLocaleString("en-GB", { maximumFractionDigits: 3 });
  // Silver 1: a decimal as tenths and hundredths
  S["silver-0"] = (v) => { const r = P.rng(v), a = P.int(r, 1, 9), b = P.int(r, 0, 9), c = P.int(r, 1, 9);
    return { q: `${a}.${b}${c} = □ tenths and ${c} hundredths. What is the missing number?`, a: `${10 * a + b}: ${a} ones = ${10 * a} tenths, plus ${b}`, parts: [P.num(10 * a + b, "Tenths")], hint: "1 one is 10 tenths. Change the ones to tenths, then add the tenths digit." }; };
  // Silver 4: a whole number minus a decimal, with the decimal part kept by mistake
  S["silver-3"] = (v) => { const r = P.rng(v), T = P.int(r, 5, 12), b = P.int(r, 101, T * 100 - 101), nm = P.pick(r, ["Kai", "Zara", "Ben", "Mia"]); if (b % 100 === 0 || b % 10 === 0) return null; const w = T * 100 - Math.floor(b / 100) * 100 + (b % 100);
    return { q: `${nm} works out ${T} − ${F(b)} and gets ${F(w)}. What should the answer be?`, a: `${F(T * 100 - b)}: ${nm} took ${Math.floor(b / 100)} from ${T} and kept the ${F(b % 100)}`, parts: [P.num((T * 100 - b) / 100, "Answer")], hint: `Write ${T} as ${T}.00, then exchange across the zeros.` }; };
  // Gold 1: the number closest to a target, from four digits and a point
  S["gold-0"] = (v) => { const r = P.rng(v), D = [0, ...P.shuffle(r, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3)], T = P.pick(r, D.slice(1)), seen = new Map();
    const perm = (u, rest) => { if (!rest.length) { for (let i = 1; i < 4; i++) { const s = u.slice(0, i).join("") + "." + u.slice(i).join(""); if (s[0] === "0" && s[1] !== ".") continue; seen.set(s, Math.abs(+s - T)); } return; } rest.forEach((d, i) => perm([...u, d], rest.filter((_, j) => j !== i))); };
    perm([], D); const L = [...seen].sort((x, y) => x[1] - y[1]); if (Math.abs(L[0][1] - L[1][1]) < 1e-9) return null;
    return { q: `Use the digits ${P.shuffle(r, D.slice()).join(", ").replace(/, (\d)$/, " and $1")} once each, and a decimal point, to make the number closest to ${T}.`, a: L[0][0], parts: [P.num(+L[0][0], "Closest")], hint: `Start with ${T} ones, then make what comes after the point as small as you can.` }; };
  // Gold 3: the third number
  S["gold-2"] = (v) => { const r = P.rng(v), T = P.pick(r, [10, 12, 15, 20]), a = P.int(r, 101, 599), b = P.int(r, 11, 59) * 10, c = T * 100 - a - b; if (c <= 50 || a % 10 === 0) return null;
    return { q: `Three numbers add up to ${T}. Two of them are ${F(a)} and ${F(b)}. What is the third?`, a: `${F(c)}: ${T} − ${F(a + b)}`, parts: [P.num(c / 100, "Third number")], hint: "Add the two you know, then take that from the total." }; };
  // Gold 4: the smallest total of two numbers like □.□□
  S["gold-3"] = (v) => { const r = P.rng(v), s = P.shuffle(r, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 6).sort((x, y) => x - y), tot = (s[0] + s[1]) * 100 + (s[2] + s[3]) * 10 + s[4] + s[5];
    return { q: `Use the digits ${P.shuffle(r, s.slice()).join(", ").replace(/, (\d)$/, " and $1")} once each to make two numbers like □.□□ with the smallest possible total. What is the total?`, a: `${F(tot)} (e.g. ${s[0]}.${s[2]}${s[4]} + ${s[1]}.${s[3]}${s[5]})`, parts: [P.num(tot / 100, "Smallest total")], hint: "The smallest digits go in the ones, the next smallest in the tenths." }; };
  return S;
})();
