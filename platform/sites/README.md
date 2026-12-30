# The sites

The staff site, the student site and the company console: one codebase, made with Preact and built with Vite. So far only the staff site has screens: the side menu and Teacher Home (step 6b). The other two are empty shells.

- **Decisions:** `platform/DECISIONS.md`, "Design direction", "Pathway map: who goes where" and "Step 6b".
- **What today's staff area does, and where each part goes:** `INVENTORY.md`. Read it before building the next screen.
- **How everything looks:** `platform/design/`. No colour or font is written here.

## Run it
Needs Node 22. In this folder, the first time and after an update:
```bash
npm ci
```

Build the sites as the testing site shows them, into `build/testing/`:
```bash
npm run build
```

Run the staff site on this computer with the real sign-in and server. It needs the local PostgreSQL and the emulators, as `platform/auth/README.md` sets them up. Then open http://127.0.0.1:5300/staff/:
```bash
npm run local
```

## Test it
The built sites in a real browser. Needs Playwright with Chromium:
```bash
npm test
```

The real sign-in and server too. Needs what `npm run local` needs:
```bash
npm run test:server
```

**One test fails on purpose** until the lessons chat makes `src/shared/totex.js`: see "Maths".

What the tests prove: all three sites build; no page asks another host for anything; Home's figures are the server's, with no classes, one and five; everything can be reached with the keyboard and shows a clear outline; every piece of text is 4.5:1 or better, and nothing spills off the page, in light, dark, the other dark mode and easy-read, on a computer and a phone; every link and button leads somewhere.

## Signing in
Who can sign in is chosen when the site is built:

| `--accounts` | Who signs in | Used for |
|---|---|---|
| `testing` | Three made-up teachers, by pressing their name. **No real sign-in** | ks-learn-dev now |
| `local` | The same three, through step 3's real sign-in and server, on the emulators | `npm run local` and `npm run test:server` |
| `server` | Real Google and Microsoft accounts, with step 3's checks | ks-learn-dev, once it has the server and database |

**Why the testing site doesn't use the real sign-in yet:** ks-learn-dev serves pages only. Step 3's checks run in our server code and look people up in the database, and neither is there (Cloud SQL waits until about 3 months before launch). So the testing build shows what the real server said to the made-up teachers, recorded in `testing/answers.json`. Only the dates move, by whole weeks. Opening a reply is remembered until the tab is closed.

If a test says those answers are out of date, record them again:
```bash
npm run record
```

**To change ks-learn-dev over:** deploy the server code and database, send `/api/` to them in `firebase.json`, and build with `-- --accounts server`. The code for it is written, and tested as far as the button. Google's own window can only be tried on ks-learn-dev.

## Nothing loads from outside our own site
- Each page has a rule (its Content-Security-Policy, in `vite.config.js`) that makes the browser refuse anything from another host. The tests fail if a page asks for something.
- **The one exception is signing in, in the `server` build:** Firebase talks to Google. On a computer that starts when a sign-in button is pressed. On phones, iPads and Safari it starts as the sign-in page opens, because those browsers block a sign-in window that comes late.

## Maths
`<Maths text="Solve 3x + 4 = 10" />` in `src/shared/maths.jsx` is the only place the sites use the lessons' maths code. It's read from `src/` when the site is built, and nothing in `src/` is changed:
- `src/u11lib/mathfmt_u11.js` finds the maths in a line of text;
- `src/shared/totex.js` turns it into what KaTeX draws. **It doesn't exist yet.** The lessons chat is moving `toTex` out of `src/lesson.html` into it. It must end `module.exports = { toTex };`, as `mathfmt_u11.js` does. Until then maths shows in the plain maths font, and one test fails and says so. Nothing here needs changing when it arrives.

The tests draw every line of every lesson with both, and check they're the same.

## The settings
Dark mode and text size are in the profile menu. They're kept in the browser, under the names today's lessons use, so they also apply in a lesson. `src/shared/early.js` puts them on the page before it's drawn.

**The other dark mode** (band #2A3275) is built but not offered, because J hasn't named it. To see it on the staff site, turn on dark mode, then run this in the browser's console and refresh:
```js
localStorage.setItem("jw-dark-band", "1")
```
The band it changes is on the student Home, so for now the difference only shows on the design sample at `/design/`.

## Files
| | |
|---|---|
| `staff/`, `student/`, `company/` | Each site's page and starting point |
| `src/staff/` | The staff site: the menu, Home, search, signing in, and `planned.js` (what each unbuilt screen will hold) |
| `src/shared/` | For all three: icons, maths, dates, settings, the loading circle, the product's name |
| `src/accounts/` | The three ways to sign in |
| `testing/answers.json` | What the server said to the made-up teachers. Recorded, never written by hand |
| `scripts/` | Build, record, run locally |

**Something still loading:** use `<Loading />` from `src/shared/Loading.jsx`, and nothing else. The same circle is in each page before its code arrives (`vite.config.js`).

**A new screen:** add it to `src/staff/`, show it in `App.jsx`, and take its entry out of `planned.js`. The "Not built yet" pages are for the testing site only: none may be left when a school first uses the site.

**Every screen has its own address** after the `#`, such as `/staff/#/class/…`, so the browser's Back button and refresh work without changing `firebase.json`.

## Every month: check for updates
Every version is pinned to one exact number (`package.json` and `package-lock.json`), so the same code always builds the same site.

1. See what's out of date:
   ```bash
   npm outdated
   ```
2. See any known security problems:
   ```bash
   npm audit
   ```
3. A security fix goes in straight away. For anything else, choose a version that's been out for at least a week. Change one package at a time (Preact, Vite or Firebase), with its exact number:
   ```bash
   npm install --save-exact preact@VERSION
   ```
4. Keep `firebase` the same as in `platform/auth`.
5. Run both sets of tests, and look at Home in light, dark and at phone width before merging.
