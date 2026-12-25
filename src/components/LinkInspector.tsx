import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  ExternalLink,
  Pencil,
  RotateCcw,
  X,
} from 'lucide-react';
import type { PdfLinkSlot } from '../data/rexProfile';
import {
  formatShortLabel,
  parseInstagramUrl,
  type MappingSummary,
  type SlotItemState,
} from '../utils/pdfLinks';

interface LinkInspectorProps {
  slots: PdfLinkSlot[];
  items: SlotItemState[];
  summary: MappingSummary;
  selectedSlotIndex: number | null;
  onSelectSlot: (slotIndex: number, pageNumber: number) => void;
  onUpdateSlotUrl: (slotZeroIndex: number, nextUrl: string) => void;
  onMoveSlot: (fromIndex: number, toIndex: number) => void;
  onResetToDefaults: () => void;
}

export function LinkInspector({
  slots,
  items,
  summary,
  selectedSlotIndex,
  onSelectSlot,
  onUpdateSlotUrl,
  onMoveSlot,
  onResetToDefaults,
}: LinkInspectorProps) {
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [draftUrl, setDraftUrl] = useState('');

  const startEdit = (idx: number) => {
    setEditingIndex(idx);
    setDraftUrl(items[idx]?.url ?? '');
  };

  const commitEdit = (idx: number) => {
    onUpdateSlotUrl(idx, draftUrl.trim());
    setEditingIndex(null);
  };

  const cancelEdit = () => {
    setEditingIndex(null);
    setDraftUrl('');
  };

  return (
    <aside
      aria-label="Thumbnails and hyperlinks"
      className="flex flex-col rounded-xl border border-[var(--color-hairline)] bg-[var(--color-surface)]"
    >
      <div className="flex items-start justify-between gap-3 border-b border-[var(--color-hairline)] px-4 py-3.5">
        <div className="min-w-0">
          <h2 className="font-display text-base font-semibold tracking-tight text-[var(--color-ink)]">
            Thumbnails &amp; Links
          </h2>
          <p className="mt-0.5 text-xs text-[var(--color-ink-muted)] tabular-nums">
            {summary.validCount} of {summary.totalSlots} valid
            <span aria-hidden="true"> · </span>
            P3: {summary.page3Count}
            <span aria-hidden="true"> · </span>
            P6: {summary.page6Count} ({summary.keptCount} kept)
          </p>
        </div>
        <button
          type="button"
          onClick={onResetToDefaults}
          className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-[var(--color-ink-muted)] whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:bg-[#F1EFEA] hover:text-[var(--color-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-rex-teal)]"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      <div className="divide-y divide-[var(--color-hairline)]">
        {slots.map((slot, idx) => {
          const item = items[idx];
          if (!item) return null;
          const parsedNew = parseInstagramUrl(item.url);
          const isSelected = selectedSlotIndex === slot.slotIndex;
          const isEditing = editingIndex === idx;

          return (
            <div
              key={slot.slotIndex}
              className={`px-4 py-2 transition-colors duration-150 ${
                isSelected
                  ? item.isKept
                    ? 'bg-[var(--color-amber-tint)]'
                    : 'bg-[#F0F4F3]'
                  : item.isKept
                    ? 'bg-[var(--color-amber-tint)]/55 hover:bg-[var(--color-amber-tint)]'
                    : 'hover:bg-[#FAF9F7]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onSelectSlot(slot.slotIndex, slot.pageNumber)}
                  className="flex min-w-0 flex-1 items-center gap-2.5 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-rex-teal)] rounded-sm"
                >
                  <div className="relative h-10 w-7 shrink-0 overflow-hidden rounded-[4px] border border-[var(--color-hairline)] bg-[#EAE7E0]">
                    <img
                      src={item.thumbnailUrl}
                      alt=""
                      aria-hidden="true"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                      style={{
                        objectPosition: `${item.focalX * 100}% ${item.focalY * 100}%`,
                      }}
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline gap-1.5">
                      <span className="truncate text-sm font-medium text-[var(--color-ink)]">
                        {item.label}
                      </span>
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs text-[var(--color-ink-muted)] tabular-nums">
                      <span>P{slot.pageNumber}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={`font-mono ${
                          !parsedNew.isValidHttp
                            ? 'text-[#A83232]'
                            : item.isKept
                              ? 'text-[var(--color-amber-warm)]'
                              : 'text-[var(--color-rex-teal)]'
                        }`}
                      >
                        {parsedNew.isValidHttp
                          ? formatShortLabel(item.url)
                          : 'Invalid URL'}
                      </span>
                    </div>
                  </div>
                </button>

                <div className="flex items-center gap-0.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onMoveSlot(idx, idx - 1)}
                    disabled={idx === 0}
                    aria-label={`Move ${item.label} up`}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--color-ink-muted)] cursor-pointer hover:bg-[#E7E4DD] hover:text-[var(--color-ink)] disabled:opacity-30 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-rex-teal)]"
                  >
                    <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onMoveSlot(idx, idx + 1)}
                    disabled={idx === slots.length - 1}
                    aria-label={`Move ${item.label} down`}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--color-ink-muted)] cursor-pointer hover:bg-[#E7E4DD] hover:text-[var(--color-ink)] disabled:opacity-30 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-rex-teal)]"
                  >
                    <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => (isEditing ? cancelEdit() : startEdit(idx))}
                    aria-label={`Edit URL for ${item.label}`}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--color-ink-muted)] cursor-pointer hover:bg-[#E7E4DD] hover:text-[var(--color-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-rex-teal)]"
                  >
                    {isEditing ? (
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>
                  {parsedNew.isValidHttp && (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Open ${item.label} in new tab`}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--color-ink-muted)] hover:bg-[#E7E4DD] hover:text-[var(--color-rex-teal)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-rex-teal)]"
                    >
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>

              {isEditing && (
                <div className="mt-2 flex items-center gap-2 pl-9">
                  <input
                    type="url"
                    value={draftUrl}
                    onChange={(e) => setDraftUrl(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') commitEdit(idx);
                      if (e.key === 'Escape') cancelEdit();
                    }}
                    aria-label={`URL for ${item.label}`}
                    placeholder="https://www.instagram.com/reel/..."
                    className="min-w-0 flex-1 rounded-md border border-[var(--color-hairline)] bg-white px-2.5 py-1.5 font-mono text-xs text-[var(--color-ink)] focus:border-[var(--color-rex-teal)] focus:outline-none focus:ring-2 focus:ring-[var(--color-rex-teal)]/20"
                  />
                  <button
                    type="button"
                    onClick={() => commitEdit(idx)}
                    aria-label={`Save URL for ${item.label}`}
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[var(--color-rex-teal)] text-[var(--color-rex-cream)] cursor-pointer hover:bg-[var(--color-rex-teal-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-rex-teal)]"
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );
}
