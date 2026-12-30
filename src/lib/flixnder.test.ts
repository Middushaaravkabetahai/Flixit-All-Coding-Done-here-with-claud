import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dealNext, likedStyles, type Style } from './flixnder.ts';

const S: Style[] = [
  { id: 'tee', title: '', category: 'Top', color: 'White' },
  { id: 'jeans', title: '', category: 'Bottom', color: 'Black' },
  { id: 'denim', title: '', category: 'Outerwear', color: 'Blue' },
  { id: 'black-denim', title: '', category: 'Outerwear', color: 'Black' },
  { id: 'boots', title: '', category: 'Shoes', color: 'Black' },
  { id: 'sneakers', title: '', category: 'Shoes', color: 'White' },
];
const ids = (deck: Style[]) => deck.map((s) => s.id);

test('every style is dealt once, and seen ones are not dealt again', () => {
  assert.deepEqual(ids(dealNext(S, [], [])).sort(), S.map((s) => s.id).sort());
  assert.ok(!ids(dealNext(S, [], ['tee', 'boots'])).includes('boots'));
  assert.deepEqual(dealNext(S, [], S.map((s) => s.id)), []);
});

test('liking black clothes brings the other black ones forward', () => {
  const next = dealNext(S, [{ id: 'jeans', direction: 'like' }], ['jeans']);
  assert.deepEqual(ids(next).slice(0, 2).sort(), ['black-denim', 'boots']);
});

test('passing on a color pushes it back', () => {
  const next = dealNext(S, [{ id: 'jeans', direction: 'pass' }], ['jeans']);
  assert.notEqual(next[0].color, 'Black');
  assert.equal(next[next.length - 1].color, 'Black');
});

test('the same kind of piece is not dealt twice in a row', () => {
  const next = dealNext(S, [{ id: 'denim', direction: 'like' }], ['denim']);
  assert.notEqual(next[0].category, 'Outerwear');
});

test('liked is newest first, and a later pass takes a style back out', () => {
  const swipes = [
    { id: 'tee', direction: 'like' },
    { id: 'jeans', direction: 'like' },
    { id: 'tee', direction: 'pass' },
    { id: 'boots', direction: 'like' },
  ] as const;
  assert.deepEqual(ids(likedStyles(S, [...swipes])), ['boots', 'jeans']);
});
