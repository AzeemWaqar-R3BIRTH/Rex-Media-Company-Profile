import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { extractUrlsFromText } from '../utils/pdfLinks';

interface BulkEditModalProps {
  open: boolean;
  initialUrls: string[];
  slotCount: number;
  onClose: () => void;
  onApplyUrls: (urls: string[]) => void;
}

export function BulkEditModal({
  open,
  initialUrls,
  slotCount,
  onClose,
  onApplyUrls,
}: BulkEditModalProps) {
  const [text, setText] = useState('');

  useEffect(() => {
    if (open) {
      setText(initialUrls.map((u, i) => `${i + 1}. ${u}`).join('\n'));
    }
  }, [open, initialUrls]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const parsedUrls = extractUrlsFromText(text);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="bulk-edit-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-xl border border-[var(--color-hairline)] bg-[var(--color-surface)] shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[var(--color-hairline)] px-6 py-4">
          <div>
            <h2
              id="bulk-edit-title"
              className="font-display text-lg font-semibold text-[var(--color-ink)]"
            >
              Bulk edit replacement URLs
            </h2>
            <p className="mt-0.5 text-xs text-[var(--color-ink-muted)]">
              Paste one URL per line with or without numbered lists. First {slotCount} map directly to the PDF hotspots in order.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bulk editor"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--color-ink-muted)] cursor-pointer hover:bg-[#F1EFEA] hover:text-[var(--color-ink)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6">
          <label
            htmlFor="bulk-urls-textarea"
            className="sr-only"
          >
            Ordered replacement URLs
          </label>
          <textarea
            id="bulk-urls-textarea"
            rows={11}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="https://www.instagram.com/reel/..."
            className="w-full rounded-lg border border-[var(--color-hairline)] bg-[#FAF9F7] p-3.5 font-mono text-xs leading-relaxed text-[var(--color-ink)] focus:border-[var(--color-rex-teal)] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--color-rex-teal)]/20"
          />

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--color-ink-muted)] tabular-nums">
            <span>
              {parsedUrls.length} URL{parsedUrls.length === 1 ? '' : 's'} detected
              {parsedUrls.length > slotCount
                ? ` with ${parsedUrls.length - slotCount} placed in overflow tray`
                : ''}
            </span>
            {parsedUrls.length === 0 && (
              <span className="font-medium text-[#A83232]">
                Paste at least one valid web URL
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 border-t border-[var(--color-hairline)] px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[var(--color-hairline)] bg-white px-4 py-2 text-sm font-medium text-[var(--color-ink)] cursor-pointer transition-colors hover:bg-[#F6F5F2]"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={parsedUrls.length === 0}
            onClick={() => {
              onApplyUrls(parsedUrls);
              onClose();
            }}
            className="rounded-lg bg-[var(--color-rex-teal)] px-4 py-2 text-sm font-medium text-[var(--color-rex-cream)] cursor-pointer transition-colors hover:bg-[var(--color-rex-teal-soft)] disabled:opacity-45 disabled:cursor-not-allowed"
          >
            Apply in order
          </button>
        </div>
      </div>
    </div>
  );
}
