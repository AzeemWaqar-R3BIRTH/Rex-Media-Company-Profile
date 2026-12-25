import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import {
  CLEAN_CONTACT_IMAGE_URL,
  CLEAN_COVER_IMAGE_URL,
  CONTACT_PAGE_CONFIG,
  PDF_PAGES,
  SOURCE_PDF_URL,
  UPDATED_PDF_FILENAME,
  UPDATED_PDF_LINK_SLOTS,
  UPDATED_PDF_URL,
} from './data/rexProfile';
import {
  DEFAULT_CASE_STUDIES,
  REX_LOGO_DARK_URL,
  type CaseStudyRecord,
} from './data/caseStudies';
import { REVIEWED_REEL_RECORDS } from './data/collectiveViews';
import {
  dataUrlToUint8Array,
  getPdfExportCaseStudies,
} from './utils/caseStudyMath';
import {
  createInitialSlotItems,
  findPageByNumber,
  moveArrayItem,
  pdfRectToPercentBox,
  summarizeSlots,
  type SlotItemState,
} from './utils/pdfLinks';
import { patchPdfWithThumbnails, readPdfHyperlinks } from './utils/pdfPatcher';
import { TopBar, type StudioView } from './components/TopBar';
import { PdfStage } from './components/PdfStage';
import { LinkInspector } from './components/LinkInspector';
import { AllPagesGrid } from './components/AllPagesGrid';
import { CompareTable } from './components/CompareTable';
import { BulkEditModal } from './components/BulkEditModal';
import { CaseStudiesView } from './components/CaseStudiesView';
import { CaseStudyEditorModal } from './components/CaseStudyEditorModal';

const STORAGE_KEY = 'rex-media-pdf-links-v2';
const CASE_STUDIES_STORAGE_KEY = 'rex-media-case-studies-v1';

function loadInitialItems(): SlotItemState[] {
  const fallback = createInitialSlotItems(UPDATED_PDF_LINK_SLOTS);
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as SlotItemState[];
    if (Array.isArray(parsed) && parsed.length === UPDATED_PDF_LINK_SLOTS.length) {
      return parsed;
    }
    return fallback;
  } catch {
    return fallback;
  }
}

