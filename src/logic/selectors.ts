import { dayString, type CheckIn, type Summary } from "../contracts";

const norm = (s: string) => s.trim().toLowerCase();
const isBlocked = (c: CheckIn) => c.blocked.trim() !== "";

/** Blocked entries first; otherwise original order (stable). Never mutates. */
const blockedFirst = (items: CheckIn[]): CheckIn[] =>
  items
    .map((item, i) => ({ item, i }))
    .sort((a, b) => Number(isBlocked(b.item)) - Number(isBlocked(a.item)) || a.i - b.i)
    .map((x) => x.item);

/** `day` and the six local days before it, newest first. */
export function weekDays(day: string): string[] {
  const [y, m, d] = day.split("-").map(Number);
  return Array.from({ length: 7 }, (_, n) => dayString(new Date(y, m - 1, d - n)));
}

export function today(items: CheckIn[], day: string): CheckIn[] {
  return blockedFirst(items.filter((c) => c.day === day));
}

export function history(items: CheckIn[], day: string, person?: string): CheckIn[] {
  const days = weekDays(day);
  const who = person === undefined ? "" : norm(person);
  const inRange = items.filter((c) => days.includes(c.day) && (!who || norm(c.person) === who));
  // Array.sort is stable, so blocked-first order is kept within a day.
  return blockedFirst(inRange).sort((a, b) => days.indexOf(a.day) - days.indexOf(b.day));
}

/** `moods` has 7 entries, oldest to today; a day with no check-ins is 0 (real moods are 1-5). */
export function summary(items: CheckIn[], day: string): Summary {
  const todays = items.filter((c) => c.day === day);
  const moods = weekDays(day)
    .reverse()
    .map((d) => {
      const m = items.filter((c) => c.day === d).map((c) => c.mood);
      return m.length ? m.reduce((a, b) => a + b, 0) / m.length : 0;
    });
  return { count: todays.length, openBlockers: todays.filter(isBlocked).length, moods };
}
