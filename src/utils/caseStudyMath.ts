import type { CaseStudyRecord } from '../data/caseStudies';

export interface StatDelta {
  diff: number;
  diffText: string;
  pctText: string | null;
  direction: 'up' | 'down' | 'flat';
}

export function parseCompactCount(raw: string): number | null {
  const cleaned = raw.trim().replace(/,/g, '').replace(/\s+/g, '');
  if (!cleaned) return null;
  const match = cleaned.match(/^(\d+(?:\.\d+)?)([kKmM])?$/);
  if (!match) return null;
  const base = Number.parseFloat(match[1]);
  if (!Number.isFinite(base)) return null;
  const suffix = match[2]?.toUpperCase();
  if (suffix === 'K') return Math.round(base * 1000);
  if (suffix === 'M') return Math.round(base * 1_000_000);
  return Math.round(base);
}

export function formatSignedCount(value: number): string {
  const abs = Math.abs(value).toLocaleString('en-US');
  if (value > 0) return `+${abs}`;
  if (value < 0) return `-${abs}`;
  return '0';
}

export function calculateStatDelta(
  beforeRaw: string,
  afterRaw: string
): StatDelta | null {
  const before = parseCompactCount(beforeRaw);
  const after = parseCompactCount(afterRaw);
  if (before === null || after === null) return null;

  const diff = after - before;
  const direction: StatDelta['direction'] =
    diff > 0 ? 'up' : diff < 0 ? 'down' : 'flat';

  let pctText: string | null = null;
  if (before > 0) {
    const pct = (diff / before) * 100;
    const sign = pct > 0 ? '+' : '';
    pctText = `${sign}${pct.toFixed(1)}%`;
  }

  return {
    diff,
    diffText: formatSignedCount(diff),
    pctText,
    direction,
  };
}

export function isCaseStudyComplete(study: CaseStudyRecord): boolean {
  if (study.layoutVariant === 'content-performance') {
    const imgUrl = study.showcaseImageUrl || study.afterImageUrl || study.beforeImageUrl;
    return imgUrl.trim().length > 0 && study.title.trim().length > 0;
  }

  const requiresFollowing = !study.hideFollowingStat;
  const hasStats =
    study.beforeStats.posts.trim().length > 0 &&
    study.beforeStats.followers.trim().length > 0 &&
    (!requiresFollowing || study.beforeStats.following.trim().length > 0) &&
    study.afterStats.posts.trim().length > 0 &&
    study.afterStats.followers.trim().length > 0 &&
    (!requiresFollowing || study.afterStats.following.trim().length > 0);

  const hasImages =
    study.beforeImageUrl.trim().length > 0 &&
    study.afterImageUrl.trim().length > 0;

  return hasStats && hasImages;
}

export function getPdfExportCaseStudies(
  studies: CaseStudyRecord[]
): CaseStudyRecord[] {
  return studies.filter((s) => s.includeInPdf && isCaseStudyComplete(s));
}

export function dataUrlToUint8Array(dataUrl: string): Uint8Array {
  const base64 = dataUrl.split(',')[1] ?? '';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function extractHandleFromInstagramUrl(url: string): string {
  const trimmed = url.trim();
  const match = trimmed.match(/instagram\.com\/([A-Za-z0-9._]+)/i);
  if (match && !['reel', 'p', 'stories', 'explore'].includes(match[1].toLowerCase())) {
    return `@${match[1]}`;
  }
  return trimmed.startsWith('@') ? trimmed : '';
}

export function slugifyProjectTitle(title: string): string {
  return (
    title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || `project-${Date.now()}`
  );
}
