import type { Entry } from "@/data/types";
import { entries } from "@/data/timeline";
import { chronological, releases } from "@/lib/clusters";
import { formatDate } from "@/lib/metrics";
import { HOUSE_PAGE_MIN, houseSlug } from "@/lib/paths";

export { HOUSE_PAGE_MIN, housePath, houseSlug, modelPath } from "@/lib/paths";

/**
 * Lookups for the per-release (`/modell/[id]`) and per-house (`/haus/[slug]`)
 * pages. Everything here is derived from `data/timeline.ts` at build time, so a
 * new entry gets its page, its sitemap row and its card link without any
 * second registry to keep in sync.
 */

/** Every release, oldest first. The two personal markers get no page. */
export const RELEASES: Entry[] = chronological(releases(entries));

export function releaseById(id: string): Entry | undefined {
  return RELEASES.find((e) => e.id === id);
}

export type House = { house: string; slug: string; releases: Entry[] };

/** Houses by release count (desc), then name. Releases inside each are oldest first. */
export const HOUSES: House[] = (() => {
  const by = new Map<string, Entry[]>();
  for (const e of RELEASES) {
    const list = by.get(e.house) ?? [];
    list.push(e);
    by.set(e.house, list);
  }
  const out = [...by.entries()].map(([house, rel]) => ({
    house,
    slug: houseSlug(house),
    releases: rel,
  }));
  // Two houses whose names differ only in punctuation would share a URL.
  const seen = new Map<string, string>();
  for (const h of out) {
    const prev = seen.get(h.slug);
    if (prev) throw new Error(`House slug collision: "${prev}" and "${h.house}" -> ${h.slug}`);
    seen.set(h.slug, h.house);
  }
  return out.sort(
    (a, b) => b.releases.length - a.releases.length || a.house.localeCompare(b.house, "de"),
  );
})();

/** Houses that get their own page. */
export const HOUSES_WITH_PAGE: House[] = HOUSES.filter(
  (h) => h.releases.length >= HOUSE_PAGE_MIN,
);

export function houseBySlug(slug: string): House | undefined {
  return HOUSES_WITH_PAGE.find((h) => h.slug === slug);
}

/** True when the house has its own page (so a link to it will not 404). */
export function hasHousePage(house: string): boolean {
  return HOUSES_WITH_PAGE.some((h) => h.house === house);
}

/** The release directly before and after `e` in the same modality. */
export function modalityNeighbours(e: Entry): { prev?: Entry; next?: Entry } {
  const lane = RELEASES.filter((r) => r.modality === e.modality);
  const i = lane.findIndex((r) => r.id === e.id);
  return { prev: lane[i - 1], next: lane[i + 1] };
}

/** Other releases from the same house, newest first. */
export function sameHouse(e: Entry, limit = 6): Entry[] {
  return RELEASES.filter((r) => r.house === e.house && r.id !== e.id)
    .reverse()
    .slice(0, limit);
}

/** Releases (any house, any modality) in the same calendar month. */
export function sameMonth(e: Entry): Entry[] {
  const m = e.date.slice(0, 7);
  return RELEASES.filter((r) => r.id !== e.id && r.date.slice(0, 7) === m);
}

/** "4. Dezember 2026", or "Dezember 2026" for month-precision dates. */
export function dateLabel(e: Pick<Entry, "date" | "datePrecision">): string {
  return formatDate(e.date, e.datePrecision);
}

/** Trim a sentence to at most `max` characters on a word boundary. */
export function clip(s: string, max: number): string {
  if (s.length <= max) return s;
  const cut = s.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" "))}…`;
}
