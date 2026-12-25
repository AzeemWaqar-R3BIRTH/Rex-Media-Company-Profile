import type { PdfLinkSlot, PdfPageMeta, PdfRect } from '../data/rexProfile';

export interface ParsedInstagramLink {
  url: string;
  shortcode: string | null;
  kind: 'reel' | 'post' | 'other';
  isValidHttp: boolean;
}

export interface HotspotPercentBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface CoverDrawRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface SlotItemState {
  url: string;
  thumbnailUrl: string;
  label: string;
  focalX: number;
  focalY: number;
  isKept: boolean;
}

export function parseInstagramUrl(raw: string): ParsedInstagramLink {
  const url = raw.trim();
  let isValidHttp = false;
  try {
    const parsed = new URL(url);
    isValidHttp = parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    isValidHttp = false;
  }

  const reelMatch = url.match(/instagram\.com\/reel\/([A-Za-z0-9_-]+)/i);
  if (reelMatch) {
    return {
      url,
      shortcode: reelMatch[1],
      kind: 'reel',
      isValidHttp,
    };
  }

  const postMatch = url.match(/instagram\.com\/p\/([A-Za-z0-9_-]+)/i);
  if (postMatch) {
    return {
      url,
      shortcode: postMatch[1],
      kind: 'post',
      isValidHttp,
    };
  }

  return {
    url,
    shortcode: null,
    kind: 'other',
    isValidHttp,
  };
}

export function formatShortLabel(url: string): string {
  const info = parseInstagramUrl(url);
  if (info.shortcode) {
    const prefix = info.kind === 'reel' ? 'reel' : 'post';
    return `${prefix}/${info.shortcode}`;
  }
  try {
    const parsed = new URL(url.trim());
    return `${parsed.hostname}${parsed.pathname}`.replace(/\/$/, '');
  } catch {
    return url.trim() || 'Empty link';
  }
}

export function extractUrlsFromText(text: string): string[] {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const results: string[] = [];
  for (const line of lines) {
    const cleaned = line
      .replace(/^reel\s*\d+[\.\):]?\s*/i, '')
      .replace(/^\d+[\.\)]\s*/, '')
      .replace(/^[-*]\s*/, '');
    const match = cleaned.match(/https?:\/\/[^\s]+/i);
    if (!match) continue;
    let url = match[0].replace(/[),;]+$/, '');
    const afterMatch = cleaned.slice((match.index ?? 0) + match[0].length);
    if (/^[A-Z]/.test(url.slice(-1)) && /^\s+[a-z]/.test(afterMatch)) {
      url = url.slice(0, -1);
    }
    results.push(url);
  }
  return results;
}

/**
 * Computes object-fit: cover placement for drawing an image of (imgW, imgH)
 * inside a PDF clipping rectangle using focal coordinates (0..1).
 */
export function computeCoverDrawRect(
  imgW: number,
  imgH: number,
  box: PdfRect,
  focalX = 0.5,
  focalY = 0.5
): CoverDrawRect {
  const boxW = box.x2 - box.x1;
  const boxH = box.y2 - box.y1;
  const imgRatio = imgW / imgH;
  const boxRatio = boxW / boxH;

  let drawW = boxW;
  let drawH = boxH;

  if (imgRatio > boxRatio) {
    drawH = boxH;
    drawW = boxH * imgRatio;
  } else {
    drawW = boxW;
    drawH = boxW / imgRatio;
  }

  const clampedFX = Math.min(1, Math.max(0, focalX));
  const clampedFY = Math.min(1, Math.max(0, focalY));

  const overflowX = drawW - boxW;
  const overflowY = drawH - boxH;

  // PDF y-axis increases upward, so focalY=0 means top of image aligns with top of box
  const x = box.x1 - overflowX * clampedFX;
  const y = box.y1 - overflowY * (1 - clampedFY);

  return {
    x: round2(x),
    y: round2(y),
    width: round2(drawW),
    height: round2(drawH),
  };
}

export function pdfRectToPercentBox(
  rect: PdfRect,
  pageWidth: number,
  pageHeight: number
): HotspotPercentBox {
  const left = (Math.min(rect.x1, rect.x2) / pageWidth) * 100;
  const right = (Math.max(rect.x1, rect.x2) / pageWidth) * 100;
  const bottom = Math.min(rect.y1, rect.y2);
  const top = Math.max(rect.y1, rect.y2);

  return {
    left: round2(left),
    top: round2(((pageHeight - top) / pageHeight) * 100),
    width: round2(right - left),
    height: round2(((top - bottom) / pageHeight) * 100),
  };
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function moveArrayItem<T>(items: T[], fromIndex: number, toIndex: number): T[] {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= items.length ||
    toIndex >= items.length ||
    fromIndex === toIndex
  ) {
    return items;
  }
  const next = [...items];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

export function createInitialSlotItems(slots: PdfLinkSlot[]): SlotItemState[] {
  return slots.map((slot) => ({
    url: slot.defaultUrl,
    thumbnailUrl: slot.thumbnailUrl,
    label: slot.cardLabel,
    focalX: slot.focalX,
    focalY: slot.focalY,
    isKept: slot.isKept,
  }));
}

export interface MappingSummary {
  totalSlots: number;
  validCount: number;
  invalidIndexes: number[];
  keptCount: number;
  page3Count: number;
  page6Count: number;
}

export function summarizeSlots(
  slots: PdfLinkSlot[],
  items: SlotItemState[]
): MappingSummary {
  let validCount = 0;
  let keptCount = 0;
  let page3Count = 0;
  let page6Count = 0;
  const invalidIndexes: number[] = [];

  slots.forEach((slot, i) => {
    const item = items[i];
    const parsed = parseInstagramUrl(item?.url ?? '');
    if (parsed.isValidHttp) {
      validCount += 1;
    } else {
      invalidIndexes.push(i);
    }
    if (item?.isKept) keptCount += 1;
    if (slot.pageNumber === 3) page3Count += 1;
    if (slot.pageNumber === 6) page6Count += 1;
  });

  return {
    totalSlots: slots.length,
    validCount,
    invalidIndexes,
    keptCount,
    page3Count,
    page6Count,
  };
}

export function findSlotsForPage(
  slots: PdfLinkSlot[],
  pageNumber: number
): PdfLinkSlot[] {
  return slots.filter((slot) => slot.pageNumber === pageNumber);
}

export function findPageByNumber(
  pages: PdfPageMeta[],
  pageNumber: number
): PdfPageMeta {
  return pages.find((p) => p.pageNumber === pageNumber) ?? pages[0];
}
