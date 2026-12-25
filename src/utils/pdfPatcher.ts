import fontkit from '@pdf-lib/fontkit';
import {
  PDFArray,
  PDFDict,
  PDFDocument,
  PDFName,
  PDFRawStream,
  PDFRef,
  PDFString,
  StandardFonts,
  clip,
  decodePDFRawStream,
  endPath,
  popGraphicsState,
  pushGraphicsState,
  rectangle,
  rgb,
} from 'pdf-lib';
import {
  CONTACT_PAGE_CONFIG,
  PAGE_3_SERVICE_PILL_ROWS,
  PAGE_7_EXTRA_BRAND_LOGOS,
  PAGE_REPLACEMENT_MASKS,
  type PdfLinkSlot,
} from '../data/rexProfile';
import type { CaseStudyRecord } from '../data/caseStudies';
import {
  COLLECTIVE_VIEWS_HEADLINE,
  COLLECTIVE_VIEWS_NDA_DISCLAIMER,
  COLLECTIVE_VIEWS_PARAGRAPHS,
  type CollectiveReelEntry,
} from '../data/collectiveViews';
import { calculateCollectiveViews } from './collectiveViewsMath';
import { calculateStatDelta } from './caseStudyMath';
import { computeCoverDrawRect, type SlotItemState } from './pdfLinks';

export interface PatchPdfWithThumbnailsOptions {
  sourceBytes: Uint8Array | ArrayBuffer;
  slots: PdfLinkSlot[];
  items: SlotItemState[];
  /** Map from thumbnailUrl to raw JPEG bytes */
  imageBytesByUrl: Record<string, Uint8Array>;
  /** Optional embedded TTF font bytes for crisp universal Page 3 service pills & case study text */
  serviceFontBytes?: Uint8Array | ArrayBuffer;
  /** Optional embedded bold TTF font bytes for case study headings & metrics */
  serviceBoldFontBytes?: Uint8Array | ArrayBuffer;
  /** Optional Rex Media dark logo JPEG bytes for appended Case Study pages */
  logoImageBytes?: Uint8Array;
  /** Optional Rex Media logo on #F0EDE5 ivory background for Collective Views page */
  ivoryLogoImageBytes?: Uint8Array;
  /** Optional completed case studies to append as Page 15+ */
  caseStudies?: CaseStudyRecord[];
  /** Map from case study image URL / dataURL to JPEG bytes */
  caseStudyImageBytesByUrl?: Record<string, Uint8Array>;
  /** Optional collective 2024-2025 performance wall entries */
  collectiveViewsReels?: CollectiveReelEntry[];
  /** Map from collective reel image URL to raw JPEG bytes */
  collectiveViewImageBytesByUrl?: Record<string, Uint8Array>;
  /** Optional single non-tiled Cover backdrop JPEG bytes to eliminate viewer grid seams on Page 1 */
  coverImageBytes?: Uint8Array;
  /** Optional single non-tiled Contact backdrop JPEG bytes (pre-cleaned email slot) to eliminate viewer grid seams on last page */
  contactImageBytes?: Uint8Array;
  /** Optional monochrome PNG bytes for additional brand logos on Page 7 */
  brandLogoImageBytesByUrl?: Record<string, Uint8Array>;
}

export interface PatchedLinkRecord {
  pageNumber: number;
  annotIndexOnPage: number;
  url: string;
}

function buildPillSvgPath(width: number, height: number): string {
  const r = height / 2;
  // Exact circular-arc approximation for smooth rounded stadium ends in SVG path coords (y down)
  return `M ${r} 0 L ${width - r} 0 A ${r} ${r} 0 0 1 ${width - r} ${height} L ${r} ${height} A ${r} ${r} 0 0 1 ${r} 0 Z`;
}