function loadInitialCaseStudies(): CaseStudyRecord[] {
  try {
    const raw = localStorage.getItem(CASE_STUDIES_STORAGE_KEY);
    if (!raw) return DEFAULT_CASE_STUDIES;
    const parsed = JSON.parse(raw) as CaseStudyRecord[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return DEFAULT_CASE_STUDIES;
    }

    const builtInIds = new Set(
      DEFAULT_CASE_STUDIES.filter((d) => d.isBuiltIn).map((d) => d.id)
    );
    const cleaned = parsed
      // Drop the old empty placeholder replaced by verified 101 Premium Properties
      .filter((item) => !(item.id === 'one-properties' && !item.beforeImageUrl && !item.afterImageUrl))
      .map((item) => {
        const def = DEFAULT_CASE_STUDIES.find((d) => d.id === item.id);
        if (!def) return item;
        if (def.isBuiltIn) {
          const migratedFollowers =
            (item.id === 'dx-drift' && item.beforeStats?.followers === '9,000') ||
            (item.id === '101-premium-properties' && item.beforeStats?.followers === '24,000')
              ? def.beforeStats.followers
              : item.beforeStats?.followers ?? def.beforeStats.followers;
          return {
            ...item,
            hideFollowingStat: def.hideFollowingStat,
            layoutVariant: item.layoutVariant ?? def.layoutVariant,
            beforeStats: {
              ...item.beforeStats,
              followers: migratedFollowers,
              following: def.hideFollowingStat ? def.beforeStats.following : item.beforeStats?.following ?? def.beforeStats.following,
            },
            afterStats: {
              ...item.afterStats,
              following: def.hideFollowingStat ? def.afterStats.following : item.afterStats?.following ?? def.afterStats.following,
            },
            showcaseImageUrl: item.showcaseImageUrl || def.showcaseImageUrl,
            showcaseAspectRatio: item.showcaseAspectRatio ?? def.showcaseAspectRatio,
            showcaseCaption: item.showcaseCaption ?? def.showcaseCaption,
            profileStats: item.profileStats ?? def.profileStats,
            spotlightMetrics: def.spotlightMetrics ?? item.spotlightMetrics,
            narrativeTitle: item.narrativeTitle ?? def.narrativeTitle,
            narrativeParagraphs:
              item.id === 'rehan-japakboy' &&
              item.narrativeParagraphs?.[0]?.startsWith('Rex Media partnered')
                ? def.narrativeParagraphs
                : item.narrativeParagraphs?.length
                  ? item.narrativeParagraphs
                  : def.narrativeParagraphs,
            contentServicesTitle: item.contentServicesTitle ?? def.contentServicesTitle,
            contentServicesSummary: item.contentServicesSummary ?? def.contentServicesSummary,
            contentServices: item.contentServices?.length ? item.contentServices : def.contentServices,
            digitalServicesTitle: item.digitalServicesTitle ?? def.digitalServicesTitle,
            digitalServicesSummary: item.digitalServicesSummary ?? def.digitalServicesSummary,
            services:
              (item.id === 'dx-drift' || item.id === '101-premium-properties') &&
              item.services?.length === 3
                ? def.services
                : item.services?.length
                  ? item.services
                  : def.services,
            servicesSummary: item.servicesSummary ?? def.servicesSummary,
            summaryNote: def.summaryNote ?? item.summaryNote,
            beforeImageUrl: item.beforeImageUrl || def.beforeImageUrl,
            afterImageUrl: item.afterImageUrl || def.afterImageUrl,
            rawSourceImageUrl: item.rawSourceImageUrl || def.rawSourceImageUrl,
          };
        }
        return item;
      });

    // Ensure every built-in verified case study is present right at the top in default order
    const missingBuiltIns = DEFAULT_CASE_STUDIES.filter(
      (d) => d.isBuiltIn && !cleaned.some((item) => item.id === d.id)
    );
    const merged = [...missingBuiltIns, ...cleaned];
    const verifiedOrder = DEFAULT_CASE_STUDIES.filter((d) => d.isBuiltIn).map((d) => d.id);
    const builtInsSorted = verifiedOrder
      .map((id) => merged.find((item) => item.id === id))
      .filter((item): item is CaseStudyRecord => Boolean(item));
    const rest = merged.filter((item) => !builtInIds.has(item.id));
    return [...builtInsSorted, ...rest];
  } catch {
    return DEFAULT_CASE_STUDIES;
  }
}

