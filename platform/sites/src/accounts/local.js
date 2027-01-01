// Signing in on this computer: step 3's real sign-in and server, on the emulators, with made-up school accounts instead of
// Google's own window. scripts/local.js runs it. The emulators take whatever a sign-in token says, so this never leaves here.
import { initializeApp } from "firebase/app";
import { GoogleAuthProvider, browserLocalPersistence, connectAuthEmulator, initializeAuth, signInWithCredential } from "firebase/auth";
import { accounts } from "./firebase.js";

const people = {
  none: ["Kit Marlowby", "no classes", "kit.marlowby"], one: ["Alex Brightwen", "one class", "alex.brightwen"], five: ["Robin Tallowmere", "five classes", "robin.tallowmere"],
  personal: ["Robin's own Gmail account", "refused: not a school account", "robin.tallowmere"],
};
const token = (claims) => [{ alg: "none", typ: "JWT" }, claims].map((x) => btoa(JSON.stringify(x)).replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_")).join(".") + ".";
const google = ([name, , user], hd) => signInWithCredential(auth, GoogleAuthProvider.credential(token({
  sub: `${user}-${hd ? "school" : "personal"}`, email: `${user}@testa.example.invalid`, email_verified: true, name, iat: Math.floor(Date.now() / 1000), ...(hd ? { hd } : {}),
})));

const auth = initializeAuth(initializeApp({ apiKey: "local-only", projectId: "demo-succeeded" }), { persistence: browserLocalPersistence });
connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });

export const about = "The real sign-in and server, running on this computer with made-up staff.";
export const ways = Object.entries(people).map(([id, [label, detail]]) => ({ id, label, detail }));
export const { watch, signIn, signOut, ask } = accounts(Promise.resolve(auth), Object.fromEntries(Object.entries(people).map(([id, p]) => [id, () => google(p, id === "personal" ? null : "testa.example.invalid")])));
