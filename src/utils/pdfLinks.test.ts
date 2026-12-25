import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  PAGE_3_SERVICE_PILL_ROWS,
  PAGE_7_EXTRA_BRAND_LOGOS,
  UPDATED_PDF_LINK_SLOTS,
} from '../data/rexProfile';
import {
  computeCoverDrawRect,
  createInitialSlotItems,
  extractUrlsFromText,
  formatShortLabel,
  moveArrayItem,
  parseInstagramUrl,
  pdfRectToPercentBox,
  summarizeSlots,
} from './pdfLinks';
import { patchPdfWithThumbnails, readPdfHyperlinks } from './pdfPatcher';

test('parseInstagramUrl handles reel and post URLs', () => {
  const reel1 = parseInstagramUrl(UPDATED_PDF_LINK_SLOTS[0].defaultUrl);
  assert.equal(reel1.kind, 'reel');
  assert.equal(reel1.shortcode, 'DGoBD7MtjLk');
  assert.equal(reel1.isValidHttp, true);

  const reel6 = parseInstagramUrl(UPDATED_PDF_LINK_SLOTS[5].defaultUrl);
  assert.equal(reel6.kind, 'post');
  assert.equal(reel6.shortcode, 'DFsZcboBswB');
  assert.equal(formatShortLabel(reel6.url), 'post/DFsZcboBswB');

  const kept = parseInstagramUrl(UPDATED_PDF_LINK_SLOTS[10].defaultUrl);
  assert.equal(kept.kind, 'reel');
  assert.equal(kept.shortcode, 'DGGiZ5nNxcN');
});

test('extractUrlsFromText strips "Reel N." prefixes cleanly', () => {
  const raw = `
    Reel 1. https://www.instagram.com/reel/DGoBD7MtjLk/?lqvp=MXNoam1hNmFkYmc5MA==
    Reel 2. https://www.instagram.com/reel/DJFfrZEhcvQ/?evlk=MTRqdmp4OHN3eHYxeA==
    Reel 6. https://www.instagram.com/p/DFsZcboBswB/?evlk=MW9sMXZrN2g4a2kzMQ==
  `;
  const urls = extractUrlsFromText(raw);
  assert.equal(urls.length, 3);
  assert.equal(urls[2], UPDATED_PDF_LINK_SLOTS[5].defaultUrl);
});

test('computeCoverDrawRect fills target box without distorting aspect ratio', () => {
  // 4:5 image (1080x1350) placed into taller portrait box (100x200)
  const draw = computeCoverDrawRect(
    1080,
    1350,
    { x1: 20, y1: 100, x2: 120, y2: 300 },
    0.25,
    0.5
  );
  assert.equal(draw.height, 200);
  assert.equal(draw.width, 160);
  // Overflow = 60, focalX = 0.25 -> shift left by 15 -> x = 20 - 15 = 5
  assert.equal(draw.x, 5);
  assert.equal(draw.y, 100);
});

test('moveArrayItem moves both thumbnail and URL together', () => {
  const items = createInitialSlotItems(UPDATED_PDF_LINK_SLOTS);
  const moved = moveArrayItem(items, 0, 2);
  assert.equal(moved[0].url, UPDATED_PDF_LINK_SLOTS[1].defaultUrl);
  assert.equal(moved[2].url, UPDATED_PDF_LINK_SLOTS[0].defaultUrl);
  assert.equal(moved[2].thumbnailUrl, UPDATED_PDF_LINK_SLOTS[0].thumbnailUrl);
});

test('pdfRectToPercentBox flips PDF Y-axis to top-left percentages', () => {
  const box = pdfRectToPercentBox(
    { x1: 0, y1: 100, x2: 400, y2: 300 },
    800,
    400
  );
  assert.equal(box.left, 0);
  assert.equal(box.width, 50);
  assert.equal(box.top, 25);
  assert.equal(box.height, 50);
});

