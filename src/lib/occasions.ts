import type { Outfit, OutfitSlot } from './outfitPlanner';
import type { WardrobeItem } from './wardrobe';

export const OCCASIONS = ['Everyday', 'School', 'Going out', 'Sport', 'Wedding'] as const;
export type Occasion = (typeof OCCASIONS)[number];

export const BUDGETS = [25, 50, 100] as const;

/** Only pieces marked for the occasion. A guess here means sweatpants at a wedding. */
export function itemsFor(items: WardrobeItem[], occasion: Occasion | null): WardrobeItem[] {
  return occasion ? items.filter((item) => item.occasions?.includes(occasion)) : items;
}

/** The pieces an outfit can't go without that this one is missing. */
export function missingPieces(outfit: Outfit): OutfitSlot[] {
  return (['Top', 'Bottom', 'Shoes'] as const).filter((slot) => !outfit[slot]);
}

const OCCASION_WORDS: Record<Occasion, string> = {
  Everyday: 'casual',
  School: 'school',
  'Going out': 'going out',
  Sport: 'workout',
  Wedding: 'wedding guest',
};

const PIECE_WORDS: Record<OutfitSlot, string> = {
  Top: 'top',
  Bottom: 'pants',
  Outerwear: 'jacket',
  Shoes: 'shoes',
  Accessory: 'accessories',
};

/** e.g. "wedding guest shoes under $50", or a whole outfit when no piece is given. */
export function budgetSearch(occasion: Occasion, budget: number, piece?: OutfitSlot): string {
  return `${OCCASION_WORDS[occasion]} ${piece ? PIECE_WORDS[piece] : 'outfit'} under $${budget}`;
}
