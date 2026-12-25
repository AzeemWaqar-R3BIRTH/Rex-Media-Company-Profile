import { Download } from 'lucide-react';
import type { StationId } from '../three/introChoreography';

interface TopBarProps {
  activeSection: StationId | 'intro';
  onScrollToSection: (section: StationId | 'intro') => void;
  onDownloadPdf: () => void;
  isExporting: boolean;
}

const TOP_NAV_ITEMS: { id: StationId; label: string; shortLabel: string }[] = [
  { id: 'overview', label: 'Overview', shortLabel: 'Home' },
  { id: 'services', label: 'Services', shortLabel: 'Services' },
  { id: 'craft', label: 'Multiple Niches', shortLabel: 'Niches' },
  { id: 'brands', label: 'Brands', shortLabel: 'Brands' },
  { id: 'case-studies', label: 'Case Studies', shortLabel: 'Cases' },
  { id: 'views', label: '70.3M+ Views', shortLabel: 'Views' },
  { id: 'contact', label: 'Contact', shortLabel: 'Contact' },
];

export function TopBar({
  activeSection,
  onScrollToSection,
  onDownloadPdf,
  isExporting,
}: TopBarProps) {
  return (
    <header className="fixed top-0 left-0 right-0 z-30 border-b border-[#F0EDE5]/14 bg-[#022422]/96 text-[#F0EDE5]">
      <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-4 py-2.5 sm:px-6 sm:py-3 lg:px-8">
        {/* Zone 1: Brand Identity — scrolls smoothly back to 3D T-Rex Intro */}
        <button
          type="button"
          onClick={() => onScrollToSection('intro')}
          className="inline-flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8D6D3]"
        >
          <svg
            width="28"
            height="24"
            viewBox="0 0 64 54"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <polygon
              points="8,14 14,4 16,18 28,22 39,10 56,10 59,23 47,23 55,29 50,33 41,28 36,36 28,46 18,40 16,52 10,32 2,22"
              fill="#F0EDE5"
            />
            <polygon points="37,33 44,38 42,41 35,36" fill="#B8D6D3" />
          </svg>
          <span className="font-display text-lg font-bold tracking-tight text-[#F0EDE5]">
            Rex Media
          </span>
        </button>

        {/* Zone 2: Single-line Primary Scroll Navigation */}
        <nav
          aria-label="Primary sections"
          className="hidden lg:flex items-center gap-5 text-sm font-medium text-[#B8D6D3]"
        >
          {TOP_NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onScrollToSection(item.id)}
                aria-current={isActive ? 'location' : undefined}
                className={`relative py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8D6D3] rounded-sm ${
                  isActive
                    ? 'text-[#F0EDE5] font-semibold after:absolute after:bottom-[-13px] after:left-0 after:right-0 after:h-[2px] after:bg-[#F0EDE5]'
                    : 'hover:text-[#F0EDE5]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Primary CTA */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onDownloadPdf}
            disabled={isExporting}
            className="inline-flex items-center gap-2 rounded-lg bg-[#F0EDE5] px-4 py-2 text-sm font-semibold text-[#004643] whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 hover:bg-white disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F0EDE5]"
          >
            <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{isExporting ? 'Preparing...' : 'Download PDF'}</span>
          </button>
        </div>
      </div>

      {/* Compact single-row mobile / tablet navigation */}
      <nav
        aria-label="Mobile sections"
        className="flex lg:hidden items-center gap-1 overflow-x-auto border-t border-[#F0EDE5]/12 px-3 py-1.5 scrollbar-thin"
      >
        {TOP_NAV_ITEMS.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onScrollToSection(item.id)}
              aria-current={isActive ? 'location' : undefined}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#F0EDE5] text-[#004643] font-semibold'
                  : 'text-[#B8D6D3] hover:text-[#F0EDE5]'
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
