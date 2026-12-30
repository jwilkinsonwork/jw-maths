// Step 3's staff sign-in: Firebase signs them in, its blocking checks on our server decide whether they may be let in, and every
// request carries their token. Used by local.js (the emulators) and server.js (Google and Microsoft).
import { onAuthStateChanged, signOut as leave } from "firebase/auth";
import { Problem } from "../shared/problem.js";

// why the blocking checks refused: the outcomes of staff_sign_in (platform/db/migrations/0011_sign_in.sql)
const REFUSED = ["not-staff", "not-school-account", "email-not-verified", "no-email", "bound-to-other-account", "several-matches", "staff-inactive", "school-off", "not-allowed"];
const why = (e) => {
  const said = `${e.code} ${e.message} ${JSON.stringify(e.customData ?? "")}`, refused = REFUSED.find((r) => said.includes(r));
  if (refused) return new Problem(403, refused);
  if (/popup-closed|cancelled-popup|user-cancelled/.test(said)) return new Problem(0, "closed");
  if (/popup-blocked/.test(said)) return new Problem(0, "popup-blocked");
  if (/account-exists-with-different/.test(said)) return new Problem(403, "bound-to-other-account");
  return new Problem(0, /network/.test(said) ? "offline" : "sign-in-failed");
};

// this browser's own id, sent with every request: it's how a shared staff account is noticed
function device() {
  try {
    if (!localStorage.getItem("device")) localStorage.setItem("device", crypto.randomUUID());
    return localStorage.getItem("device");
  } catch { return ""; }
}

// ready: a promise of Firebase's auth. ways: { id: how to sign in with it }
export const accounts = (ready, ways) => ({
  watch: async (fn) => { try { onAuthStateChanged(await ready, (user) => fn(!!user)); } catch { fn(false); } },
  signIn: async (id) => { try { await ways[id](await ready); } catch (e) { throw why(e); } },
  signOut: async () => leave(await ready),
  ask: async (path, body = {}) => {
    const user = (await ready).currentUser;
    if (!user) throw new Problem(401, "not-signed-in");
    let reply;
    try {
      reply = await fetch(`/api${path}`, { method: "POST", body: JSON.stringify(body), headers: { "Content-Type": "application/json", "X-Device": device(), Authorization: `Bearer ${await user.getIdToken()}` } });
    } catch { throw new Problem(0, "offline"); }
    const said = await reply.json().catch(() => null);
    if (!reply.ok || !said?.ok) throw new Problem(reply.status, said?.error ?? "server");
    return said;
  },
});
