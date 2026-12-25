import { ExternalLink } from 'lucide-react';
import type { PdfLinkSlot } from '../data/rexProfile';
import {
  formatShortLabel,
  parseInstagramUrl,
  type SlotItemState,
} from '../utils/pdfLinks';

interface CompareTableProps {
  slots: PdfLinkSlot[];
  items: SlotItemState[];
  onJumpToSlot: (slotIndex: number, pageNumber: number) => void;
}

export function CompareTable({ slots, items, onJumpToSlot }: CompareTableProps) {
  return (
    <section
      aria-label="Thumbnails and hyperlinks comparison"
      className="flex flex-col gap-6"
    >
      <div className="border-b border-[var(--color-hairline)] pb-4">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-[var(--color-ink)]">
          Thumbnails &amp; Hyperlinks Audit
        </h1>
        <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
          Verify every attached thumbnail matches its exact Reel or Post URL on Page 3 and Page 6.
        </p>
      </div>

      <div className="overflow-x-auto rounded-xl border border-[var(--color-hairline)] bg-[var(--color-surface)]">
        <table className="w-full min-w-[760px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--color-hairline)] bg-[#F7F6F3] text-xs font-medium text-[var(--color-ink-muted)]">
              <th className="py-3 pl-5 pr-3 w-12">#</th>
              <th className="py-3 px-3 w-64">Thumbnail &amp; Card</th>
              <th className="py-3 px-3 w-36">Slide</th>
              <th className="py-3 px-3">Exported Hyperlink</th>
              <th className="py-3 pl-3 pr-5 w-28">Source</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-hairline)]">
            {slots.map((slot, idx) => {
              const item = items[idx];
              if (!item) return null;
              const next = parseInstagramUrl(item.url);

              return (
                <tr
                  key={slot.slotIndex}
                  className={
                    item.isKept
                      ? 'bg-[var(--color-amber-tint)]/60 hover:bg-[var(--color-amber-tint)]'
                      : 'hover:bg-[#FAF9F7]'
                  }
                >
                  <td className="py-3 pl-5 pr-3 font-mono text-xs font-medium text-[var(--color-ink-muted)] tabular-nums align-middle">
                    {slot.displayCode}
                  </td>
                  <td className="py-3 px-3 align-middle">
                    <button
                      type="button"
                      onClick={() => onJumpToSlot(slot.slotIndex, slot.pageNumber)}
                      className="flex items-center gap-3 text-left cursor-pointer group"
                    >
                      <div className="h-14 w-9 shrink-0 overflow-hidden rounded-[4px] border border-[var(--color-hairline)] bg-[#EAE7E0]">
                        <img
                          src={item.thumbnailUrl}
                          alt={item.label}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                          style={{
                            objectPosition: `${item.focalX * 100}% ${item.focalY * 100}%`,
                          }}
                        />
                      </div>
                      <span className="font-medium text-[var(--color-ink)] group-hover:text-[var(--color-rex-teal)] group-hover:underline">
                        {item.label}
                      </span>
                    </button>
                  </td>
                  <td className="py-3 px-3 text-xs text-[var(--color-ink-muted)] tabular-nums align-middle">
                    Page {slot.pageNumber} · Card {slot.annotIndexOnPage + 1}
                  </td>
                  <td className="py-3 px-3 align-middle">
                    {next.isValidHttp ? (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-[var(--color-rex-teal)] hover:underline"
                      >
                        <span>{formatShortLabel(item.url)}</span>
                        <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                      </a>
                    ) : (
                      <span className="font-mono text-xs font-medium text-[#A83232]">
                        Invalid URL
                      </span>
                    )}
                    <div className="mt-0.5 max-w-[340px] truncate font-mono text-[11px] text-[var(--color-ink-muted)]">
                      {item.url || '—'}
                    </div>
                  </td>
                  <td className="py-3 pl-3 pr-5 text-xs align-middle whitespace-nowrap">
                    {item.isKept ? (
                      <span className="font-medium text-[var(--color-amber-warm)]">
                        Kept PDF
                      </span>
                    ) : (
                      <span className="font-medium text-[var(--color-rex-teal)]">
                        Attached
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