test('summarizeSlots counts 11 valid slots (5 on P3, 6 on P6 including 1 kept)', () => {
  const items = createInitialSlotItems(UPDATED_PDF_LINK_SLOTS);
  const summary = summarizeSlots(UPDATED_PDF_LINK_SLOTS, items);
  assert.equal(summary.totalSlots, 11);
  assert.equal(summary.validCount, 11);
  assert.equal(summary.keptCount, 1);
  assert.equal(summary.page3Count, 5);
  assert.equal(summary.page6Count, 6);
});

test('patchPdfWithThumbnails embeds all 11 thumbnails and exact URI links on Page 3 & 6', async () => {
  const sourceBytes = fs.readFileSync(
    'public/assets/aistudio/Rex_Media_Company_Profile_compressed_c9df246c.pdf'
  );
  const items = createInitialSlotItems(UPDATED_PDF_LINK_SLOTS);
  const imageBytesByUrl: Record<string, Uint8Array> = {};
  for (const slot of UPDATED_PDF_LINK_SLOTS) {
    imageBytesByUrl[slot.thumbnailUrl] = fs.readFileSync(
      'public' + slot.thumbnailUrl
    );
  }

  const serviceFontBytes = fs.readFileSync(
    'public/assets/fonts/LiberationSans-Regular.ttf'
  );

  const outBytes = await patchPdfWithThumbnails({
    sourceBytes,
    slots: UPDATED_PDF_LINK_SLOTS,
    items,
    imageBytesByUrl,
    serviceFontBytes,
  });

  const links = await readPdfHyperlinks(outBytes);
  assert.equal(links.length, 14);
  UPDATED_PDF_LINK_SLOTS.forEach((slot, i) => {
    assert.equal(links[i].pageNumber, slot.pageNumber);
    assert.equal(links[i].url, slot.defaultUrl);
  });
  assert.deepEqual(
    links.slice(11).map((l) => ({ pageNumber: l.pageNumber, url: l.url })),
    [
      { pageNumber: 14, url: 'https://www.instagram.com/rexmedia.ae/' },
      { pageNumber: 14, url: 'mailto:contact@rexmedia.ae' },
      { pageNumber: 14, url: 'https://wa.me/923161110468' },
    ]
  );
});

test('PAGE_3_SERVICE_PILL_ROWS contains all 8 requested services', () => {
  const flat = PAGE_3_SERVICE_PILL_ROWS.flat();
  assert.deepEqual(flat, [
    'Brand Identity',
    'Brand Guidelines',
    'Web Development',
    'Social Media Management',
    'Performance Marketing',
    'SEO/AIO',
    'Content Creation',
    'Digital Marketing Strategies',
  ]);
});

