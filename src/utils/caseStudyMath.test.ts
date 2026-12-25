import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_CASE_STUDIES } from '../data/caseStudies';
import {
  calculateStatDelta,
  extractHandleFromInstagramUrl,
  getPdfExportCaseStudies,
  isCaseStudyComplete,
  parseCompactCount,
  slugifyProjectTitle,
} from './caseStudyMath';

test('parseCompactCount parses plain integers, commas, K and M suffixes', () => {
  assert.equal(parseCompactCount('453'), 453);
  assert.equal(parseCompactCount('9,000'), 9000);
  assert.equal(parseCompactCount('15.1K'), 15100);
  assert.equal(parseCompactCount('1.2M'), 1200000);
  assert.equal(parseCompactCount(''), null);
  assert.equal(parseCompactCount('abc'), null);
});

test('calculateStatDelta computes exact DX Drift growth metrics', () => {
  const dx = DEFAULT_CASE_STUDIES[0];
  const posts = calculateStatDelta(dx.beforeStats.posts, dx.afterStats.posts);
  const followers = calculateStatDelta(
    dx.beforeStats.followers,
    dx.afterStats.followers
  );
  const following = calculateStatDelta(
    dx.beforeStats.following,
    dx.afterStats.following
  );

  assert.deepEqual(posts, {
    diff: 216,
    diffText: '+216',
    pctText: '+47.7%',
    direction: 'up',
  });
  assert.deepEqual(followers, {
    diff: 5973,
    diffText: '+5,973',
    pctText: '+65.4%',
    direction: 'up',
  });
  assert.deepEqual(following, {
    diff: -372,
    diffText: '-372',
    pctText: '-93.0%',
    direction: 'down',
  });
});

test('only completed and enabled case studies are exported to PDF', () => {
  assert.equal(isCaseStudyComplete(DEFAULT_CASE_STUDIES[0]), true);
  assert.equal(isCaseStudyComplete(DEFAULT_CASE_STUDIES[1]), true);
  assert.equal(isCaseStudyComplete(DEFAULT_CASE_STUDIES[2]), true);
  assert.equal(isCaseStudyComplete(DEFAULT_CASE_STUDIES[3]), true);
  assert.equal(isCaseStudyComplete(DEFAULT_CASE_STUDIES[4]), true);
  assert.equal(
    isCaseStudyComplete({ ...DEFAULT_CASE_STUDIES[0], beforeImageUrl: '' }),
    false
  );

  const exportable = getPdfExportCaseStudies(DEFAULT_CASE_STUDIES);
  assert.equal(exportable.length, 5);
  assert.equal(exportable[0].id, 'dx-drift');
  assert.equal(exportable[1].id, '101-premium-properties');
  assert.equal(exportable[2].id, 'ihorkamchatnyi');
  assert.equal(exportable[3].id, 'magicalmost');
  assert.equal(exportable[4].id, 'rehan-japakboy');
});

test('calculateStatDelta computes exact 101 Premium Properties growth metrics with Following hidden', () => {
  const props = DEFAULT_CASE_STUDIES[1];
  assert.equal(props.id, '101-premium-properties');
  assert.equal(props.hideFollowingStat, true);
  assert.equal(isCaseStudyComplete(props), true);

  const posts = calculateStatDelta(props.beforeStats.posts, props.afterStats.posts);
  const followers = calculateStatDelta(
    props.beforeStats.followers,
    props.afterStats.followers
  );
  const following = calculateStatDelta(
    props.beforeStats.following,
    props.afterStats.following
  );

  assert.deepEqual(posts, {
    diff: 253,
    diffText: '+253',
    pctText: '+253.0%',
    direction: 'up',
  });
  assert.deepEqual(followers, {
    diff: 83817,
    diffText: '+83,817',
    pctText: '+346.6%',
    direction: 'up',
  });
  assert.equal(following, null);
});

test('calculateStatDelta computes exact ihorkamchatnyi growth from 0 baseline with no fabricated percentages', () => {
  const ihor = DEFAULT_CASE_STUDIES[2];
  assert.equal(ihor.id, 'ihorkamchatnyi');

  assert.deepEqual(calculateStatDelta(ihor.beforeStats.posts, ihor.afterStats.posts), {
    diff: 284,
    diffText: '+284',
    pctText: null,
    direction: 'up',
  });
  assert.deepEqual(
    calculateStatDelta(ihor.beforeStats.followers, ihor.afterStats.followers),
    {
      diff: 5881,
      diffText: '+5,881',
      pctText: null,
      direction: 'up',
    }
  );
  assert.deepEqual(
    calculateStatDelta(ihor.beforeStats.following, ihor.afterStats.following),
    {
      diff: 472,
      diffText: '+472',
      pctText: null,
      direction: 'up',
    }
  );
});

