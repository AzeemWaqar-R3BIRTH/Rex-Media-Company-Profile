import { useMemo, useState } from 'react';
import {
  COLLECTIVE_VIEWS_HEADLINE,
  COLLECTIVE_VIEWS_NDA_DISCLAIMER,
  COLLECTIVE_VIEWS_PARAGRAPHS,
  REVIEWED_REEL_RECORDS,
  type CollectiveReelEntry,
} from '../data/collectiveViews';
import { calculateCollectiveViews } from '../utils/collectiveViewsMath';

interface CollectiveViewsShowcaseProps {
  onPreviewSlide?: () => void;
}

function TickerRow({
  items,
  durationSeconds,
  cardWidthClass,
  paused,
}: {
  items: CollectiveReelEntry[];
  durationSeconds: number;
  cardWidthClass: string;
  paused: boolean;
}) {
  if (items.length === 0) return null;
  const doubled = [...items, ...items];

  return (
    <div
      data-paused={paused ? 'true' : 'false'}
      className="marquee-wrapper relative w-full overflow-hidden py-1"
    >
      <div
        className="animate-marquee-rtl flex gap-3"
        style={{ ['--marquee-duration' as string]: `${durationSeconds}s` }}
      >
        {doubled.map((reel, idx) => (
          <div
            key={`${reel.id}-${idx}`}
            aria-hidden={idx >= items.length}
            className={`${cardWidthClass} shrink-0 overflow-hidden rounded-lg border border-[#004643]/25 bg-[#FAF8F2] p-1.5 shadow-xs`}
          >
            <div className="relative aspect-[2.15/1] w-full overflow-hidden rounded-sm bg-[#0c1014]">
              <img
                src={reel.imageUrl}
                alt={`${reel.viewLabel} verified reel views`}
                referrerPolicy="no-referrer"
                className="block h-full w-full object-contain object-center"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function CollectiveViewsShowcase(_props: CollectiveViewsShowcaseProps = {}) {
  const [paused, setPaused] = useState(false);

  const calc = useMemo(
    () => calculateCollectiveViews(REVIEWED_REEL_RECORDS),
    []
  );

  // Split all verified view-count snapshots into 3 staggered right-to-left ticker rows
  const total = calc.qualifyingSorted.length;
  const row1End = Math.ceil(total / 3);
  const row2End = Math.ceil((total * 2) / 3);
  const row1 = calc.qualifyingSorted.slice(0, row1End);
  const row2 = calc.qualifyingSorted.slice(row1End, row2End);
  const row3 = calc.qualifyingSorted.slice(row2End);

  return (
    <article
      data-testid="collective-views-showcase"
      aria-labelledby="collective-views-heading"
      className="rounded-xl border border-[#004643]/25 bg-[#F0EDE5] p-4 sm:p-7 text-[#141918] shadow-xs"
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
      </div>

      {/* Main focal split: Left Aggregate + Narrative, Right Right-to-Left View Count Ticker */}
      <div className="mt-6 flex flex-col gap-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(280px,0.85fr)_minmax(0,1.25fr)] lg:items-center">
          {/* Primary #004643 KPI Hero Anchor */}
          <div className="rounded-lg bg-[#004643] p-5 sm:p-6 text-[#F0EDE5]">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#B8D6D3]">
              Verified Collective Reach   2024 to 2025
            </p>
            <p
              data-testid="collective-views-total"
              className="mt-2 font-mono text-[30px] min-[375px]:text-4xl sm:text-[42px] font-bold tracking-tight tabular-nums leading-none text-[#F0EDE5] break-words"
            >
              {calc.formattedTotal}
            </p>
            <p className="mt-2 text-sm font-medium text-[#D9EAE8]">
              Verified Views Generated Across Showcased Client and Studio Reels
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-white/15 pt-3 text-xs text-[#B8D6D3] tabular-nums">
              <span>{calc.qualifyingCount} verified reels</span>
              <span>2024 to 2025</span>
            </div>
          </div>

          <div className="flex flex-col gap-3 text-sm leading-relaxed text-[#242D2B]">
            {COLLECTIVE_VIEWS_PARAGRAPHS.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>
        </div>

        {/* Continuous Right-to-Left View-Count Ticker Wall (tap or click to pause on touch devices) */}
        <div
          data-testid="collective-views-collage"
          aria-label="Verified View Count Snapshots Ticker"
          onClick={() => setPaused((p) => !p)}
          className="flex flex-col gap-2.5 rounded-xl border border-[#004643]/20 bg-[#E6E1D6] p-3 sm:p-4 overflow-hidden cursor-pointer select-none"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs">
            <span className="font-semibold uppercase tracking-[0.1em] text-[#004643]">
              Verified View Count Snapshots
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setPaused((p) => !p);
              }}
              aria-pressed={paused}
              className="inline-flex min-h-[32px] items-center rounded-md border border-[#004643]/25 bg-[#F0EDE5] px-2.5 py-1 text-[11px] font-semibold text-[#004643] cursor-pointer hover:bg-white"
            >
              {paused ? 'Resume Ticker' : 'Pause Ticker'}
            </button>
          </div>

          <TickerRow
            items={row1}
            durationSeconds={42}
            cardWidthClass="w-[140px] sm:w-[175px]"
            paused={paused}
          />
          <TickerRow
            items={row2}
            durationSeconds={50}
            cardWidthClass="w-[152px] sm:w-[190px]"
            paused={paused}
          />
          <TickerRow
            items={row3}
            durationSeconds={58}
            cardWidthClass="w-[164px] sm:w-[215px]"
            paused={paused}
          />
        </div>
      </div>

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
