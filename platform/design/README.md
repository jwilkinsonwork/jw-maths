# The design system

One set of colours, type, spaces, icons and base styles for every screen: the student, staff and company sites and the lesson pages. To restyle the platform, change this folder, not the screens.

- **Decisions:** `platform/DECISIONS.md`, "Design direction" and "Design system".
- **Who edits it:** platform sessions only. The lessons chat copies the built `design.css` into the lesson pages and never edits this folder. Changes it needs go through J.
- **See it:** `/design/` on the testing site, or open `sample.html`.

## What's in it
| File | What it is |
|---|---|
| `INVENTORY.md` | Every colour, font and part of today's screens and where each goes, with J's answers |
| `tokens.css` | Every value: colours (light and dark), fonts, sizes, spaces, corners, and the reading settings |
| `components.css` | The parts: buttons, cards, the student band and tiles, menus, tabs, to-do rows, fields, tables, messages and so on |
| `design.css` | **The one file to use.** The two above, minified. Built, so never edited |
| `fonts/` | Lexend, Atkinson Hyperlegible and STIX Two Text (only for maths KaTeX can't draw), with their licences (OFL) |
| `katex/` | KaTeX 0.16.9, which draws the maths: its styles, fonts, script and licence (MIT) |
| `icons/` | The Lucide icons in use, with Lucide's licence |
| `sample.html` | Every colour and part on one page. Built from `sample.template.html` |
| `scripts/` | The build, the contrast check, and `pairs.js`, the list of colour pairs it checks |

## Changing it
Needs Node 20 or later. Nothing to install.

Build `design.css` and `sample.html` after any change, and commit them:
```bash
npm run build
```

Check the contrast (add `-- --all` to see every pair):
```bash
npm run contrast
```

Run all the tests, which include the contrast check:
```bash
npm test
```

**The contrast check fails** if any text is under 4.5:1 on its background, or any icon, edge or shape under 3:1, in light or dark mode. It checks both dark bands. It also fails if a question level looks like a status, the red or another level, apart from the few J knows about (`ALIKE` in `scripts/pairs.js`). And it fails if any text drops under 4.5:1 with a reading overlay on. A new pair of colours in `components.css` must be added to `scripts/pairs.js`, or the tests fail. A few pale colours can't reach 3:1 (the card border, mint on white). They're listed there as decorative, with what does their job instead.

**Rules the tests keep**
- `components.css` never has a colour written in it, only names from `tokens.css`.
- Names say what a colour means (`done`, `due`, `live`), never what it looks like.
- Every class and setting starts `ds-`, so `design.css` changes nothing on a page until the page uses it.
- Nothing loads from another company's server, Google Fonts included.
- The red (`problem`, `not-yet`) is only for "✗ Not yet" marks, error messages and delete confirmations, and never a fill.
- Level colours are only for level chips (`ds-chip--level-green` and so on).
- No emojis.

## Using it on the sites
Put `design.css` and `fonts/` in the same folder of the site, then:

```html
<link rel="stylesheet" href="/design.css">
<body class="ds">
```

- **Icons:** copy the SVG from `icons/` into the page with `class="ds-icon"` and `aria-hidden="true"`. `icon()` in `scripts/build.js` does it. An icon with no words beside it needs a label on its button: `aria-label="Next"`.
- **Lucide's licence:** `icons/LICENSE` goes wherever the icons go.
- **Colour is never the only sign.** A status, a level and a mark always have their word, number or sign too. Lesson blocks say theirs to screen readers (`aria-label="Lesson 3, missed"`).

**The settings are classes on `<html>`,** so the whole page changes at once:

| Setting | Class | Kept in, as today |
|---|---|---|
| Dark mode | `jw-dark` | `localStorage` `jw-dark` = `"1"` |
| The other dark mode, with a brighter band | `jw-dark` and `jw-dark-band` | New. Suggested: `localStorage` `jw-dark-band` = `"1"` |
| Easy-read font (students) | `a11y-font` | `localStorage` `jw-reading-help` |
| Text size: Large, Extra large | `a11y-l`, `a11y-xl` | the same |
| Colour overlay | `ov-cream`, `ov-blue`, `ov-green`, `ov-pink`, `ov-yellow` | the same |

Dark mode follows the person's own setting, not the device's, and is off when printing. J hasn't agreed what the other dark mode is called, so `jw-dark-band` is a name for the code only.

**Maths** is drawn by KaTeX, exactly as the lessons draw it (J, 30 Dec 2026):
- Put the `katex/` folder on the site, and load its styles **before** `design.css`:
  ```html
  <link rel="stylesheet" href="/katex/katex.min.css">
  <link rel="stylesheet" href="/design.css">
  ```
- `design.css` sets the size and keeps each piece of maths on one line, as the lessons do. The maths takes the colour of the text around it, so dark mode needs nothing extra.
- **The version must match the lessons'** (`src/lesson.html`). The tests fail if it doesn't.
- `katex.min.js` and the fonts are KaTeX's own files, unchanged. `katex.min.css` has two changes: a licence notice at the top, and only the woff2 fonts listed, as in the lesson build. Every current browser uses woff2.
- **When KaTeX can't draw something,** show the text in `class="ds-maths"`, which is STIX Two Text.
- Turning a question's words into maths is the lessons' formatter. How the sites share it is settled in step 6b.

**The staff menu on a full page:** put `ds-shell--page` on the shell, and everything under the name in `ds-side-items`, after the `ds-side-toggle` button. The menu then stays in view as the page scrolls. On a phone it becomes a bar across the top, and the Menu button opens the rest: the page only has to switch the button's `aria-expanded`. (Step 6b. How it looks on a phone is Open.)

**Something still loading** (J, 30 Dec 2026): a small circle that turns. It has no words you can see, so screen readers get "Loading":
```html
<div class="ds-loading" role="status">…the loader-circle icon…<span class="ds-sr">Loading</span></div>
```
It keeps still for anyone whose device asks for less movement. No progress bars and no "nearly there" messages.

**A unit's colour:** only the student band and its picture use it. Set `--ds-band` on the band. Until J chooses the unit colours it's the menu colour. When they're chosen, add them to `UNIT_BANDS` in `scripts/pairs.js`, light and dark, and the check covers them.

## Copying it into a lesson page (the lesson build)
Lessons are single files, so `design.css` goes inside each page.

1. Read `platform/design/design.css`. Don't change it, and keep the notice at the top (`/*! … */`): the fonts' licence asks for it.
2. Put the fonts in it. For each `url("fonts/NAME.woff2")`, use `url("data:font/woff2;base64,…")` with that file. All sixteen add about 402 KB to a page. To save space, leave out the whole `@font-face` rule for any file you don't put in:
   - always: `lexend-latin` and `lexend-extra` (√, π, ≤, x³), and the same two for Atkinson, in both weights: about 98 KB;
   - for the fallback when KaTeX can't draw something: `stix-latin`, about 42 KB, and `stix-extra` for raised and lowered numbers, about 30 KB;
   - for names with accents: the `latin-ext` and `vietnamese` files. Without them those letters show in the device's own font.
3. Put the result in one `<style>` at the start of the page's styles, and add `class="ds"` to `<body>`.
4. Leave KaTeX as it is. The lesson build already puts the same version in each page, so don't add `katex/` as well.
5. Copy in the icons it uses, and add this once: `<!-- Icons: Lucide, ISC licence, https://lucide.dev/license -->`.

**Take out at the same time,** or the old and new rules fight:
- the `html.jw-dark { filter: invert(1) … }` rules, except inside the lesson content (J, 30 Dec 2026);
- the `body.a11y-font`, `body.a11y-l`, `body.a11y-xl` and `body.ov-…` rules. Put those classes on `<html>` instead of `<body>`;
- the link to Google Fonts (`src/lesson.html` line 17, and `src/books.js` line 571).

A test for the lesson build: a built page asks no other server for anything, and has the same `design.css` as this folder.

## Not here yet
Built with their screens in step 6, from these colours and parts, because they aren't designed yet or belong to one screen: the live class's student tiles, answer bars and board tools; charts, the results grid and the results colours (open); the sign-in page; and the class, student, leader, school admin, parent and company screens.
