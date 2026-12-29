import assert from 'node:assert/strict';
import { test } from 'node:test';
import { toListings } from '../../supabase/functions/find-deals/listing.ts';
import { addPage, bestPrices, feedSearches, twoColumns } from './shopFeed.ts';

const raw = (over = {}) => ({
  title: 'Denim jacket', source: 'Store A', extracted_price: 40, thumbnail: 'https://x/i.jpg',
  product_link: 'https://x/p', product_id: '1', ...over,
});

test('incomplete, free and second-hand results never reach the feed', () => {
  const listings = toListings({
    shopping_results: [
      raw(), raw({ extracted_price: undefined }), raw({ extracted_price: 0 }), raw({ thumbnail: '' }),
      raw({ product_link: undefined }), raw({ second_hand_condition: 'pre-owned' }),
    ],
  });
  assert.equal(listings.length, 1);
  assert.deepEqual(toListings({ error: 'no results' }), []);
});

test('a sale price only shows when the old price really was higher', () => {
  const [sale, notSale] = toListings({
    shopping_results: [raw({ extracted_old_price: 60 }), raw({ extracted_old_price: 40 })],
  });
  assert.equal(sale.wasPrice, 60);
  assert.equal(notSale.wasPrice, undefined);
});

test('prices compare one listing per store, cheapest first', () => {
  const listings = toListings({
    shopping_results: [
      raw({ extracted_price: 50 }), raw({ source: 'Store B', extracted_price: 35 }), raw({ extracted_price: 42 }),
    ],
  });
  assert.deepEqual(bestPrices(listings).map((l) => [l.store, l.price]), [['Store B', 35], ['Store A', 42]]);
});

test('the feed starts with what the user likes and never repeats a search', () => {
  const searches = feedSearches(['Streetwear', 'Vintage'], { Shoes: 5 });
  assert.equal(searches[0], 'streetwear sneakers');
  assert.equal(new Set(searches).size, searches.length);
  assert.deepEqual(feedSearches([], {}, 'Bottom'), ['jeans', 'pants', 'shorts']);
});

test('scrolling on does not show the same item twice', () => {
  const [a] = toListings({ shopping_results: [raw()] });
  assert.equal(addPage([a], [a, { ...a, id: '2' }, { ...a, id: '2' }]).length, 2);
});

test('columns stay level', () => {
  assert.deepEqual(twoColumns([3, 1, 1, 1], (n) => n), [[3], [1, 1, 1]]);
});
