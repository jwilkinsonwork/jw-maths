# Hosting and the web app on ks-learn-dev

`build_site.py` puts the published lessons on the testing site. The GitHub workflow `deploy-dev.yml` runs it on each push to `main`.

**Addresses** (27 Dec 2026): each lesson is at its new ID, `/lessons/ma-y8-u5-l1`, and a unit's questions at `/lessons/ma-y8-u5-test` and `/lessons/ma-y8-u5-gap`. The old ones, such as `/lessons/u5-l1`, no longer work here. Today's site isn't affected. The front page lists every lesson by name. The tags added to each page are in `platform/auth/README.md`, "New lesson IDs".

A page that isn't in `platform/db/lesson_ids.json` yet keeps today's address and is marked "no lesson ID yet", so a new lesson can always be checked here. The workflow's run shows a warning too.

**The design system's sample page** is at `/design/` (30 Dec 2026): every colour and part, from `platform/design`. A change there deploys by itself once it's merged.

**The staff site** is at `/staff/` (30 Dec 2026), from `platform/sites`. It has three made-up teachers and no real sign-in, because ks-learn-dev has no server or database yet. The workflow builds it before the lessons; to do the same on a computer, run `npm ci && npm run build` in `platform/sites` first.

## Checklist: restrict the web API key (J)
Do this once the web app is registered in Firebase for `ks-learn-dev`. The key is public by design, because it's in every lesson page. Restricting it means it only works for our sites and for signing in.

**Register the web app first**
- [ ] Firebase console, `ks-learn-dev`: **Project settings → General → Your apps → Add app → Web**. Leave Google Analytics off.

**The key** (Google Cloud console, project `ks-learn-dev`: **APIs & Services → Credentials**, then the browser key Firebase made)
- [ ] **API restrictions → Restrict key**, and tick only:
  - Identity Toolkit API
  - Token Service API
- [ ] **Application restrictions → Websites**, and add:
  - `https://ks-learn-dev.web.app/*`
  - `https://ks-learn-dev.firebaseapp.com/*` (the Google and Microsoft sign-in window uses this one)

**Sign-in** (Firebase console: **Authentication**)
- [ ] **Sign-in method:** only Google and Microsoft are on. Anonymous, email/password and phone are off.
- [ ] **Settings → Authorised domains:** only `ks-learn-dev.web.app` and `ks-learn-dev.firebaseapp.com`.

**Check it**
- [ ] Sign in once with a student code and once with Google. A change to the key can take a few minutes to apply.

**When J's own domain exists**, add it in **both** places, or sign-in will fail there:
- [ ] The key's list of websites: `https://<the domain>/*` (and one for each subdomain used).
- [ ] Firebase's authorised domains: `<the domain>`.
- [ ] Sign in once on the new domain, with a code and with Google.

**Later:** App Check, needed before the first real school, adds the **Firebase App Check API** to the key's list.

Only sign-in uses this key. It doesn't protect live lessons: the live database's rules do (`platform/auth/src/liveRules.js`), and they check who's signed in.

## Before trying step 5 part 3 (3a, 3b or 3c), part 4a, 4b, 4c or 4d, or the subject changes, here: redeploy the live database's rules (J, later)
Pushing to `main` deploys the lessons only, not the rules. The rules changed in parts 2, 3a, 3b, 3c, 4a, 4b, 4c and 4d, and with the subject changes (27 Dec 2026).

- [x] Once part 4c is merged, do **one** of these. Once is enough for all of them. **Done by J, 29 Dec 2026:** the rules from `main` were pasted in and published with no error.
  - Run `platform/auth/scripts/check_live_dev.js` again in Cloud Shell (steps in `platform/auth/README.md`). It puts our rules on and repeats the checks. The live database must be empty.
  - Or paste them in: Firebase console, `ks-learn-dev`: **Realtime Database → Rules**. Replace everything there with `platform/auth/database.rules.json` from `main`, then **Publish**.

Part 4c nearly doubled the rules, to 84 KB. Google gives no size limit for them, so this was the first real test of their size: **it accepts them.**

**Part 4d changed the rules again** (29 Dec 2026): a small change, for saved boards.
- [x] Once part 4d is merged, run `platform/auth/scripts/check_live_dev.js` in Cloud Shell (steps in `platform/auth/README.md`). It puts the final rules on, and tries them on the real database. This is part 4's last check. **Passed, run by J, 29 Dec 2026** (script `c810914`): all 16 lines `[ok]`, "All as expected", and everything temporary was removed, including the API key. The final rules are on.

This only changes `ks-learn-dev`. Today's `jw-maths-live` isn't touched.
