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
            Rex Media · Collective Views Generated (2024–2025)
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
              Verified Collective Reach · 2024–2025
            </p>
            <p
              data-testid="collective-views-total"
              className="mt-2 font-mono text-4xl sm:text-[42px] font-bold tracking-tight tabular-nums leading-none text-[#F0EDE5]"
            >
              {calc.formattedTotal}
            </p>
            <p className="mt-2 text-sm font-medium text-[#D9EAE8]">
              Verified Views Generated Across Showcased Client &amp; Studio Reels
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-white/15 pt-3 text-xs text-[#B8D6D3] tabular-nums">
              <span>{calc.qualifyingCount} qualifying reels</span>
              <span aria-hidden="true">·</span>
              <span>9,000+ minimum threshold</span>
              <span aria-hidden="true">·</span>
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
              Verified Sum Breakdown (Ascending 9K+ Reels)
            </p>
            <p className="mt-1 font-mono text-xs text-[#242D2B] tabular-nums leading-relaxed">
              {calc.calculationExpression} ={' '}
              <strong className="font-semibold text-[#004643]">
                {calc.totalViews.toLocaleString('en-US')}
              </strong>
            </p>
          </div>
        </div>

        {/* Clean ascending specimen wall displaying ONLY the cropped view-count stats from every screenshot */}
        <div>
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2 text-xs text-[#48524F]">
            <span className="font-semibold uppercase tracking-[0.1em] text-[#004643]">
              Verified View-Count Proof · Ascending (22.6K → 1.9M)
            </span>
            <span className="tabular-nums">
              01 lowest qualifying · 09 highest
            </span>
          </div>

          <div
            data-testid="collective-views-collage"
            className="flex flex-col gap-3.5"
          >
            {/* Tiers 1 & 2 (#01–#06): 3-column ascending view-count proof badges */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {calc.qualifyingSorted.slice(0, 6).map((reel, idx) => {
                const rank = String(idx + 1).padStart(2, '0');
                return (
                  <figure
                    key={reel.id}
                    className="group overflow-hidden rounded-lg border border-[#004643]/20 bg-[#FAF8F2] p-1.5 shadow-xs transition-colors hover:border-[#004643]/45"
                  >
                    <div className="relative aspect-[2.3/1] w-full overflow-hidden rounded bg-[#0c1014]">
                      <img
                        src={reel.imageUrl}
                        alt={`${reel.viewLabel} views — ${reel.title}`}
                        referrerPolicy="no-referrer"
                        className="block h-full w-full object-cover object-center transition-transform duration-200 group-hover:scale-[1.03]"
                      />
                    </div>
                    <figcaption className="mt-1.5 flex items-center justify-between gap-2 px-1 pb-0.5 text-[11px]">
                      <span className="inline-flex items-center rounded bg-[#004643] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#F0EDE5] tabular-nums">
                        {rank}
                      </span>
                      <span className="truncate font-medium text-[#242D2B]">
                        {reel.clientOrSubject}
                      </span>
                    </figcaption>
                  </figure>
                );
              })}
            </div>

            {/* Tier 3 (#07–#08): High-performer 521K & 772K view-count proofs */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {calc.qualifyingSorted.slice(6, 8).map((reel, offsetIdx) => {
                const rank = String(offsetIdx + 7).padStart(2, '0');
                return (
                  <figure
                    key={reel.id}
                    className="group overflow-hidden rounded-lg border border-[#004643]/25 bg-[#FAF8F2] p-2 shadow-xs transition-colors hover:border-[#004643]/55"
                  >
                    <div className="relative aspect-[2.45/1] w-full overflow-hidden rounded bg-[#0c1014]">
                      <img
                        src={reel.imageUrl}
                        alt={`${reel.viewLabel} views — ${reel.title}`}
                        referrerPolicy="no-referrer"
                        className="block h-full w-full object-cover object-center transition-transform duration-200 group-hover:scale-[1.02]"
                      />
                    </div>
                    <figcaption className="mt-2 flex items-center justify-between gap-2 px-1 text-xs">
                      <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-[#004643] tabular-nums">
                        <span className="rounded bg-[#004643] px-1.5 py-0.5 text-[10px] text-[#F0EDE5]">
                          {rank}
                        </span>
                        <span>{reel.viewLabel} views</span>
                      </span>
                      <span className="truncate text-[#48524F]">
                        {reel.title}
                      </span>
                    </figcaption>
                  </figure>
                );
              })}
            </div>

            {/* Tier 4 (#09): Flagship Hero Spotlight for 1.9M views */}
            {calc.qualifyingSorted[8] && (
              <figure className="group grid grid-cols-1 overflow-hidden rounded-lg border-2 border-[#004643] bg-[#FAF8F2] p-2 shadow-sm sm:grid-cols-[1.15fr_1fr] sm:items-center sm:gap-4">
                <div className="relative aspect-[2.3/1] w-full overflow-hidden rounded bg-[#0c1014]">
                  <img
                    src={calc.qualifyingSorted[8].imageUrl}
                    alt={`${calc.qualifyingSorted[8].viewLabel} views — ${calc.qualifyingSorted[8].title}`}
                    referrerPolicy="no-referrer"
                    className="block h-full w-full object-cover object-center transition-transform duration-200 group-hover:scale-[1.02]"
                  />
                </div>
                <figcaption className="flex flex-col justify-center gap-1 px-2 py-2 sm:py-1">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-[#004643] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#F0EDE5] tabular-nums">
                      09
                    </span>
                    <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#8A6100]">
                      #1 Top Performing Feature
                    </span>
                  </div>
                  <p className="font-mono text-2xl font-bold tracking-tight text-[#004643] tabular-nums">
                    1.9 MILLION VIEWS
                  </p>
                  <p className="text-xs font-medium text-[#242D2B]">
                    {calc.qualifyingSorted[8].title} · {calc.qualifyingSorted[8].clientOrSubject}
                  </p>
                </figcaption>
              </figure>
            )}
          </div>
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
                Included Qualifying Reels (9,000+ Views · Ascending)
              </h3>
              <div className="mt-2.5 overflow-x-auto rounded-lg border border-[#004643]/15 bg-[#FAF8F2]">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#004643]/15 text-[11px] uppercase tracking-wider text-[#48524F]">
                    <tr>
                      <th className="px-3 py-2 font-semibold">#</th>
                      <th className="px-3 py-2 font-semibold">Reel</th>
                      <th className="px-3 py-2 font-semibold">Account / Context</th>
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
                          {item.views.toLocaleString('en-US')} ({item.viewLabel})
                        </td>
                      </tr>
                    ))}
                    <tr className="bg-[#004643] text-[#F0EDE5] font-semibold">
                      <td className="px-3 py-2" colSpan={3}>
                        Verified Aggregate Total ({calc.qualifyingCount} unique reels · 2024–2025)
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
                Deduplication &amp; Threshold Audit
              </h3>
              <ul className="mt-2.5 flex flex-col gap-2 rounded-lg border border-[#004643]/15 bg-[#FAF8F2] p-3.5 text-xs text-[#242D2B]">
                {calc.excluded.map(({ entry, reason }) => (
                  <li key={entry.id} className="flex flex-col gap-0.5 border-b border-[#004643]/10 pb-2 last:border-b-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2 font-medium">
                      <span>{entry.title}</span>
                      <span className="font-mono text-[11px] text-[#004643] tabular-nums">
                        {entry.viewLabel} · {reason === 'duplicate' ? 'Duplicate skipped' : 'Below 9K'}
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
            Confidentiality &amp; NDA Disclaimer:{' '}
          </strong>
          {COLLECTIVE_VIEWS_NDA_DISCLAIMER}
        </p>
      </footer>
    </article>
  );
}
