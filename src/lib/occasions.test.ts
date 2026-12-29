import assert from 'node:assert/strict';
import { test } from 'node:test';
import { budgetSearch, itemsFor, missingPieces } from './occasions.ts';
import { buildOutfit } from './outfitPlanner.ts';
import type { WardrobeItem } from './wardrobe.ts';

const mk = (id: string, category: string, occasions: string[]): WardrobeItem => ({
  id, category, occasions, image_path: '', color: null, brand: null, created_at: '',
});
const closet = [
  mk('hoodie', 'Top', ['School']),
  mk('shirt', 'Top', ['Wedding', 'Going out']),
  mk('slacks', 'Bottom', ['Wedding']),
  mk('unmarked', 'Shoes', []),
];

test('a wedding outfit only uses clothes marked for weddings', () => {
  for (let seed = 0; seed < 50; seed++) {
    const outfit = buildOutfit(itemsFor(closet, 'Wedding'), { seed });
    assert.equal(outfit.Top?.id, 'shirt');
    assert.equal(outfit.Bottom?.id, 'slacks');
    assert.deepEqual(missingPieces(outfit), ['Shoes']);
  }
});

test('no occasion means the whole closet', () => {
  assert.equal(itemsFor(closet, null).length, 4);
});

test('budget searches name the occasion, the piece and the price', () => {
  assert.equal(budgetSearch('Wedding', 50), 'wedding guest outfit under $50');
  assert.equal(budgetSearch('Wedding', 50, 'Shoes'), 'wedding guest shoes under $50');
});
