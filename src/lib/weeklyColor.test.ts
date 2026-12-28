import assert from 'node:assert/strict';
import { test } from 'node:test';
import { WEEKLY_COLORS, weeklyColor } from './weeklyColor.ts';

test('the colour holds from Monday to Sunday and changes the next Monday', () => {
  const monday = weeklyColor(new Date(2026, 11, 28, 0, 1));
  assert.equal(weeklyColor(new Date(2027, 0, 3, 23, 59)), monday);
  assert.notEqual(weeklyColor(new Date(2027, 0, 4)), monday);
});

test('every colour gets its week before one repeats', () => {
  const seen = WEEKLY_COLORS.map((_, i) => weeklyColor(new Date(2027, 2, 1 + i * 7)).name);
  assert.equal(new Set(seen).size, WEEKLY_COLORS.length);
});
