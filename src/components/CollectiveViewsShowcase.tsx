import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, FileText } from 'lucide-react';
import {
  COLLECTIVE_VIEWS_HEADLINE,
  COLLECTIVE_VIEWS_NDA_DISCLAIMER,
  COLLECTIVE_VIEWS_PARAGRAPHS,
  REVIEWED_REEL_RECORDS,
} from '../data/collectiveViews';
import { calculateCollectiveViews } from '../utils/collectiveViewsMath';

interface CollectiveViewsShowcaseProps {
  onPreviewSlide: () => void;
}

export function CollectiveViewsShowcase({
  onPreviewSlide,
}: CollectiveViewsShowcaseProps) {
  const [showLedger, setShowLedger] = useState(false);

  const calc = useMemo(
    () => calculateCollectiveViews(REVIEWED_REEL_RECORDS),
    []
  );

  return (
    <article
      data-testid="collective-views-showcase"
      aria-labelledby="collective-views-heading"
      className="rounded-xl border border-[#004643]/25 bg-[#F0EDE5] p-5 sm:p-7 text-[#141918] shadow-xs"
    >
      {/* Top editorial header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#004643]/15 pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#004643]">
            Rex Media   Collective Views Generated 2024 to 2025
          </p>
          <h2
            id="collective-views-heading"
            className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#004643] text-balance"
          >
            {COLLECTIVE_VIEWS_HEADLINE}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowLedger((v) => !v)}
            aria-expanded={showLedger}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#004643]/30 bg-[#FAF8F2] px-3 py-1.5 text-xs font-medium text-[#004643] whitespace-nowrap cursor-pointer transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#004643]"
          >
            <span>{showLedger ? 'Hide calculation record' : 'Calculation record'}</span>
            {showLedger ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onPreviewSlide}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#004643] px-3.5 py-1.5 text-xs font-medium text-[#F0EDE5] whitespace-nowrap cursor-pointer transition-colors hover:bg-[#003431] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#004643] focus-visible:ring-offset-2"
          >
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Preview Page 20 slide</span>
          </button>
        </div>
      </div>

      {/* Main focal split: Left Aggregate + Narrative, Right Ascending Reels Collage */}
      <div className="mt-6 grid grid-cols-1 gap-7 lg:grid-cols-[minmax(300px,0.92fr)_minmax(0,1.45fr)] lg:items-start">
        <div className="flex flex-col gap-5">
          {/* Primary #004643 KPI Hero Anchor */}
          <div className="rounded-lg bg-[#004643] p-5 sm:p-6 text-[#F0EDE5]">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#B8D6D3]">
              Verified Collective Reach   2024 to 2025
            </p>
            <p
              data-testid="collective-views-total"
              className="mt-2 font-mono text-4xl sm:text-[42px] font-bold tracking-tight tabular-nums leading-none text-[#F0EDE5]"
            >
              {calc.formattedTotal}
            </p>
            <p className="mt-2 text-sm font-medium text-[#D9EAE8]">
              Verified Views Generated Across Showcased Client and Studio Reels
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-white/15 pt-3 text-xs text-[#B8D6D3] tabular-nums">
              <span>{calc.qualifyingCount} qualifying reels</span>
              <span>9,000+ minimum threshold</span>
              <span>Deduplicated count</span>
            </div>
          </div>

          <div className="flex flex-col gap-3 text-sm leading-relaxed text-[#242D2B]">
            {COLLECTIVE_VIEWS_PARAGRAPHS.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          {/* Compact verified sum bar */}
          <div className="rounded-lg border border-[#004643]/20 bg-[#FAF8F2] px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#004643]">
              Verified Sum Breakdown Ascending 9K+ Reels
            </p>
            <p className="mt-1 font-mono text-xs text-[#242D2B] tabular-nums leading-relaxed">
              {calc.calculationExpression} ={' '}
              <strong className="font-semibold text-[#004643]">
                {calc.totalViews.toLocaleString('en-US')}
              </strong>
            </p>
          </div>
        </div>

        {/* Clean ascending specimen wall displaying ONLY the cropped view-count screenshots */}
        <div>
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2 text-xs text-[#48524F]">
            <span className="font-semibold uppercase tracking-[0.1em] text-[#004643]">
              Verified View Count Snapshots   Ascending{' '}
              {calc.qualifyingSorted[0]?.viewLabel ?? '9K+'} to{' '}
              {calc.qualifyingSorted[calc.qualifyingSorted.length - 1]?.viewLabel ?? ''}
            </span>
          </div>

          {(() => {
            const total = calc.qualifyingSorted.length;
            const tier1End = total > 12 ? Math.min(30, Math.max(0, total - 17)) : Math.min(6, total);
            const tier2End = tier1End + (total > 12 ? Math.min(10, Math.max(0, total - tier1End - 7)) : Math.min(2, Math.max(0, total - 6)));
            const tier3End = tier2End + (total > 12 ? Math.min(4, Math.max(0, total - tier2End - 3)) : 0);

            const tier1 = calc.qualifyingSorted.slice(0, tier1End);
            const tier2 = calc.qualifyingSorted.slice(tier1End, tier2End);
            const tier3 = calc.qualifyingSorted.slice(tier2End, tier3End);
            const tier4 = calc.qualifyingSorted.slice(tier3End);

            return (
              <div
                data-testid="collective-views-collage"
                className="flex flex-col gap-3"
              >
                {tier1.length > 0 && (
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
                    {tier1.map((reel) => (
                      <div
                        key={reel.id}
                        className="group overflow-hidden rounded-md border border-[#004643]/20 bg-[#FAF8F2] p-1 shadow-xs transition-colors hover:border-[#004643]/50"
                      >
                        <div className="relative aspect-[2.15/1] w-full overflow-hidden rounded-sm bg-[#0c1014]">
                          <img
                            src={reel.imageUrl}
                            alt={`${reel.viewLabel} verified reel views`}
                            referrerPolicy="no-referrer"
                            className="block h-full w-full object-contain object-center transition-transform duration-200 group-hover:scale-[1.03]"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {tier2.length > 0 && (
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-5">
                    {tier2.map((reel) => (
                      <div
                        key={reel.id}
                        className="group overflow-hidden rounded-md border border-[#004643]/25 bg-[#FAF8F2] p-1.5 shadow-xs transition-colors hover:border-[#004643]/55"
                      >
                        <div className="relative aspect-[2.15/1] w-full overflow-hidden rounded-sm bg-[#0c1014]">
                          <img
                            src={reel.imageUrl}
                            alt={`${reel.viewLabel} verified reel views`}
                            referrerPolicy="no-referrer"
                            className="block h-full w-full object-contain object-center transition-transform duration-200 group-hover:scale-[1.03]"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {tier3.length > 0 && (
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {tier3.map((reel) => (
                      <div
                        key={reel.id}
                        className="group overflow-hidden rounded-lg border border-[#004643]/35 bg-[#FAF8F2] p-1.5 shadow-xs transition-colors hover:border-[#004643]/65"
                      >
                        <div className="relative aspect-[2.15/1] w-full overflow-hidden rounded-sm bg-[#0c1014]">
                          <img
                            src={reel.imageUrl}
                            alt={`${reel.viewLabel} verified reel views`}
                            referrerPolicy="no-referrer"
                            className="block h-full w-full object-contain object-center transition-transform duration-200 group-hover:scale-[1.02]"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {tier4.length > 0 && (
                  <div
                    className={`grid grid-cols-1 gap-3 ${
                      tier4.length >= 3
                        ? 'sm:grid-cols-3'
                        : tier4.length === 2
                          ? 'sm:grid-cols-2'
                          : 'mx-auto w-full max-w-md'
                    }`}
                  >
                    {tier4.map((reel) => (
                      <div
                        key={reel.id}
                        className="group overflow-hidden rounded-lg border-2 border-[#004643] bg-[#FAF8F2] p-1.5 shadow-sm"
                      >
                        <div className="relative aspect-[2.15/1] w-full overflow-hidden rounded-sm bg-[#0c1014]">
                          <img
                            src={reel.imageUrl}
                            alt={`${reel.viewLabel} verified reel views`}
                            referrerPolicy="no-referrer"
                            className="block h-full w-full object-contain object-center transition-transform duration-200 group-hover:scale-[1.02]"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      </div>

      {/* Expandable itemized calculation & audit record */}
      {showLedger && (
        <div
          data-testid="collective-views-ledger"
          className="mt-6 border-t border-[#004643]/15 pt-5"
        >
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.5fr_1fr]">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#004643]">
                Included Qualifying Reels 9,000+ Views Ascending
              </h3>
              <div className="mt-2.5 overflow-x-auto rounded-lg border border-[#004643]/15 bg-[#FAF8F2]">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#004643]/15 text-[11px] uppercase tracking-wider text-[#48524F]">
                    <tr>
                      <th className="px-3 py-2 font-semibold">No</th>
                      <th className="px-3 py-2 font-semibold">Reel</th>
                      <th className="px-3 py-2 font-semibold">Account and Context</th>
                      <th className="px-3 py-2 font-semibold text-right">Verified Views</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#004643]/10">
                    {calc.qualifyingSorted.map((item, idx) => (
                      <tr key={item.id} className="text-[#141918]">
                        <td className="px-3 py-2 font-mono tabular-nums text-[#004643] font-semibold">
                          {String(idx + 1).padStart(2, '0')}
                        </td>
                        <td className="px-3 py-2 font-medium">{item.title}</td>
                        <td className="px-3 py-2 text-[#48524F]">{item.clientOrSubject}</td>
                        <td className="px-3 py-2 text-right font-mono font-semibold tabular-nums">
                          {item.views.toLocaleString('en-US')}   {item.viewLabel}
                        </td>
                      </tr>
                    ))}
                    <tr className="bg-[#004643] text-[#F0EDE5] font-semibold">
                      <td className="px-3 py-2" colSpan={3}>
                        Verified Aggregate Total   {calc.qualifyingCount} unique reels   2024 to 2025
                      </td>
                      <td className="px-3 py-2 text-right font-mono tabular-nums">
                        {calc.totalViews.toLocaleString('en-US')}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#004643]">
                Deduplication and Threshold Audit
              </h3>
              <ul className="mt-2.5 flex flex-col gap-2 rounded-lg border border-[#004643]/15 bg-[#FAF8F2] p-3.5 text-xs text-[#242D2B]">
                {calc.excluded.map(({ entry, reason }) => (
                  <li key={entry.id} className="flex flex-col gap-0.5 border-b border-[#004643]/10 pb-2 last:border-b-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2 font-medium">
                      <span>{entry.title}</span>
                      <span className="font-mono text-[11px] text-[#004643] tabular-nums">
                        {entry.viewLabel}   {reason === 'duplicate' ? 'Duplicate skipped' : 'Below 9K'}
                      </span>
                    </div>
                    {entry.auditNote && (
                      <span className="text-[11px] text-[#48524F]">{entry.auditNote}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Confidentiality & NDA Disclaimer */}
      <footer className="mt-6 border-t border-[#004643]/15 pt-4">
        <p className="text-xs leading-relaxed text-[#48524F]">
          <strong className="font-semibold text-[#004643]">
            Confidentiality and NDA Disclaimer{' '}
          </strong>
          {COLLECTIVE_VIEWS_NDA_DISCLAIMER}
        </p>
      </footer>
    </article>
  );
}
