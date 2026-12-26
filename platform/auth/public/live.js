// Joining a live lesson from a page (build step 5, part 1): for the lesson pages to copy, and used by the test page and the
// tests. Staff: only for a live screen (Live class, Live screens, live answers, a shared board), never for a teacher just reading
// the lesson. No words for the screen here: on() is told what happened, and the page decides what to show.
//
//   fire      Firebase's own functions: { getDatabase, ref, onValue, onDisconnect, set, update, serverTimestamp }
//   app       the page's Firebase app, signed in
//   post      (path, body) -> the server's reply, sent with the person's sign-in
//   leaving   (path, body): the same, but must still arrive as the page closes (fetch with keepalive; sendBeacon can't carry
//             the sign-in)
//   classes   staff: the classes picked (none: their own)
//   on        (what, details):
//     "open"    the server's reply to /live/open
//     "class"   a class's live data changed: (class id or null for a student's own, value)
//     "cant-connect"   this page can't reach the live database. Staff get { students } from the server; told once
//     "closed"  not in any more, and not let back in
const AWAY = 60_000;        // back after this long (a lid opened, the wifi back): tell the server, which knows whether it's a new visit
const PATIENCE = 15_000;    // how long to try before saying the page can't connect

export async function joinLive({ fire, app, post, leaving, lesson, classes, on = () => {}, patience = PATIENCE }) {
  const { getDatabase, ref, onValue, onDisconnect, set, update, serverTimestamp } = fire;
  const page = crypto.randomUUID(), ask = { lesson, page, ...(classes ? { classes } : {}) };
  let stops = [], lostAt = null, told = false, asking = false, lastAsked = 0, slow = null;
  const stop = () => { for (const s of stops.splice(0)) s(); clearTimeout(slow); };

  // cut off: ask once whether they're still allowed in (a student who has moved class is, to the new one)
  async function again() {
    if (asking) return;
    stop();
    if (Date.now() - lastAsked < 60_000) return on("closed", null);
    lastAsked = Date.now();
    await open();
  }

  async function open() {
    asking = true;
    const r = await post("/api/live/open", ask).finally(() => { asking = false; });
    on("open", r);
    if (!r.live) return r.ok ? undefined : on("closed", r);
    const db = getDatabase(app, r.live.database), student = !r.classes;
    const places = student ? [{ id: null, path: r.live.path, may: "student" }] : r.classes;

    async function here(c) { // connected: say so (the database itself notes when it goes), then listen
      const at = { at: serverTimestamp() };
      if (c.may === "student") {
        const mine = ref(db, `${c.path}/here/${r.live.me}/${page}`);
        await set(mine, at); // first: "gone" can only be added to a page that's here
        await onDisconnect(mine).update({ gone: serverTimestamp() });
        await set(ref(db, `${c.path}/blocked/${r.live.me}`), null);
      } else {
        // not their class (a leader or the school admin): only let in while the teacher can see they're there. Their own: a
        // live screen is open, so 3 students in the lesson are enough for it to count as taught
        const mine = ref(db, `${c.path}/${c.shown ? "viewing" : "screen"}/${r.live.me}/${page}`);
        await onDisconnect(mine).remove();
        await set(mine, at);
      }
    }
    const listening = new Set();
    stops.push(onValue(ref(db, ".info/connected"), async (s) => {
      if (!s.val()) { lostAt ??= Date.now(); return; }
      clearTimeout(slow);
      const away = lostAt === null ? 0 : Date.now() - lostAt;
      lostAt = null;
      if (student && listening.size && away >= AWAY) { stop(); return open(); }
      try {
        for (const c of places) {
          await here(c);
          if (!listening.has(c.path)) {
            listening.add(c.path);
            stops.push(onValue(ref(db, student ? `${c.path}/class` : c.path), (x) => on("class", { cls: c.id, value: x.val() }), again));
          }
        }
      } catch { again(); }
    }));
    slow = setTimeout(async () => {
      if (told || listening.size) return;
      told = true; // once: it doesn't keep asking. It goes on trying the live database by itself, and clears this if it gets in
      on("cant-connect", await post("/api/live/cant-connect", ask));
    }, patience);
  }

  const bye = () => leaving("/api/live/close", { lesson, page });
  if (leaving) { addEventListener("pagehide", bye); }
  await open();
  return { page, leave() { stop(); removeEventListener("pagehide", bye); if (leaving) return bye(); } };
}

// Checking a school's connection, when the school is set up: from a computer in the school, signed in as its admin.
// -> { database, last }. Reaching the live database needs no pass, so this opens nothing.
export async function checkConnection({ fire, app, post, patience = PATIENCE }) {
  const { getDatabase, ref, onValue } = fire;
  const { database } = await post("/api/live/connection", {});
  const db = getDatabase(app, database);
  const worked = await new Promise((done) => {
    const off = onValue(ref(db, ".info/connected"), (s) => { if (s.val()) { setTimeout(() => off()); clearTimeout(t); done(true); } });
    const t = setTimeout(() => { off(); done(false); }, patience);
  });
  return post("/api/live/connection", { worked });
}
