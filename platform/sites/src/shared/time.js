// Dates and times in words, always in UK time, whatever the device is set to.
const ZONE = "Europe/London", DAY = 864e5;
const words = (options) => { const f = new Intl.DateTimeFormat("en-GB", { timeZone: ZONE, ...options }); return (at) => f.format(new Date(at)); };
const numbers = words({ year: "numeric", month: "2-digit", day: "2-digit" });
const hour = words({ hour: "2-digit", hourCycle: "h23" });
const weekday = words({ weekday: "long" }), dayMonth = words({ day: "numeric", month: "long" }), clock = words({ hour: "2-digit", minute: "2-digit", hourCycle: "h23" });

// which day it is, as a number that goes up by 1 each day
const dayOf = (at) => { const [d, m, y] = numbers(at).split("/").map(Number); return Date.UTC(y, m - 1, d) / DAY; };

/** "Thursday 8 January" */
export const longDate = (at) => `${weekday(at)} ${dayMonth(at)}`;

/** Today's greeting, with the same hours as today's staff area. */
export const greeting = (at) => { const h = Number(hour(at)); return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening"; };

/** When something happened: "10:42", "Yesterday", "Monday", "8 January" */
export function when(at, now) {
  const ago = dayOf(now) - dayOf(at);
  return ago <= 0 ? clock(at) : ago === 1 ? "Yesterday" : ago < 7 ? weekday(at) : dayMonth(at);
}

/** When work is due: "Due today", "Due tomorrow", "Due Friday", "Due 19 January", and once it's past, "Was due Monday" */
export function dueWords(at, now) {
  const days = dayOf(at) - dayOf(now), past = new Date(at) <= new Date(now);
  const day = days === 0 ? "today" : days === 1 ? "tomorrow" : days === -1 ? "yesterday" : Math.abs(days) < 7 ? weekday(at) : dayMonth(at);
  return `${past ? "Was due" : "Due"} ${day}`;
}

/** A lesson to hand in online, once it's marked as taught: "Online, due Monday". at: null if it has no deadline */
export function onlineWords(at, now) {
  const due = at === null ? "No deadline" : dueWords(at, now);
  return `Online, ${due[0].toLowerCase()}${due.slice(1)}`;
}

/** The same moment some whole weeks later or earlier: the same time of day, even when the clocks have changed between. */
export function weeksOn(at, weeks) {
  const moved = new Date(new Date(at).getTime() + weeks * 7 * DAY), out = (Number(hour(moved)) - Number(hour(at)) + 36) % 24 - 12;
  return new Date(moved.getTime() - out * 36e5).toISOString();
}
/** 8am on the Monday of this week, in UK time */
export function monday(now) {
  const back = (new Date(dayOf(now) * DAY).getUTCDay() + 6) % 7, utc = (dayOf(now) - back) * DAY + 8 * 36e5;
  return utc - (Number(hour(utc)) - 8) * 36e5;
}
