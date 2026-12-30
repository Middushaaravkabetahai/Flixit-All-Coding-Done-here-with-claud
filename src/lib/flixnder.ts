import type { OutfitSlot } from './outfitPlanner';

export type Style = { id: string; title: string; category: OutfitSlot; color: string };
export type Swipe = { id: string; direction: 'like' | 'pass' };

/** Likes minus passes on the same kind of piece, and again on the same color. */
function score(style: Style, styles: Style[], swipes: Swipe[]): number {
  let total = 0;
  for (const swipe of swipes) {
    const swiped = styles.find((s) => s.id === swipe.id);
    if (!swiped) continue;
    const vote = swipe.direction === 'like' ? 1 : -1;
    if (swiped.category === style.category) total += vote;
    if (swiped.color === style.color) total += vote;
  }
  return total;
}

/**
 * The cards still to come, the ones you're likeliest to like first. Never the
 * same kind of piece twice in a row while there's something else left, so liking
 * one jacket doesn't deal five more.
 */
export function dealNext<T extends Style>(styles: T[], swipes: Swipe[], seen: string[]): T[] {
  const left = styles
    .filter((style) => !seen.includes(style.id))
    .map((style) => ({ style, score: score(style, styles, swipes) }))
    .sort((a, b) => b.score - a.score)
    .map(({ style }) => style);

  const deck: T[] = [];
  let last = styles.find((style) => style.id === seen[seen.length - 1])?.category;
  while (left.length > 0) {
    const next = Math.max(0, left.findIndex((style) => style.category !== last));
    const [style] = left.splice(next, 1);
    deck.push(style);
    last = style.category;
  }
  return deck;
}

/** Everything whose latest swipe was a like, newest first. */
export function likedStyles<T extends Style>(styles: T[], swipes: Swipe[]): T[] {
  const latest = new Map<string, Swipe['direction']>();
  for (const { id, direction } of swipes) {
    latest.delete(id);
    latest.set(id, direction);
  }
  return [...latest]
    .filter(([, direction]) => direction === 'like')
    .reverse()
    .flatMap(([id]) => styles.find((style) => style.id === id) ?? []);
}
