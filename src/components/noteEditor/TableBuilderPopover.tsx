import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Check,
  Minus,
  Plus,
  Table2,
  X,
} from 'lucide-react';
import type { TableAlign } from '../../lib/markdownEngine';
import {
  createEmptyTableDraft,
  type TableDraft,
} from '../../lib/markdownTableBuilder';

interface TableBuilderModalProps {
  open: boolean;
  initialDraft?: TableDraft | null;
  isEditingExisting?: boolean;
  onClose: () => void;
  onConfirm: (draft: TableDraft) => void;
}

const MAX_GRID_COLS = 6;
const MAX_GRID_ROWS = 6;

export const TableBuilderPopover: React.FC<TableBuilderModalProps> = ({
  open,
  initialDraft,
  isEditingExisting = false,
  onClose,
  onConfirm,
}) => {
  const [draft, setDraft] = useState<TableDraft>(() => createEmptyTableDraft(3, 2));
  const [hoverDim, setHoverDim] = useState<{ cols: number; rows: number } | null>(null);

  useEffect(() => {
    if (!open) return;
    if (initialDraft && initialDraft.headers.length > 0) {
      setDraft({
        headers: [...initialDraft.headers],
        alignments: [...initialDraft.alignments],
        rows: initialDraft.rows.map((r) => [...r]),
      });
    } else {
      setDraft(createEmptyTableDraft(3, 2));
    }
    setHoverDim(null);
  }, [open, initialDraft]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  const colCount = draft.headers.length;
  const rowCount = draft.rows.length;

  const resizeDraft = (nextCols: number, nextRows: number) => {
    const safeCols = Math.max(1, Math.min(8, nextCols));
    const safeRows = Math.max(1, Math.min(12, nextRows));
    setDraft((prev) => {
      const headers = Array.from(
        { length: safeCols },
        (_, c) => prev.headers[c] ?? `Column ${c + 1}`
      );
      const alignments: TableAlign[] = Array.from(
        { length: safeCols },
        (_, c) => prev.alignments[c] ?? 'left'
      );
      const rows = Array.from({ length: safeRows }, (_, r) =>
        Array.from({ length: safeCols }, (_, c) => prev.rows[r]?.[c] ?? '')
      );
      return { headers, alignments, rows };
    });
  };

  const cycleAlignment = (colIdx: number) => {
    const order: TableAlign[] = ['left', 'center', 'right'];
    setDraft((prev) => {
      const cur = prev.alignments[colIdx] ?? 'left';
      const next = order[(order.indexOf(cur) + 1) % order.length];
      const alignments = prev.alignments.slice();
      alignments[colIdx] = next;
      return { ...prev, alignments };
    });
  };

  const setHeaderValue = (colIdx: number, val: string) => {
    setDraft((prev) => {
      const headers = prev.headers.slice();
      headers[colIdx] = val;
      return { ...prev, headers };
    });
  };

  const setCellValue = (rowIdx: number, colIdx: number, val: string) => {
    setDraft((prev) => {
      const rows = prev.rows.map((r, ri) => {
        if (ri !== rowIdx) return r;
        const copy = r.slice();
        copy[colIdx] = val;
        return copy;
      });
      return { ...prev, rows };
    });
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Interactive Table Builder"
      data-testid="table-builder-popover"
      onClick={(e) => {
        e.stopPropagation();
        if (e.target === e.currentTarget) onClose();
      }}
      onPointerDown={(e) => e.stopPropagation()}
      className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4 overscroll-none"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-lg max-h-[85dvh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl overflow-hidden pb-safe"
      >
        <div className="px-4 py-3 border-b border-[var(--vade-border)] eink:border-black eink-dark:border-white flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <Table2 className="w-4 h-4 text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white shrink-0" aria-hidden="true" />
            <h3 className="font-display text-sm sm:text-base font-semibold text-[var(--vade-ink)] eink:text-black eink-dark:text-white truncate">
              {isEditingExisting ? 'Edit Markdown Table' : 'Interactive Table Builder'}
            </h3>
            <span className="font-mono-num text-[11px] text-[var(--vade-ink-muted)] eink:text-neutral-700 eink-dark:text-neutral-300 shrink-0">
              · {colCount}×{rowCount}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close table builder"
            className="vade-icon-btn shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-4 overflow-y-auto overscroll-contain">
          {/* Quick Grid Size Picker + Stepper Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <p className="text-[11px] font-medium text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white">
                Tap grid dimensions ({hoverDim ? `${hoverDim.cols}×${hoverDim.rows}` : `${colCount}×${rowCount}`})
              </p>
              <div
                className="inline-grid gap-1 p-1.5 rounded-xl border border-[var(--vade-border)] eink:border-black eink-dark:border-white bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black"
                style={{ gridTemplateColumns: `repeat(${MAX_GRID_COLS}, minmax(0, 1fr))` }}
                onMouseLeave={() => setHoverDim(null)}
              >
                {Array.from({ length: MAX_GRID_ROWS }, (_, rIdx) =>
                  Array.from({ length: MAX_GRID_COLS }, (_, cIdx) => {
                    const targetC = cIdx + 1;
                    const targetR = rIdx + 1;
                    const activeCols = hoverDim ? hoverDim.cols : colCount;
                    const activeRows = hoverDim ? hoverDim.rows : rowCount;
                    const highlighted = targetC <= activeCols && targetR <= activeRows;
                    return (
                      <button
                        key={`${targetR}-${targetC}`}
                        type="button"
                        data-testid={`table-grid-${targetC}x${targetR}`}
                        aria-label={`Set table to ${targetC} columns by ${targetR} body rows`}
                        onMouseEnter={() => setHoverDim({ cols: targetC, rows: targetR })}
                        onClick={() => resizeDraft(targetC, targetR)}
                        className={`w-5 h-5 rounded-sm border transition-colors ${
                          highlighted
                            ? 'bg-[var(--vade-accent)] border-[var(--vade-accent)] eink:bg-black eink:border-black eink-dark:bg-white eink-dark:border-white'
                            : 'bg-[var(--vade-surface-card)] border-[var(--vade-border)] eink:bg-white eink:border-black/40 eink-dark:bg-black eink-dark:border-white/40'
                        }`}
                      />
                    );
                  })
                )}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white">
                  Columns
                </span>
                <div className="inline-flex items-center gap-1">
                  <button
                    type="button"
                    disabled={colCount <= 1}
                    onClick={() => resizeDraft(colCount - 1, rowCount)}
                    aria-label="Remove column"
                    className="min-h-[34px] min-w-[34px] rounded-lg border border-[var(--vade-border)] eink:border-black eink-dark:border-white flex items-center justify-center disabled:opacity-40"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="font-mono-num w-6 text-center font-semibold">{colCount}</span>
                  <button
                    type="button"
                    disabled={colCount >= 8}
                    onClick={() => resizeDraft(colCount + 1, rowCount)}
                    aria-label="Add column"
                    className="min-h-[34px] min-w-[34px] rounded-lg border border-[var(--vade-border)] eink:border-black eink-dark:border-white flex items-center justify-center disabled:opacity-40"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white">
                  Rows
                </span>
                <div className="inline-flex items-center gap-1">
                  <button
                    type="button"
                    disabled={rowCount <= 1}
                    onClick={() => resizeDraft(colCount, rowCount - 1)}
                    aria-label="Remove row"
                    className="min-h-[34px] min-w-[34px] rounded-lg border border-[var(--vade-border)] eink:border-black eink-dark:border-white flex items-center justify-center disabled:opacity-40"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="font-mono-num w-6 text-center font-semibold">{rowCount}</span>
                  <button
                    type="button"
                    disabled={rowCount >= 12}
                    onClick={() => resizeDraft(colCount, rowCount + 1)}
                    aria-label="Add row"
                    className="min-h-[34px] min-w-[34px] rounded-lg border border-[var(--vade-border)] eink:border-black eink-dark:border-white flex items-center justify-center disabled:opacity-40"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Editable Table Cells + Per-Column Alignment */}
          <div className="space-y-1.5">
            <p className="text-[11px] font-medium text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white">
              Edit headings, alignment &amp; cells
            </p>
            <div className="max-w-full overflow-x-auto overscroll-x-contain rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white">
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr className="bg-[var(--vade-surface-subtle)] eink:bg-neutral-100 eink-dark:bg-neutral-900 border-b border-[var(--vade-border)] eink:border-black eink-dark:border-white">
                    {draft.headers.map((hdr, cIdx) => {
                      const align = draft.alignments[cIdx] ?? 'left';
                      const AlignIcon =
                        align === 'center'
                          ? AlignCenter
                          : align === 'right'
                            ? AlignRight
                            : AlignLeft;
                      return (
                        <th
                          key={`tb-h-${cIdx}`}
                          className="p-1.5 border-r last:border-r-0 border-[var(--vade-border)] eink:border-black/40 eink-dark:border-white/40 min-w-[105px]"
                        >
                          <div className="flex items-center gap-1">
                            <input
                              type="text"
                              value={hdr}
                              onChange={(e) => setHeaderValue(cIdx, e.target.value)}
                              aria-label={`Header column ${cIdx + 1}`}
                              placeholder={`Col ${cIdx + 1}`}
                              className={`min-w-0 flex-1 min-h-[32px] px-2 rounded-md border border-[var(--vade-border)] eink:border-black eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black font-semibold text-xs text-[var(--vade-ink)] eink:text-black eink-dark:text-white ${
                                align === 'center'
                                  ? 'text-center'
                                  : align === 'right'
                                    ? 'text-right'
                                    : 'text-left'
                              }`}
                            />
                            <button
                              type="button"
                              onClick={() => cycleAlignment(cIdx)}
                              title={`Column ${cIdx + 1} alignment: ${align}`}
                              aria-label={`Cycle column ${cIdx + 1} alignment (${align})`}
                              className="min-h-[32px] min-w-[30px] rounded-md border border-[var(--vade-border)] eink:border-black eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black flex items-center justify-center text-[var(--vade-ink-muted)] hover:text-[var(--vade-ink)] shrink-0"
                            >
                              <AlignIcon className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--vade-border-subtle)] eink:divide-black/40 eink-dark:divide-white/40">
                  {draft.rows.map((row, rIdx) => (
                    <tr key={`tb-r-${rIdx}`}>
                      {row.map((cell, cIdx) => {
                        const align = draft.alignments[cIdx] ?? 'left';
                        return (
                          <td
                            key={`tb-r-${rIdx}-c-${cIdx}`}
                            className="p-1.5 border-r last:border-r-0 border-[var(--vade-border-subtle)] eink:border-black/30 eink-dark:border-white/30"
                          >
                            <input
                              type="text"
                              value={cell}
                              onChange={(e) => setCellValue(rIdx, cIdx, e.target.value)}
                              aria-label={`Row ${rIdx + 1} Column ${cIdx + 1}`}
                              placeholder="Cell…"
                              className={`w-full min-h-[32px] px-2 rounded-md border border-[var(--vade-border)]/75 eink:border-black/60 eink-dark:border-white/60 bg-transparent text-xs text-[var(--vade-ink)] eink:text-black eink-dark:text-white ${
                                align === 'center'
                                  ? 'text-center'
                                  : align === 'right'
                                    ? 'text-right'
                                    : 'text-left'
                              }`}
                            />
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="px-4 py-3 border-t border-[var(--vade-border)] eink:border-black eink-dark:border-white flex items-center justify-end gap-2 shrink-0 bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black">
          <button type="button" onClick={onClose} className="vade-btn-secondary text-xs">
            Cancel
          </button>
          <button
            type="button"
            data-testid="table-builder-confirm-btn"
            onClick={() => onConfirm(draft)}
            className="vade-btn-primary text-xs"
          >
            <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{isEditingExisting ? 'Update Table' : 'Insert Table'}</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
