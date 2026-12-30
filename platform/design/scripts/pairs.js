// Every pair of colours the design system puts together. The contrast check fails if one is too close, and the
// tests fail if components.css uses a pair, or a colour, that isn't listed here.

export const LEVELS = ["green", "yellow", "red", "bronze", "silver", "gold"];

// Text, 4.5:1. [text, what it's on]
export const TEXT = [
  ...["ground", "card", "subtle", "done-tint", "due-tint", "info-tint", "extra-tint"].map((on) => ["text", on]),
  ...["ground", "card", "subtle", "info-tint", "extra-tint"].map((on) => ["muted", on]),
  ...["ground", "card", "subtle", "info-tint", "extra-tint"].map((on) => ["button", on]),
  ["on-button", "button"], ["on-accent", "accent"], ["card", "text"],
  ...["done", "due", "info", "extra"].flatMap((c) => [[c, `${c}-tint`], [c, "card"], [c, "ground"]]),
  ["on-done", "done"], ["on-missed", "missed"], ["on-live", "live"], ["on-upcoming", "upcoming"],
  ...["correct", "not-yet", "problem"].flatMap((c) => [[c, "card"], [c, "ground"]]),
  // the band: also when a unit's own colour is used (UNIT_BANDS below)
  ["on-band", "band"], ["on-band-soft", "band"], ["on-band", "band-lift over band"],
  // proposed question levels
  ...LEVELS.flatMap((l) => [[`level-${l}-on`, `level-${l}`], ...["card", "ground", "subtle", `level-${l}-tint`].map((on) => [`level-${l}-text`, on])]),
];

// Icons, edges and filled shapes, 3:1
export const SHAPES = [
  ...["card", "ground", "subtle"].map((on) => ["edge", on]),
  ...["card", "ground", "subtle", "done-tint", "due-tint", "info-tint", "extra-tint"].map((on) => ["focus", on]),
  ["on-band", "band"], ["accent", "band"], ["accent", "band-lift over band"],
  ["done", "subtle"], ["done", "card"], ["due", "card"], ["missed", "card"], ["problem", "card"], ["button", "subtle"],
  ...LEVELS.flatMap((l) => [[`level-${l}`, "card"], [`level-${l}`, "ground"]]),
];

// Too pale to be seen by themselves, so nothing depends on them. Each says what does the job instead
export const DECORATIVE = [
  ["border", "card", "Lines between things and round cards and buttons. Fields use the edge colour; a button has its words or icon"],
  ["accent", "card", "Counts have their number, and a live block has an edge"],
  ["subtle", "card", "Tracks and coming-up blocks: the number is beside them, and blocks have an edge"],
  ["band-lift", "band", "The pill and the menu item you're on: the words are bold"],
];

// Each unit's band colour, light and dark, once J has chosen them: { name: { light: "#…", dark: "#…" } }
export const UNIT_BANDS = {};
