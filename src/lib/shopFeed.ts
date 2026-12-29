import type { Listing } from '../../supabase/functions/find-deals/listing';

export const SHOP_CATEGORIES = ['Top', 'Bottom', 'Outerwear', 'Shoes', 'Accessory'] as const;

const WORDS: Record<string, string[]> = {
  Top: ['t-shirt', 'sweater', 'shirt'],
  Bottom: ['jeans', 'pants', 'shorts'],
  Outerwear: ['jacket', 'coat', 'hoodie'],
  Shoes: ['sneakers', 'boots', 'loafers'],
  Accessory: ['belt', 'cap', 'bag'],
};

/**
 * The searches behind the feed, in the order it scrolls through them: the user's
 * styles, with the categories they swipe right on first.
 */
export function feedSearches(
  styles: string[],
  scores: Record<string, number>,
  category?: string
): string[] {
  const categories = category
    ? [category]
    : [...SHOP_CATEGORIES].sort((a, b) => (scores[b] ?? 0) - (scores[a] ?? 0));
  const looks = styles.length > 0 ? styles : [''];
  return [0, 1, 2].flatMap((round) =>
    categories.map((c, i) => `${looks[(i + round) % looks.length]} ${WORDS[c][round]}`.trim().toLowerCase())
  );
}

/** Adds a page to the feed, skipping anything already in it. */
export function addPage(feed: Listing[], page: Listing[]): Listing[] {
  const seen = new Set(feed.map((l) => l.id));
  return [...feed, ...page.filter((l) => !seen.has(l.id) && seen.add(l.id))];
}

/** The cheapest listing from each store, lowest price first. */
export function bestPrices(listings: Listing[]): Listing[] {
  const byStore = new Map<string, Listing>();
  for (const listing of listings) {
    const current = byStore.get(listing.store);
    if (!current || listing.price < current.price) byStore.set(listing.store, listing);
  }
  return [...byStore.values()].sort((a, b) => a.price - b.price);
}

/** Splits tiles over two columns, always adding to the shorter one. */
export function twoColumns<T>(tiles: T[], height: (tile: T) => number): [T[], T[]] {
  const columns: [T[], T[]] = [[], []];
  const heights = [0, 0];
  for (const tile of tiles) {
    const i = heights[0] <= heights[1] ? 0 : 1;
    columns[i].push(tile);
    heights[i] += height(tile);
  }
  return columns;
}
