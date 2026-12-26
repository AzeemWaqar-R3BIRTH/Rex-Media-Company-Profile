import { useEffect, useState } from 'react';
import { ChevronDown, Download, Menu, X } from 'lucide-react';
import type { StationId } from '../three/introChoreography';

interface TopBarProps {
  activeSection: StationId | 'intro';
  onScrollToSection: (section: StationId | 'intro') => void;
  onDownloadPdf: () => void;
  isExporting: boolean;
}

const TOP_NAV_ITEMS: { id: StationId; label: string; shortLabel: string }[] = [
  { id: 'overview', label: 'Overview', shortLabel: 'Overview' },
  { id: 'services', label: 'Services', shortLabel: 'Services' },
  { id: 'craft', label: 'Multiple Niches', shortLabel: 'Niches' },
  { id: 'brands', label: 'Brands', shortLabel: 'Brands' },
  { id: 'case-studies', label: 'Case Studies', shortLabel: 'Case Studies' },
  { id: 'views', label: '70.3M+ Views', shortLabel: '70.3M+ Views' },
  { id: 'contact', label: 'Contact', shortLabel: 'Contact' },
];

export function TopBar({
  activeSection,
  onScrollToSection,
  onDownloadPdf,
  isExporting,
}: TopBarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const activeNavLabel =
    TOP_NAV_ITEMS.find((item) => item.id === activeSection)?.shortLabel ??
    'Menu';

  const handleSelectSection = (section: StationId | 'intro') => {
    setMobileMenuOpen(false);
    onScrollToSection(section);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-30 border-b border-[#F0EDE5]/14 bg-[#022422]/96 text-[#F0EDE5] backdrop-blur-md">
      <div className="mx-auto flex h-14 sm:h-[60px] max-w-[1400px] items-center justify-between gap-3 px-3 sm:px-6 lg:gap-6 lg:px-8">
        {/* Zone 1: Brand Identity — scrolls smoothly back to 3D T-Rex Intro */}
        <button
          type="button"
          onClick={() => handleSelectSection('intro')}
          className="inline-flex min-h-[44px] items-center gap-2 text-left whitespace-nowrap shrink-0 cursor-pointer rounded-sm px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8D6D3]"
        >
          <svg
            width="26"
            height="22"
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
          <span className="font-display text-base sm:text-lg font-bold tracking-tight text-[#F0EDE5]">
            Rex Media
          </span>
        </button>

        {/* Zone 2: Desktop Single-Line Primary Scroll Navigation */}
        <nav
          aria-label="Primary sections"
          className="hidden lg:flex items-center gap-3.5 xl:gap-5 text-sm font-medium text-[#B8D6D3]"
        >
          {TOP_NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectSection(item.id)}
                aria-current={isActive ? 'location' : undefined}
                className={`relative py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8D6D3] rounded-sm ${
                  isActive
                    ? 'text-[#F0EDE5] font-semibold after:absolute after:bottom-[-15px] after:left-0 after:right-0 after:h-[2px] after:bg-[#F0EDE5]'
                    : 'hover:text-[#F0EDE5]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Mobile Section Trigger + Primary Download CTA */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-sections-drawer"
            aria-label={mobileMenuOpen ? 'Close sections menu' : 'Open sections menu'}
            className="inline-flex lg:hidden min-h-[44px] items-center gap-1.5 rounded-lg border border-[#F0EDE5]/22 bg-[#032D2B] px-2.5 sm:px-3 text-xs font-semibold text-[#F0EDE5] whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:bg-[#0C5451] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8D6D3]"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span className="hidden min-[380px]:inline max-w-[92px] truncate">
              {activeNavLabel}
            </span>
            <ChevronDown
              className={`h-3.5 w-3.5 shrink-0 transition-transform duration-150 ${
                mobileMenuOpen ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            onClick={onDownloadPdf}
            disabled={isExporting}
            className="inline-flex min-h-[44px] items-center gap-1.5 sm:gap-2 rounded-lg bg-[#F0EDE5] px-2.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-[#004643] whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 hover:bg-white disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F0EDE5]"
          >
            <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="min-[410px]:hidden">{isExporting ? '...' : 'PDF'}</span>
            <span className="hidden min-[410px]:inline">
              {isExporting ? 'Preparing...' : 'Download PDF'}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Clean Section Drawer (replaces overflowing second sticky row) */}
      {mobileMenuOpen && (
        <>
          <button
            type="button"
            aria-label="Close navigation backdrop"
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-x-0 top-14 sm:top-[60px] bottom-0 z-20 bg-black/45 lg:hidden"
          />
          <nav
            id="mobile-sections-drawer"
            aria-label="Mobile sections"
            className="relative z-30 border-t border-[#F0EDE5]/14 bg-[#022422] px-3 py-3 shadow-2xl lg:hidden sm:px-6"
          >
            <div className="mx-auto grid max-w-[1400px] grid-cols-2 gap-2 sm:grid-cols-4">
              <button
                type="button"
                onClick={() => handleSelectSection('intro')}
                aria-current={activeSection === 'intro' ? 'location' : undefined}
                className={`flex min-h-[44px] items-center justify-center rounded-lg px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  activeSection === 'intro'
                    ? 'bg-[#F0EDE5] text-[#004643]'
                    : 'border border-[#F0EDE5]/15 bg-[#032D2B] text-[#D9EAE8] hover:text-[#F0EDE5]'
                }`}
              >
                3D T-Rex Intro
              </button>
              {TOP_NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectSection(item.id)}
                    aria-current={isActive ? 'location' : undefined}
                    className={`flex min-h-[44px] items-center justify-center rounded-lg px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#F0EDE5] text-[#004643]'
                        : 'border border-[#F0EDE5]/15 bg-[#032D2B] text-[#D9EAE8] hover:text-[#F0EDE5]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </nav>
        </>
      )}
    </header>
  );
}
