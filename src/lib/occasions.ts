import type { Outfit, OutfitSlot } from './outfitPlanner';
import type { WardrobeItem } from './wardrobe';

export const OCCASIONS = ['Everyday', 'School', 'Going out', 'Dance', 'Wedding', 'Sport'] as const;
export type Occasion = (typeof OCCASIONS)[number];

export const WEATHER = ['Rain', 'Snow'] as const;
export type Weather = (typeof WEATHER)[number];

/** What to dress for. Both can be on at once, e.g. school in the rain. */
export type Preset = { occasion: Occasion | null; weather: Weather | null };

export const BUDGETS = [25, 50, 100] as const;

/** Rain and snow only matter for what's on the outside. */
function facesWeather(category: string): boolean {
  return category === 'Outerwear' || category === 'Shoes';
}

/**
 * The clothes that suit a preset. Only pieces marked for the occasion count: a
 * guess here means sweatpants at a wedding. In rain or snow, the jacket and shoes
 * have to be marked for that weather, and it outranks the occasion if nothing is
 * marked for both.
 */
export function itemsFor(items: WardrobeItem[], { occasion, weather }: Preset): WardrobeItem[] {
  const marked = (item: WardrobeItem, tag: string | null) =>
    tag === null || Boolean(item.occasions?.includes(tag));

  return items.filter((item) => {
    if (!weather || !facesWeather(item.category)) return marked(item, occasion);
    if (!marked(item, weather)) return false;
    const suitsBoth = items.some(
      (other) =>
        other.category === item.category && marked(other, weather) && marked(other, occasion)
    );
    return !suitsBoth || marked(item, occasion);
  });
}

/** The pieces this outfit can't go without and doesn't have. */
export function missingPieces(outfit: Outfit, { weather }: Preset): OutfitSlot[] {
  const needed: OutfitSlot[] = ['Top', 'Bottom', 'Shoes'];
  if (weather) needed.push('Outerwear');
  return needed.filter((slot) => !outfit[slot]);
}

const OCCASION_WORDS: Record<Occasion, string> = {
  Everyday: 'casual',
  School: 'school',
  'Going out': 'going out',
  Dance: 'school dance',
  Wedding: 'wedding guest',
  Sport: 'workout',
};

const PIECE_WORDS: Record<OutfitSlot, string> = {
  Top: 'top',
  Bottom: 'pants',
  Outerwear: 'jacket',
  Shoes: 'shoes',
  Accessory: 'accessories',
};

/** e.g. "wedding guest top under $50", "rain jacket under $25". */
export function budgetSearch(
  { occasion, weather }: Preset,
  budget: number,
  piece?: OutfitSlot
): string {
  const words =
    piece && weather && facesWeather(piece)
      ? [weather.toLowerCase(), PIECE_WORDS[piece]]
      : [
          occasion && OCCASION_WORDS[occasion],
          !piece && weather && weather.toLowerCase(),
          piece ? PIECE_WORDS[piece] : 'outfit',
        ];
  return `${words.filter(Boolean).join(' ')} under $${budget}`;
}
