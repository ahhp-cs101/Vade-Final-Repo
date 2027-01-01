import { modalFocusRef } from '../../lib/focusManagement';
import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowLeftRight,
  ArrowUpDown,
  Check,
  Minus,
  Plus,
  RotateCcw,
  Table2,
  X,
} from 'lucide-react';
import {
  clampTableColWidth,
  clampTableRowHeight,
  TABLE_COL_WIDTH_MAX,
  TABLE_COL_WIDTH_MIN,
  TABLE_ROW_HEIGHT_MAX,
  TABLE_ROW_HEIGHT_MIN,
  type TableAlign,
} from '../../lib/markdownEngine';
import {
  createEmptyTableDraft,
  type TableDraft,
} from '../../lib/markdownTableBuilder';
import { useKeyboardViewport } from '../../lib/keyboardViewport';
import { useScrollLock } from '../../lib/scrollLock';
import { useBackHandler } from '../../lib/backNavigation';

interface TableBuilderModalProps {
  open: boolean;
  initialDraft?: TableDraft | null;
  isEditingExisting?: boolean;
  onClose: () => void;
  onConfirm: (draft: TableDraft) => void;
}

const MAX_GRID_COLS = 6;
const MAX_GRID_ROWS = 6;

const COL_WIDTH_PRESETS: ReadonlyArray<{ label: string; value: number | null }> = [
  { label: 'Auto', value: null },
  { label: 'Compact', value: 96 },
  { label: 'Medium', value: 148 },
  { label: 'Wide', value: 224 },
];

const ROW_HEIGHT_PRESETS: ReadonlyArray<{ label: string; value: number | null }> = [
  { label: 'Auto', value: null },
  { label: 'Snug', value: 32 },
  { label: 'Medium', value: 52 },
  { label: 'Tall', value: 84 },
];

