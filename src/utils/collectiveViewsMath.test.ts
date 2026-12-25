import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  COLLECTIVE_VIEWS_HEADLINE,
  COLLECTIVE_VIEWS_MIN_THRESHOLD,
  COLLECTIVE_VIEWS_NDA_DISCLAIMER,
  REVIEWED_REEL_RECORDS,
} from '../data/collectiveViews';
import { calculateCollectiveViews } from './collectiveViewsMath';

test('calculateCollectiveViews deduplicates identical reels, excludes < 9,000 views, sorts ascending, and computes exact total', () => {
  const result = calculateCollectiveViews(
    REVIEWED_REEL_RECORDS,
    COLLECTIVE_VIEWS_MIN_THRESHOLD
  );

  // 9 unique qualifying reels (22.6K through 1.9M)
  assert.equal(result.qualifyingCount, 9);
  assert.deepEqual(
    result.qualifyingSorted.map((r) => r.viewLabel),
    ['22.6K', '28K', '76.2K', '98.9K', '104K', '214K', '521K', '772K', '1.9M']
  );

  // Strict ascending verification
  for (let i = 1; i < result.qualifyingSorted.length; i += 1) {
    assert.ok(
      result.qualifyingSorted[i].views >= result.qualifyingSorted[i - 1].views,
      'Reels must be sorted in ascending order by verified views'
    );
  }

  // Exact verified sum: 22,600 + 28,000 + 76,200 + 98,900 + 104,000 + 214,000 + 521,000 + 772,000 + 1,900,000
  assert.equal(result.totalViews, 3_736_700);
  assert.equal(result.formattedTotal, '3,736,700+');

  // Verify duplicates (214K & 1.9M Reels-tab copies) and sub-threshold reel (2,248) were audited & excluded
  const duplicates = result.excluded.filter((e) => e.reason === 'duplicate');
  const below = result.excluded.filter((e) => e.reason === 'below-threshold');
  assert.equal(duplicates.length, 2);
  assert.equal(below.length, 1);
  assert.equal(below[0].entry.views, 2_248);

  // All 9 qualifying image assets exist on disk
  for (const reel of result.qualifyingSorted) {
    assert.ok(
      fs.existsSync('public' + reel.imageUrl),
      `Missing collective views thumbnail: public${reel.imageUrl}`
    );
  }

  assert.equal(
    COLLECTIVE_VIEWS_HEADLINE,
    'MILLIONS OF VIEWS. REAL CREATIVE IMPACT.'
  );
  assert.ok(COLLECTIVE_VIEWS_NDA_DISCLAIMER.includes('Non-Disclosure Agreements'));
});
