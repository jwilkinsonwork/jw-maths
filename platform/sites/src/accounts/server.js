// Signing in with a school's own Google or Microsoft account, for when ks-learn-dev has the server and database. Firebase
// Hosting gives the site its own settings at /__/firebase/init.json, so no key is written here.
// Pressing a button opens Google's or Microsoft's own window. On phones, iPads and Safari, Firebase gets that window ready as
// the page opens, because those browsers block one that comes late. Nothing else on the sites talks to anyone else.
import { initializeApp } from "firebase/app";
import { GoogleAuthProvider, OAuthProvider, browserLocalPersistence, browserPopupRedirectResolver, indexedDBLocalPersistence, initializeAuth, signInWithPopup } from "firebase/auth";
import { accounts } from "./firebase.js";

const ready = fetch("/__/firebase/init.json").then((r) => r.json())
  .then((settings) => initializeAuth(initializeApp(settings), { persistence: [indexedDBLocalPersistence, browserLocalPersistence], popupRedirectResolver: browserPopupRedirectResolver }));
ready.catch(() => {}); // each use says so

export const about = "Use your school account.";
export const ways = [{ id: "google", label: "Sign in with Google" }, { id: "microsoft", label: "Sign in with Microsoft" }];
export const { watch, signIn, signOut, ask } = accounts(ready, {
  google: (auth) => signInWithPopup(auth, new GoogleAuthProvider()),
  microsoft: (auth) => signInWithPopup(auth, new OAuthProvider("microsoft.com")),
});
