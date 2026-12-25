import {
  COLLECTIVE_VIEWS_MIN_THRESHOLD,
  type CollectiveReelEntry,
} from '../data/collectiveViews';
import { parseCompactCount } from './caseStudyMath';

export interface ExcludedReelAudit {
  entry: CollectiveReelEntry;
  reason: 'duplicate' | 'below-threshold' | 'missing-view-count';
}

export interface CollectiveViewsCalculation {
  qualifyingSorted: CollectiveReelEntry[];
  excluded: ExcludedReelAudit[];
  totalViews: number;
  qualifyingCount: number;
  formattedTotal: string;
  compactTotal: string;
  calculationExpression: string;
}

export function formatCompactViews(total: number): string {
  if (total >= 1_000_000) {
    const m = total / 1_000_000;
    return `${m.toFixed(2).replace(/\.?0+$/, '')}M+`;
  }
  if (total >= 1_000) {
    return `${(total / 1_000).toFixed(1).replace(/\.0$/, '')}K+`;
  }
  return total.toLocaleString('en-US');
}

/**
 * Filters reviewed reels for verified view counts >= minViews (default 9,000),
 * deduplicates by canonicalKey so no reel is counted twice, sorts ascending by
 * verified views, and produces an auditable total calculation.
 */
export function calculateCollectiveViews(
  records: CollectiveReelEntry[],
  minViews: number = COLLECTIVE_VIEWS_MIN_THRESHOLD
): CollectiveViewsCalculation {
  const seenKeys = new Set<string>();
  const qualifying: CollectiveReelEntry[] = [];
  const excluded: ExcludedReelAudit[] = [];

  for (const entry of records) {
    const parsed = parseCompactCount(entry.viewLabel);
    const verifiedViews = parsed ?? entry.views;

    if (!Number.isFinite(verifiedViews) || verifiedViews <= 0) {
      excluded.push({ entry, reason: 'missing-view-count' });
      continue;
    }

    if (entry.isDuplicateSource || seenKeys.has(entry.canonicalKey)) {
      excluded.push({ entry, reason: 'duplicate' });
      continue;
    }

    if (verifiedViews < minViews) {
      excluded.push({ entry, reason: 'below-threshold' });
      continue;
    }

    seenKeys.add(entry.canonicalKey);
    qualifying.push({
      ...entry,
      views: verifiedViews,
    });
  }

  const qualifyingSorted = [...qualifying].sort((a, b) => a.views - b.views);
  const totalViews = qualifyingSorted.reduce((sum, item) => sum + item.views, 0);

  return {
    qualifyingSorted,
    excluded,
    totalViews,
    qualifyingCount: qualifyingSorted.length,
    formattedTotal: `${totalViews.toLocaleString('en-US')}+`,
    compactTotal: formatCompactViews(totalViews),
    calculationExpression: qualifyingSorted.map((r) => r.viewLabel).join(' + '),
  };
}