export const TableBuilderPopover: React.FC<TableBuilderModalProps> = ({
  open,
  initialDraft,
  isEditingExisting = false,
  onClose,
  onConfirm,
}) => {
  const [draft, setDraft] = useState<TableDraft>(() => createEmptyTableDraft(3, 2));
  const [hoverDim, setHoverDim] = useState<{ cols: number; rows: number } | null>(null);
  const [activeColIdx, setActiveColIdx] = useState(0);
  const [activeRowTarget, setActiveRowTarget] = useState(0); // 0 = Header, 1..N = Body rows
  const { bottomInset } = useKeyboardViewport();

  useEffect(() => {
    if (!open) return;
    if (initialDraft && initialDraft.headers.length > 0) {
      const cols = initialDraft.headers.length;
      const bodyRows = initialDraft.rows.length;
      setDraft({
        headers: [...initialDraft.headers],
        alignments: [...initialDraft.alignments],
        rows: initialDraft.rows.map((r) => [...r]),
        colWidths: Array.from({ length: cols }, (_, c) =>
          clampTableColWidth(initialDraft.colWidths?.[c])
        ),
        rowHeights: Array.from({ length: 1 + bodyRows }, (_, r) =>
          clampTableRowHeight(initialDraft.rowHeights?.[r])
        ),
      });
    } else {
      setDraft(createEmptyTableDraft(3, 2));
    }
    setHoverDim(null);
    setActiveColIdx(0);
    setActiveRowTarget(0);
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

  useScrollLock(open);
  useBackHandler(
    () => {
      if (open) {
        onClose();
        return true;
      }
      return false;
    },
    open,
    { dismissOnEscape: true }
  );

  if (!open || typeof document === 'undefined') return null;

  const colCount = draft.headers.length;
  const rowCount = draft.rows.length;
  const safeActiveCol = Math.max(0, Math.min(colCount - 1, activeColIdx));
  const safeActiveRow = Math.max(0, Math.min(rowCount, activeRowTarget));
  const activeColWidth = clampTableColWidth(draft.colWidths?.[safeActiveCol]);
  const activeRowHeight = clampTableRowHeight(draft.rowHeights?.[safeActiveRow]);
  const hasAnyCustomSize = Boolean(
    draft.colWidths?.some((w) => w !== null && w !== undefined) ||
      draft.rowHeights?.some((h) => h !== null && h !== undefined)
  );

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
      const colWidths = Array.from({ length: safeCols }, (_, c) =>
        clampTableColWidth(prev.colWidths?.[c])
      );
      const rowHeights = Array.from({ length: 1 + safeRows }, (_, r) =>
        clampTableRowHeight(prev.rowHeights?.[r])
      );
      return { headers, alignments, rows, colWidths, rowHeights };
    });
    setActiveColIdx((c) => Math.min(c, safeCols - 1));
    setActiveRowTarget((r) => Math.min(r, safeRows));
  };

  const setColumnWidth = (colIdx: number, nextWidth: number | null) => {
    setDraft((prev) => {
      const nextWidths = Array.from({ length: prev.headers.length }, (_, c) =>
        c === colIdx ? clampTableColWidth(nextWidth) : clampTableColWidth(prev.colWidths?.[c])
      );
      return { ...prev, colWidths: nextWidths };
    });
  };

  const setRowHeight = (rowTarget: number, nextHeight: number | null) => {
    setDraft((prev) => {
      const nextHeights = Array.from({ length: 1 + prev.rows.length }, (_, r) =>
        r === rowTarget ? clampTableRowHeight(nextHeight) : clampTableRowHeight(prev.rowHeights?.[r])
      );
      return { ...prev, rowHeights: nextHeights };
    });
  };

  const resetAllSizes = () => {
    setDraft((prev) => ({
      ...prev,
      colWidths: Array.from({ length: prev.headers.length }, () => null),
      rowHeights: Array.from({ length: 1 + prev.rows.length }, () => null),
    }));
  };

  const cycleAlignment = (colIdx: number) => {
    const order: TableAlign[] = ['left', 'center', 'right'];
    setActiveColIdx(colIdx);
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

  const headerRowHeight = clampTableRowHeight(draft.rowHeights?.[0]);

  return createPortal(
    <div
      role="dialog"
      ref={modalFocusRef}
      aria-modal="true"
      aria-label="Interactive Table Builder"
      data-testid="table-builder-popover"
      onClick={(e) => {
        e.stopPropagation();
        if (e.target === e.currentTarget) onClose();
      }}
      onPointerDown={(e) => e.stopPropagation()}
      style={bottomInset > 0 ? { paddingBottom: `${bottomInset}px` } : undefined}
      className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center vade-dialog-backdrop vade-backdrop-in px-0 sm:px-4 pt-[calc(0.5rem+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="vade-dialog-surface vade-sheet-up sm:vade-modal-in w-full sm:max-w-xl vade-vv-modal-max-h sm:max-h-[85dvh] flex flex-col rounded-t-3xl sm:rounded-2xl overflow-hidden pb-safe"
      >
        <div className="sm:hidden pt-2.5 pb-0.5 flex justify-center shrink-0" aria-hidden="true">
          <span className="vade-sheet-handle" />
        </div>
        <div className="vade-dialog-header px-4 py-3">
          <div className="flex items-center gap-2 min-w-0">
            <Table2
              className="w-4 h-4 text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white shrink-0"
              aria-hidden="true"
            />
            <h3 className="font-display text-sm sm:text-base font-semibold text-[var(--vade-ink)] truncate">
              {isEditingExisting ? 'Edit Markdown Table' : 'Interactive Table Builder'}
            </h3>
            <span className="font-mono-num text-[11px] text-[var(--vade-ink-muted)] shrink-0">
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

        <div data-vade-scroll-container="true" className="vade-dialog-body p-4 space-y-4">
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

          {/* Per-Column Width & Per-Row Height Controls */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-medium text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white">
                Column &amp; Row Sizes
              </span>
              {hasAnyCustomSize && (
                <button
                  type="button"
                  data-testid="table-size-reset-btn"
                  onClick={resetAllSizes}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-[var(--vade-border)] eink:border-black eink-dark:border-white text-[11px] font-medium text-[var(--vade-ink-muted)] hover:text-[var(--vade-ink)]"
                >
                  <RotateCcw className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span>Reset sizes</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {/* Column Width Card */}
              <div
                data-testid="table-col-size-panel"
                className="rounded-xl border border-[var(--vade-border)] eink:border-black eink-dark:border-white bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black p-2.5 space-y-2 min-w-0"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--vade-ink)] eink:text-black eink-dark:text-white">
                    <ArrowLeftRight className="w-3.5 h-3.5 text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white shrink-0" aria-hidden="true" />
                    <span>Col {safeActiveCol + 1} Width</span>
                  </span>
                  <span
                    data-testid="table-active-col-width-label"
                    className="font-mono-num text-[11px] font-semibold text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white"
                  >
                    {activeColWidth ? `${activeColWidth}px` : 'Auto'}
                  </span>
                </div>

                {/* Column selector strip */}
                <div className="flex items-center gap-1 overflow-x-auto vade-no-scrollbar">
                  {draft.headers.map((_, cIdx) => {
                    const selected = cIdx === safeActiveCol;
                    const customW = clampTableColWidth(draft.colWidths?.[cIdx]);
                    return (
                      <button
                        key={`sel-col-${cIdx}`}
                        type="button"
                        data-testid={`table-select-col-${cIdx}`}
                        aria-pressed={selected}
                        onClick={() => setActiveColIdx(cIdx)}
                        className={`min-h-[28px] px-2 rounded-lg border text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                          selected
                            ? 'border-[var(--vade-accent)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black'
                            : 'border-[var(--vade-border)] eink:border-black/50 eink-dark:border-white/50 text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white'
                        }`}
                      >
                        C{cIdx + 1}
                        {customW ? ` · ${customW}` : ''}
                      </button>
                    );
                  })}
                </div>

                {/* Presets */}
                <div className="grid grid-cols-4 gap-1">
                  {COL_WIDTH_PRESETS.map((preset) => {
                    const isMatch = activeColWidth === preset.value;
                    return (
                      <button
                        key={`col-preset-${preset.label}`}
                        type="button"
                        data-testid={`table-col-preset-${preset.label.toLowerCase()}`}
                        aria-pressed={isMatch}
                        onClick={() => setColumnWidth(safeActiveCol, preset.value)}
                        className={`min-h-[28px] px-1 rounded-lg border text-[10px] font-semibold truncate transition-colors ${
                          isMatch
                            ? 'border-[var(--vade-accent)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black'
                            : 'border-[var(--vade-border)] eink:border-black/50 eink-dark:border-white/50 bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black text-[var(--vade-ink)] eink:text-black eink-dark:text-white'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>

                {/* Fine slider + stepper */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    data-testid="table-col-width-dec"
                    aria-label="Decrease column width"
                    onClick={() =>
                      setColumnWidth(
                        safeActiveCol,
                        Math.max(TABLE_COL_WIDTH_MIN, (activeColWidth ?? 148) - 12)
                      )
                    }
                    className="min-h-[30px] min-w-[30px] rounded-lg border border-[var(--vade-border)] eink:border-black eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black flex items-center justify-center shrink-0"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <input
                    type="range"
                    data-testid="table-col-width-slider"
                    aria-label={`Width for column ${safeActiveCol + 1}`}
                    min={TABLE_COL_WIDTH_MIN}
                    max={Math.min(360, TABLE_COL_WIDTH_MAX)}
                    step={4}
                    value={activeColWidth ?? 148}
                    onChange={(e) => setColumnWidth(safeActiveCol, Number(e.target.value))}
                    className="flex-1 min-w-0 accent-[var(--vade-accent)]"
                  />
                  <button
                    type="button"
                    data-testid="table-col-width-inc"
                    aria-label="Increase column width"
                    onClick={() =>
                      setColumnWidth(
                        safeActiveCol,
                        Math.min(TABLE_COL_WIDTH_MAX, (activeColWidth ?? 148) + 12)
                      )
                    }
                    className="min-h-[30px] min-w-[30px] rounded-lg border border-[var(--vade-border)] eink:border-black eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black flex items-center justify-center shrink-0"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {/* Row Height Card */}
              <div
                data-testid="table-row-size-panel"
                className="rounded-xl border border-[var(--vade-border)] eink:border-black eink-dark:border-white bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black p-2.5 space-y-2 min-w-0"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--vade-ink)] eink:text-black eink-dark:text-white">
                    <ArrowUpDown className="w-3.5 h-3.5 text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white shrink-0" aria-hidden="true" />
                    <span>{safeActiveRow === 0 ? 'Header Height' : `Row ${safeActiveRow} Height`}</span>
                  </span>
                  <span
                    data-testid="table-active-row-height-label"
                    className="font-mono-num text-[11px] font-semibold text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white"
                  >
                    {activeRowHeight ? `${activeRowHeight}px` : 'Auto'}
                  </span>
                </div>

                {/* Row selector strip */}
                <div className="flex items-center gap-1 overflow-x-auto vade-no-scrollbar">
                  {Array.from({ length: 1 + rowCount }, (_, rTarget) => {
                    const selected = rTarget === safeActiveRow;
                    const customH = clampTableRowHeight(draft.rowHeights?.[rTarget]);
                    const label = rTarget === 0 ? 'Hdr' : `R${rTarget}`;
                    return (
                      <button
                        key={`sel-row-${rTarget}`}
                        type="button"
                        data-testid={`table-select-row-${rTarget}`}
                        aria-pressed={selected}
                        onClick={() => setActiveRowTarget(rTarget)}
                        className={`min-h-[28px] px-2 rounded-lg border text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                          selected
                            ? 'border-[var(--vade-accent)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black'
                            : 'border-[var(--vade-border)] eink:border-black/50 eink-dark:border-white/50 text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white'
                        }`}
                      >
                        {label}
                        {customH ? ` · ${customH}` : ''}
                      </button>
                    );
                  })}
                </div>

                {/* Presets */}
                <div className="grid grid-cols-4 gap-1">
                  {ROW_HEIGHT_PRESETS.map((preset) => {
                    const isMatch = activeRowHeight === preset.value;
                    return (
                      <button
                        key={`row-preset-${preset.label}`}
                        type="button"
                        data-testid={`table-row-preset-${preset.label.toLowerCase()}`}
                        aria-pressed={isMatch}
                        onClick={() => setRowHeight(safeActiveRow, preset.value)}
                        className={`min-h-[28px] px-1 rounded-lg border text-[10px] font-semibold truncate transition-colors ${
                          isMatch
                            ? 'border-[var(--vade-accent)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black'
                            : 'border-[var(--vade-border)] eink:border-black/50 eink-dark:border-white/50 bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black text-[var(--vade-ink)] eink:text-black eink-dark:text-white'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>

                {/* Fine slider + stepper */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    data-testid="table-row-height-dec"
                    aria-label="Decrease row height"
                    onClick={() =>
                      setRowHeight(
                        safeActiveRow,
                        Math.max(TABLE_ROW_HEIGHT_MIN, (activeRowHeight ?? 44) - 8)
                      )
                    }
                    className="min-h-[30px] min-w-[30px] rounded-lg border border-[var(--vade-border)] eink:border-black eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black flex items-center justify-center shrink-0"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <input
                    type="range"
                    data-testid="table-row-height-slider"
                    aria-label={`Height for ${safeActiveRow === 0 ? 'header row' : `row ${safeActiveRow}`}`}
                    min={TABLE_ROW_HEIGHT_MIN}
                    max={Math.min(200, TABLE_ROW_HEIGHT_MAX)}
                    step={4}
                    value={activeRowHeight ?? 44}
                    onChange={(e) => setRowHeight(safeActiveRow, Number(e.target.value))}
                    className="flex-1 min-w-0 accent-[var(--vade-accent)]"
                  />
                  <button
                    type="button"
                    data-testid="table-row-height-inc"
                    aria-label="Increase row height"
                    onClick={() =>
                      setRowHeight(
                        safeActiveRow,
                        Math.min(TABLE_ROW_HEIGHT_MAX, (activeRowHeight ?? 44) + 8)
                      )
                    }
                    className="min-h-[30px] min-w-[30px] rounded-lg border border-[var(--vade-border)] eink:border-black eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black flex items-center justify-center shrink-0"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Editable Table Cells + Per-Column Alignment + Live Size Preview */}
          <div className="space-y-1.5">
            <p className="text-[11px] font-medium text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white">
              Edit headings, alignment &amp; cells (tap any cell or row badge to adjust its size)
            </p>
            <div className="max-w-full overflow-x-auto overscroll-x-contain rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white">
              <table className="w-full border-collapse text-xs">
                <colgroup>
                  <col style={{ width: '44px', minWidth: '44px' }} />
                  {draft.headers.map((_, cIdx) => {
                    const colW = clampTableColWidth(draft.colWidths?.[cIdx]);
                    return (
                      <col
                        key={`tb-col-${cIdx}`}
                        style={
                          colW
                            ? { width: `${colW}px`, minWidth: `${colW}px` }
                            : { minWidth: '110px' }
                        }
                      />
                    );
                  })}
                </colgroup>
                <thead>
                  <tr
                    style={headerRowHeight ? { height: `${headerRowHeight}px` } : undefined}
                    className="bg-[var(--vade-surface-subtle)] eink:bg-neutral-100 eink-dark:bg-neutral-900 border-b border-[var(--vade-border)] eink:border-black eink-dark:border-white"
                  >
                    <th className="p-1 border-e border-[var(--vade-border)] eink:border-black/40 eink-dark:border-white/40 align-middle text-center">
                      <button
                        type="button"
                        onClick={() => setActiveRowTarget(0)}
                        className={`w-full min-h-[28px] rounded-md text-[10px] font-mono-num font-semibold ${
                          safeActiveRow === 0
                            ? 'bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black'
                            : 'text-[var(--vade-ink-muted)]'
                        }`}
                      >
                        Hdr
                      </button>
                    </th>
                    {draft.headers.map((hdr, cIdx) => {
                      const align = draft.alignments[cIdx] ?? 'left';
                      const colW = clampTableColWidth(draft.colWidths?.[cIdx]);
                      const AlignIcon =
                        align === 'center'
                          ? AlignCenter
                          : align === 'right'
                            ? AlignRight
                            : AlignLeft;
                      return (
                        <th
                          key={`tb-h-${cIdx}`}
                          style={colW ? { width: `${colW}px`, minWidth: `${colW}px` } : undefined}
                          className={`p-1.5 border-r last:border-e-0 border-[var(--vade-border)] eink:border-black/40 eink-dark:border-white/40 min-w-[110px] align-middle ${
                            cIdx === safeActiveCol ? 'bg-[var(--vade-accent-soft)]/35' : ''
                          }`}
                        >
                          <div className="flex items-center gap-1 h-full">
                            <input
                              type="text"
                              value={hdr}
                              onFocus={() => {
                                setActiveColIdx(cIdx);
                                setActiveRowTarget(0);
                              }}
                              onChange={(e) => setHeaderValue(cIdx, e.target.value)}
                              aria-label={`Header column ${cIdx + 1}`}
                              placeholder={`Col ${cIdx + 1}`}
                              className={`min-w-0 flex-1 min-h-[32px] h-full px-2 rounded-md border border-[var(--vade-border)] eink:border-black eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black font-semibold text-xs text-[var(--vade-ink)] eink:text-black eink-dark:text-white ${
                                align === 'center'
                                  ? 'text-center'
                                  : align === 'right'
                                    ? 'text-end'
                                    : 'text-start'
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
                  {draft.rows.map((row, rIdx) => {
                    const rowTarget = rIdx + 1;
                    const bodyRowHeight = clampTableRowHeight(draft.rowHeights?.[rowTarget]);
                    return (
                      <tr
                        key={`tb-r-${rIdx}`}
                        style={bodyRowHeight ? { height: `${bodyRowHeight}px` } : undefined}
                      >
                        <td className="p-1 border-e border-[var(--vade-border-subtle)] eink:border-black/30 eink-dark:border-white/30 align-middle text-center">
                          <button
                            type="button"
                            onClick={() => setActiveRowTarget(rowTarget)}
                            className={`w-full min-h-[28px] rounded-md text-[10px] font-mono-num font-semibold ${
                              safeActiveRow === rowTarget
                                ? 'bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black'
                                : 'text-[var(--vade-ink-muted)]'
                            }`}
                          >
                            R{rowTarget}
                          </button>
                        </td>
                        {row.map((cell, cIdx) => {
                          const align = draft.alignments[cIdx] ?? 'left';
                          const colW = clampTableColWidth(draft.colWidths?.[cIdx]);
                          return (
                            <td
                              key={`tb-r-${rIdx}-c-${cIdx}`}
                              style={colW ? { width: `${colW}px`, minWidth: `${colW}px` } : undefined}
                              className={`p-1.5 border-r last:border-e-0 border-[var(--vade-border-subtle)] eink:border-black/30 eink-dark:border-white/30 align-stretch ${
                                cIdx === safeActiveCol || safeActiveRow === rowTarget
                                  ? 'bg-[var(--vade-accent-soft)]/15'
                                  : ''
                              }`}
                            >
                              <input
                                type="text"
                                value={cell}
                                onFocus={() => {
                                  setActiveColIdx(cIdx);
                                  setActiveRowTarget(rowTarget);
                                }}
                                onChange={(e) => setCellValue(rIdx, cIdx, e.target.value)}
                                aria-label={`Row ${rIdx + 1} Column ${cIdx + 1}`}
                                placeholder="Cell…"
                                className={`w-full min-h-[32px] h-full px-2 rounded-md border border-[var(--vade-border)]/75 eink:border-black/60 eink-dark:border-white/60 bg-transparent text-xs text-[var(--vade-ink)] eink:text-black eink-dark:text-white ${
                                  align === 'center'
                                    ? 'text-center'
                                    : align === 'right'
                                      ? 'text-end'
                                      : 'text-start'
                                }`}
                              />
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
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