test('patchPdfWithThumbnails puts Case Studies intro on P14, DX Drift..REHAN.JAPAKBOY on P15-P19, Collective Views on P20, and seamless Contact last on P21', async () => {
  const { DEFAULT_CASE_STUDIES } = await import('../data/caseStudies');
  const sourceBytes = fs.readFileSync(
    'public/assets/aistudio/Rex_Media_Company_Profile_compressed_c9df246c.pdf'
  );
  const items = createInitialSlotItems(UPDATED_PDF_LINK_SLOTS);
  const imageBytesByUrl: Record<string, Uint8Array> = {};
  for (const slot of UPDATED_PDF_LINK_SLOTS) {
    imageBytesByUrl[slot.thumbnailUrl] = fs.readFileSync(
      'public' + slot.thumbnailUrl
    );
  }

  const dx = DEFAULT_CASE_STUDIES[0];
  const props101 = DEFAULT_CASE_STUDIES[1];
  const ihor = DEFAULT_CASE_STUDIES[2];
  const magical = DEFAULT_CASE_STUDIES[3];
  const rehan = DEFAULT_CASE_STUDIES[4];
  const caseStudyImageBytesByUrl: Record<string, Uint8Array> = {
    [dx.beforeImageUrl]: fs.readFileSync('public' + dx.beforeImageUrl),
    [dx.afterImageUrl]: fs.readFileSync('public' + dx.afterImageUrl),
    [props101.beforeImageUrl]: fs.readFileSync('public' + props101.beforeImageUrl),
    [props101.afterImageUrl]: fs.readFileSync('public' + props101.afterImageUrl),
    [ihor.beforeImageUrl]: fs.readFileSync('public' + ihor.beforeImageUrl),
    [ihor.afterImageUrl]: fs.readFileSync('public' + ihor.afterImageUrl),
    [magical.showcaseImageUrl!]: fs.readFileSync('public' + magical.showcaseImageUrl!),
    [rehan.showcaseImageUrl!]: fs.readFileSync('public' + rehan.showcaseImageUrl!),
  };

  const { REVIEWED_REEL_RECORDS } = await import('../data/collectiveViews');
  const { PDFDocument } = await import('pdf-lib');

  const collectiveViewImageBytesByUrl: Record<string, Uint8Array> = {};
  for (const r of REVIEWED_REEL_RECORDS) {
    if (!r.isDuplicateSource && r.imageUrl) {
      collectiveViewImageBytesByUrl[r.imageUrl] = fs.readFileSync(
        'public' + r.imageUrl
      );
    }
  }

  const brandLogoImageBytesByUrl: Record<string, Uint8Array> = {};
  for (const logoSlot of PAGE_7_EXTRA_BRAND_LOGOS) {
    brandLogoImageBytesByUrl[logoSlot.imageUrl] = fs.readFileSync(
      'public' + logoSlot.imageUrl
    );
  }

  const outBytes = await patchPdfWithThumbnails({
    sourceBytes,
    slots: UPDATED_PDF_LINK_SLOTS,
    items,
    imageBytesByUrl,
    serviceFontBytes: fs.readFileSync(
      'public/assets/fonts/LiberationSans-Regular.ttf'
    ),
    serviceBoldFontBytes: fs.readFileSync(
      'public/assets/fonts/LiberationSans-Bold.ttf'
    ),
    logoImageBytes: fs.readFileSync(
      'public/assets/case-studies/rex-logo-dark.jpg'
    ),
    ivoryLogoImageBytes: fs.readFileSync(
      'public/assets/case-studies/rex-logo-ivory.jpg'
    ),
    caseStudies: [dx, props101, ihor, magical, rehan],
    caseStudyImageBytesByUrl,
    collectiveViewsReels: REVIEWED_REEL_RECORDS,
    collectiveViewImageBytesByUrl,
    coverImageBytes: fs.readFileSync('public/assets/deck/page-cover-clean.jpg'),
    contactImageBytes: fs.readFileSync('public/assets/deck/page-contact-clean.jpg'),
    brandLogoImageBytesByUrl,
  });

  const doc = await PDFDocument.load(outBytes);
  assert.equal(doc.getPageCount(), 21);

  const links = await readPdfHyperlinks(outBytes);
  assert.equal(links.length, 19);
  assert.equal(links[11].pageNumber, 15);
  assert.equal(links[11].url, 'https://www.instagram.com/dx.drift/');
  assert.equal(links[12].pageNumber, 16);
  assert.equal(links[12].url, 'https://www.instagram.com/101premiumproperties/');
  assert.equal(links[13].pageNumber, 17);
  assert.equal(links[13].url, 'https://www.instagram.com/ihorkamchatnyi/');
  assert.equal(links[14].pageNumber, 18);
  assert.equal(links[14].url, 'https://www.instagram.com/magicalmost/');
  assert.equal(links[15].pageNumber, 19);
  assert.equal(links[15].url, 'https://www.instagram.com/rehan.japakboy/');
  assert.equal(links[16].pageNumber, 21);
  assert.equal(links[16].url, 'https://www.instagram.com/rexmedia.ae/');
  assert.equal(links[17].pageNumber, 21);
  assert.equal(links[17].url, 'mailto:contact@rexmedia.ae');
  assert.equal(links[18].pageNumber, 21);
  assert.equal(links[18].url, 'https://wa.me/923161110468');
});
