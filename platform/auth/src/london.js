// Days and midnights by the clock in London, summer time or winter time.
const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
export const inLondon = (ms) => Object.fromEntries(parts.formatToParts(new Date(ms)).map((p) => [p.type, Number(p.value)]));

const two = (n) => String(n).padStart(2, "0");
export function dayOf(ms) { // "2026-12-26"
  const { year, month, day } = inLondon(ms);
  return `${year}-${two(month)}-${two(day)}`;
}
// the midnight that starts this day, or one so many days later. London is never more than an hour ahead of UTC, and its
// clocks change after midnight, so the hour there at midnight UTC is how far ahead it is
function midnight(ms, later) {
  const { year, month, day } = inLondon(ms), utc = Date.UTC(year, month - 1, day + later);
  return utc - inLondon(utc).hour * 36e5;
}
export const lastMidnight = (ms) => midnight(ms, 0);
export const nextMidnight = (ms) => midnight(ms, 1);

// Is this moment in school hours: a weekday, between that day's times, and not in a holiday? (Code.gs: schoolAt)
// hours: { 1 (Monday) to 5: ["08:30", "15:30"], or [] for closed }. holidays: [{ from: "2026-12-21", to: "2027-01-03" }]
export function inSchoolHours(ms, hours, holidays = []) {
  const { hour, minute } = inLondon(ms), now = `${two(hour)}:${two(minute)}`, day = dayOf(ms);
  const [from, to] = hours[new Date(`${day}T12:00:00Z`).getUTCDay()] || [];
  return !!from && from <= now && now < to && !holidays.some((h) => h.from <= day && day <= h.to);
}
