// People for the live-lesson tests: signed in as the real pages sign in, then talking to the live database as themselves.
import { initializeApp, deleteApp } from "firebase/app";
import { getAuth, connectAuthEmulator, signInWithCustomToken, signInWithCredential, signOut, GoogleAuthProvider } from "firebase/auth";
import { getDatabase, ref, onValue, set, update, onDisconnect, serverTimestamp, goOffline } from "firebase/database";
import { googleClaims, signInWithProvider, fakeProviderToken, LIVE_URL, PROJECT } from "./harness.js";

const [HOST, NS] = [new URL(LIVE_URL).origin, new URL(LIVE_URL).searchParams.get("ns")];
export const NOW = { ".sv": "timestamp" };

// one read or write as this person, straight at the live database. -> true if its rules allowed it
export async function may(token, method, path, value) {
  const q = new URLSearchParams({ ns: NS, ...(token ? { auth: token } : {}) });
  const r = await fetch(`${HOST}/${path}.json?${q}`, { method, ...(method === "GET" || method === "DELETE" ? {} : { body: JSON.stringify(value) }) });
  const text = await r.text();
  if (r.status === 200) return true;
  if (r.status === 401 && /permission.denied/i.test(text)) return false;
  throw new Error(`${method} ${path}: ${r.status} ${text}`);
}

const apps = [];
// a browser of theirs, with the live database's own library
async function browser(signIn) {
  const app = initializeApp({ apiKey: "fake-api-key", projectId: PROJECT }, `person-${apps.length}`);
  apps.push(app);
  const auth = getAuth(app);
  connectAuthEmulator(auth, `http://${process.env.FIREBASE_AUTH_EMULATOR_HOST}`, { disableWarnings: true });
  await signIn(auth);
  const db = getDatabase(app, LIVE_URL);
  return {
    app, db,
    set: (path, value) => set(ref(db, path), value),
    update: (path, value) => update(ref(db, path), value),
    onDisconnect: (path) => onDisconnect(ref(db, path)),
    now: serverTimestamp,
    leave: () => goOffline(db),
    // listens until it's cut off. -> { seen: [values], cut: promise of the reason }, once the first value is in
    async listen(path) {
      const seen = [];
      let first, cutOff;
      const started = new Promise((ok, no) => { first = { ok, no }; });
      const cut = new Promise((ok) => { cutOff = ok; });
      onValue(ref(db, path), (s) => { seen.push(s.val()); first.ok(); }, (e) => { cutOff(e.code || e.message); first.no(e); });
      await started;
      return { seen, cut };
    },
  };
}
export async function closeBrowsers() {
  for (const app of apps.splice(0)) {
    await signOut(getAuth(app)); // stops its timer, which would keep the test file running
    await deleteApp(app);
  }
}

// Pages with the live code (public/live.js), its timings shortened. p: the people. open: every page opened is added, to be left
// afterwards. more: anything of Firebase's to change for one page. shift: how far ahead the test's clock is, in milliseconds
export const QUICK = { patience: 400, heartbeat: 300, rest: 60, redraw: 20, again: 250, names: 100, spread: 20, near: 30, far: 150, saving: 60 };
export const pagesOf = ({ p, open, joinLive, firebase, shift = () => 0 }) => async (who, { classes, cls, doing, times = {}, broken = false, view, kept, lesson = "MA-Y8-U1-L1", leaving, hidden, more = {} } = {}) => {
  const b = await p[who].browser(), said = [], asked = [], ahead = shift();
  if (broken) b.leave(); // it can't reach the live database
  const post = async (path, body) => { asked.push([path, { ...body }]); return (await p[who].api(path.replace("/api", ""), body)).json; };
  const clock = (r, tell, lost) => firebase.onValue(r, String(r).endsWith("/.info/serverTimeOffset") ? (s) => tell({ val: () => (s.val() || 0) + ahead }) : tell, lost);
  // the live database's own clock isn't moved on, so neither is when a control was pressed
  const press = (r, updates) => firebase.update(r, Object.fromEntries(Object.entries(updates).map(([k, v]) => [k, k.includes("/pressed/") ? v - ahead : v])));
  const fire = { ...firebase, ...(broken ? { getDatabase: () => b.db } : {}), ...(ahead ? { onValue: clock, update: press } : {}), ...more };
  const l = await joinLive({ fire, app: b.app, post, lesson, leaving, hidden, classes, cls, view, kept, checkIn: doing && (() => doing), on: (what, details) => said.push([what, details]), times: { ...QUICK, ...times } });
  open.push(l);
  const last = (what, cls) => said.filter(([w, d]) => w === what && (cls === undefined || d?.cls === cls)).at(-1)?.[1];
  return { ...l, b, said, asked, last, opened: () => last("open"), count: (what) => said.filter(([w]) => w === what).length };
};
export const until = async (fn, what) => { for (let i = 0; i < 300; i++) { const v = await fn(); if (v) return v; await rest(20); } throw new Error(`never happened: ${what}`); };
export const rest = (ms) => new Promise((r) => setTimeout(r, ms));

export function peopleOf(t) {
  const person = (token, more) => {
    const api = (path, body = {}) => t.request(`/api${path}`, { token, body });
    return {
      token, ...more,
      api,
      open: async (body = {}) => (await api("/live/open", { lesson: "MA-Y8-U1-L1", page: "test-page-0001", ...body })),
      read: (path) => may(token, "GET", path),
      write: (path, value) => may(token, value === null ? "DELETE" : "PUT", path, value),
    };
  };
  return {
    async student(code) {
      const r = await t.codeSignIn(code);
      if (r.status !== 200) throw new Error(`${code}: ${JSON.stringify(r.json)}`);
      return person(r.idToken, { id: `s${code[0]}test${code.slice(5, 8)}`, browser: () => browser((auth) => signInWithCustomToken(auth, r.json.token)) });
    },
    // a member of staff, by their row in the database
    async staff(row, school = "testa") {
      const email = `${row.id}@${school}.example.invalid`, claims = googleClaims(`google-${row.id}`, email, `${school}.example.invalid`);
      await t.admin.query("update staff set email = $2 where id = $1", [row.id, email]);
      const r = await signInWithProvider("google", claims);
      if (!r.idToken) throw new Error(`${row.name}: ${r.error}`);
      return person(r.idToken, { id: row.id, uid: r.localId, browser: () => browser((auth) => signInWithCredential(auth, GoogleAuthProvider.credential(fakeProviderToken(claims)))) });
    },
    nobody: person(null, { id: null }),
    as: (token) => person(token, {}),
  };
}
