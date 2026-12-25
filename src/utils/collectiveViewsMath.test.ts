import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  COLLECTIVE_VIEWS_HEADLINE,
  COLLECTIVE_VIEWS_MIN_THRESHOLD,
  COLLECTIVE_VIEWS_NDA_DISCLAIMER,
  COLLECTIVE_VIEWS_PARAGRAPHS,
  REVIEWED_REEL_RECORDS,
} from '../data/collectiveViews';
import { calculateCollectiveViews } from './collectiveViewsMath';

test('calculateCollectiveViews deduplicates identical reels, excludes < 9,000 views, sorts ascending, and computes exact total', () => {
  const result = calculateCollectiveViews(
    REVIEWED_REEL_RECORDS,
    COLLECTIVE_VIEWS_MIN_THRESHOLD
  );

  // 47 unique qualifying reels (22.6K through 32.1M)
  assert.equal(result.qualifyingCount, 47);
  assert.equal(result.qualifyingSorted[0].viewLabel, '22.6K');
  assert.equal(
    result.qualifyingSorted[result.qualifyingSorted.length - 1].viewLabel,
    '32.1M'
  );

  // Strict ascending verification
  for (let i = 1; i < result.qualifyingSorted.length; i += 1) {
    assert.ok(
      result.qualifyingSorted[i].views >= result.qualifyingSorted[i - 1].views,
      'Reels must be sorted in ascending order by verified views'
    );
  }

  // Exact verified sum across all 47 unique qualifying screenshots
  assert.equal(result.totalViews, 70_344_400);
  assert.equal(result.formattedTotal, '70,344,400+');

  // Verify duplicates (214K, 1.9M, and 76.2K tight crop) and sub threshold reel (2,248) were audited and excluded
  const duplicates = result.excluded.filter((e) => e.reason === 'duplicate');
  const below = result.excluded.filter((e) => e.reason === 'below-threshold');
  assert.equal(duplicates.length, 3);
  assert.equal(below.length, 1);
  assert.equal(below[0].entry.views, 2_248);

  // All 47 qualifying image assets exist on disk
  for (const reel of result.qualifyingSorted) {
    assert.ok(
      fs.existsSync('public' + reel.imageUrl),
      `Missing collective views thumbnail: public${reel.imageUrl}`
    );
  }

  assert.equal(
    COLLECTIVE_VIEWS_HEADLINE,
    'MILLIONS OF VIEWS REAL CREATIVE IMPACT'
  );
  assert.ok(COLLECTIVE_VIEWS_NDA_DISCLAIMER.includes('Non Disclosure Agreements'));

  const combinedCopy = [
    COLLECTIVE_VIEWS_HEADLINE,
    ...COLLECTIVE_VIEWS_PARAGRAPHS,
    COLLECTIVE_VIEWS_NDA_DISCLAIMER,
  ].join(' ');
  assert.equal(/[—–·():/]/.test(combinedCopy), false);
  assert.equal(/[a-z]-[a-z]/i.test(combinedCopy), false);
});
