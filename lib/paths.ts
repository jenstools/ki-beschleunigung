import { logoSlug } from "@/lib/logos";

/**
 * URL rules for the per-release and per-house pages. Kept free of any data
 * import so client components (the timeline cards) can build links without
 * pulling the whole dataset into their bundle a second time.
 */

/**
 * A house only gets its own page from this many releases on. A one-release
 * house page would repeat that release's page almost word for word — two thin
 * URLs competing for the same query instead of one good one. Those houses are
 * still listed on `/haus`, linking straight to their release.
 */
export const HOUSE_PAGE_MIN = 2;

export function modelPath(id: string): string {
  return `/modell/${id}`;
}

/** URL segment for a house — same rule as the logo filenames. */
export function houseSlug(house: string): string {
  return logoSlug(house);
}

export function housePath(house: string): string {
  return `/haus/${houseSlug(house)}`;
}
