import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  clampTableColWidth, clampTableRowHeight,
  type InlineNode, type MarkdownBlock, type TableAlign,
} from '../lib/markdownEngine';

const ALIGN_CLASS: Record<TableAlign, string> = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
};

type MarkdownTableBlock = Extract<MarkdownBlock, { type: 'table' }>;

export const ResizableMarkdownTableBlock: React.FC<{
  block: MarkdownTableBlock;
  blockKey: string;
  isCompact: boolean;
  renderCell: (nodes: InlineNode[], key: string) => React.ReactNode;
  onResizeTable?: (
    tableIndex: number,
    colWidths: (number | null)[],
    rowHeights: (number | null)[]
  ) => void;
  renderedHeaders?: React.ReactNode[];
  renderedRows?: React.ReactNode[][];
}> = ({
  block,
  blockKey,
  isCompact,
  renderCell,
  onResizeTable,
  renderedHeaders,
  renderedRows,
}) => {
  const tableIndex = block.tableIndex;
  const canResize = Boolean(onResizeTable && typeof tableIndex === 'number');
  const colCount = block.headers.length;
  const rowCount = 1 + block.rows.length;

  const [previewColWidths, setPreviewColWidths] = useState<(number | null)[] | null>(null);
  const [previewRowHeights, setPreviewRowHeights] = useState<(number | null)[] | null>(null);
  const [activeDragLabel, setActiveDragLabel] = useState<string | null>(null);

  const thRefs = useRef<Array<HTMLTableCellElement | null>>([]);
  const trRefs = useRef<Array<HTMLTableRowElement | null>>([]);
  const dragCleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      dragCleanupRef.current?.();
      dragCleanupRef.current = null;
    };
  }, []);

  const baseColWidths = useMemo(
    () => Array.from({ length: colCount }, (_, c) => block.colWidths?.[c] ?? null),
    [colCount, block.colWidths]
  );
  const baseRowHeights = useMemo(
    () => Array.from({ length: rowCount }, (_, r) => block.rowHeights?.[r] ?? null),
    [rowCount, block.rowHeights]
  );

  const effectiveColWidths = previewColWidths ?? baseColWidths;
  const effectiveRowHeights = previewRowHeights ?? baseRowHeights;
  const hasColWidths = effectiveColWidths.some((w) => typeof w === 'number' && w > 0);
  const allColsExplicit =
    hasColWidths && effectiveColWidths.every((w) => typeof w === 'number' && w > 0);
  const totalExplicitWidth = allColsExplicit
    ? effectiveColWidths.reduce<number>((sum, w) => sum + (w ?? 0), 0)
    : 0;
  const headerHeight = effectiveRowHeights[0] ?? null;

  const commitDimensions = (nextCols: (number | null)[], nextRows: (number | null)[]) => {
    if (!onResizeTable || typeof tableIndex !== 'number') return;
    onResizeTable(tableIndex, nextCols, nextRows);
  };

  const handleStartColResize = (colIdx: number, e: React.PointerEvent<HTMLElement>) => {
    if (!canResize) return;
    if (e.pointerType === 'touch') return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault();
    e.stopPropagation();

    dragCleanupRef.current?.();

    const thEl = thRefs.current[colIdx];
    const measuredWidth = thEl ? Math.round(thEl.getBoundingClientRect().width) : 0;
    const initialWidth = effectiveColWidths[colIdx] ?? (measuredWidth > 0 ? measuredWidth : 120);
    const startX = e.clientX;
    let latestCols = [...effectiveColWidths];
    const latestRows = [...effectiveRowHeights];

    setActiveDragLabel(`${initialWidth}px`);

    const onMove = (ev: PointerEvent) => {
      const clamped = clampTableColWidth(initialWidth + (ev.clientX - startX));
      if (clamped === null) return;
      latestCols = latestCols.map((w, idx) => (idx === colIdx ? clamped : w));
      setPreviewColWidths(latestCols);
      setActiveDragLabel(`${clamped}px`);
    };

    const cleanup = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
      dragCleanupRef.current = null;
    };

    const onUp = () => {
      cleanup();
      setPreviewColWidths(null);
      setActiveDragLabel(null);
      commitDimensions(latestCols, latestRows);
    };

    const onCancel = () => {
      cleanup();
      setPreviewColWidths(null);
      setActiveDragLabel(null);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
    dragCleanupRef.current = cleanup;
  };

  const handleStartRowResize = (rowIdx: number, e: React.PointerEvent<HTMLElement>) => {
    if (!canResize) return;
    if (e.pointerType === 'touch') return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault();
    e.stopPropagation();

    dragCleanupRef.current?.();

    const trEl = trRefs.current[rowIdx];
    const measuredHeight = trEl ? Math.round(trEl.getBoundingClientRect().height) : 0;
    const initialHeight = effectiveRowHeights[rowIdx] ?? (measuredHeight > 0 ? measuredHeight : 36);
    const startY = e.clientY;
    const latestCols = [...effectiveColWidths];
    let latestRows = [...effectiveRowHeights];

    setActiveDragLabel(`${initialHeight}px`);

    const onMove = (ev: PointerEvent) => {
      const clamped = clampTableRowHeight(initialHeight + (ev.clientY - startY));
      if (clamped === null) return;
      latestRows = latestRows.map((h, idx) => (idx === rowIdx ? clamped : h));
      setPreviewRowHeights(latestRows);
      setActiveDragLabel(`${clamped}px`);
    };

    const cleanup = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
      dragCleanupRef.current = null;
    };

    const onUp = () => {
      cleanup();
      setPreviewRowHeights(null);
      setActiveDragLabel(null);
      commitDimensions(latestCols, latestRows);
    };

    const onCancel = () => {
      cleanup();
      setPreviewRowHeights(null);
      setActiveDragLabel(null);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
    dragCleanupRef.current = cleanup;
  };

  const handleColKeyDown = (colIdx: number, e: React.KeyboardEvent<HTMLElement>) => {
    if (!canResize) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      const thEl = thRefs.current[colIdx];
      const measured = thEl ? Math.round(thEl.getBoundingClientRect().width) : 0;
      const cur = effectiveColWidths[colIdx] ?? (measured > 0 ? measured : 120);
      const next = clampTableColWidth(cur + (e.key === 'ArrowRight' ? 16 : -16));
      if (next !== null) {
        commitDimensions(
          effectiveColWidths.map((w, i) => (i === colIdx ? next : w)),
          effectiveRowHeights
        );
      }
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
      e.preventDefault();
      commitDimensions(
        effectiveColWidths.map((w, i) => (i === colIdx ? null : w)),
        effectiveRowHeights
      );
    }
  };

  const handleRowKeyDown = (rowIdx: number, e: React.KeyboardEvent<HTMLElement>) => {
    if (!canResize) return;
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const trEl = trRefs.current[rowIdx];
      const measured = trEl ? Math.round(trEl.getBoundingClientRect().height) : 0;
      const cur = effectiveRowHeights[rowIdx] ?? (measured > 0 ? measured : 36);
      const next = clampTableRowHeight(cur + (e.key === 'ArrowDown' ? 12 : -12));
      if (next !== null) {
        commitDimensions(
          effectiveColWidths,
          effectiveRowHeights.map((h, i) => (i === rowIdx ? next : h))
        );
      }
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
      e.preventDefault();
      commitDimensions(
        effectiveColWidths,
        effectiveRowHeights.map((h, i) => (i === rowIdx ? null : h))
      );
    }
  };

  return (
    <div
      data-testid="markdown-table-wrap"
      style={{touchAction:'pan-x pan-y pinch-zoom'}}
      className="relative max-w-full overflow-x-auto overscroll-x-contain rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black"
    >
      {activeDragLabel && (
        <div
          aria-live="polite"
          className="pointer-events-none absolute right-2 top-2 z-20 rounded-md bg-slate-900/90 dark:bg-slate-100/95 eink:bg-black eink-dark:bg-white px-2 py-0.5 font-mono-num text-[10px] font-semibold text-white dark:text-slate-900 eink:text-white eink-dark:text-black shadow-sm"
        >
          {activeDragLabel}
        </div>
      )}
      <table
        style={
          allColsExplicit
            ? {
                width: `${totalExplicitWidth}px`,
                minWidth: `${totalExplicitWidth}px`,
                tableLayout: 'fixed',
              }
            : undefined
        }
        className={`${allColsExplicit ? '' : 'w-full'} border-collapse tabular-nums ${
          isCompact ? 'text-[11px] sm:text-xs' : 'text-xs sm:text-[13px]'
        }`}
      >
        {hasColWidths && (
          <colgroup>
            {block.headers.map((_, colIdx) => {
              const colW = effectiveColWidths[colIdx];
              return (
                <col
                  key={`${blockKey}-col-${colIdx}`}
                  style={colW ? { width: `${colW}px`, minWidth: `${colW}px` } : undefined}
                />
              );
            })}
          </colgroup>
        )}
        <thead>
          <tr
            ref={(el) => {
              trRefs.current[0] = el;
            }}
            style={headerHeight ? { height: `${headerHeight}px` } : undefined}
            className="bg-slate-50/95 dark:bg-[#192029] eink:bg-neutral-100 eink-dark:bg-neutral-900 border-b border-[var(--vade-border)] eink:border-b-[1.5px] eink:border-black eink-dark:border-b-[1.5px] eink-dark:border-white"
          >
            {block.headers.map((hdr, colIdx) => {
              const colW = effectiveColWidths[colIdx] ?? null;
              return (
                <th
                  key={`${blockKey}-h-${colIdx}`}
                  dir="auto"
                  ref={(el) => {
                    thRefs.current[colIdx] = el;
                  }}
                  scope="col"
                  style={
                    colW || headerHeight
                      ? {
                          ...(colW ? { width: `${colW}px`, minWidth: `${colW}px` } : {}),
                          ...(headerHeight ? { height: `${headerHeight}px` } : {}),
                        }
                      : undefined
                  }
                  className={`relative ${ALIGN_CLASS[block.alignments[colIdx] ?? 'left']} ${
                    isCompact ? 'px-2.5 py-1.5' : 'px-3 py-2'
                  } font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white border-r last:border-r-0 border-slate-200/75 dark:border-[#26303B] eink:border-black/45 eink-dark:border-white/45 align-bottom`}
                >
                  {renderedHeaders
                    ? renderedHeaders[colIdx]
                    : renderCell(hdr, `${blockKey}-h-${colIdx}`)}
                  {canResize && (
                    <>
                      <span
                        role="separator"
                        aria-orientation="vertical"
                        aria-label={`Resize column ${colIdx + 1}`}
                        data-testid={`table-col-resize-${colIdx}`}
                        tabIndex={0}
                        title="Drag to resize column (double-click to auto-fit)"
                        onPointerDown={(e) => handleStartColResize(colIdx, e)}
                        onDoubleClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          commitDimensions(
                            effectiveColWidths.map((w, i) => (i === colIdx ? null : w)),
                            effectiveRowHeights
                          );
                        }}
                        onKeyDown={(e) => handleColKeyDown(colIdx, e)}
                        className="group/colresize absolute -right-1.5 top-0 bottom-0 z-10 w-3 cursor-col-resize select-none flex items-center justify-center focus-visible:outline-none pointer-events-none [@media(hover:hover)_and_(pointer:fine)]:pointer-events-auto"
                      >
                        <span className="h-4 w-[2px] rounded-full bg-slate-300/70 dark:bg-slate-600/70 eink:bg-black/40 eink-dark:bg-white/45 group-hover/colresize:bg-[var(--vade-accent)] group-active/colresize:bg-[var(--vade-accent)] group-focus-visible/colresize:bg-[var(--vade-accent)] transition-colors" />
                      </span>
                      <span
                        role={colIdx === 0 ? 'separator' : undefined}
                        aria-orientation={colIdx === 0 ? 'horizontal' : undefined}
                        aria-label={colIdx === 0 ? 'Resize header row' : undefined}
                        data-testid={colIdx === 0 ? 'table-row-resize-0' : undefined}
                        tabIndex={colIdx === 0 ? 0 : undefined}
                        title="Drag to resize row (double-click to auto-fit)"
                        onPointerDown={(e) => handleStartRowResize(0, e)}
                        onDoubleClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          commitDimensions(
                            effectiveColWidths,
                            effectiveRowHeights.map((h, i) => (i === 0 ? null : h))
                          );
                        }}
                        onKeyDown={colIdx === 0 ? (e) => handleRowKeyDown(0, e) : undefined}
                        className="group/rowresize absolute left-0 right-0 -bottom-1 z-10 h-2 cursor-row-resize select-none flex items-center justify-center focus-visible:outline-none pointer-events-none [@media(hover:hover)_and_(pointer:fine)]:pointer-events-auto"
                      >
                        <span className="h-[2px] w-full opacity-0 group-hover/rowresize:opacity-100 group-active/rowresize:opacity-100 group-focus-visible/rowresize:opacity-100 bg-[var(--vade-accent)] transition-opacity" />
                      </span>
                    </>
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--vade-border-subtle)] eink:divide-black/40 eink-dark:divide-white/40">
          {block.rows.map((row, bodyRowIdx) => {
            const rowSizeIdx = bodyRowIdx + 1;
            const rowH = effectiveRowHeights[rowSizeIdx] ?? null;
            return (
              <tr
                key={`${blockKey}-r-${bodyRowIdx}`}
                ref={(el) => {
                  trRefs.current[rowSizeIdx] = el;
                }}
                style={rowH ? { height: `${rowH}px` } : undefined}
                className={
                  bodyRowIdx % 2 === 1
                    ? 'bg-slate-50/45 dark:bg-[#121820]/60 eink:bg-white eink-dark:bg-black'
                    : 'bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black'
                }
              >
                {row.map((cell, colIdx) => {
                  const colW = effectiveColWidths[colIdx] ?? null;
                  return (
                    <td
                      key={`${blockKey}-r-${bodyRowIdx}-c-${colIdx}`}
                      dir="auto"
                      style={
                        colW || rowH
                          ? {
                              ...(colW ? { width: `${colW}px`, minWidth: `${colW}px` } : {}),
                              ...(rowH ? { height: `${rowH}px` } : {}),
                            }
                          : undefined
                      }
                      className={`relative ${ALIGN_CLASS[block.alignments[colIdx] ?? 'left']} ${
                        isCompact ? 'px-2.5 py-1.5' : 'px-3 py-2'
                      } text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white border-r last:border-r-0 border-slate-200/65 dark:border-[#232B35] eink:border-black/35 eink-dark:border-white/35 align-top break-words`}
                    >
                      {renderedRows
                        ? renderedRows[bodyRowIdx]?.[colIdx]
                        : renderCell(cell, `${blockKey}-r-${bodyRowIdx}-c-${colIdx}`)}
                      {canResize && (
                        <span
                          role={colIdx === 0 ? 'separator' : undefined}
                          aria-orientation={colIdx === 0 ? 'horizontal' : undefined}
                          aria-label={
                            colIdx === 0 ? `Resize row ${bodyRowIdx + 1}` : undefined
                          }
                          data-testid={
                            colIdx === 0 ? `table-row-resize-${rowSizeIdx}` : undefined
                          }
                          tabIndex={colIdx === 0 ? 0 : undefined}
                          title="Drag to resize row (double-click to auto-fit)"
                          onPointerDown={(e) => handleStartRowResize(rowSizeIdx, e)}
                          onDoubleClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            commitDimensions(
                              effectiveColWidths,
                              effectiveRowHeights.map((h, i) => (i === rowSizeIdx ? null : h))
                            );
                          }}
                          onKeyDown={
                            colIdx === 0 ? (e) => handleRowKeyDown(rowSizeIdx, e) : undefined
                          }
                          className="group/rowresize absolute left-0 right-0 -bottom-1 z-10 h-2 cursor-row-resize select-none flex items-center justify-center focus-visible:outline-none pointer-events-none [@media(hover:hover)_and_(pointer:fine)]:pointer-events-auto"
                        >
                          <span className="h-[2px] w-full opacity-0 group-hover/rowresize:opacity-100 group-active/rowresize:opacity-100 group-focus-visible/rowresize:opacity-100 bg-[var(--vade-accent)] transition-opacity" />
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
