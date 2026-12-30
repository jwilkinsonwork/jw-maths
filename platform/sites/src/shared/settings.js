// A person's own dark mode and text size. Kept in this browser, as today. early.js puts them on the page.
const DARK = "jw-dark", READING = "jw-reading-help";

function keep(key, value) {
  try { localStorage.setItem(key, value); } catch { /* storage is off: the choice can't be kept */ }
}
function reading() {
  try { return JSON.parse(localStorage.getItem(READING)) || {}; } catch { return {}; }
}

export const SIZES = [["", "Normal"], ["a11y-l", "Large"], ["a11y-xl", "Extra large"]]; // today's names for them

export const settings = () => ({
  dark: document.documentElement.classList.contains("jw-dark"),
  size: SIZES.find(([k]) => k && document.documentElement.classList.contains(k))?.[0] ?? "",
});
export function setDark(on) {
  keep(DARK, on ? "1" : "0");
  window.applySettings();
}
export function setSize(size) {
  keep(READING, JSON.stringify({ ...reading(), size })); // the student settings kept with it stay as they were
  window.applySettings();
}
