import type { Entry } from "@/data/types";
import { daysBetween } from "@/lib/metrics";

/**
 * Releases from the last `days` days, newest first.
 *
 * The window is measured back from the dataset's verification date, not from
 * the visitor's clock: the page is static, so "today" would only be the build
 * date anyway, and anchoring on the data keeps the block from going empty
 * when a weekly update is late. Month-precision entries are left out — with
 * no day they cannot honestly be placed inside a 30-day window.
 */
export function recentEntries(entries: Entry[], anchorISO: string, days = 30): Entry[] {
  return entries
    .filter((e) => {
      if (e.datePrecision !== "day") return false;
      const age = daysBetween(e.date, anchorISO);
      return age >= 0 && age < days;
    })
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

/** The ISO date `days` before `iso` — the first day the window covers is the day after. */
export function isoMinusDays(iso: string, days: number): string {
  const d = new Date(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)));
  d.setUTCDate(d.getUTCDate() - days);
  return d.toISOString().slice(0, 10);
}
