import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { imageTypeFor } from './imageType.ts';
import { recoveryTokensFrom } from './recoveryLink.ts';

// Things that only break on a real phone, so neither tsc nor the web preview
// notices them.

test('nothing imports the expo-file-system entry whose read methods throw', () => {
  for (const file of readdirSync('src/lib').filter((f) => !f.includes('.test.'))) {
    assert.doesNotMatch(readFileSync(`src/lib/${file}`, 'utf8'), /from 'expo-file-system'/, file);
  }
});

test('image types are valid even when Android gives no extension', () => {
  assert.equal(imageTypeFor('file:///a/b.JPG').mimeType, 'image/jpeg');
  assert.equal(imageTypeFor('file:///a/b.png').mimeType, 'image/png');
  assert.deepEqual(imageTypeFor('content://media/picker/0/1000'), {
    extension: 'jpg',
    mimeType: 'image/jpeg',
  });
});

test('reset links yield tokens, and expired ones an error', () => {
  assert.deepEqual(
    recoveryTokensFrom('flixit://reset-password#access_token=a&refresh_token=b&type=recovery'),
    { access_token: 'a', refresh_token: 'b' }
  );
  assert.ok('error' in recoveryTokensFrom('flixit://reset-password#error_code=otp_expired'));
});
