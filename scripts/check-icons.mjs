// Guards against the sub-marks drifting apart.
//
// The same five marks are drawn in brand/icons/*.svg (the source of truth) and
// src/components/icons.tsx (the app's tab bar). Nothing links them, so this
// compares the geometry and exits non-zero if they disagree.
//
// Run with: npm run icons:check
import { readFileSync } from 'node:fs';

// \bd=" rather than d=", because `id="bracket-tl"` contains the substring
// `d="bracket-tl"` and an earlier version of this check read ids as geometry.
const D = /(?:^|\s)d="([^"]+)"/g;
const BOX = /x="([^"]*)"\s+y="([^"]*)"\s+width="([^"]*)"\s+height="([^"]*)"\s+rx="([^"]*)"/g;
const TRANSFORM = /transform="([^"]+)"/g;

const shapes = (text) =>
  [
    ...[...text.matchAll(D)].map((m) => `d:${m[1].replace(/\s+/g, ' ').trim()}`),
    ...[...text.matchAll(BOX)].map((m) => `box:${m.slice(1).join(',')}`),
    ...[...text.matchAll(TRANSFORM)].map((m) => `t:${m[1].replace(/\s+/g, ' ').trim()}`),
  ].sort();

const tsx = readFileSync('src/components/icons.tsx', 'utf8');

// [component name, brand filename]
const MARKS = {
  fyp: ['FypIcon', 'fyp.svg'],
  flixnder: ['FlixnderIcon', 'flixnder.svg'],
  wardrobe: ['WardrobeIcon', 'wardrobe-scan.svg'],
  planner: ['PlannerIcon', 'planner.svg'],
  price: ['PriceMatchIcon', 'price-match.svg'],
};

let failed = 0;
for (const [key, [component, svg]] of Object.entries(MARKS)) {
  const app = shapes(tsx.split(`export function ${component}`)[1].split('export function')[0]);
  const brand = shapes(readFileSync(`brand/icons/${svg}`, 'utf8'));

  const join = (a) => a.join(' | ');
  const matchesBrand = join(app) === join(brand);

  if (matchesBrand) {
    console.log(`  ok    ${key.padEnd(9)} app == brand  (${app.length} shapes)`);
    continue;
  }
  failed++;
  console.log(`  DRIFT ${key}`);
  if (!matchesBrand) console.log(`    app  : ${join(app)}\n    brand: ${join(brand)}`);
}

if (failed) {
  console.error(`\n${failed} mark(s) out of sync. See brand/icons/_family-rules.md.`);
  process.exit(1);
}
console.log('\nApp and brand icons agree.');