test('extractHandleFromInstagramUrl and slugifyProjectTitle handle typical inputs', () => {
  assert.equal(
    extractHandleFromInstagramUrl('https://www.instagram.com/dx.drift/'),
    '@dx.drift'
  );
  assert.equal(
    extractHandleFromInstagramUrl('https://www.instagram.com/101premiumproperties/'),
    '@101premiumproperties'
  );
  assert.equal(
    extractHandleFromInstagramUrl('https://www.instagram.com/ihorkamchatnyi/'),
    '@ihorkamchatnyi'
  );
  assert.equal(
    extractHandleFromInstagramUrl('https://www.instagram.com/magicalmost/'),
    '@magicalmost'
  );
  assert.equal(
    extractHandleFromInstagramUrl('https://www.instagram.com/rehan.japakboy/'),
    '@rehan.japakboy'
  );
  assert.equal(
    extractHandleFromInstagramUrl('https://www.instagram.com/reel/ABC123/'),
    ''
  );
  assert.equal(slugifyProjectTitle('DX Drift Dubai!'), 'dx-drift-dubai');
});

test('built-in case studies list the exact Rex Media services provided', () => {
  assert.deepEqual(DEFAULT_CASE_STUDIES[0].services, [
    'Google Ads',
    'SEO',
    'Web Development',
    'Content Creation',
    'Social Media Management',
    'Meta Ads',
  ]);
  assert.deepEqual(DEFAULT_CASE_STUDIES[1].services, [
    'Google Ads',
    'SEO',
    'Web Development',
    'Content Creation',
    'Social Media Management',
    'Meta Ads',
  ]);
  assert.deepEqual(DEFAULT_CASE_STUDIES[2].services, [
    'Personal Branding',
    'Google Ads Management',
    'Search Engine Optimization',
    'Website Design and Development',
  ]);
  assert.deepEqual(DEFAULT_CASE_STUDIES[3].contentServices, [
    'Content Strategy and Creative Ideas',
    'Content Ideation and Concept Development',
    'Content Planning',
    'Creative Direction',
    'Pre Production',
    'Production',
    'Post Production',
    'Video Editing and Final Execution',
  ]);
  assert.deepEqual(DEFAULT_CASE_STUDIES[3].services, [
    'Google Ads Management',
    'Search Engine Optimization',
    'Website Design and Development',
  ]);
  const rehan = DEFAULT_CASE_STUDIES[4];
  assert.equal(rehan.title, 'REHAN.JAPAKBOY');
  assert.equal(rehan.category, 'PERSONAL BRANDING AND SOCIAL MEDIA CONSULTANCY');
  assert.equal(rehan.services?.length, 11);
  assert.equal(rehan.narrativeParagraphs?.length, 1);
  assert.equal(
    rehan.narrativeParagraphs?.[0]?.startsWith('Across strategic planning'),
    true
  );
  assert.equal(
    JSON.stringify(rehan).toLowerCase().includes('rehan bhai'),
    false
  );
});

test('exportable case study copy contains no em-dashes, en-dashes, middots, parentheses, or prose hyphens', () => {
  const exportable = getPdfExportCaseStudies(DEFAULT_CASE_STUDIES);
  for (const study of exportable) {
    const texts = [
      study.title,
      study.category,
      study.narrativeTitle ?? '',
      ...(study.narrativeParagraphs ?? []),
      study.contentServicesTitle ?? '',
      study.contentServicesSummary ?? '',
      ...(study.contentServices ?? []),
      study.digitalServicesTitle ?? '',
      study.digitalServicesSummary ?? '',
      ...(study.services ?? []),
      study.servicesSummary ?? '',
      study.summaryNote ?? '',
    ].join(' ');
    assert.equal(/[—–·()]/.test(texts), false, `Found disallowed punctuation in ${study.id}`);
    assert.equal(/[a-z]-[a-z]/i.test(texts), false, `Found hyphenated compound in ${study.id}`);
  }
});
