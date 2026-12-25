import { ChevronLeft, ChevronRight, ExternalLink, Mail, Maximize2, MessageCircle, Phone, Play } from 'lucide-react';
import { CONTACT_PAGE_CONFIG, type PdfLinkSlot, type PdfPageMeta } from '../data/rexProfile';
import {
  formatShortLabel,
  parseInstagramUrl,
  pdfRectToPercentBox,
  type SlotItemState,
} from '../utils/pdfLinks';

interface PdfStageProps {
  page: PdfPageMeta;
  totalPages: number;
  pageSlots: { slot: PdfLinkSlot; item: SlotItemState; globalIndex: number }[];
  selectedSlotIndex: number | null;
  onSelectSlot: (slotIndex: number) => void;
  onChangePage: (pageNumber: number) => void;
  onToggleLightbox: () => void;
}

export function PdfStage({
  page,
  totalPages,
  pageSlots,
  selectedSlotIndex,
  onSelectSlot,
  onChangePage,
  onToggleLightbox,
}: PdfStageProps) {
  const quickTabs = [
    { pageNumber: 3, label: 'Page 3 Reels 1 to 5', shortLabel: 'P3' },
    { pageNumber: 6, label: 'Page 6 Reels 6 to 10 and K', shortLabel: 'P6' },
    { pageNumber: 14, label: 'P14 Case Studies', shortLabel: 'P14' },
    { pageNumber: 15, label: 'P15 DX Drift', shortLabel: 'P15' },
    { pageNumber: 16, label: 'P16 101 Properties', shortLabel: 'P16' },
    { pageNumber: 17, label: 'P17 ihorkamchatnyi', shortLabel: 'P17' },
    { pageNumber: 18, label: 'P18 Magical Most', shortLabel: 'P18' },
    { pageNumber: 19, label: 'P19 REHAN.JAPAKBOY', shortLabel: 'P19' },
    { pageNumber: 20, label: 'P20 70.3M+ Views', shortLabel: 'P20' },
    { pageNumber: 21, label: 'P21 Contact', shortLabel: 'P21' },
  ];

  const isContactPage = page.title === 'Contact';
  const contactHotspots = isContactPage
    ? [
        {
          id: 'handle',
          rect: CONTACT_PAGE_CONFIG.handleRect,
          href: CONTACT_PAGE_CONFIG.instagramUrl,
          label: `Open Instagram ${CONTACT_PAGE_CONFIG.handle}`,
          external: true,
        },
        {
          id: 'email',
          rect: CONTACT_PAGE_CONFIG.emailRect,
          href: CONTACT_PAGE_CONFIG.mailtoUrl,
          label: `Email ${CONTACT_PAGE_CONFIG.email}`,
          external: false,
        },
        {
          id: 'phone',
          rect: CONTACT_PAGE_CONFIG.phoneRect,
          href: CONTACT_PAGE_CONFIG.phoneWhatsappUrl,
          label: `WhatsApp ${CONTACT_PAGE_CONFIG.phoneDisplay}`,
          external: true,
        },
      ]
    : [];

  const activeEntry =
    selectedSlotIndex !== null
      ? pageSlots.find((e) => e.slot.slotIndex === selectedSlotIndex) ?? null
      : null;

  return (
    <section aria-label="PDF page preview" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
        <div
          role="group"
          aria-label="Jump to linked pages"
          className="inline-flex items-center gap-1 rounded-lg bg-[#EAE7E0] p-1 max-w-full overflow-x-auto"
        >
          {quickTabs.map((tab) => {
            const active = page.pageNumber === tab.pageNumber;
            return (
              <button
                key={tab.pageNumber}
                type="button"
                onClick={() => onChangePage(tab.pageNumber)}
                className={`rounded-md px-2.5 sm:px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-rex-teal)] ${
                  active
                    ? 'bg-[var(--color-surface)] text-[var(--color-rex-teal)] shadow-xs'
                    : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
                }`}
              >
                <span className="hidden sm:inline">{tab.label}</span>
                <span className="sm:hidden">{tab.shortLabel}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onChangePage(Math.max(1, page.pageNumber - 1))}
            disabled={page.pageNumber <= 1}
            aria-label="Previous page"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--color-hairline)] bg-[var(--color-surface)] text-[var(--color-ink)] cursor-pointer transition-colors hover:border-[var(--color-rex-teal)] disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-rex-teal)]"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <span className="min-w-[56px] text-center text-xs font-medium text-[var(--color-ink-muted)] tabular-nums whitespace-nowrap">
            {page.pageNumber} / {totalPages}
          </span>
          <button
            type="button"
            onClick={() => onChangePage(Math.min(totalPages, page.pageNumber + 1))}
            disabled={page.pageNumber >= totalPages}
            aria-label="Next page"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--color-hairline)] bg-[var(--color-surface)] text-[var(--color-ink)] cursor-pointer transition-colors hover:border-[var(--color-rex-teal)] disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-rex-teal)]"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onToggleLightbox}
            aria-label="Inspect page full screen"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--color-hairline)] bg-[var(--color-surface)] text-[var(--color-ink)] cursor-pointer transition-colors hover:border-[var(--color-rex-teal)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-rex-teal)]"
          >
            <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Rendered PDF page canvas with live thumbnail & link overlays */}
      <div className="relative overflow-hidden rounded-xl border border-[var(--color-hairline)] bg-[#EAE7E0] shadow-xs">
        <div
          className="relative w-full"
          style={{ aspectRatio: `${page.width} / ${page.height}` }}
        >
          <img
            src={page.imageUrl}
            alt={`Rex Media Company Profile page ${page.pageNumber} ${page.title}`}
            referrerPolicy="no-referrer"
            className="block h-full w-full select-none object-cover"
          />

          {pageSlots.map(({ slot, item }) => {
            const box = pdfRectToPercentBox(slot.rect, page.width, page.height);
            const parsed = parseInstagramUrl(item.url);
            const isSelected = selectedSlotIndex === slot.slotIndex;

            return (
              <button
                key={slot.slotIndex}
                type="button"
                data-testid={`hotspot-${slot.slotIndex}`}
                onClick={() => onSelectSlot(slot.slotIndex)}
                aria-label={`${item.label}, linked to ${formatShortLabel(item.url)}`}
                aria-pressed={isSelected}
                style={{
                  left: `${box.left}%`,
                  top: `${box.top}%`,
                  width: `${box.width}%`,
                  height: `${box.height}%`,
                }}
                className={`group absolute overflow-hidden cursor-pointer transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-rex-teal)] ${
                  isSelected
                    ? 'ring-2 ring-[var(--color-rex-teal)] shadow-md'
                    : 'ring-1 ring-inset ring-white/75 hover:ring-2 hover:ring-[var(--color-rex-teal)]'
                }`}
              >
                {/* Live thumbnail reflects reordering immediately */}
                <img
                  src={item.thumbnailUrl}
                  alt=""
                  aria-hidden="true"
                  referrerPolicy="no-referrer"
                  className="pointer-events-none block h-full w-full object-cover"
                  style={{
                    objectPosition: `${item.focalX * 100}% ${item.focalY * 100}%`,
                  }}
                />

                <span
                  aria-hidden="true"
                  data-testid={`play-badge-${slot.slotIndex}`}
                  className="pointer-events-none absolute left-1/2 top-1/2 flex w-[29%] max-w-12 aspect-square -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-[1.5px] border-white/90 bg-[#031C1B]/62 text-white shadow-md transition-transform duration-150 group-hover:scale-110 group-hover:bg-[#004643]/85"
                >
                  <Play className="ml-[8%] h-[44%] w-[44%] fill-current" />
                </span>

                <span
                  className={`absolute left-1.5 top-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-md px-1 font-mono text-[11px] font-medium tabular-nums shadow-sm transition-colors ${
                    item.isKept
                      ? isSelected
                        ? 'bg-[#A85E12] text-white'
                        : 'bg-[#FDF6EC]/95 text-[#A85E12]'
                      : isSelected
                        ? 'bg-[var(--color-rex-teal)] text-[var(--color-rex-cream)]'
                        : 'bg-white/95 text-[var(--color-ink)] group-hover:bg-[var(--color-rex-teal)] group-hover:text-[var(--color-rex-cream)]'
                  }`}
                >
                  {slot.displayCode}
                </span>

                <span
                  className={`absolute inset-x-1 bottom-1 flex items-center justify-center rounded-md px-1 py-0.5 text-[10px] font-medium transition-opacity duration-150 ${
                    isSelected
                      ? 'bg-[#032827]/92 text-[var(--color-rex-cream)] opacity-100'
                      : 'bg-[#032827]/85 text-[var(--color-rex-cream)] opacity-0 group-hover:opacity-100'
                  }`}
                >
                  <span className="truncate font-mono">
                    {parsed.shortcode ?? 'Invalid'}
                  </span>
                </span>
              </button>
            );
          })}

          {contactHotspots.map((spot) => {
            const box = pdfRectToPercentBox(spot.rect, page.width, page.height);
            return (
              <a
                key={spot.id}
                href={spot.href}
                target={spot.external ? '_blank' : undefined}
                rel={spot.external ? 'noreferrer' : undefined}
                aria-label={spot.label}
                title={spot.label}
                data-testid={`contact-hotspot-${spot.id}`}
                style={{
                  left: `${box.left}%`,
                  top: `${box.top}%`,
                  width: `${box.width}%`,
                  height: `${box.height}%`,
                }}
                className="absolute rounded-md ring-1 ring-transparent transition-all duration-150 hover:bg-white/10 hover:ring-[#F0EDE4]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F0EDE4]"
              />
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-[var(--color-hairline)] pb-4 text-xs text-[var(--color-ink-muted)]">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-medium text-[var(--color-ink)]">
            Page {page.pageNumber} {page.title}
          </span>
          <span>
            {pageSlots.length > 0
              ? `${pageSlots.length} embedded thumbnails and links`
              : isContactPage
                ? `${CONTACT_PAGE_CONFIG.email} mailto and WhatsApp or Call links active`
                : 'No embedded hyperlinks on this slide'}
          </span>
        </div>

        {isContactPage && (
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={CONTACT_PAGE_CONFIG.mailtoUrl}
              className="inline-flex items-center gap-1 font-medium text-[var(--color-rex-teal)] hover:underline whitespace-nowrap"
            >
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{CONTACT_PAGE_CONFIG.email}</span>
            </a>
            <a
              href={CONTACT_PAGE_CONFIG.phoneWhatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-medium text-[var(--color-rex-teal)] hover:underline whitespace-nowrap"
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>WhatsApp</span>
            </a>
            <a
              href={CONTACT_PAGE_CONFIG.phoneTelUrl}
              className="inline-flex items-center gap-1 font-medium text-[var(--color-rex-teal)] hover:underline whitespace-nowrap"
            >
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Call {CONTACT_PAGE_CONFIG.phoneDisplay}</span>
            </a>
          </div>
        )}

        {activeEntry && (
          <a
            href={activeEntry.item.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 font-medium text-[var(--color-rex-teal)] hover:underline whitespace-nowrap shrink-0"
          >
            <span>Open {activeEntry.item.isKept ? 'kept Audi link' : `Reel ${activeEntry.slot.displayCode}`}</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        )}
      </div>
    </section>
  );
}
