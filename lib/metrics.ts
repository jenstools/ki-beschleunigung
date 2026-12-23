import type { Entry, Modality } from "@/data/types";
import { MODALITY_ORDER } from "@/data/types";

export function parseYear(date: string): number {
  return Number(date.slice(0, 4));
}

export function parseMonth(date: string): number {
  return Number(date.slice(5, 7)) || 1;
}

export type CadenceBucket = {
  key: string;
  year: number;
  /** Position within the year: 1-4 for quarters, 1-12 for months. */
  period: number;
  /** German period name: "Q1 2023" / "März 2023". */
  label: string;
  total: number;
  byModality: Record<Modality, number>;
};

/** Releases per quarter or month across the full window, gap-filled so empty periods show. */
export function cadence(
  entries: Entry[],
  granularity: Granularity,
): CadenceBucket[] {
  if (entries.length === 0) return [];
  const perYear = granularity === "month" ? 12 : 4;
  // Periods since year 0, used as a monotonic x-axis.
  const indexOf = (date: string) =>
    parseYear(date) * perYear +
    Math.floor(((parseMonth(date) - 1) * perYear) / 12);
  const indices = entries.map((e) => indexOf(e.date));
  const min = Math.min(...indices);
  const max = Math.max(...indices);

  const buckets: CadenceBucket[] = [];
  for (let i = min; i <= max; i++) {
    const year = Math.floor(i / perYear);
    const period = (i % perYear) + 1;
    const month = String(period).padStart(2, "0");
    buckets.push({
      key: granularity === "month" ? `${year}-${month}` : `${year}-Q${period}`,
      year,
      period,
      label:
        granularity === "month"
          ? `${MONTHS_DE_FULL[period - 1]} ${year}`
          : `Q${period} ${year}`,
      total: 0,
      byModality: { text: 0, image: 0, video: 0, audio: 0 },
    });
  }

  for (const e of entries) {
    const b = buckets[indexOf(e.date) - min];
    b.total += 1;
    b.byModality[e.modality] += 1;
  }

  return buckets;
}

export function countsByModality(entries: Entry[]): Record<Modality, number> {
  const counts: Record<Modality, number> = {
    text: 0,
    image: 0,
    video: 0,
    audio: 0,
  };
  for (const e of entries) counts[e.modality] += 1;
  return counts;
}

export function countsByLicense(entries: Entry[]): { open: number; closed: number } {
  let open = 0;
  let closed = 0;
  for (const e of entries) (e.license === "open" ? open++ : closed++);
  return { open, closed };
}

export type Granularity = "month" | "quarter";

export type PeriodGroup = {
  key: string;
  label: string;
  year: number;
  /** 1-12 in month mode, undefined in quarter mode. */
  month?: number;
  /** 1-4 in quarter mode, undefined in month mode. */
  quarter?: number;
  entries: Entry[];
};

/**
 * Group entries into chronological periods (month or quarter). Entries within a
 * group are sorted strictly by date so the reader sees what came first.
 */
export function groupByPeriod(
  entries: Entry[],
  granularity: Granularity,
): PeriodGroup[] {
  const sorted = [...entries].sort((a, b) => (a.date < b.date ? -1 : 1));
  const groups: PeriodGroup[] = [];
  for (const e of sorted) {
    const year = parseYear(e.date);
    let key: string;
    let label: string;
    let month: number | undefined;
    let quarter: number | undefined;
    if (granularity === "month") {
      month = parseMonth(e.date);
      key = `${year}-${String(month).padStart(2, "0")}`;
      label = `${MONTHS_DE_FULL[month - 1]} ${year}`;
    } else {
      quarter = Math.floor((parseMonth(e.date) - 1) / 3) + 1;
      key = `${year}-Q${quarter}`;
      label = `Q${quarter} ${year}`;
    }
    let g = groups.find((x) => x.key === key);
    if (!g) {
      g = { key, label, year, month, quarter, entries: [] };
      groups.push(g);
    }
    g.entries.push(e);
  }
  return groups;
}

const MONTHS_DE_FULL = [
  "Januar", "Februar", "März", "April", "Mai", "Juni",
  "Juli", "August", "September", "Oktober", "November", "Dezember",
];

const MONTHS_DE_SHORT = [
  "Jan.", "Feb.", "März", "Apr.", "Mai", "Juni",
  "Juli", "Aug.", "Sept.", "Okt.", "Nov.", "Dez.",
];

/** German long date: "14. März 2023" (day) or "März 2023" (month precision). */
export function formatDate(date: string, precision: "day" | "month"): string {
  const y = parseYear(date);
  const m = MONTHS_DE_FULL[parseMonth(date) - 1];
  if (precision === "month") return `${m} ${y}`;
  const d = Number(date.slice(8, 10));
  return `${d}. ${m} ${y}`;
}

/** Day number for the timeline rail, or "" when only the month is known. */
export function dayNumber(date: string, precision: "day" | "month"): string {
  if (precision === "month") return "";
  return String(Number(date.slice(8, 10)));
}

/** Short month + year: "März 2023" / "Sept. 2024". */
export function monthYear(date: string): string {
  return `${MONTHS_DE_SHORT[parseMonth(date) - 1]} ${parseYear(date)}`;
}

/** Whole days between two ISO dates (b - a). Day defaults to the 1st if unknown. */
export function daysBetween(a: string, b: string): number {
  const da = Date.UTC(+a.slice(0, 4), +a.slice(5, 7) - 1, +a.slice(8, 10) || 1);
  const db = Date.UTC(+b.slice(0, 4), +b.slice(5, 7) - 1, +b.slice(8, 10) || 1);
  return Math.round((db - da) / 86_400_000);
}

/** The same calendar day one year earlier; 29 February falls back to the 28th. */
export function oneYearBefore(iso: string): string {
  const year = parseYear(iso) - 1;
  const rest = iso.slice(5, 10);
  return `${year}-${rest === "02-29" ? "02-28" : rest}`;
}

export function domainOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}