function wrapPdfLines(
  text: string,
  font: Awaited<ReturnType<typeof PDFDocument.prototype.embedFont>>,
  fontSize: number,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

// Rex Media #F0EDE5 warm ivory background for all plain white deck pages
const IVORY_PAGE_BG = rgb(240 / 255, 237 / 255, 229 / 255);
const IVORY_PAGE_BG_PDF_OP = '0.941176 0.929412 0.898039 rg';

function recolorLeadingWhiteBackgroundToIvory(
  pdfDoc: PDFDocument,
  contentsEntry: unknown
): boolean {
  if (contentsEntry instanceof PDFRef) {
    const obj = pdfDoc.context.lookup(contentsEntry);
    if (obj instanceof PDFRawStream) {
      const bytes = decodePDFRawStream(obj).decode();
      let str = '';
      for (let i = 0; i < bytes.length; i += 1) {
        str += String.fromCharCode(bytes[i]);
      }
      if (!/\b1 1 1 rg\b/.test(str)) return false;
      const updatedStr = str.replace(/\b1 1 1 rg\b/, IVORY_PAGE_BG_PDF_OP);
      const outBytes = new Uint8Array(updatedStr.length);
      for (let i = 0; i < updatedStr.length; i += 1) {
        outBytes[i] = updatedStr.charCodeAt(i) & 0xff;
      }
      const flated = pdfDoc.context.flateStream(outBytes);
      pdfDoc.context.assign(contentsEntry, flated);
      return true;
    }
    if (obj instanceof PDFArray) {
      for (const item of obj.asArray()) {
        if (recolorLeadingWhiteBackgroundToIvory(pdfDoc, item)) return true;
      }
    }
  } else if (contentsEntry instanceof PDFArray) {
    for (const item of contentsEntry.asArray()) {
      if (recolorLeadingWhiteBackgroundToIvory(pdfDoc, item)) return true;
    }
  }
  return false;
}

/**
 * Replaces the embedded thumbnails, clickable /URI hyperlink annotations,
 * Page 3 "Our Services" pill labels, and optionally appends Case Study slides,
 * preserving Rex Media logos and headings.
 */
export async function patchPdfWithThumbnails(
  options: PatchPdfWithThumbnailsOptions
): Promise<Uint8Array> {
  const {
    sourceBytes,
    slots,
    items,
    imageBytesByUrl,
    serviceFontBytes,
    serviceBoldFontBytes,
    logoImageBytes,
    ivoryLogoImageBytes,
    caseStudies = [],
    caseStudyImageBytesByUrl = {},
    collectiveViewsReels = [],
    collectiveViewImageBytesByUrl = {},
    coverImageBytes,
    contactImageBytes,
    brandLogoImageBytesByUrl = {},
  } = options;
  const pdfDoc = await PDFDocument.load(sourceBytes, {
    updateMetadata: false,
  });

  // Replace Canva's multi-tile raster Cover (Page 1) with a single seamless image when available
  if (coverImageBytes && pdfDoc.getPageCount() >= 1) {
    const coverImg = await pdfDoc.embedJpg(coverImageBytes);
    const oldCover = pdfDoc.getPage(0);
    const { width: p1W, height: p1H } = oldCover.getSize();
    const cleanCover = pdfDoc.insertPage(0, [p1W, p1H]);
    cleanCover.drawImage(coverImg, {
      x: 0,
      y: 0,
      width: p1W,
      height: p1H,
    });
    pdfDoc.removePage(1);
  }

  const pages = pdfDoc.getPages();
  if (serviceFontBytes || serviceBoldFontBytes) {
    pdfDoc.registerFontkit(fontkit);
  }
  const serviceFont = serviceFontBytes
    ? await pdfDoc.embedFont(serviceFontBytes, { subset: true })
    : await pdfDoc.embedFont(StandardFonts.Helvetica);
  const serviceBoldFont = serviceBoldFontBytes
    ? await pdfDoc.embedFont(serviceBoldFontBytes, { subset: true })
    : await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  // Embed each unique JPEG once
  const embeddedByUrl = new Map<string, Awaited<ReturnType<typeof pdfDoc.embedJpg>>>();
  for (const [url, bytes] of Object.entries(imageBytesByUrl)) {
    embeddedByUrl.set(url, await pdfDoc.embedJpg(bytes));
  }

  // Group slots by page
  const pageNumbers = Array.from(new Set(slots.map((s) => s.pageNumber)));

  for (const pageNumber of pageNumbers) {
    const page = pages[pageNumber - 1];
    if (!page) continue;

    // 0. Recolor plain white page backdrop (Pages 3 & 6) to #F0EDE5 ivory
    recolorLeadingWhiteBackgroundToIvory(
      pdfDoc,
      page.node.get(PDFName.of('Contents'))
    );

    // 1. Cover old photo strip (and old service pills on Page 3) cleanly with #F0EDE5 ivory masks
    const masks = PAGE_REPLACEMENT_MASKS[pageNumber] ?? [];
    for (const mask of masks) {
      page.drawRectangle({
        x: mask.x,
        y: mask.y,
        width: mask.width,
        height: mask.height,
        color: IVORY_PAGE_BG,
        borderWidth: 0,
      });
    }

    // 2. Replace page /Annots array freshly so no stale links remain
    const freshAnnots = pdfDoc.context.obj([]) as PDFArray;
    page.node.set(PDFName.of('Annots'), freshAnnots);

    // 3. Draw each card thumbnail using PDF clipping path (object-fit: cover) + attach URI link
    const pageSlots = slots
      .map((slot, globalIdx) => ({ slot, item: items[globalIdx] }))
      .filter((entry) => entry.slot.pageNumber === pageNumber);

    for (const { slot, item } of pageSlots) {
      if (!item) continue;
      const box = slot.rect;
      const boxW = box.x2 - box.x1;
      const boxH = box.y2 - box.y1;

      const embedded = embeddedByUrl.get(item.thumbnailUrl);
      if (embedded) {
        const draw = computeCoverDrawRect(
          embedded.width,
          embedded.height,
          box,
          item.focalX,
          item.focalY
        );

        page.pushOperators(
          pushGraphicsState(),
          rectangle(box.x1, box.y1, boxW, boxH),
          clip(),
          endPath()
        );
        page.drawImage(embedded, {
          x: draw.x,
          y: draw.y,
          width: draw.width,
          height: draw.height,
        });

        // Centered play button badge on each reel card
        const cx = box.x1 + boxW / 2;
        const cy = box.y1 + boxH / 2;
        const radius = Math.min(boxW, boxH) * 0.145;
        page.drawCircle({
          x: cx,
          y: cy,
          size: radius,
          color: rgb(3 / 255, 28 / 255, 27 / 255),
          opacity: 0.62,
          borderColor: rgb(1, 1, 1),
          borderWidth: 1.4,
          borderOpacity: 0.92,
        });
        const triH = radius * 0.45;
        const triW = triH * 1.65;
        const dxLeft = -triW * 0.36;
        const dxRight = triW * 0.64;
        const playTriangleSvg = `M ${dxLeft.toFixed(2)} ${(-triH).toFixed(2)} L ${dxRight.toFixed(2)} 0 L ${dxLeft.toFixed(2)} ${triH.toFixed(2)} Z`;
        page.drawSvgPath(playTriangleSvg, {
          x: cx,
          y: cy,
          color: rgb(1, 1, 1),
          opacity: 0.96,
        });

        page.pushOperators(popGraphicsState());
      }

      const trimmedUrl = item.url.trim();
      if (trimmedUrl) {
        const linkAnnot = pdfDoc.context.obj({
          Type: 'Annot',
          Subtype: 'Link',
          Border: [0, 0, 0],
          Rect: [box.x1, box.y1, box.x2, box.y2],
          A: {
            Type: 'Action',
            S: 'URI',
            URI: PDFString.of(trimmedUrl),
          },
        });
        const annotRef = pdfDoc.context.register(linkAnnot);
        freshAnnots.push(annotRef);
      }
    }

    // 3b. Draw "Click to Play" subheading centered right above the reels on both Page 3 and Page 6
    if (pageSlots.length > 0 && (pageNumber === 3 || pageNumber === 6)) {
      const stripMinX = Math.min(...pageSlots.map((e) => e.slot.rect.x1));
      const stripMaxX = Math.max(...pageSlots.map((e) => e.slot.rect.x2));
      const stripMaxY = Math.max(...pageSlots.map((e) => e.slot.rect.y2));
      const stripCenterX = (stripMinX + stripMaxX) / 2;

      const labelText = 'Click to Play';
      const labelSize = 12.5;
      const iconRadius = 6.2;
      const iconGap = 6;
      const labelW = serviceBoldFont.widthOfTextAtSize(labelText, labelSize);
      const totalSubW = iconRadius * 2 + iconGap + labelW;
      const startX = stripCenterX - totalSubW / 2;
      const baselineY = stripMaxY + (pageNumber === 3 ? 13 : 14);
      const iconCenterX = startX + iconRadius;
      const iconCenterY = baselineY + labelSize * 0.36;
      const accentTeal = rgb(0, 70 / 255, 67 / 255);

      page.drawCircle({
        x: iconCenterX,
        y: iconCenterY,
        size: iconRadius,
        color: accentTeal,
      });
      const triH = iconRadius * 0.48;
      const triW = triH * 1.65;
      const dxL = -triW * 0.35;
      const dxR = triW * 0.65;
      page.drawSvgPath(
        `M ${dxL.toFixed(2)} ${(-triH).toFixed(2)} L ${dxR.toFixed(2)} 0 L ${dxL.toFixed(2)} ${triH.toFixed(2)} Z`,
        {
          x: iconCenterX,
          y: iconCenterY,
          color: IVORY_PAGE_BG,
        }
      );
      page.drawText(labelText, {
        x: startX + iconRadius * 2 + iconGap,
        y: baselineY,
        size: labelSize,
        font: serviceBoldFont,
        color: accentTeal,
      });
    }

    // 4. On Page 3, draw the 7 updated outlined service pills in a centered 3-2-2 pyramid
    if (pageNumber === 3) {
      const pageWidth = page.getSize().width;
      const pillHeight = 40;
      const fontSize = 18.5;
      const padX = 22;
      const gapX = 12;
      const rowBottomYs = [135, 82, 29];

      PAGE_3_SERVICE_PILL_ROWS.forEach((row, rIdx) => {
        const rowBottomY = rowBottomYs[rIdx];
        if (rowBottomY === undefined) return;

        const widths = row.map(
          (label) => serviceFont.widthOfTextAtSize(label, fontSize) + padX * 2
        );
        const totalRowW =
          widths.reduce((sum, w) => sum + w, 0) + gapX * (row.length - 1);
        let cursorX = (pageWidth - totalRowW) / 2;

        row.forEach((label, cIdx) => {
          const w = widths[cIdx];
          const path = buildPillSvgPath(w, pillHeight);
          page.drawSvgPath(path, {
            x: cursorX,
            y: rowBottomY + pillHeight,
            color: IVORY_PAGE_BG,
            borderColor: rgb(0, 0, 0),
            borderWidth: 1,
          });

          const textW = serviceFont.widthOfTextAtSize(label, fontSize);
          // Slight optical baseline center inside 40pt capsule for 18.5pt Helvetica
          const textY = rowBottomY + (pillHeight - fontSize * 0.72) / 2;
          page.drawText(label, {
            x: cursorX + (w - textW) / 2,
            y: textY,
            size: fontSize,
            font: serviceFont,
            color: rgb(0, 0, 0),
          });

          cursorX += w + gapX;
        });
      });
    }
  }

  // 4b. On Page 7 ("Brands we worked with"), overlay the monochrome PNG partner logos
  if (pdfDoc.getPageCount() >= 7) {
    const brandsPage = pdfDoc.getPage(6);
    for (const logoSlot of PAGE_7_EXTRA_BRAND_LOGOS) {
      const pngBytes = brandLogoImageBytesByUrl[logoSlot.imageUrl];
      if (!pngBytes) continue;
      const embeddedPng = await pdfDoc.embedPng(pngBytes);
      brandsPage.drawImage(embeddedPng, {
        x: logoSlot.x,
        y: logoSlot.y,
        width: logoSlot.width,
        height: logoSlot.height,
      });
    }
  }

  // Extract source Page 14 Contact so it can be re-appended as the very last page
  const hasSourceContactPage = pdfDoc.getPageCount() >= 14;
  if (hasSourceContactPage) {
    pdfDoc.removePage(13);
  }

  // 5. Append Case Studies section heading page (Page 14) + individual Case Study slides (Page 15+)
  if (caseStudies.length > 0) {
    const csLogoBytes = ivoryLogoImageBytes ?? logoImageBytes;
    const logoImg = csLogoBytes ? await pdfDoc.embedJpg(csLogoBytes) : null;
    const embeddedCsByUrl = new Map<
      string,
      Awaited<ReturnType<typeof pdfDoc.embedJpg>>
    >();
    for (const [url, bytes] of Object.entries(caseStudyImageBytesByUrl)) {
      embeddedCsByUrl.set(url, await pdfDoc.embedJpg(bytes));
    }

    const pageW = 842;
    const pageH = 595;

    // 5a. Dedicated Case Studies Section Heading Page (matches Rex Media #004643 / #F0EDE5 Cover palette)
    const introPage = pdfDoc.addPage([pageW, pageH]);
    const rexTeal = rgb(0, 70 / 255, 67 / 255);
    const rexTealCard = rgb(0, 56 / 255, 53 / 255);
    const rexTealWatermark = rgb(10 / 255, 84 / 255, 80 / 255);
    const rexTealRule = rgb(24 / 255, 92 / 255, 88 / 255);
    const rexIvory = rgb(240 / 255, 237 / 255, 229 / 255);
    const rexMintSoft = rgb(184 / 255, 214 / 255, 211 / 255);
    const rexLeadText = rgb(217 / 255, 234 / 255, 232 / 255);

    introPage.drawRectangle({
      x: 0,
      y: 0,
      width: pageW,
      height: pageH,
      color: rexTeal,
    });

    // Architectural chapter numeral watermark in muted teal (vector, zero raster seams)
    introPage.drawText('02', {
      x: 540,
      y: 356,
      size: 215,
      font: serviceBoldFont,
      color: rexTealWatermark,
    });

    // Top bar
    introPage.drawText('SECTION 02   CLIENT PORTFOLIO', {
      x: 48,
      y: 544,
      size: 9.5,
      font: serviceBoldFont,
      color: rexMintSoft,
    });
    const brandRight = 'REX MEDIA   COMPANY PROFILE';
    const brandRightW = serviceFont.widthOfTextAtSize(brandRight, 9.5);
    introPage.drawText(brandRight, {
      x: pageW - 48 - brandRightW,
      y: 544,
      size: 9.5,
      font: serviceFont,
      color: rexMintSoft,
    });
    introPage.drawLine({
      start: { x: 48, y: 526 },
      end: { x: pageW - 48, y: 526 },
      thickness: 0.75,
      color: rexTealRule,
    });

    // Centerpiece Headline & Editorial Lead
    introPage.drawText('SELECTED CLIENT RESULTS   2024 TO 2025', {
      x: 48,
      y: 474,
      size: 10,
      font: serviceBoldFont,
      color: rexMintSoft,
    });
    introPage.drawText('Case Studies', {
      x: 48,
      y: 414,
      size: 54,
      font: serviceBoldFont,
      color: rexIvory,
    });
    introPage.drawRectangle({
      x: 48,
      y: 392,
      width: 68,
      height: 2.5,
      color: rexIvory,
    });

    const leadCopy =
      'Verified before and after growth, paid performance campaigns, organic SEO, and viral Reels production delivered across a variety of niches.';
    const leadLines = wrapPdfLines(leadCopy, serviceFont, 11.5, 535);
    leadLines.forEach((line, idx) => {
      introPage.drawText(line, {
        x: 48,
        y: 364 - idx * 16,
        size: 11.5,
        font: serviceFont,
        color: rexLeadText,
      });
    });

    // 3x2 Structured Index Strip of Case Studies + Collective Views
    const introCards: { num: string; pageTag: string; title: string; meta: string }[] =
      caseStudies.slice(0, 5).map((s, idx) => {
        let meta = `${s.category}  ${s.handle}`;
        if (s.id === 'dx-drift') {
          meta = `Automotive   ${s.beforeStats.followers} to ${s.afterStats.followers} Followers`;
        } else if (s.id === '101-premium-properties') {
          meta = `Real Estate   ${s.beforeStats.followers} to ${s.afterStats.followers} Followers`;
        } else if (s.id === 'ihorkamchatnyi') {
          meta = `Personal Branding   0 to ${s.afterStats.followers} Followers`;
        } else if (s.id === 'magicalmost') {
          meta = 'Reels Production   1.9M and 214K Pinned';
        } else if (s.id === 'rehan-japakboy') {
          meta = `Consultancy   ${s.afterStats.followers} Followers`;
        }
        return {
          num: String(idx + 1).padStart(2, '0'),
          pageTag: `P${15 + idx}`,
          title: s.title,
          meta,
        };
      });

    if (collectiveViewsReels.length > 0) {
      const calc = calculateCollectiveViews(collectiveViewsReels);
      if (calc.qualifyingSorted.length > 0) {
        introCards.push({
          num: String(introCards.length + 1).padStart(2, '0'),
          pageTag: `P${15 + caseStudies.length}`,
          title: 'Collective Views 2024 to 2025',
          meta: `${calc.formattedTotal} Verified Views   ${calc.qualifyingCount} Reels`,
        });
      }
    }

    const cardCols = 3;
    const cardW = 238;
    const cardH = 76;
    const gapX = 16;
    const gapY = 14;
    const gridTopY = 278;

    introCards.forEach((card, idx) => {
      const col = idx % cardCols;
      const row = Math.floor(idx / cardCols);
      const cx = 48 + col * (cardW + gapX);
      const cy = gridTopY - (row + 1) * cardH - row * gapY;

      introPage.drawRectangle({
        x: cx,
        y: cy,
        width: cardW,
        height: cardH,
        color: rexTealCard,
        borderColor: rexTealRule,
        borderWidth: 0.75,
      });

      introPage.drawText(card.num, {
        x: cx + 14,
        y: cy + cardH - 20,
        size: 8.5,
        font: serviceBoldFont,
        color: rexMintSoft,
      });
      const ptW = serviceFont.widthOfTextAtSize(card.pageTag, 8.2);
      introPage.drawText(card.pageTag, {
        x: cx + cardW - 14 - ptW,
        y: cy + cardH - 20,
        size: 8.2,
        font: serviceFont,
        color: rgb(124 / 255, 168 / 255, 163 / 255),
      });

      introPage.drawText(card.title, {
        x: cx + 14,
        y: cy + cardH - 40,
        size: 11.5,
        font: serviceBoldFont,
        color: rexIvory,
      });
      introPage.drawText(card.meta, {
        x: cx + 14,
        y: cy + 14,
        size: 8.4,
        font: serviceFont,
        color: rexLeadText,
      });
    });

    // Footer matching Rex Media deck
    introPage.drawLine({
      start: { x: 48, y: 56 },
      end: { x: pageW - 48, y: 56 },
      thickness: 0.65,
      color: rexTealRule,
    });
    introPage.drawText('@rexmedia.ae', {
      x: 48,
      y: 30,
      size: 10,
      font: serviceFont,
      color: rexMintSoft,
    });
    const introYearMark = 'REX MEDIA';
    const introYearW = serviceFont.widthOfTextAtSize(introYearMark, 12);
    introPage.drawText(introYearMark, {
      x: pageW - 48 - introYearW,
      y: 30,
      size: 12,
      font: serviceFont,
      color: rexIvory,
    });

    for (const study of caseStudies) {
      const csPage = pdfDoc.addPage([pageW, pageH]);
      // Crisp #F0EDE5 warm ivory background matching Pages 3, 6 & 20
      csPage.drawRectangle({
        x: 0,
        y: 0,
        width: pageW,
        height: pageH,
        color: IVORY_PAGE_BG,
      });

      // Top-left Rex Media logo matching deck identity
      if (logoImg) {
        const logoH = 38;
        const logoW = (logoImg.width / logoImg.height) * logoH;
        csPage.drawImage(logoImg, {
          x: 34,
          y: pageH - 22 - logoH,
          width: logoW,
          height: logoH,
        });
      }

      // Top-right quiet kicker: "CASE STUDY" / category
      const kickerText = 'Case Study';
      const kickerSize = 11;
      const kickerW = serviceFont.widthOfTextAtSize(kickerText, kickerSize);
      csPage.drawText(kickerText, {
        x: pageW - 34 - kickerW,
        y: pageH - 42,
        size: kickerSize,
        font: serviceFont,
        color: rgb(0.32, 0.36, 0.35),
      });

      // Centered heading directly above the visual showcase
      const hasContentShowcase = study.layoutVariant === 'content-performance';
      const hasServices = Boolean(study.services && study.services.length > 0);
      const hasServicesSummary = Boolean(study.servicesSummary);
      const headingText = study.title;
      const headingSize = hasContentShowcase ? 26 : 30;
      const headingW = serviceBoldFont.widthOfTextAtSize(headingText, headingSize);
      csPage.drawText(headingText, {
        x: (pageW - headingW) / 2,
        y: hasContentShowcase ? 520 : hasServicesSummary ? 506 : hasServices ? 496 : 486,
        size: headingSize,
        font: serviceBoldFont,
        color: rgb(0.02, 0.227, 0.22), // Rex deep teal #053A38
      });

      if (hasContentShowcase) {
        const catW = serviceBoldFont.widthOfTextAtSize(study.category.toUpperCase(), 9.5);
        csPage.drawText(study.category.toUpperCase(), {
          x: (pageW - catW) / 2,
          y: 503,
          size: 9.5,
          font: serviceBoldFont,
          color: rgb(0.32, 0.36, 0.35),
        });

        // Left column: Clean Reels tab/profile showcase image (456 x 309 pt, preserving 1390:942 aspect)
        const imgUrl = study.showcaseImageUrl || study.afterImageUrl;
        const img = embeddedCsByUrl.get(imgUrl);
        const boxX = 34;
        const boxY = 176;
        const boxW = 456;
        const boxH = 309;
        csPage.drawRectangle({
          x: boxX,
          y: boxY,
          width: boxW,
          height: boxH,
          color: rgb(0.047, 0.063, 0.078),
        });
        if (img) {
          const draw = computeCoverDrawRect(
            img.width,
            img.height,
            { x1: boxX, y1: boxY, x2: boxX + boxW, y2: boxY + boxH },
            0.5,
            0.5
          );
          csPage.pushOperators(
            pushGraphicsState(),
            rectangle(boxX, boxY, boxW, boxH),
            clip(),
            endPath()
          );
          csPage.drawImage(img, {
            x: draw.x,
            y: draw.y,
            width: draw.width,
            height: draw.height,
          });
          csPage.pushOperators(popGraphicsState());
        }

        // Right column: either narrative + full consultancy services list OR content showcase spotlight + two service lists
        const colX = 508;
        const colW = pageW - 34 - colX; // 300 pt
        const hasNarrative = Boolean(
          study.narrativeParagraphs && study.narrativeParagraphs.length > 0
        );

        if (hasNarrative && study.narrativeParagraphs) {
          csPage.drawText('PERSONAL BRANDING AND CONSULTANCY OVERVIEW', {
            x: colX,
            y: 477,
            size: 8.8,
            font: serviceBoldFont,
            color: rgb(0.02, 0.227, 0.22),
          });

          let textY = 463;
          const paraFontSize = 8.4;
          const lineStep = 11.4;
          const pdfParagraphs = study.narrativeParagraphs.slice(0, 2);
          for (const para of pdfParagraphs) {
            const lines = wrapPdfLines(para, serviceFont, paraFontSize, colW);
            for (const line of lines) {
              csPage.drawText(line, {
                x: colX,
                y: textY,
                size: paraFontSize,
                font: serviceFont,
                color: rgb(0.22, 0.26, 0.25),
              });
              textY -= lineStep;
            }
            textY -= 4;
          }

          const svcDividerY = Math.max(textY - 4, 342);
          csPage.drawLine({
            start: { x: colX, y: svcDividerY },
            end: { x: colX + colW, y: svcDividerY },
            thickness: 0.6,
            color: rgb(209 / 255, 203 / 255, 190 / 255),
          });

          csPage.drawText('SERVICES PROVIDED BY REX MEDIA', {
            x: colX,
            y: svcDividerY - 16,
            size: 8.8,
            font: serviceBoldFont,
            color: rgb(0.02, 0.227, 0.22),
          });

          let svcY = svcDividerY - 32;
          (study.services ?? []).forEach((svc) => {
            csPage.drawRectangle({
              x: colX + 2,
              y: svcY + 1.8,
              width: 2.8,
              height: 2.8,
              color: rgb(0.02, 0.227, 0.22),
            });
            csPage.drawText(svc, {
              x: colX + 10,
              y: svcY,
              size: 8.4,
              font: serviceFont,
              color: rgb(0.09, 0.11, 0.11),
            });
            svcY -= 12.8;
          });
        } else {
          // 1. Highlight box emphasizing 1.9 MILLION VIEWS
          csPage.drawRectangle({
            x: colX,
            y: 422,
            width: colW,
            height: 63,
            color: rgb(0.992, 0.976, 0.925),
            borderColor: rgb(0.83, 0.65, 0.17),
            borderWidth: 0.9,
          });
          csPage.drawText('PINNED REEL SPOTLIGHT   1.9 MILLION VIEWS', {
            x: colX + 12,
            y: 468,
            size: 8.5,
            font: serviceBoldFont,
            color: rgb(0.54, 0.38, 0.0),
          });
          csPage.drawText('1.9M Views Pinned   214K Views Pinned', {
            x: colX + 12,
            y: 451,
            size: 11.2,
            font: serviceBoldFont,
            color: rgb(0.02, 0.227, 0.22),
          });
          csPage.drawText('154 posts   178K followers   1,901 following', {
            x: colX + 12,
            y: 433,
            size: 9.2,
            font: serviceFont,
            color: rgb(0.25, 0.29, 0.28),
          });

          // 2. Content Creation and Production (8 capabilities)
          csPage.drawText('CONTENT CREATION AND PRODUCTION', {
            x: colX,
            y: 398,
            size: 9.2,
            font: serviceBoldFont,
            color: rgb(0.02, 0.227, 0.22),
          });
          csPage.drawText('Rex Media led creative ideas, planning, production and execution', {
            x: colX,
            y: 384,
            size: 8.6,
            font: serviceFont,
            color: rgb(0.32, 0.36, 0.35),
          });

          const contentItems = study.contentServices ?? [];
          contentItems.forEach((svc, idx) => {
            const itemY = 366 - idx * 14.5;
            csPage.drawRectangle({
              x: colX + 2,
              y: itemY + 1.8,
              width: 2.8,
              height: 2.8,
              color: rgb(0.02, 0.227, 0.22),
            });
            csPage.drawText(svc, {
              x: colX + 10,
              y: itemY,
              size: 8.8,
              font: serviceFont,
              color: rgb(0.09, 0.11, 0.11),
            });
          });

          // 3. Additional Digital Marketing Services
          csPage.drawLine({
            start: { x: colX, y: 242 },
            end: { x: colX + colW, y: 242 },
            thickness: 0.6,
            color: rgb(209 / 255, 203 / 255, 190 / 255),
          });
          csPage.drawText('ADDITIONAL DIGITAL MARKETING SERVICES', {
            x: colX,
            y: 224,
            size: 9.2,
            font: serviceBoldFont,
            color: rgb(0.02, 0.227, 0.22),
          });
          (study.services ?? []).forEach((svc, idx) => {
            const itemY = 207 - idx * 15;
            csPage.drawRectangle({
              x: colX + 2,
              y: itemY + 1.8,
              width: 2.8,
              height: 2.8,
              color: rgb(0.02, 0.227, 0.22),
            });
            csPage.drawText(svc, {
              x: colX + 10,
              y: itemY,
              size: 8.9,
              font: serviceFont,
              color: rgb(0.09, 0.11, 0.11),
            });
          });
        }

        // Bottom metrics strip matching sibling case study slides
        csPage.drawLine({
          start: { x: 34, y: 150 },
          end: { x: pageW - 34, y: 150 },
          thickness: 0.75,
          color: rgb(209 / 255, 203 / 255, 190 / 255),
        });

        const mmMetrics = study.spotlightMetrics ?? [];
        const colWidth = (pageW - 68) / 3;
        mmMetrics.forEach((m, idx) => {
          const mx = 34 + idx * colWidth;
          csPage.drawText(m.label, {
            x: mx,
            y: 126,
            size: 10.5,
            font: serviceFont,
            color: rgb(0.32, 0.36, 0.35),
          });
          csPage.drawText(m.value, {
            x: mx,
            y: 102,
            size: m.highlight ? 16 : 15,
            font: serviceBoldFont,
            color: m.highlight ? rgb(0.02, 0.227, 0.22) : rgb(0.078, 0.098, 0.094),
          });
          csPage.drawText(m.detail, {
            x: mx,
            y: 82,
            size: 8.5,
            font: serviceFont,
            color: rgb(0.36, 0.4, 0.39),
          });
        });

        // Footer matching original Rex Media deck
        csPage.drawLine({
          start: { x: 34, y: 54 },
          end: { x: pageW - 34, y: 54 },
          thickness: 0.5,
          color: rgb(209 / 255, 203 / 255, 190 / 255),
        });
        const handleLabel = study.instagramUrl
          ? `${study.handle}   ${study.instagramUrl.replace(/\/$/, '')}`
          : study.handle;
        csPage.drawText(handleLabel, {
          x: 34,
          y: 30,
          size: 10,
          font: serviceFont,
          color: rgb(0.02, 0.227, 0.22),
        });
        if (study.instagramUrl.trim()) {
          const linkW = serviceFont.widthOfTextAtSize(handleLabel, 10);
          const csAnnots = pdfDoc.context.obj([]) as PDFArray;
          csPage.node.set(PDFName.of('Annots'), csAnnots);
          const linkAnnot = pdfDoc.context.obj({
            Type: 'Annot',
            Subtype: 'Link',
            Border: [0, 0, 0],
            Rect: [34, 24, 34 + linkW + 4, 44],
            A: {
              Type: 'Action',
              S: 'URI',
              URI: PDFString.of(study.instagramUrl.trim()),
            },
          });
          csAnnots.push(pdfDoc.context.register(linkAnnot));
        }
        const yearMark = 'REX MEDIA';
        const yearW = serviceFont.widthOfTextAtSize(yearMark, 12);
        csPage.drawText(yearMark, {
          x: pageW - 41 - yearW,
          y: 30,
          size: 12,
          font: serviceFont,
          color: rgb(0, 0, 0),
        });

        continue;
      }

      const subText = study.category;
      const subSize = hasServicesSummary ? 10.5 : 11.5;
      const subFont = hasServicesSummary ? serviceBoldFont : serviceFont;
      const subW = subFont.widthOfTextAtSize(subText, subSize);
      csPage.drawText(subText, {
        x: (pageW - subW) / 2,
        y: hasServicesSummary ? 488 : hasServices ? 477 : 465,
        size: subSize,
        font: subFont,
        color: hasServicesSummary
          ? rgb(0.02, 0.227, 0.22)
          : rgb(0.32, 0.36, 0.35),
      });

      if (hasServicesSummary && study.services) {
        const prefix = 'Services Provided by Rex Media';
        const gap = 14;
        const svcSize = 9.6;
        const prefixW = serviceBoldFont.widthOfTextAtSize(prefix, svcSize);
        const itemWidths = study.services.map((s) =>
          serviceFont.widthOfTextAtSize(s, svcSize)
        );
        const totalW =
          prefixW +
          10 +
          itemWidths.reduce((sum, w) => sum + w, 0) +
          gap * (study.services.length - 1);
        let cursorX = (pageW - totalW) / 2;
        csPage.drawText(prefix, {
          x: cursorX,
          y: 470,
          size: svcSize,
          font: serviceBoldFont,
          color: rgb(0.078, 0.098, 0.094),
        });
        cursorX += prefixW + 10;
        study.services.forEach((svc, idx) => {
          csPage.drawText(svc, {
            x: cursorX,
            y: 470,
            size: svcSize,
            font: serviceFont,
            color: rgb(0.22, 0.26, 0.25),
          });
          cursorX += itemWidths[idx];
          if (idx < study.services!.length - 1) {
            csPage.drawLine({
              start: { x: cursorX + gap / 2, y: 469.5 },
              end: { x: cursorX + gap / 2, y: 477 },
              thickness: 0.55,
              color: rgb(0.76, 0.79, 0.78),
            });
            cursorX += gap;
          }
        });
        const summaryText =
          'Building personal brand authority, digital presence, online visibility, and lead generation infrastructure.';
        const sumSize = 8.9;
        const sumW = serviceFont.widthOfTextAtSize(summaryText, sumSize);
        csPage.drawText(summaryText, {
          x: (pageW - sumW) / 2,
          y: 455,
          size: sumSize,
          font: serviceFont,
          color: rgb(0.38, 0.42, 0.41),
        });
      } else if (hasServices && study.services) {
        const prefix = 'Services provided';
        const gap = 14;
        let svcSize = 10.6;
        const calcTotalW = (sz: number) => {
          const pw = serviceBoldFont.widthOfTextAtSize(prefix, sz);
          const iw = study.services!.reduce(
            (sum, s) => sum + serviceFont.widthOfTextAtSize(s, sz),
            0
          );
          return pw + 10 + iw + gap * (study.services!.length - 1);
        };
        while (svcSize > 8.2 && calcTotalW(svcSize) > pageW - 76) {
          svcSize -= 0.2;
        }
        const prefixW = serviceBoldFont.widthOfTextAtSize(prefix, svcSize);
        const itemWidths = study.services.map((s) =>
          serviceFont.widthOfTextAtSize(s, svcSize)
        );
        const totalW = calcTotalW(svcSize);
        let cursorX = (pageW - totalW) / 2;
        csPage.drawText(prefix, {
          x: cursorX,
          y: 459,
          size: svcSize,
          font: serviceBoldFont,
          color: rgb(0.02, 0.227, 0.22),
        });
        cursorX += prefixW + 10;
        study.services.forEach((svc, idx) => {
          csPage.drawText(svc, {
            x: cursorX,
            y: 459,
            size: svcSize,
            font: serviceFont,
            color: rgb(0.18, 0.22, 0.21),
          });
          cursorX += itemWidths[idx];
          if (idx < study.services!.length - 1) {
            csPage.drawLine({
              start: { x: cursorX + gap / 2, y: 458.5 },
              end: { x: cursorX + gap / 2, y: 466.5 },
              thickness: 0.55,
              color: rgb(0.76, 0.79, 0.78),
            });
            cursorX += gap;
          }
        });
      }

      // Side-by-side Before & After screenshots with identical framing
      const marginX = 34;
      const gapX = 28;
      const cardW = (pageW - marginX * 2 - gapX) / 2; // 373 pt
      const cardH = 250;
      const cardBottomY = 178;
      const leftX = marginX;
      const rightX = marginX + cardW + gapX;

      const labelY = cardBottomY + cardH + 10;
      csPage.drawText(
        hasServicesSummary ? 'BEFORE' : `${study.title}   Before`,
        {
          x: leftX,
          y: labelY,
          size: hasServicesSummary ? 10.5 : 12,
          font: serviceBoldFont,
          color: rgb(0.32, 0.36, 0.35),
        }
      );
      csPage.drawText(
        hasServicesSummary ? 'AFTER' : `${study.title}   After`,
        {
          x: rightX,
          y: labelY,
          size: hasServicesSummary ? 10.5 : 12,
          font: serviceBoldFont,
          color: rgb(0.02, 0.227, 0.22),
        }
      );

      const cards: { x: number; url: string }[] = [
        { x: leftX, url: study.beforeImageUrl },
        { x: rightX, url: study.afterImageUrl },
      ];

      for (const card of cards) {
        // Dark Instagram backing in case image aspect differs slightly
        csPage.drawRectangle({
          x: card.x,
          y: cardBottomY,
          width: cardW,
          height: cardH,
          color: rgb(0.047, 0.063, 0.078),
          borderColor: rgb(0.84, 0.83, 0.79),
          borderWidth: hasServicesSummary ? 0 : 0.75,
        });

        const img = embeddedCsByUrl.get(card.url);
        if (img) {
          const draw = computeCoverDrawRect(
            img.width,
            img.height,
            {
              x1: card.x,
              y1: cardBottomY,
              x2: card.x + cardW,
              y2: cardBottomY + cardH,
            },
            0.5,
            0.5
          );
          csPage.pushOperators(
            pushGraphicsState(),
            rectangle(card.x, cardBottomY, cardW, cardH),
            clip(),
            endPath()
          );
          csPage.drawImage(img, {
            x: draw.x,
            y: draw.y,
            width: draw.width,
            height: draw.height,
          });
          csPage.pushOperators(popGraphicsState());
        }
      }

      // Centered arrow chevron between Before and After
      const arrowX = leftX + cardW + gapX / 2;
      const arrowY = cardBottomY + cardH / 2;
      csPage.drawLine({
        start: { x: arrowX - 7, y: arrowY },
        end: { x: arrowX + 6, y: arrowY },
        thickness: 1.8,
        color: rgb(0.02, 0.227, 0.22),
      });
      csPage.drawLine({
        start: { x: arrowX + 1.5, y: arrowY + 4.5 },
        end: { x: arrowX + 6.5, y: arrowY },
        thickness: 1.8,
        color: rgb(0.02, 0.227, 0.22),
      });
      csPage.drawLine({
        start: { x: arrowX + 1.5, y: arrowY - 4.5 },
        end: { x: arrowX + 6.5, y: arrowY },
        thickness: 1.8,
        color: rgb(0.02, 0.227, 0.22),
      });

      // Clean hairline divider above metrics row
      csPage.drawLine({
        start: { x: marginX, y: 150 },
        end: { x: pageW - marginX, y: 150 },
        thickness: 0.75,
        color: rgb(209 / 255, 203 / 255, 190 / 255),
      });

      // KPI delta summary strip below the screenshots
      const statDefs = [
        {
          label: 'Posts',
          before: study.beforeStats.posts,
          after: study.afterStats.posts,
        },
        {
          label: 'Followers',
          before: study.beforeStats.followers,
          after: study.afterStats.followers,
        },
        ...(!study.hideFollowingStat
          ? [
              {
                label: 'Following',
                before: study.beforeStats.following,
                after: study.afterStats.following,
              },
            ]
          : []),
      ];

      const colW = (pageW - marginX * 2) / statDefs.length;
      statDefs.forEach((stat, idx) => {
        const cx = marginX + idx * colW;
        csPage.drawText(stat.label, {
          x: cx,
          y: 126,
          size: 10.5,
          font: serviceFont,
          color: rgb(0.32, 0.36, 0.35),
        });

        const valueLine = `${stat.before}  \u2192  ${stat.after}`;
        csPage.drawText(valueLine, {
          x: cx,
          y: 102,
          size: 17,
          font: serviceBoldFont,
          color: rgb(0.078, 0.098, 0.094),
        });

        const delta = calculateStatDelta(stat.before, stat.after);
        if (delta) {
          const deltaLabel = delta.pctText
            ? `${delta.diffText}   ${delta.pctText}`
            : delta.diffText;
          csPage.drawText(deltaLabel, {
            x: cx,
            y: 82,
            size: 11,
            font: serviceFont,
            color:
              delta.direction === 'up'
                ? rgb(0.02, 0.227, 0.22)
                : rgb(0.32, 0.36, 0.35),
          });
        } else if (stat.before.trim() === '—' || stat.before.trim() === '') {
          csPage.drawText('Baseline not provided', {
            x: cx,
            y: 82,
            size: 10.5,
            font: serviceFont,
            color: rgb(0.45, 0.48, 0.47),
          });
        }
      });

      // Footer matching Rex Media brand bar (brand mark at bottom-right + clickable handle at bottom-left)
      csPage.drawLine({
        start: { x: marginX, y: 54 },
        end: { x: pageW - marginX, y: 54 },
        thickness: 0.5,
        color: rgb(209 / 255, 203 / 255, 190 / 255),
      });

      const handleLabel = study.instagramUrl
        ? `${study.handle}   ${study.instagramUrl.replace(/\/$/, '')}`
        : study.handle;
      csPage.drawText(handleLabel, {
        x: marginX,
        y: 30,
        size: 10,
        font: serviceFont,
        color: rgb(0.02, 0.227, 0.22),
      });

      if (study.instagramUrl.trim()) {
        const linkW = serviceFont.widthOfTextAtSize(handleLabel, 10);
        const csAnnots = pdfDoc.context.obj([]) as PDFArray;
        csPage.node.set(PDFName.of('Annots'), csAnnots);
        const linkAnnot = pdfDoc.context.obj({
          Type: 'Annot',
          Subtype: 'Link',
          Border: [0, 0, 0],
          Rect: [marginX, 24, marginX + linkW + 4, 44],
          A: {
            Type: 'Action',
            S: 'URI',
            URI: PDFString.of(study.instagramUrl.trim()),
          },
        });
        csAnnots.push(pdfDoc.context.register(linkAnnot));
      }

      const yearMark = 'REX MEDIA';
      const yearW = serviceFont.widthOfTextAtSize(yearMark, 12);
      csPage.drawText(yearMark, {
        x: pageW - 41 - yearW,
        y: 30,
        size: 12,
        font: serviceFont,
        color: rgb(0, 0, 0),
      });
    }
  }

  // 6. Append dedicated Collective Views Generated (2024–2025) collage page
  if (collectiveViewsReels.length > 0) {
    const calc = calculateCollectiveViews(collectiveViewsReels);
    if (calc.qualifyingSorted.length > 0) {
      const pageW = 842;
      const pageH = 595;
      const cvPage = pdfDoc.addPage([pageW, pageH]);

      // Palette strictly aligned with Rex Media: #F0EDE5 ivory canvas & #004643 dark teal
      const ivory = rgb(240 / 255, 237 / 255, 229 / 255);
      const cardWarm = rgb(250 / 255, 248 / 255, 242 / 255);
      const darkTeal = rgb(0, 70 / 255, 67 / 255);
      const midTealText = rgb(184 / 255, 214 / 255, 211 / 255);
      const softTealText = rgb(217 / 255, 234 / 255, 232 / 255);
      const inkBody = rgb(36 / 255, 45 / 255, 43 / 255);
      const inkMuted = rgb(72 / 255, 82 / 255, 79 / 255);
      const borderSand = rgb(209 / 255, 203 / 255, 190 / 255);

      // Full-bleed #F0EDE5 background
      cvPage.drawRectangle({
        x: 0,
        y: 0,
        width: pageW,
        height: pageH,
        color: ivory,
      });

      // Top brand bar
      const chosenLogoBytes = ivoryLogoImageBytes ?? logoImageBytes;
      if (chosenLogoBytes) {
        const logoImg = await pdfDoc.embedJpg(chosenLogoBytes);
        const logoH = 34;
        const logoW = (logoImg.width / logoImg.height) * logoH;
        cvPage.drawImage(logoImg, {
          x: 34,
          y: pageH - 20 - logoH,
          width: logoW,
          height: logoH,
        });
      }

      const topKicker = 'COLLECTIVE CLIENT VIEWS GENERATED   2024 TO 2025';
      const topKickerW = serviceBoldFont.widthOfTextAtSize(topKicker, 9.5);
      cvPage.drawText(topKicker, {
        x: pageW - 34 - topKickerW,
        y: pageH - 42,
        size: 9.5,
        font: serviceBoldFont,
        color: darkTeal,
      });

      cvPage.drawLine({
        start: { x: 34, y: 530 },
        end: { x: pageW - 34, y: 530 },
        thickness: 0.75,
        color: borderSand,
      });

      // Left Focal Column (x: 34..322, width: 288pt)
      const leftX = 34;
      const leftW = 288;

      // Dark Teal Hero Aggregate Box (#004643)
      cvPage.drawRectangle({
        x: leftX,
        y: 376,
        width: leftW,
        height: 144,
        color: darkTeal,
      });

      cvPage.drawText('VERIFIED COLLECTIVE REACH   2024 TO 2025', {
        x: leftX + 16,
        y: 499,
        size: 8.2,
        font: serviceBoldFont,
        color: midTealText,
      });

      const heroFontSize = calc.formattedTotal.length > 10 ? 33 : 38;
      cvPage.drawText(calc.formattedTotal, {
        x: leftX + 16,
        y: 448,
        size: heroFontSize,
        font: serviceBoldFont,
        color: ivory,
      });

      cvPage.drawText('Verified Organic and Client Views', {
        x: leftX + 16,
        y: 418,
        size: 10.5,
        font: serviceBoldFont,
        color: softTealText,
      });

      cvPage.drawText(
        `${calc.qualifyingCount} Unique Qualifying Reels   9,000+ Threshold`,
        {
          x: leftX + 16,
          y: 396,
          size: 8.3,
          font: serviceFont,
          color: midTealText,
        }
      );

      // Headline sourced directly from COLLECTIVE_VIEWS_HEADLINE
      const [hlFirst, hlSecond] = COLLECTIVE_VIEWS_HEADLINE.includes(' REAL')
        ? [
            COLLECTIVE_VIEWS_HEADLINE.split(' REAL')[0],
            `REAL${COLLECTIVE_VIEWS_HEADLINE.split(' REAL')[1]}`,
          ]
        : [COLLECTIVE_VIEWS_HEADLINE, ''];
      cvPage.drawText(hlFirst, {
        x: leftX,
        y: 343,
        size: 18,
        font: serviceBoldFont,
        color: darkTeal,
      });
      cvPage.drawText(hlSecond, {
        x: leftX,
        y: 322,
        size: 18,
        font: serviceBoldFont,
        color: darkTeal,
      });

      // Supporting description paragraphs
      let copyY = 298;
      const copyFontSize = 8.1;
      const copyStep = 10.5;
      for (const para of COLLECTIVE_VIEWS_PARAGRAPHS) {
        const lines = wrapPdfLines(para, serviceFont, copyFontSize, leftW);
        for (const line of lines) {
          cvPage.drawText(line, {
            x: leftX,
            y: copyY,
            size: copyFontSize,
            font: serviceFont,
            color: inkBody,
          });
          copyY -= copyStep;
        }
        copyY -= 4;
      }

      // Separate auditable summary record of counts and final aggregate
      const lowestLabel = calc.qualifyingSorted[0]?.viewLabel ?? '9K+';
      const highestLabel =
        calc.qualifyingSorted[calc.qualifyingSorted.length - 1]?.viewLabel ?? '';
      const ledgerTopY = Math.min(copyY - 4, 172);
      const ledgerH = 74;
      const ledgerBottomY = ledgerTopY - ledgerH;
      cvPage.drawRectangle({
        x: leftX,
        y: ledgerBottomY,
        width: leftW,
        height: ledgerH,
        color: cardWarm,
        borderColor: borderSand,
        borderWidth: 0.75,
      });

      cvPage.drawText('VERIFIED CALCULATION RECORD   DEDUPLICATED 9K+', {
        x: leftX + 11,
        y: ledgerTopY - 15,
        size: 7.4,
        font: serviceBoldFont,
        color: darkTeal,
      });

      cvPage.drawText(
        `${calc.qualifyingCount} unique reels ascending from ${lowestLabel} to ${highestLabel}`,
        {
          x: leftX + 11,
          y: ledgerTopY - 31,
          size: 8.1,
          font: serviceFont,
          color: inkBody,
        }
      );
      cvPage.drawText(
        'Duplicates audited and excluded from total calculation',
        {
          x: leftX + 11,
          y: ledgerTopY - 44,
          size: 7.6,
          font: serviceFont,
          color: inkMuted,
        }
      );
      cvPage.drawText(`= ${calc.totalViews.toLocaleString('en-US')} Verified Views`, {
        x: leftX + 11,
        y: ledgerTopY - 61,
        size: 8.5,
        font: serviceBoldFont,
        color: darkTeal,
      });

      // Right Proof Specimen Wall (x: 342..808, y: 84..520):
      // Shows ALL qualifying view-count screenshots in clean ascending tiers
      const embeddedCvByUrl = new Map<
        string,
        Awaited<ReturnType<typeof pdfDoc.embedJpg>>
      >();
      for (const [url, bytes] of Object.entries(collectiveViewImageBytesByUrl)) {
        embeddedCvByUrl.set(url, await pdfDoc.embedJpg(bytes));
      }

      cvPage.drawText(
        `VERIFIED VIEW COUNT SNAPSHOTS   ASCENDING ${lowestLabel} TO ${highestLabel}`,
        {
          x: 342,
          y: 509,
          size: 8.4,
          font: serviceBoldFont,
          color: darkTeal,
        }
      );

      // Build ascending layout slots dynamically for 47 screenshots (or fewer)
      const specimenSlots: {
        x: number;
        y: number;
        w: number;
        h: number;
        pad: number;
        isFeatured?: boolean;
        isHighlight?: boolean;
      }[] = [];

      const count = calc.qualifyingSorted.length;
      const areaX = 342;
      const areaW = 466;
      const areaTopY = 496;

      if (count > 12) {
        // 4 progressive tiers: 30 (5x6) -> 10 (2x5) -> 4 (1x4) -> remaining top viral cards (e.g. 3 cards)
        const tier1Count = Math.min(30, Math.max(0, count - 17));
        const tier2Count = Math.min(10, Math.max(0, count - tier1Count - 7));
        const tier3Count = Math.min(4, Math.max(0, count - tier1Count - tier2Count - 3));
        const tier4Count = count - tier1Count - tier2Count - tier3Count;

        let cursorTopY = areaTopY;

        // Tier 1: 6 columns
        if (tier1Count > 0) {
          const cols = 6;
          const gapX = 6;
          const gapY = 4.5;
          const cardW = (areaW - gapX * (cols - 1)) / cols;
          const cardH = 34;
          const rows = Math.ceil(tier1Count / cols);
          for (let i = 0; i < tier1Count; i += 1) {
            const c = i % cols;
            const r = Math.floor(i / cols);
            specimenSlots.push({
              x: areaX + c * (cardW + gapX),
              y: cursorTopY - (r + 1) * cardH - r * gapY,
              w: cardW,
              h: cardH,
              pad: 2,
            });
          }
          cursorTopY -= rows * cardH + (rows - 1) * gapY + 7;
        }

        // Tier 2: 5 columns
        if (tier2Count > 0) {
          const cols = 5;
          const gapX = 7;
          const gapY = 5.5;
          const cardW = (areaW - gapX * (cols - 1)) / cols;
          const cardH = 40;
          const rows = Math.ceil(tier2Count / cols);
          for (let i = 0; i < tier2Count; i += 1) {
            const c = i % cols;
            const r = Math.floor(i / cols);
            specimenSlots.push({
              x: areaX + c * (cardW + gapX),
              y: cursorTopY - (r + 1) * cardH - r * gapY,
              w: cardW,
              h: cardH,
              pad: 2.5,
            });
          }
          cursorTopY -= rows * cardH + (rows - 1) * gapY + 7;
        }

        // Tier 3: 4 columns
        if (tier3Count > 0) {
          const cols = 4;
          const gapX = 8;
          const cardW = (areaW - gapX * (cols - 1)) / cols;
          const cardH = 50;
          for (let i = 0; i < tier3Count; i += 1) {
            specimenSlots.push({
              x: areaX + i * (cardW + gapX),
              y: cursorTopY - cardH,
              w: cardW,
              h: cardH,
              pad: 3,
              isHighlight: true,
            });
          }
          cursorTopY -= cardH + 7;
        }

        // Tier 4: Top viral flagship cards (e.g. 4.5M, 10.7M, 32.1M)
        if (tier4Count > 0) {
          const cols = Math.min(3, tier4Count);
          const gapX = 10;
          const cardW = (areaW - gapX * (cols - 1)) / cols;
          const cardH = Math.max(54, Math.min(68, cursorTopY - 84));
          for (let i = 0; i < tier4Count; i += 1) {
            specimenSlots.push({
              x: areaX + i * (cardW + gapX),
              y: cursorTopY - cardH,
              w: cardW,
              h: cardH,
              pad: 3.5,
              isFeatured: true,
            });
          }
        }
      } else {
        // Fallback layout for <=12 reels
        const legacySlots = [
          { x: 342, y: 428, w: 148, h: 69, pad: 4 },
          { x: 501, y: 428, w: 148, h: 69, pad: 4 },
          { x: 660, y: 428, w: 148, h: 69, pad: 4 },
          { x: 342, y: 349, w: 148, h: 69, pad: 4 },
          { x: 501, y: 349, w: 148, h: 69, pad: 4 },
          { x: 660, y: 349, w: 148, h: 69, pad: 4 },
          { x: 342, y: 236, w: 226, h: 103, pad: 4, isHighlight: true },
          { x: 582, y: 236, w: 226, h: 103, pad: 4, isHighlight: true },
          { x: 420, y: 86, w: 310, h: 140, pad: 5, isFeatured: true },
        ];
        specimenSlots.push(...legacySlots.slice(0, count));
      }

      for (let i = 0; i < calc.qualifyingSorted.length; i += 1) {
        const reel = calc.qualifyingSorted[i];
        const slot = specimenSlots[i];
        if (!slot) continue;

        cvPage.drawRectangle({
          x: slot.x + 1.2,
          y: slot.y - 1.2,
          width: slot.w,
          height: slot.h,
          color: rgb(0, 42 / 255, 40 / 255),
          opacity: slot.isFeatured ? 0.14 : 0.08,
        });
        cvPage.drawRectangle({
          x: slot.x,
          y: slot.y,
          width: slot.w,
          height: slot.h,
          color: cardWarm,
          borderColor:
            slot.isFeatured || slot.isHighlight ? darkTeal : borderSand,
          borderWidth: slot.isFeatured ? 1.4 : slot.isHighlight ? 0.9 : 0.65,
        });

        const imgX = slot.x + slot.pad;
        const imgY = slot.y + slot.pad;
        const imgW = slot.w - slot.pad * 2;
        const imgH = slot.h - slot.pad * 2;
        cvPage.drawRectangle({
          x: imgX,
          y: imgY,
          width: imgW,
          height: imgH,
          color: rgb(12 / 255, 16 / 255, 20 / 255),
        });

        const img = embeddedCvByUrl.get(reel.imageUrl);
        if (img) {
          // Contain fit guarantees 100% of every view count digit and icon stays visible with zero clipping
          const scale = Math.min(imgW / img.width, imgH / img.height);
          const drawW = img.width * scale;
          const drawH = img.height * scale;
          const drawX = imgX + (imgW - drawW) / 2;
          const drawY = imgY + (imgH - drawH) / 2;

          cvPage.pushOperators(
            pushGraphicsState(),
            rectangle(imgX, imgY, imgW, imgH),
            clip(),
            endPath()
          );
          cvPage.drawImage(img, {
            x: drawX,
            y: drawY,
            width: drawW,
            height: drawH,
          });
          cvPage.pushOperators(popGraphicsState());
        }
      }

      // NDA & Confidentiality Disclaimer Footer (full width at bottom)
      cvPage.drawLine({
        start: { x: 34, y: 74 },
        end: { x: pageW - 34, y: 74 },
        thickness: 0.65,
        color: borderSand,
      });

      const ndaTitle = 'CONFIDENTIALITY AND NDA NOTICE  ';
      const fullDisclaimer = `${ndaTitle}${COLLECTIVE_VIEWS_NDA_DISCLAIMER}`;
      const disclaimerLines = wrapPdfLines(fullDisclaimer, serviceFont, 7.2, 702);
      disclaimerLines.slice(0, 3).forEach((line, idx) => {
        cvPage.drawText(line, {
          x: 34,
          y: 59 - idx * 10,
          size: 7.2,
          font: serviceFont,
          color: inkMuted,
        });
      });

      const yearMark = 'REX MEDIA';
      const yearW = serviceFont.widthOfTextAtSize(yearMark, 12);
      cvPage.drawText(yearMark, {
        x: pageW - 34 - yearW,
        y: 34,
        size: 12,
        font: serviceFont,
        color: darkTeal,
      });
    }
  }

  // 7. Re-append Contact page as the very last slide (Page 21) with zero tile seams, updated email & clickable links
  if (hasSourceContactPage) {
    let contactPage;
    if (contactImageBytes) {
      const contactImg = await pdfDoc.embedJpg(contactImageBytes);
      contactPage = pdfDoc.addPage([841.92, 595.32]);
      contactPage.drawImage(contactImg, {
        x: 0,
        y: 0,
        width: 841.92,
        height: 595.32,
      });
    } else {
      const contactSourceDoc = await PDFDocument.load(sourceBytes, {
        updateMetadata: false,
      });
      [contactPage] = await pdfDoc.copyPages(contactSourceDoc, [13]);
      pdfDoc.addPage(contactPage);

      // Mask previous Gmail address cleanly using #004643
      contactPage.drawRectangle({
        x: 344,
        y: 180,
        width: 194,
        height: 26,
        color: rgb(0, 70 / 255, 67 / 255),
        borderWidth: 0,
      });
    }

    // Draw contact@rexmedia.ae in matching ivory next to the mail icon
    contactPage.drawText(CONTACT_PAGE_CONFIG.email, {
      x: 348,
      y: 188.5,
      size: 16,
      font: serviceFont,
      color: rgb(240 / 255, 237 / 255, 228 / 255),
    });

    const contactAnnots = pdfDoc.context.obj([]) as PDFArray;
    contactPage.node.set(PDFName.of('Annots'), contactAnnots);

    const contactLinks: {
      rect: readonly [number, number, number, number];
      uri: string;
    }[] = [
      {
        rect: [
          CONTACT_PAGE_CONFIG.handleRect.x1,
          CONTACT_PAGE_CONFIG.handleRect.y1,
          CONTACT_PAGE_CONFIG.handleRect.x2,
          CONTACT_PAGE_CONFIG.handleRect.y2,
        ],
        uri: CONTACT_PAGE_CONFIG.instagramUrl,
      },
      {
        rect: [
          CONTACT_PAGE_CONFIG.emailRect.x1,
          CONTACT_PAGE_CONFIG.emailRect.y1,
          CONTACT_PAGE_CONFIG.emailRect.x2,
          CONTACT_PAGE_CONFIG.emailRect.y2,
        ],
        uri: CONTACT_PAGE_CONFIG.mailtoUrl,
      },
      {
        rect: [
          CONTACT_PAGE_CONFIG.phoneRect.x1,
          CONTACT_PAGE_CONFIG.phoneRect.y1,
          CONTACT_PAGE_CONFIG.phoneRect.x2,
          CONTACT_PAGE_CONFIG.phoneRect.y2,
        ],
        uri: CONTACT_PAGE_CONFIG.phoneWhatsappUrl,
      },
    ];

    for (const item of contactLinks) {
      const linkAnnot = pdfDoc.context.obj({
        Type: 'Annot',
        Subtype: 'Link',
        Border: [0, 0, 0],
        Rect: [...item.rect],
        A: {
          Type: 'Action',
          S: 'URI',
          URI: PDFString.of(item.uri),
        },
      });
      contactAnnots.push(pdfDoc.context.register(linkAnnot));
    }
  }

  return pdfDoc.save({ useObjectStreams: true });
}

/**
 * Reads back every embedded /URI link annotation from a PDF byte buffer in page order.
 */
export async function readPdfHyperlinks(
  bytes: Uint8Array | ArrayBuffer
): Promise<PatchedLinkRecord[]> {
  const pdfDoc = await PDFDocument.load(bytes);
  const pages = pdfDoc.getPages();
  const records: PatchedLinkRecord[] = [];

  pages.forEach((page, pIdx) => {
    const annots = page.node.lookup(PDFName.of('Annots'));
    if (!(annots instanceof PDFArray)) return;

    for (let j = 0; j < annots.size(); j += 1) {
      const annot = pdfDoc.context.lookup(annots.get(j));
      if (!(annot instanceof PDFDict)) continue;
      const action = annot.lookup(PDFName.of('A'));
      if (!(action instanceof PDFDict)) continue;
      const uriObj = action.lookup(PDFName.of('URI'));
      if (uriObj instanceof PDFString) {
        records.push({
          pageNumber: pIdx + 1,
          annotIndexOnPage: j,
          url: uriObj.decodeText(),
        });
      }
    }
  });

  return records;
}
