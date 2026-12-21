// How a hand-in went, and how the class did: the same calculations as Code.gs's compactOf, classStats and historyOf
// (test/handin_codegs.test.js runs both on the same work and compares them).

// one hand-in: { at, rf: right first time, tot: questions tried, tq: tries per question, min: minutes answering,
//   sec: { part: { f, t, q, m } }, q: { key: [1 first time | 2 later | 3 not yet | 0 not tried, tries, seconds since the answer before, L.O.] } }
export function resultsOf(stats, at) {
  if (!stats || typeof stats !== "object" || !stats.qs) return null; // Code.gs keeps no results without a question list
  const q = Object.create(null); // question and part names come from the page: no built-in names to trip over
  const parts = Object.create(null);
  let first = 0, tried = 0, tries = 0, withTries = 0;
  for (const x of Array.isArray(stats.qs) ? stats.qs : []) {
    if (!x || !x.k) continue;
    q[x.k] = [x.r || 0, x.n || 0, x.g ?? -1];
    if (x.o) q[x.k].push(+x.o);
    const s = (parts[x.s] ||= { f: 0, t: 0, q: 0, a: 0, b: 0 });
    s.q++;
    if (x.r) {
      tried++;
      s.t++;
      if (x.r === 1) { first++; s.f++; }
    }
    if (x.n) { tries += x.n; withTries++; }
    if (x.t0) {
      s.a = s.a ? Math.min(s.a, x.t0) : x.t0;
      s.b = Math.max(s.b, x.t1 || x.t0);
    }
  }
  const minutes = (a, b) => Math.max(1, Math.round((b - a) / 60000));
  const sec = Object.fromEntries(Object.entries(parts).map(([k, s]) => [k, { f: s.f, t: s.t, q: s.q, m: s.a && s.b ? minutes(s.a, s.b) : null }]));
  return {
    at, rf: first, tot: tried, tq: withTries ? Math.round((tries / withTries) * 10) / 10 : null,
    min: stats.time && stats.time.to ? minutes(stats.time.from, stats.time.to) : null, sec, q,
  };
}

export function median(list) {
  const v = list.filter((x) => x !== null && x !== undefined && !Number.isNaN(x)).sort((x, y) => x - y);
  if (!v.length) return null;
  const m = Math.floor(v.length / 2);
  return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2;
}

const pct = (d) => (d.tot ? (100 * d.rf) / d.tot : null);

// a class on one lesson, from each student's latest results: { n, rf, min, tq: medians, sec: { part: { f: mean, m: median, q } }, q: { key: % right first time } }
export function classFigures(results) {
  if (!results.length) return null;
  const sec = Object.create(null), q = Object.create(null);
  for (const d of results) {
    for (const [k, x] of Object.entries(d.sec || {})) {
      const s = (sec[k] ||= { f: [], m: [], q: 0 });
      s.f.push(x.f);
      if (x.m) s.m.push(x.m);
      s.q = Math.max(s.q, x.q);
    }
    for (const [k, x] of Object.entries(d.q || {})) {
      if (!x[0]) continue;
      const o = (q[k] ||= [0, 0]);
      o[1]++;
      if (x[0] === 1) o[0]++;
    }
  }
  return {
    n: results.length, rf: median(results.map(pct)), min: median(results.map((d) => d.min)), tq: median(results.map((d) => d.tq)),
    sec: Object.fromEntries(Object.entries(sec).map(([k, s]) => [k, { f: Math.round((10 * s.f.reduce((a, b) => a + b, 0)) / s.f.length) / 10, m: median(s.m), q: s.q }])),
    q: Object.fromEntries(Object.entries(q).map(([k, [f, n]]) => [k, Math.round((100 * f) / n)])),
  };
}

// one student's right-first-time % lesson by lesson, oldest first. rows: [{ lesson, d }]
export const historyOf = (rows) => rows.map(({ lesson, d }) => ({ lesson, at: d.at, pct: d.tot ? Math.round(pct(d)) : null })).sort((a, b) => a.at - b.at);
