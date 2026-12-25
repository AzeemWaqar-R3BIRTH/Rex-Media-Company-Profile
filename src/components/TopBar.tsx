import { Download } from 'lucide-react';

export type StudioView = 'studio' | 'case-studies' | 'pages' | 'compare';

interface TopBarProps {
  activeView: StudioView;
  onSelectView: (view: StudioView) => void;
  onOpenBulkEdit: () => void;
  onDownloadPdf: () => void;
  isExporting: boolean;
  canExport: boolean;
}

export function TopBar({
  activeView,
  onSelectView,
  onOpenBulkEdit,
  onDownloadPdf,
  isExporting,
  canExport,
}: TopBarProps) {
  const navItems: { id: StudioView | 'bulk'; label: string; shortLabel: string }[] = [
    { id: 'studio', label: 'Link Studio', shortLabel: 'Studio' },
    { id: 'case-studies', label: 'Case Studies', shortLabel: 'Cases' },
    { id: 'pages', label: 'All Pages', shortLabel: 'Pages' },
    { id: 'compare', label: 'Compare', shortLabel: 'Compare' },
    { id: 'bulk', label: 'Bulk Edit', shortLabel: 'Bulk' },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--color-hairline)] bg-[var(--color-surface)]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1380px] items-center justify-between gap-4 px-4 py-2.5 sm:gap-8 sm:px-6 sm:py-3 lg:px-8">
        <button
          type="button"
          onClick={() => onSelectView('studio')}
          className="font-display text-lg font-bold tracking-tight text-[var(--color-rex-teal)] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-rex-teal)] focus-visible:ring-offset-2 rounded-sm"
        >
          Rex Media
        </button>

        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[var(--color-ink-muted)]"
        >
          {navItems.map((item) => {
            const isActive = item.id !== 'bulk' && activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.id === 'bulk') {
                    onOpenBulkEdit();
                  } else {
                    onSelectView(item.id);
                  }
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-rex-teal)] focus-visible:ring-offset-4 rounded-sm ${
                  isActive
                    ? 'text-[var(--color-rex-teal)] font-semibold after:absolute after:bottom-[-13px] after:left-0 after:right-0 after:h-[2px] after:bg-[var(--color-rex-teal)]'
                    : 'hover:text-[var(--color-ink)]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onDownloadPdf}
            disabled={!canExport || isExporting}
            className="inline-flex items-center gap-2 rounded-lg bg-[var(--color-rex-teal)] px-4 py-2 text-sm font-medium text-[var(--color-rex-cream)] whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 hover:bg-[var(--color-rex-teal-soft)] disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-rex-teal)] focus-visible:ring-offset-2"
          >
            <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{isExporting ? 'Exporting...' : 'Download PDF'}</span>
          </button>
        </div>
      </div>

      {/* Compact single-row mobile view switcher fitting all 5 tabs cleanly at 390px */}
      <nav
        aria-label="Mobile sections"
        className="flex md:hidden items-center justify-between gap-1 border-t border-[var(--color-hairline)] px-3 py-1.5"
      >
        {navItems.map((item) => {
          const isActive = item.id !== 'bulk' && activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (item.id === 'bulk') {
                  onOpenBulkEdit();
                } else {
                  onSelectView(item.id);
                }
              }}
              aria-current={isActive ? 'page' : undefined}
              aria-label={item.label}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                isActive
                  ? 'bg-[var(--color-rex-teal)] text-[var(--color-rex-cream)]'
                  : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
              }`}
            >
              {item.shortLabel}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
