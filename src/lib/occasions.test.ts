import assert from 'node:assert/strict';
import { test } from 'node:test';
import { budgetSearch, itemsFor, missingPieces, type Preset } from './occasions.ts';
import { buildOutfit } from './outfitPlanner.ts';
import type { WardrobeItem } from './wardrobe.ts';

const mk = (id: string, category: string, occasions: string[]): WardrobeItem => ({
  id, category, occasions, image_path: '', color: null, brand: null, created_at: '',
});
const closet = [
  mk('hoodie', 'Top', ['School']),
  mk('shirt', 'Top', ['Wedding', 'Going out']),
  mk('jeans', 'Bottom', ['School']),
  mk('slacks', 'Bottom', ['Wedding']),
  mk('raincoat', 'Outerwear', ['Rain']),
  mk('school raincoat', 'Outerwear', ['Rain', 'School']),
  mk('denim jacket', 'Outerwear', ['School']),
  mk('unmarked', 'Shoes', []),
];
const preset = (over: Partial<Preset>): Preset => ({ occasion: null, weather: null, ...over });
const ids = (p: Preset) => itemsFor(closet, p).map((item) => item.id);

test('a wedding outfit only uses clothes marked for weddings', () => {
  const wedding = preset({ occasion: 'Wedding' });
  for (let seed = 0; seed < 50; seed++) {
    const outfit = buildOutfit(itemsFor(closet, wedding), { seed });
    assert.equal(outfit.Top?.id, 'shirt');
    assert.equal(outfit.Bottom?.id, 'slacks');
    assert.deepEqual(missingPieces(outfit, wedding), ['Shoes']);
  }
});

test('nothing chosen means the whole closet', () => {
  assert.equal(ids(preset({})).length, closet.length);
});

test('rain changes the jacket and shoes, not what is under them', () => {
  assert.deepEqual(ids(preset({ occasion: 'School', weather: 'Rain' })), [
    'hoodie', 'jeans', 'school raincoat',
  ]);
});

test('a plain raincoat beats going to a wedding with none', () => {
  assert.deepEqual(ids(preset({ occasion: 'Wedding', weather: 'Rain' })), [
    'shirt', 'slacks', 'raincoat', 'school raincoat',
  ]);
});

test('snow without a coat says a coat is missing', () => {
  const snow = preset({ weather: 'Snow' });
  assert.deepEqual(missingPieces(buildOutfit(itemsFor(closet, snow), { seed: 1 }), snow), [
    'Shoes', 'Outerwear',
  ]);
});

test('budget searches say what the piece is for', () => {
  const both = preset({ occasion: 'Wedding', weather: 'Rain' });
  assert.equal(budgetSearch(both, 50, 'Top'), 'wedding guest top under $50');
  assert.equal(budgetSearch(both, 50, 'Outerwear'), 'rain jacket under $50');
  assert.equal(budgetSearch(both, 25), 'wedding guest rain outfit under $25');
});