export default function App() {
  const [activeView, setActiveView] = useState<StudioView>('studio');
  const [activePageNumber, setActivePageNumber] = useState<number>(3);
  const [selectedSlotIndex, setSelectedSlotIndex] = useState<number | null>(1);
  const [items, setItems] = useState<SlotItemState[]>(loadInitialItems);
  const [caseStudies, setCaseStudies] = useState<CaseStudyRecord[]>(
    loadInitialCaseStudies
  );
  const [editingStudy, setEditingStudy] = useState<CaseStudyRecord | null>(null);
  const [isCaseEditorOpen, setIsCaseEditorOpen] = useState(false);
  const [isBulkOpen, setIsBulkOpen] = useState(false);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState<{
    kind: 'success' | 'error';
    message: string;
  } | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  useEffect(() => {
    try {
      localStorage.setItem(CASE_STUDIES_STORAGE_KEY, JSON.stringify(caseStudies));
    } catch {
      // Ignore storage quota errors if user uploads huge screenshots
    }
  }, [caseStudies]);

  useEffect(() => {
    if (!isLightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsLightboxOpen(false);
      if (e.key === 'ArrowRight') {
        setActivePageNumber((p) => Math.min(PDF_PAGES.length, p + 1));
      }
      if (e.key === 'ArrowLeft') {
        setActivePageNumber((p) => Math.max(1, p - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isLightboxOpen]);

  const activePage = useMemo(
    () => findPageByNumber(PDF_PAGES, activePageNumber),
    [activePageNumber]
  );

  const pageSlots = useMemo(
    () =>
      UPDATED_PDF_LINK_SLOTS.map((slot, globalIndex) => ({
        slot,
        item: items[globalIndex],
        globalIndex,
      })).filter((entry) => entry.slot.pageNumber === activePageNumber && entry.item),
    [activePageNumber, items]
  );

  const summary = useMemo(
    () => summarizeSlots(UPDATED_PDF_LINK_SLOTS, items),
    [items]
  );

  const handleSelectSlot = (slotIndex: number, pageNumber?: number) => {
    setSelectedSlotIndex(slotIndex);
    if (pageNumber && pageNumber !== activePageNumber) {
      setActivePageNumber(pageNumber);
    }
  };

  const handleChangePage = (pageNumber: number) => {
    setActivePageNumber(pageNumber);
    const first = UPDATED_PDF_LINK_SLOTS.find((s) => s.pageNumber === pageNumber);
    setSelectedSlotIndex(first ? first.slotIndex : null);
  };

  const handleUpdateSlotUrl = (slotZeroIndex: number, nextUrl: string) => {
    setExportStatus(null);
    setItems((prev) =>
      prev.map((item, i) => (i === slotZeroIndex ? { ...item, url: nextUrl } : item))
    );
  };

  const handleMoveSlot = (fromIndex: number, toIndex: number) => {
    setExportStatus(null);
    setItems((prev) => moveArrayItem(prev, fromIndex, toIndex));
    const target = UPDATED_PDF_LINK_SLOTS[toIndex];
    if (target) {
      setSelectedSlotIndex(target.slotIndex);
      setActivePageNumber(target.pageNumber);
    }
  };

  const handleApplyBulkUrls = (urls: string[]) => {
    setExportStatus(null);
    setItems((prev) =>
      prev.map((item, i) => ({
        ...item,
        url: urls[i] ?? item.url,
      }))
    );
  };

  const handleResetToDefaults = () => {
    setExportStatus(null);
    setItems(createInitialSlotItems(UPDATED_PDF_LINK_SLOTS));
    setActivePageNumber(3);
    setSelectedSlotIndex(1);
  };

  const handleSaveCaseStudy = (saved: CaseStudyRecord) => {
    setExportStatus(null);
    setCaseStudies((prev) => {
      const exists = prev.some((s) => s.id === saved.id);
      if (exists) {
        return prev.map((s) => (s.id === saved.id ? saved : s));
      }
      return [...prev, saved];
    });
  };

  const handleDeleteCaseStudy = (id: string) => {
    setExportStatus(null);
    setCaseStudies((prev) => prev.filter((s) => s.id !== id));
  };

  const handleToggleIncludeInPdf = (id: string) => {
    setExportStatus(null);
    setCaseStudies((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, includeInPdf: !s.includeInPdf } : s
      )
    );
  };

  const handleDownloadPdf = async () => {
    setIsExporting(true);
    setExportStatus(null);
    try {
      const pdfRes = await fetch(SOURCE_PDF_URL);
      if (!pdfRes.ok) {
        throw new Error(`Could not load source PDF (${pdfRes.status})`);
      }
      const sourceBytes = await pdfRes.arrayBuffer();

      const uniqueUrls = Array.from(new Set(items.map((it) => it.thumbnailUrl)));
      const imageBytesByUrl: Record<string, Uint8Array> = {};
      await Promise.all(
        uniqueUrls.map(async (url) => {
          const imgRes = await fetch(url);
          if (!imgRes.ok) {
            throw new Error(`Could not load thumbnail ${url}`);
          }
          imageBytesByUrl[url] = new Uint8Array(await imgRes.arrayBuffer());
        })
      );

      const exportCaseStudies = getPdfExportCaseStudies(caseStudies);
      const caseStudyImageBytesByUrl: Record<string, Uint8Array> = {};
      const uniqueCsUrls = Array.from(
        new Set(
          exportCaseStudies
            .flatMap((s) => [s.beforeImageUrl, s.afterImageUrl, s.showcaseImageUrl ?? ''])
            .filter(Boolean)
        )
      );
      await Promise.all(
        uniqueCsUrls.map(async (url) => {
          if (url.startsWith('data:')) {
            caseStudyImageBytesByUrl[url] = dataUrlToUint8Array(url);
            return;
          }
          const imgRes = await fetch(url);
          if (!imgRes.ok) {
            throw new Error(`Could not load case study image ${url}`);
          }
          caseStudyImageBytesByUrl[url] = new Uint8Array(
            await imgRes.arrayBuffer()
          );
        })
      );

      const [fontRes, boldFontRes, logoRes, ivoryLogoRes, coverRes, contactRes] =
        await Promise.all([
          fetch('/assets/fonts/LiberationSans-Regular.ttf'),
          fetch('/assets/fonts/LiberationSans-Bold.ttf'),
          fetch(REX_LOGO_DARK_URL),
          fetch('/assets/case-studies/rex-logo-ivory.jpg'),
          fetch(CLEAN_COVER_IMAGE_URL),
          fetch(CLEAN_CONTACT_IMAGE_URL),
        ]);
      const serviceFontBytes = fontRes.ok
        ? await fontRes.arrayBuffer()
        : undefined;
      const serviceBoldFontBytes = boldFontRes.ok
        ? await boldFontRes.arrayBuffer()
        : undefined;
      const logoImageBytes = logoRes.ok
        ? new Uint8Array(await logoRes.arrayBuffer())
        : undefined;
      const ivoryLogoImageBytes = ivoryLogoRes.ok
        ? new Uint8Array(await ivoryLogoRes.arrayBuffer())
        : undefined;
      const coverImageBytes = coverRes.ok
        ? new Uint8Array(await coverRes.arrayBuffer())
        : undefined;
      const contactImageBytes = contactRes.ok
        ? new Uint8Array(await contactRes.arrayBuffer())
        : undefined;

      const collectiveViewImageBytesByUrl: Record<string, Uint8Array> = {};
      const uniqueCvUrls = Array.from(
        new Set(
          REVIEWED_REEL_RECORDS.filter((r) => !r.isDuplicateSource && r.imageUrl).map(
            (r) => r.imageUrl
          )
        )
      );
      await Promise.all(
        uniqueCvUrls.map(async (url) => {
          const imgRes = await fetch(url);
          if (!imgRes.ok) {
            throw new Error(`Could not load collective view image ${url}`);
          }
          collectiveViewImageBytesByUrl[url] = new Uint8Array(
            await imgRes.arrayBuffer()
          );
        })
      );

      const updatedBytes = await patchPdfWithThumbnails({
        sourceBytes,
        slots: UPDATED_PDF_LINK_SLOTS,
        items,
        imageBytesByUrl,
        serviceFontBytes,
        serviceBoldFontBytes,
        logoImageBytes,
        ivoryLogoImageBytes,
        caseStudies: exportCaseStudies,
        caseStudyImageBytesByUrl,
        collectiveViewsReels: REVIEWED_REEL_RECORDS,
        collectiveViewImageBytesByUrl,
        coverImageBytes,
        contactImageBytes,
      });

      const verified = await readPdfHyperlinks(updatedBytes);
      const blob = new Blob([updatedBytes as BlobPart], {
        type: 'application/pdf',
      });
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = UPDATED_PDF_FILENAME;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 4000);

      const csSummary =
        exportCaseStudies.length > 0
          ? ` plus ${exportCaseStudies.length} Case ${
              exportCaseStudies.length === 1 ? 'Study' : 'Studies'
            } & Collective Views (2024–2025)`
          : '';
      setExportStatus({
        kind: 'success',
        message: `Exported ${UPDATED_PDF_FILENAME} with 11 reel thumbnails${csSummary} and ${verified.length} verified clickable links.`,
      });
    } catch (err) {
      setExportStatus({
        kind: 'error',
        message:
          err instanceof Error
            ? err.message
            : 'Unable to export the updated PDF.',
      });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-canvas)] text-[var(--color-ink)]">
      <TopBar
        activeView={activeView}
        onSelectView={setActiveView}
        onOpenBulkEdit={() => setIsBulkOpen(true)}
        onDownloadPdf={handleDownloadPdf}
        isExporting={isExporting}
        canExport={summary.invalidIndexes.length === 0}
      />

      <main className="mx-auto w-full max-w-[1380px] flex-1 px-4 py-5 sm:px-6 lg:px-8 lg:py-7 scroll-pt-28">
        {exportStatus && (
          <div
            role="status"
            aria-live="polite"
            className={`mb-5 flex items-center justify-between gap-3 rounded-lg border px-4 py-3 text-sm ${
              exportStatus.kind === 'success'
                ? 'border-[#BFD6D3] bg-[#EFF6F5] text-[var(--color-rex-teal-deep)]'
                : 'border-[#E6C2C2] bg-[#FDF2F2] text-[#842020]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {exportStatus.kind === 'success' && (
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-[var(--color-rex-teal)]"
                  aria-hidden="true"
                />
              )}
              <span>{exportStatus.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setExportStatus(null)}
              aria-label="Dismiss notification"
              className="inline-flex h-7 w-7 items-center justify-center rounded-md cursor-pointer hover:bg-black/5"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        {activeView === 'studio' && (
          <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--color-ink)] text-balance">
                  Company Profile Link Studio
                </h1>
                <p className="mt-1 text-sm text-[var(--color-ink-muted)] text-balance">
                  Reels 1–5 on Page 3, Reels 6–10 plus your kept Museum Audi RS3 on Page 6.
                </p>
              </div>
              <div className="flex items-center gap-x-3 text-xs font-medium text-[var(--color-ink-muted)] tabular-nums">
                <span>{PDF_PAGES.length} pages</span>
                <span aria-hidden="true">·</span>
                <span>11 thumbnails &amp; links</span>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => setIsBulkOpen(true)}
                  className="text-[var(--color-rex-teal)] hover:underline cursor-pointer"
                >
                  Edit full list
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(360px,1fr)] lg:items-start">
              <PdfStage
                page={activePage}
                totalPages={PDF_PAGES.length}
                pageSlots={pageSlots}
                selectedSlotIndex={selectedSlotIndex}
                onSelectSlot={(slotIndex) => handleSelectSlot(slotIndex)}
                onChangePage={handleChangePage}
                onToggleLightbox={() => setIsLightboxOpen(true)}
              />

              <LinkInspector
                slots={UPDATED_PDF_LINK_SLOTS}
                items={items}
                summary={summary}
                selectedSlotIndex={selectedSlotIndex}
                onSelectSlot={handleSelectSlot}
                onUpdateSlotUrl={handleUpdateSlotUrl}
                onMoveSlot={handleMoveSlot}
                onResetToDefaults={handleResetToDefaults}
              />
            </div>
          </div>
        )}

        {activeView === 'case-studies' && (
          <CaseStudiesView
            studies={caseStudies}
            onEditStudy={(study) => {
              setEditingStudy(study);
              setIsCaseEditorOpen(true);
            }}
            onAddStudy={() => {
              setEditingStudy(null);
              setIsCaseEditorOpen(true);
            }}
            onToggleIncludeInPdf={handleToggleIncludeInPdf}
            onOpenPdfPreview={(studyId) => {
              const exportable = getPdfExportCaseStudies(caseStudies);
              const idx = exportable.findIndex((s) => s.id === studyId);
              const targetPage = idx >= 0 ? Math.min(PDF_PAGES.length - 1, 15 + idx) : 14;
              setActivePageNumber(targetPage);
              setSelectedSlotIndex(null);
              setActiveView('studio');
            }}
            onOpenCollectiveViewsSlide={() => {
              setActivePageNumber(20);
              setSelectedSlotIndex(null);
              setActiveView('studio');
            }}
          />
        )}

        {activeView === 'pages' && (
          <AllPagesGrid
            pages={PDF_PAGES}
            activePageNumber={activePageNumber}
            onSelectPage={(pageNumber) => {
              handleChangePage(pageNumber);
              setActiveView('studio');
            }}
          />
        )}

        {activeView === 'compare' && (
          <CompareTable
            slots={UPDATED_PDF_LINK_SLOTS}
            items={items}
            onJumpToSlot={(slotIndex, pageNumber) => {
              setActivePageNumber(pageNumber);
              setSelectedSlotIndex(slotIndex);
              setActiveView('studio');
            }}
          />
        )}
      </main>

      <footer className="border-t border-[var(--color-hairline)] bg-[var(--color-surface)]">
        <div className="mx-auto flex max-w-[1380px] flex-wrap items-center justify-between gap-3 px-4 py-4 text-xs text-[var(--color-ink-muted)] sm:px-6 lg:px-8">
          <span>Rex Media · @rexmedia.ae · 2026 Company Profile</span>
          <div className="flex items-center gap-4">
            <a
              href={UPDATED_PDF_URL}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-[var(--color-rex-teal)] hover:underline"
            >
              Open updated PDF
            </a>
            <a
              href={SOURCE_PDF_URL}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[var(--color-ink)] hover:underline"
            >
              Original PDF
            </a>
          </div>
        </div>
      </footer>

      <BulkEditModal
        open={isBulkOpen}
        initialUrls={items.map((it) => it.url)}
        slotCount={UPDATED_PDF_LINK_SLOTS.length}
        onClose={() => setIsBulkOpen(false)}
        onApplyUrls={handleApplyBulkUrls}
      />

      <CaseStudyEditorModal
        open={isCaseEditorOpen}
        initialStudy={editingStudy}
        onClose={() => setIsCaseEditorOpen(false)}
        onSave={handleSaveCaseStudy}
        onDelete={handleDeleteCaseStudy}
      />

      {isLightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Full screen preview of page ${activePage.pageNumber}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#031A19]/92 p-4 sm:p-8"
          onClick={() => setIsLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setIsLightboxOpen(false)}
            aria-label="Close full screen preview"
            className="absolute right-5 top-5 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-white/15 text-white cursor-pointer hover:bg-white/25"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>

          <div
            className="relative w-full max-w-5xl overflow-hidden rounded-lg bg-[#EAE7E0] shadow-2xl"
            style={{ aspectRatio: `${activePage.width} / ${activePage.height}` }}
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={activePage.imageUrl}
              alt={`Rex Media Company Profile page ${activePage.pageNumber}: ${activePage.title}`}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            {pageSlots.map(({ slot, item }) => {
              const box = pdfRectToPercentBox(
                slot.rect,
                activePage.width,
                activePage.height
              );
              return (
                <a
                  key={slot.slotIndex}
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Open ${item.label}`}
                  style={{
                    left: `${box.left}%`,
                    top: `${box.top}%`,
                    width: `${box.width}%`,
                    height: `${box.height}%`,
                  }}
                  className="absolute ring-1 ring-white/70 hover:ring-2 hover:ring-[var(--color-rex-cream)] transition-all"
                >
                  <span className="absolute left-1.5 top-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-md bg-[var(--color-rex-teal)] px-1 font-mono text-[11px] font-medium text-[var(--color-rex-cream)] tabular-nums">
                    {slot.displayCode}
                  </span>
                </a>
              );
            })}
            {activePage.title === 'Contact' &&
              [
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
              ].map((spot) => {
                const box = pdfRectToPercentBox(
                  spot.rect,
                  activePage.width,
                  activePage.height
                );
                return (
                  <a
                    key={spot.id}
                    href={spot.href}
                    target={spot.external ? '_blank' : undefined}
                    rel={spot.external ? 'noreferrer' : undefined}
                    aria-label={spot.label}
                    style={{
                      left: `${box.left}%`,
                      top: `${box.top}%`,
                      width: `${box.width}%`,
                      height: `${box.height}%`,
                    }}
                    className="absolute rounded-md ring-1 ring-transparent hover:bg-white/10 hover:ring-[#F0EDE4]/60 transition-all"
                  />
                );
              })}
          </div>
        </div>
      )}
    </div>
  );
}
