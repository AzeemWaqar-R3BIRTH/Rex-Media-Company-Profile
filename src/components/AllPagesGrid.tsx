import type { PdfPageMeta } from '../data/rexProfile';

interface AllPagesGridProps {
  pages: PdfPageMeta[];
  activePageNumber: number;
  onSelectPage: (pageNumber: number) => void;
}

export function AllPagesGrid({
  pages,
  activePageNumber,
  onSelectPage,
}: AllPagesGridProps) {
  const caseStudyCount = pages.filter((p) => p.title.startsWith('Case Study ·')).length;

  return (
    <section aria-label={`All ${pages.length} PDF pages`} className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--color-hairline)] pb-4">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-[var(--color-ink)]">
            Company Profile Pages
          </h1>
          <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
            Select any slide from the {pages.length}-page Rex Media deck to inspect it in Link Studio.
          </p>
        </div>
        <p className="text-xs font-medium text-[var(--color-ink-muted)] tabular-nums">
          {pages.length} pages · 11 linked cards{caseStudyCount > 0 ? ` + ${caseStudyCount} Case ${caseStudyCount === 1 ? 'Study' : 'Studies'}` : ''}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {pages.map((page) => {
          const isActive = page.pageNumber === activePageNumber;

          return (
            <button
              key={page.pageNumber}
              type="button"
              onClick={() => onSelectPage(page.pageNumber)}
              className={`group flex flex-col overflow-hidden rounded-xl border text-left cursor-pointer transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-rex-teal)] ${
                isActive
                  ? 'border-[var(--color-rex-teal)] bg-[var(--color-surface)] shadow-sm'
                  : 'border-[var(--color-hairline)] bg-[var(--color-surface)] hover:border-[var(--color-rex-teal)]/50 hover:shadow-xs'
              }`}
            >
              <div
                className="relative w-full overflow-hidden bg-[#EAE7E0]"
                style={{ aspectRatio: `${page.width} / ${page.height}` }}
              >
                <img
                  src={page.imageUrl}
                  alt={`Page ${page.pageNumber}: ${page.title}`}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                />
              </div>

              <div className="flex items-baseline justify-between gap-2 px-3.5 py-3">
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium text-[var(--color-ink)]">
                    {page.pageNumber}. {page.title}
                  </div>
                  <div className="mt-0.5 text-xs text-[var(--color-ink-muted)] tabular-nums">
                    {page.linkCount > 0 ? (
                      <span className="font-medium text-[var(--color-rex-teal)]">
                        {page.linkCount} linked cards
                      </span>
                    ) : (
                      page.section
                    )}
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
