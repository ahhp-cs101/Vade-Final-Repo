import React, { useEffect, useMemo } from 'react';
import { Eye, Layers, Loader2, NotebookPen, StickyNote, ZoomIn } from 'lucide-react';
import type {
  PdfAnnotation,
  ReaderPaperMode,
  TopicSection,
} from '../../types/vade';
import type { InDocPageMatch } from '../../lib/inDocSearch';
import type { BionicReadingConfig, PacerWordTokenLike } from '../../lib/bionicReading';
import {
  extractReflowPageWordTokens,
  extractTextForPositionedRects,
  type PositionedPageInput,
  type ReflowBlock,
  type ReflowPdfRect,
  type ReflowTableData,
} from '../../lib/pdfReflowEngine';
import type { ActiveReflowLightboxMedia } from './ReaderMediaLightbox';
import { ReaderTopicDivider } from './ReaderTopicDivider';
import {
  adaptTextbookAccentColor,
  countQueryMatchesInText,
  renderAnnotatedRuns,
  renderFormattedCaptionLabel,
  splitRunsAtCharOffset,
  trimTrailingHyphenFromRuns,
  type ReflowPageWordTracker,
  type ReflowSearchTracker,
} from './reflowRenderHelpers';

const EMPTY_REFLOW_WORDS: ReadonlyArray<PacerWordTokenLike> = [];

export interface ReflowPageEntry {
  pageNumber: number;
  blocks: ReflowBlock[];
  hasScannedFallback: boolean;
  positioned?: PositionedPageInput;
  embeddedAnnotations?: PdfAnnotation[];
  hydratingVisuals?: boolean;
  loading?: boolean;
  error?: string;
}

export interface OutgoingCrossPageStitch {
  nextPageNumber: number;
  headBlock: ReflowBlock;
  joinHyphenated: boolean;
  rawVadeAnnots: PdfAnnotation[];
  embeddedAnnotations: PdfAnnotation[];
  positioned?: PositionedPageInput;
  activeSearchMatch?: InDocPageMatch | null;
}

export interface OutgoingTableStitch {
  nextPageNumber: number;
  mergedTableData: ReflowTableData;
  continuedRowsCount: number;
}

export interface ReflowPageSectionProps {
  pageNumber: number;
  totalPages: number;
  entry: ReflowPageEntry | undefined;
  prevEndedMidSentence: boolean;
  skipFirstBlockId?: string;
  hideTopFolio?: boolean;
  outgoingStitch?: OutgoingCrossPageStitch | null;
  outgoingTableStitch?: OutgoingTableStitch | null;
  rawVadeAnnots: PdfAnnotation[];
  openingTopic: TopicSection | undefined;
  paperMode: ReaderPaperMode;
  mutedClass: string;
  isEinkLight: boolean;
  isEinkDark: boolean;
  isNight: boolean;
  bionicReading?: BionicReadingConfig;
  pacerEnabled: boolean;
  searchQuery?: string;
  activeSearchMatch?: InDocPageMatch | null;
  onSelectAnnotation?: (ann: PdfAnnotation, options?: { autoEditNote?: boolean }) => void;
  onOpenLightbox: (media: ActiveReflowLightboxMedia) => void;
  onSendCropToStudyNote?: (crop: {
    imageUrl: string;
    pageNumber: number;
    caption?: string;
    kind: 'figure' | 'table';
    pdfRect?: ReflowPdfRect;
  }) => void;
  onCreateOcclusionFromCrop?: (crop: {
    imageUrl: string;
    pageNumber: number;
    caption?: string;
    kind: 'figure' | 'table';
    pdfRect?: ReflowPdfRect;
  }) => void;
  onRegisterNode: (pageNumber: number, el: HTMLElement | null) => void;
  onPageWordsComputed: (
    pageNumber: number,
    words: ReadonlyArray<{ text: string }>,
    isLoaded: boolean
  ) => void;
}

export const ReflowPageSection: React.FC<ReflowPageSectionProps> = React.memo(
  ({
    pageNumber: p,
    totalPages,
    entry,
    prevEndedMidSentence,
    skipFirstBlockId,
    hideTopFolio = false,
    outgoingStitch = null,
    outgoingTableStitch = null,
    rawVadeAnnots,
    openingTopic,
    paperMode,
    mutedClass,
    isEinkLight,
    isEinkDark,
    isNight,
    bionicReading,
    pacerEnabled,
    searchQuery,
    activeSearchMatch,
    onSelectAnnotation,
    onOpenLightbox,
    onSendCropToStudyNote,
    onCreateOcclusionFromCrop,
    onRegisterNode,
    onPageWordsComputed,
  }) => {
    const renderedContent = useMemo(() => {
      if (!entry || entry.error || entry.blocks.length === 0) {
        return { nodes: null, words: EMPTY_REFLOW_WORDS };
      }

      const hydrateAnnots = (
        positioned: PositionedPageInput | undefined,
        embedded: PdfAnnotation[] | undefined,
        rawVade: PdfAnnotation[]
      ): PdfAnnotation[] => {
        const hydrated = positioned
          ? rawVade.map((ann) => {
              if (ann.selectedText?.trim() || ann.rects.length === 0) return ann;
              const text = extractTextForPositionedRects(positioned, ann.rects);
              return text ? { ...ann, selectedText: text } : ann;
            })
          : rawVade;
        return [...(embedded ?? []), ...hydrated];
      };

      const pageAnnotations = hydrateAnnots(
        entry.positioned,
        entry.embeddedAnnotations,
        rawVadeAnnots
      );
      const wordTracker: ReflowPageWordTracker | undefined = pacerEnabled
        ? { pageNumber: p, words: [] }
        : undefined;

      const trimmedQuery = searchQuery?.trim() ?? '';
      const searchTracker: ReflowSearchTracker | undefined =
        trimmedQuery.length >= 2
          ? {
              query: trimmedQuery,
              activeMatchIndex:
                activeSearchMatch && activeSearchMatch.pageNumber === p
                  ? activeSearchMatch.matchIndexInPage
                  : null,
              seenCount: 0,
              isNight,
              isEinkDark,
              isEinkLight,
            }
          : undefined;

      const pageHeight = entry.positioned?.pageHeight;
      const skippingHead =
        Boolean(skipFirstBlockId) && entry.blocks[0]?.id === skipFirstBlockId;
      if (skippingHead) {
        if (wordTracker) {
          const skippedWords = extractReflowPageWordTokens([entry.blocks[0]]);
          for (const w of skippedWords) {
            wordTracker.words.push(w);
          }
        }
        if (searchTracker) {
          searchTracker.seenCount += countQueryMatchesInText(
            entry.blocks[0].text,
            searchTracker.query
          );
        }
      }

      const visibleBlocks = skippingHead ? entry.blocks.slice(1) : entry.blocks;
      const stitchTailId = outgoingStitch?.headBlock ? entry.blocks[entry.blocks.length - 1]?.id : undefined;

      const actionChipClass = isEinkDark
        ? 'relative before:content-[\'\'] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[28px] px-2.5 py-0.5 rounded-md border border-white text-white hover:bg-white hover:text-black inline-flex items-center gap-1 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors'
        : isEinkLight
        ? 'relative before:content-[\'\'] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[28px] px-2.5 py-0.5 rounded-md border border-black text-black hover:bg-black hover:text-white inline-flex items-center gap-1 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors'
        : isNight
        ? 'relative before:content-[\'\'] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[28px] px-2.5 py-0.5 rounded-md border border-[#2B3540] text-slate-200 hover:bg-[#222B36] inline-flex items-center gap-1 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors'
        : 'relative before:content-[\'\'] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[28px] px-2.5 py-0.5 rounded-md border border-slate-200 text-slate-700 hover:bg-slate-100 inline-flex items-center gap-1 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors';

      const renderSingleBlock = (
        block: ReflowBlock,
        prevBlockKind?: ReflowBlock['kind'],
        insideGroupCallout = false
      ): React.ReactNode => {
        const afterHeading = prevBlockKind === 'heading';

        if (block.kind === 'heading') {
          const accent = adaptTextbookAccentColor(block.accentColor, paperMode);
          const fontStyle: React.CSSProperties = {
            ...(block.isSansHeading ? { fontFamily: 'var(--font-sans)' } : undefined),
            ...(accent.text ? { color: accent.text } : undefined),
          };

          if (block.headingStyle === 'banner') {
            const bannerClass = isEinkDark
              ? 'border-s-4 border-white bg-white/10 text-white'
              : isEinkLight
              ? 'border-s-4 border-black bg-black/5 text-black'
              : isNight
              ? 'border-s-4 border-[var(--vade-pacer-night-accent,#4DA897)] bg-[#1A242E]'
              : 'border-s-4 border-[var(--vade-pacer-paper-accent,#1E4D45)] bg-[#EEF3F1]';
            const bannerInlineStyle: React.CSSProperties = {
              ...(block.isSansHeading ? { fontFamily: 'var(--font-sans)' } : undefined),
              ...(accent.bannerBg ? { backgroundColor: accent.bannerBg } : undefined),
              ...(accent.bannerBorder ? { borderLeftColor: accent.bannerBorder } : undefined),
              ...(accent.text ? { color: accent.text } : undefined),
            };
            return (
              <h3
                key={block.id}
                dir={block.dir ?? 'auto'}
                data-reflow-block-id={block.id}
                data-reflow-block-text={block.text}
                style={bannerInlineStyle}
                className={`mt-5 mb-1.5 px-3 py-1.5 rounded-e-lg text-[1.05em] font-bold leading-snug tracking-tight break-words text-start ${bannerClass}`}
              >
                {renderAnnotatedRuns(
                  block.runs,
                  block.text,
                  pageAnnotations,
                  paperMode,
                  onSelectAnnotation,
                  bionicReading,
                  pacerEnabled,
                  wordTracker,
                  searchTracker,
                  {
                    blockYFraction: block.yFraction,
                    pageHeight,
                    suppressInlineColor: true,
                    blockId: block.id,
                    blockKind: block.kind,
                    calloutGroupId: block.calloutGroupId,
                  }
                )}
              </h3>
            );
          }

          const cls =
            block.headingLevel === 1
              ? `text-[1.46em] font-bold leading-snug mt-6 mb-1.5 pb-1.5 tracking-tight break-words border-b ${
                  isEinkDark
                    ? 'border-white/30'
                    : isEinkLight
                    ? 'border-black/25'
                    : isNight
                    ? 'border-[#2B3540]'
                    : 'border-slate-200/90'
                }`
              : block.headingLevel === 2
              ? 'text-[1.22em] font-bold leading-snug mt-5 mb-1 tracking-tight break-words'
              : block.headingStyle === 'kicker'
              ? 'text-[0.88em] font-bold uppercase tracking-[0.06em] leading-snug mt-4 mb-0.5 break-words'
              : 'text-[1.04em] font-bold leading-snug mt-4 mb-0.5 break-words';

          return (
            <h3
              key={block.id}
              dir={block.dir ?? 'auto'}
              data-reflow-block-id={block.id}
              data-reflow-block-text={block.text}
              style={fontStyle}
              className={`${cls} text-start`}
            >
              {renderAnnotatedRuns(
                block.runs,
                block.text,
                pageAnnotations,
                paperMode,
                onSelectAnnotation,
                bionicReading,
                pacerEnabled,
                wordTracker,
                searchTracker,
                {
                  blockYFraction: block.yFraction,
                  pageHeight,
                  blockId: block.id,
                  blockKind: block.kind,
                  calloutGroupId: block.calloutGroupId,
                }
              )}
            </h3>
          );
        }

        if (block.kind === 'list-item') {
          const level = block.listLevel ?? 0;
          const levelIndentClass =
            level >= 2 ? 'ms-8 sm:ms-10' : level === 1 ? 'ms-4 sm:ms-5' : '';
          const topGap = afterHeading
            ? 'mt-1.5'
            : prevBlockKind === 'list-item'
            ? level > 0
              ? 'mt-1'
              : 'mt-1.5'
            : 'mt-2.5';

          if (block.keyValueLabel) {
            const colonIdx = block.text.indexOf(':', block.keyValueLabel.length);
            const splitCharIdx =
              colonIdx !== -1 && colonIdx <= block.keyValueLabel.length + 2
                ? colonIdx + 1
                : block.keyValueLabel.length;
            const { leftRuns, rightRuns, leftText, rightText } = splitRunsAtCharOffset(
              block.runs,
              block.text,
              splitCharIdx
            );
            const kvRowClass = isEinkDark
              ? 'border border-white/35 bg-black'
              : isEinkLight
              ? 'border border-black/25 bg-white'
              : isNight
              ? 'border border-[#27313D] bg-[#161D25]'
              : 'border border-slate-200/80 bg-white/85';
            const kvLabelToneClass = isEinkDark
              ? 'text-white'
              : isEinkLight
              ? 'text-black'
              : isNight
              ? 'text-[var(--vade-pacer-night-accent,#5EEAD4)]'
              : 'text-[var(--vade-pacer-paper-accent,#1E4D45)]';

            return (
              <div
                key={block.id}
                dir={block.dir ?? 'auto'}
                data-reflow-block-id={block.id}
                data-reflow-block-text={block.text}
                data-list-level={level}
                data-reflow-kv-row="true"
                className={`${levelIndentClass} ${topGap} flex flex-col sm:flex-row sm:items-baseline gap-0.5 sm:gap-2.5 rounded-lg px-2.5 py-1.5 ${kvRowClass} break-words text-start`}
              >
                <span
                  className={`shrink-0 sm:min-w-[6.25rem] text-[0.91em] font-semibold tracking-tight ${kvLabelToneClass}`}
                >
                  {renderAnnotatedRuns(
                    leftRuns,
                    leftText,
                    pageAnnotations,
                    paperMode,
                    onSelectAnnotation,
                    bionicReading,
                    pacerEnabled,
                    wordTracker,
                    searchTracker,
                    {
                      blockYFraction: block.yFraction,
                      pageHeight,
                      blockId: block.id,
                      blockKind: block.kind,
                      calloutGroupId: block.calloutGroupId,
                    }
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  {renderAnnotatedRuns(
                    rightRuns,
                    rightText,
                    pageAnnotations,
                    paperMode,
                    onSelectAnnotation,
                    bionicReading,
                    pacerEnabled,
                    wordTracker,
                    searchTracker,
                    {
                      blockYFraction: block.yFraction,
                      pageHeight,
                      blockId: block.id,
                      blockKind: block.kind,
                      calloutGroupId: block.calloutGroupId,
                    }
                  )}
                </span>
              </div>
            );
          }

          const isNumbered = Boolean(block.listMarker && /^[\dA-Za-z(]/.test(block.listMarker));
          const hangClass = isNumbered ? 'ps-6 -indent-5' : 'ps-5 -indent-3.5';
          return (
            <div
              key={block.id}
              dir={block.dir ?? 'auto'}
              data-reflow-block-id={block.id}
              data-reflow-block-text={block.text}
              data-list-level={level}
              className={`${levelIndentClass} ${hangClass} ${topGap} break-words text-start`}
            >
              {renderAnnotatedRuns(
                block.runs,
                block.text,
                pageAnnotations,
                paperMode,
                onSelectAnnotation,
                bionicReading,
                pacerEnabled,
                wordTracker,
                searchTracker,
                {
                  blockYFraction: block.yFraction,
                  pageHeight,
                  blockId: block.id,
                  blockKind: block.kind,
                  calloutGroupId: block.calloutGroupId,
                }
              )}
            </div>
          );
        }

        if (block.kind === 'callout' && !insideGroupCallout) {
          return (
            <aside
              key={block.id}
              dir={block.dir ?? 'auto'}
              data-reflow-block-id={block.id}
              data-reflow-block-text={block.text}
              className={`mt-4 mb-1 rounded-xl border p-3.5 text-[0.94em] break-words text-start ${
                isEinkDark
                  ? 'border-white bg-black'
                  : isEinkLight
                  ? 'border-black bg-white'
                  : isNight
                  ? 'border-[#334150] bg-[#182029]'
                  : 'vade-reflow-callout-paper'
              }`}
            >
              {renderAnnotatedRuns(
                block.runs,
                block.text,
                pageAnnotations,
                paperMode,
                onSelectAnnotation,
                bionicReading,
                pacerEnabled,
                wordTracker,
                searchTracker,
                {
                  blockYFraction: block.yFraction,
                  pageHeight,
                  blockId: block.id,
                  blockKind: block.kind,
                  calloutGroupId: block.calloutGroupId,
                }
              )}
            </aside>
          );
        }

        if (block.kind === 'table' && block.tableData) {
          const isStitchedTable = Boolean(
            outgoingTableStitch && bIdx === visibleBlocks.length - 1
          );
          const tableData =
            isStitchedTable && outgoingTableStitch
              ? outgoingTableStitch.mergedTableData
              : block.tableData;
          const fig = block.figure;
          const tableLabel = tableData.caption || `Table · Page ${p}`;
          const containerFrameClass = isEinkDark
            ? 'border-white bg-black'
            : isEinkLight
            ? 'border-black bg-white'
            : isNight
            ? 'border-[#2B3540] bg-[#161C23]'
            : 'border-slate-200 bg-white';
          const headerRowClass = isEinkDark
            ? 'bg-white/15 text-white border-b border-white'
            : isEinkLight
            ? 'bg-black/10 text-black border-b border-black'
            : isNight
            ? 'bg-[#1D252F] text-slate-100 border-b border-[#2E3A47]'
            : 'bg-slate-100/90 text-slate-900 border-b border-slate-200';
          const zebraRowClass = isEinkDark
            ? 'border-b border-white/25 odd:bg-black even:bg-white/[0.04]'
            : isEinkLight
            ? 'border-b border-black/20 odd:bg-white even:bg-black/[0.03]'
            : isNight
            ? 'border-b border-[#232C36] odd:bg-[#161C23] even:bg-[#1A212A]'
            : 'border-b border-slate-100 odd:bg-white even:bg-slate-50/70';

          return (
            <div
              key={block.id}
              role="region"
              aria-label={tableLabel}
              data-reflow-block-id={block.id}
              data-reflow-block-text={block.text}
              data-reflow-native-table="true"
              data-testid={`reflow-table-${block.id}`}
              data-visual-kind="table"
              className={`my-4 rounded-xl border overflow-hidden ${containerFrameClass}`}
            >
              {tableData.caption && (
                <div
                  data-reflow-table-chrome="true"
                  className={`px-3 py-2 border-b text-xs leading-snug break-words ${
                    isEinkDark
                      ? 'border-white/35 text-white'
                      : isEinkLight
                      ? 'border-black/25 text-black'
                      : isNight
                      ? 'border-[#252E38] text-slate-200'
                      : 'border-slate-200/80 text-slate-700'
                  }`}
                >
                  {renderFormattedCaptionLabel(tableData.caption)}
                </div>
              )}

              <div className="w-full overflow-x-auto overscroll-x-contain">
                <table
                  dir={tableData.dir ?? 'auto'}
                  className="w-full border-collapse text-[0.88em] leading-snug text-start"
                >
                  {tableData.hasHeaderRow &&
                    ((tableData.headerRows && tableData.headerRows.length > 0)
                      ? tableData.headerRows
                      : tableData.headers.length > 0
                      ? [tableData.headers]
                      : []
                    ).length > 0 && (
                      <thead>
                        {(tableData.headerRows && tableData.headerRows.length > 0
                          ? tableData.headerRows
                          : [tableData.headers]
                        ).map((hRow, hrIdx) => (
                          <tr key={hrIdx} className={headerRowClass}>
                            {hRow.map((hCell, cIdx) => (
                              <th
                                key={cIdx}
                                dir={hCell.dir ?? tableData.dir ?? 'auto'}
                                scope={hCell.colSpan && hCell.colSpan > 1 ? 'colgroup' : 'col'}
                                colSpan={hCell.colSpan}
                                rowSpan={hCell.rowSpan}
                                className={`px-3 py-2 font-semibold align-bottom break-words border-e last:border-e-0 border-current/15 ${
                                  hCell.align === 'center'
                                    ? 'text-center'
                                    : hCell.align === 'right'
                                    ? 'text-end font-mono-num'
                                    : 'text-start'
                                }`}
                              >
                                {renderAnnotatedRuns(
                                  hCell.runs,
                                  hCell.text,
                                  pageAnnotations,
                                  paperMode,
                                  onSelectAnnotation,
                                  bionicReading,
                                  pacerEnabled,
                                  wordTracker,
                                  searchTracker,
                                  {
                                    blockYFraction: block.yFraction,
                                    pageHeight,
                                    blockId: block.id,
                                    blockKind: block.kind,
                                    visualLabel: tableData.caption || undefined,
                                  }
                                )}
                              </th>
                            ))}
                          </tr>
                        ))}
                      </thead>
                    )}
                  <tbody>
                    {tableData.rows.map((row, rIdx) => (
                      <tr key={rIdx} className={`${zebraRowClass} last:border-b-0`}>
                        {row.map((cell, cIdx) => (
                          <td
                            key={cIdx}
                            dir={cell.dir ?? tableData.dir ?? 'auto'}
                            colSpan={cell.colSpan}
                            rowSpan={cell.rowSpan}
                            className={`px-3 py-2 align-top break-words border-e last:border-e-0 border-current/10 ${
                              cell.align === 'center'
                                ? 'text-center font-semibold'
                                : cell.align === 'right'
                                ? 'text-end font-mono-num'
                                : 'text-start'
                            }`}
                          >
                            {renderAnnotatedRuns(
                              cell.runs,
                              cell.text,
                              pageAnnotations,
                              paperMode,
                              onSelectAnnotation,
                              bionicReading,
                              pacerEnabled,
                              wordTracker,
                              searchTracker,
                              {
                                blockYFraction: block.yFraction,
                                pageHeight,
                                blockId: block.id,
                                blockKind: block.kind,
                                visualLabel: tableData.caption || undefined,
                              }
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {fig && (
                <div
                  data-reflow-table-chrome="true"
                  className={`px-3 py-2 border-t flex flex-wrap items-center justify-between gap-2 text-xs ${
                    isEinkDark
                      ? 'border-white/30 text-white'
                      : isEinkLight
                      ? 'border-black/20 text-black'
                      : isNight
                      ? 'border-[#252E38] text-slate-300'
                      : 'border-slate-100 text-slate-600'
                  }`}
                >
                  <span className="text-[11px] opacity-70 font-mono-num">
                    {isStitchedTable && outgoingTableStitch
                      ? `Stitched table · pp. ${p}–${outgoingTableStitch.nextPageNumber}`
                      : `Reflowed table · p. ${p}`}
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {fig.dataUrl && onSendCropToStudyNote && (
                      <button
                        type="button"
                        data-testid={`reflow-crop-note-${block.id}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onSendCropToStudyNote({
                            imageUrl: fig.dataUrl,
                            pageNumber: p,
                            caption: tableLabel,
                            kind: 'table',
                            pdfRect: fig.pdfRect,
                          });
                        }}
                        className={actionChipClass}
                      >
                        <NotebookPen className="w-3 h-3 shrink-0" aria-hidden="true" />
                        <span>To Note</span>
                      </button>
                    )}
                    {fig.dataUrl && onCreateOcclusionFromCrop && (
                      <button
                        type="button"
                        data-testid={`reflow-crop-occlusion-${block.id}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onCreateOcclusionFromCrop({
                            imageUrl: fig.dataUrl,
                            pageNumber: p,
                            caption: tableLabel,
                            kind: 'table',
                            pdfRect: fig.pdfRect,
                          });
                        }}
                        className={actionChipClass}
                      >
                        <Layers className="w-3 h-3 shrink-0" aria-hidden="true" />
                        <span>Occlusion</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenLightbox({
                          mode: 'crop',
                          pageNumber: p,
                          totalPages,
                          kind: 'table',
                          title: tableLabel,
                          caption: fig.caption,
                          previewUrl: fig.dataUrl || undefined,
                          pdfRect: fig.pdfRect,
                        });
                      }}
                      className={actionChipClass}
                    >
                      <ZoomIn className="w-3 h-3 shrink-0" aria-hidden="true" />
                      <span>Original</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        }

        if ((block.kind === 'figure' || block.kind === 'table') && block.figure) {
          const fig = block.figure;
          const isTable = block.kind === 'table';
          const isEquation = Boolean(fig.isEquation && !isTable);
          const visualLabel =
            fig.caption ||
            (isEquation
              ? `Equation · Page ${p}`
              : isTable
              ? `Table · Page ${p}`
              : `Figure · Page ${p}`);
          const applyNightInvert = isNight && !fig.hasRasterPhoto;
          const pdfFigWidthPt = fig.pdfRect ? fig.pdfRect.x2 - fig.pdfRect.x1 : fig.width;
          const isCompactInsetPhoto =
            Boolean(fig.hasRasterPhoto) &&
            !isTable &&
            !isEquation &&
            pdfFigWidthPt > 0 &&
            pdfFigWidthPt < 190 &&
            fig.width < 340;

          return (
            <figure
              key={block.id}
              data-reflow-block-id={block.id}
              data-testid={`reflow-visual-${block.id}`}
              data-visual-kind={isEquation ? 'equation' : block.kind}
              className={`my-4 rounded-xl border overflow-hidden transition-colors ${
                isEquation ? 'mx-auto max-w-[min(100%,34rem)]' : ''
              } ${
                isEinkDark
                  ? 'border-white bg-black'
                  : isEinkLight
                  ? 'border-black bg-white'
                  : isNight
                  ? 'border-[#2B3540] bg-[#171D24] hover:border-[var(--vade-pacer-night-accent,#4DA897)]/60'
                  : 'border-slate-200 bg-white hover:border-[var(--vade-pacer-paper-accent,#1E4D45)]/45'
              }`}
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenLightbox({
                    mode: 'crop',
                    pageNumber: p,
                    totalPages,
                    kind: isTable ? 'table' : 'figure',
                    title: visualLabel,
                    caption: fig.caption,
                    previewUrl: fig.dataUrl,
                    pdfRect: fig.pdfRect,
                  });
                }}
                aria-label={`Inspect ${visualLabel} in zoomable lightbox`}
                className={`group block w-full text-start ${
                  isEquation ? 'px-3 py-2.5' : 'p-2.5 sm:p-3'
                } focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--vade-accent-text)]`}
              >
                <img
                  src={fig.dataUrl}
                  alt={visualLabel}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  style={
                    isCompactInsetPhoto
                      ? { maxWidth: 'min(100%, 200px)', maxHeight: '240px', width: 'auto' }
                      : undefined
                  }
                  className={`mx-auto max-w-full h-auto rounded-lg block ${
                    isEquation
                      ? 'max-h-[180px] object-contain'
                      : isCompactInsetPhoto
                      ? 'object-contain'
                      : ''
                  } ${
                    isEinkDark
                      ? 'vade-pdf-eink-dark-paper'
                      : isEinkLight
                      ? 'vade-pdf-eink-paper'
                      : applyNightInvert
                      ? 'vade-pdf-night-paper'
                      : ''
                  }`}
                />
              </button>
              <figcaption
                className={`px-3 py-2 border-t flex flex-wrap items-center justify-between gap-2 text-xs ${
                  isEinkDark
                    ? 'border-white/30 text-white'
                    : isEinkLight
                    ? 'border-black/20 text-black'
                    : isNight
                    ? 'border-[#252E38] text-slate-300'
                    : 'border-slate-100 text-slate-600'
                }`}
              >
                <span className="min-w-0 flex-1 break-words leading-snug">
                  {pacerEnabled && (isTable || Boolean(fig.caption?.trim()))
                    ? renderAnnotatedRuns(
                        undefined,
                        isTable ? fig.caption || block.text || visualLabel : fig.caption || '',
                        [],
                        paperMode,
                        undefined,
                        bionicReading,
                        pacerEnabled,
                        wordTracker,
                        searchTracker,
                        {
                          blockYFraction: block.yFraction,
                          pageHeight,
                          blockId: block.id,
                          blockKind: block.kind,
                          visualLabel: (isTable ? fig.caption || block.text || visualLabel : fig.caption) || undefined,
                        }
                      )
                    : renderFormattedCaptionLabel(visualLabel)}
                </span>
                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  {onSendCropToStudyNote && (
                    <button
                      type="button"
                      data-testid={`reflow-crop-note-${block.id}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSendCropToStudyNote({
                          imageUrl: fig.dataUrl,
                          pageNumber: p,
                          caption: visualLabel,
                          kind: isTable ? 'table' : 'figure',
                          pdfRect: fig.pdfRect,
                        });
                      }}
                      className={actionChipClass}
                    >
                      <NotebookPen className="w-3 h-3 shrink-0" aria-hidden="true" />
                      <span>To Note</span>
                    </button>
                  )}
                  {onCreateOcclusionFromCrop && (
                    <button
                      type="button"
                      data-testid={`reflow-crop-occlusion-${block.id}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onCreateOcclusionFromCrop({
                          imageUrl: fig.dataUrl,
                          pageNumber: p,
                          caption: visualLabel,
                          kind: isTable ? 'table' : 'figure',
                          pdfRect: fig.pdfRect,
                        });
                      }}
                      className={actionChipClass}
                    >
                      <Layers className="w-3 h-3 shrink-0" aria-hidden="true" />
                      <span>Occlusion</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenLightbox({
                        mode: 'crop',
                        pageNumber: p,
                        totalPages,
                        kind: isTable ? 'table' : 'figure',
                        title: visualLabel,
                        caption: fig.caption,
                        previewUrl: fig.dataUrl,
                        pdfRect: fig.pdfRect,
                      });
                    }}
                    className={actionChipClass}
                  >
                    <ZoomIn className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span>Zoom</span>
                  </button>
                </div>
              </figcaption>
            </figure>
          );
        }

        const pGap = insideGroupCallout
          ? 'mt-2'
          : afterHeading
          ? 'mt-1.5'
          : block.startsMidSentence
          ? 'mt-1'
          : 'mt-3';

        const isStitchedTail = Boolean(outgoingStitch && stitchTailId === block.id);
        const tailDisplay =
          isStitchedTail && outgoingStitch?.joinHyphenated
            ? trimTrailingHyphenFromRuns(block.runs, block.text)
            : { runs: block.runs, text: block.text };

        let stitchedHeadNode: React.ReactNode = null;
        if (isStitchedTail && outgoingStitch) {
          const nextP = outgoingStitch.nextPageNumber;
          const nextHead = outgoingStitch.headBlock;
          const nextPageAnnots = hydrateAnnots(
            outgoingStitch.positioned,
            outgoingStitch.embeddedAnnotations,
            outgoingStitch.rawVadeAnnots
          );
          const nextWordTracker: ReflowPageWordTracker | undefined = pacerEnabled
            ? { pageNumber: nextP, words: [] }
            : undefined;
          const nextSearchTracker: ReflowSearchTracker | undefined =
            trimmedQuery.length >= 2
              ? {
                  query: trimmedQuery,
                  activeMatchIndex:
                    outgoingStitch.activeSearchMatch &&
                    outgoingStitch.activeSearchMatch.pageNumber === nextP
                      ? outgoingStitch.activeSearchMatch.matchIndexInPage
                      : null,
                  seenCount: 0,
                  isNight,
                  isEinkDark,
                  isEinkLight,
                }
              : undefined;

          stitchedHeadNode = (
            <>
              {!outgoingStitch.joinHyphenated && ' '}
              <button
                type="button"
                data-reflow-folio="true"
                data-testid={`reflow-peek-page-${nextP}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenLightbox({
                    mode: 'full-page',
                    pageNumber: nextP,
                    totalPages,
                    kind: 'page',
                    title: `Original Page ${nextP}`,
                  });
                }}
                title={`Peek original PDF page ${nextP}`}
                aria-label={`Peek original PDF page ${nextP}`}
                className="inline mx-1 px-1 py-0 rounded text-[10px] font-mono-num opacity-45 hover:opacity-95 hover:bg-current/10 select-none align-baseline transition-opacity"
              >
                ·p.{nextP}
              </button>
              <span
                data-reflow-page={nextP}
                data-reflow-block-id={nextHead.id}
                data-reflow-block-text={nextHead.text}
                data-reflow-stitched="true"
                data-reflow-join-hyphenated={outgoingStitch.joinHyphenated ? 'true' : undefined}
              >
                {renderAnnotatedRuns(
                  nextHead.runs,
                  nextHead.text,
                  nextPageAnnots,
                  paperMode,
                  onSelectAnnotation,
                  bionicReading,
                  pacerEnabled,
                  nextWordTracker,
                  nextSearchTracker,
                  {
                    blockYFraction: nextHead.yFraction,
                    pageHeight: outgoingStitch.positioned?.pageHeight,
                    blockId: nextHead.id,
                    blockKind: nextHead.kind,
                    calloutGroupId: nextHead.calloutGroupId,
                  }
                )}
              </span>
            </>
          );
        }

        return (
          <p
            key={block.id}
            dir={block.dir ?? 'auto'}
            data-reflow-block-id={block.id}
            data-reflow-block-text={block.text}
            className={`${pGap} break-words text-start ${block.dir === 'rtl' ? '' : 'hyphens-auto'}`}
          >
            {renderAnnotatedRuns(
              tailDisplay.runs,
              tailDisplay.text,
              pageAnnotations,
              paperMode,
              onSelectAnnotation,
              bionicReading,
              pacerEnabled,
              wordTracker,
              searchTracker,
              {
                blockYFraction: block.yFraction,
                pageHeight,
                blockId: block.id,
                blockKind: block.kind,
                calloutGroupId: block.calloutGroupId,
              }
            )}
            {stitchedHeadNode}
          </p>
        );
      };

      const nodes: React.ReactNode[] = [];
      let bIdx = 0;
      while (bIdx < visibleBlocks.length) {
        const blk = visibleBlocks[bIdx];
        if (blk.calloutGroupId) {
          const groupId = blk.calloutGroupId;
          const groupBlocks: ReflowBlock[] = [blk];
          let j = bIdx + 1;
          while (j < visibleBlocks.length && visibleBlocks[j].calloutGroupId === groupId) {
            groupBlocks.push(visibleBlocks[j]);
            j++;
          }
          const groupColor = adaptTextbookAccentColor(blk.calloutColor, paperMode);
          nodes.push(
            <aside
              key={groupId}
              data-reflow-block-id={blk.id}
              data-reflow-callout-group="true"
              style={
                groupColor.bannerBg || groupColor.bannerBorder
                  ? {
                      ...(groupColor.bannerBg ? { backgroundColor: groupColor.bannerBg } : undefined),
                      ...(groupColor.bannerBorder
                        ? { borderColor: groupColor.bannerBorder }
                        : undefined),
                    }
                  : undefined
              }
              className={`mt-4 mb-1 rounded-xl border p-3.5 text-[0.94em] break-words ${
                isEinkDark
                  ? 'border-white bg-black'
                  : isEinkLight
                  ? 'border-black bg-white'
                  : isNight
                  ? 'border-[#334150] bg-[#182029]'
                  : 'vade-reflow-callout-paper'
              }`}
            >
              {groupBlocks.map((gb, gIdx) =>
                renderSingleBlock(
                  gb,
                  gIdx > 0 ? groupBlocks[gIdx - 1].kind : undefined,
                  true
                )
              )}
            </aside>
          );
          bIdx = j;
        } else {
          const prevKind = bIdx > 0 ? visibleBlocks[bIdx - 1].kind : undefined;
          nodes.push(renderSingleBlock(blk, prevKind, false));
          bIdx++;
        }
      }

      const fullWords =
        wordTracker && !skippingHead
          ? wordTracker.words
          : pacerEnabled
          ? extractReflowPageWordTokens(entry.blocks)
          : EMPTY_REFLOW_WORDS;

      return { nodes, words: fullWords };
    }, [
      entry,
      skipFirstBlockId,
      outgoingStitch,
      outgoingTableStitch,
      rawVadeAnnots,
      paperMode,
      bionicReading,
      pacerEnabled,
      searchQuery,
      activeSearchMatch,
      p,
      totalPages,
      isEinkDark,
      isEinkLight,
      isNight,
      onSelectAnnotation,
      onOpenLightbox,
      onSendCropToStudyNote,
      onCreateOcclusionFromCrop,
    ]);

    useEffect(() => {
      onPageWordsComputed(p, renderedContent.words, Boolean(entry && !entry.loading));
    }, [p, renderedContent.words, entry, onPageWordsComputed]);

    const firstBodyBlock = entry?.blocks.find(
      (b) => b.kind !== 'figure' && b.kind !== 'table'
    );
    const isSeamlessMidSentenceBreak =
      !openingTopic && prevEndedMidSentence && Boolean(firstBodyBlock?.startsMidSentence);

    const firstNoteAnnotation = useMemo(
      () => rawVadeAnnots.find((ann) => Boolean(ann.noteText?.trim())) ?? rawVadeAnnots[0] ?? null,
      [rawVadeAnnots]
    );
    const noteCount = useMemo(
      () => rawVadeAnnots.filter((ann) => Boolean(ann.noteText?.trim())).length,
      [rawVadeAnnots]
    );

    return (
      <section
        ref={(el) => onRegisterNode(p, el)}
        data-reflow-page={p}
        data-testid={`reflow-page-${p}`}
        className={`${
          hideTopFolio ? 'space-y-3 -mt-3' : isSeamlessMidSentenceBreak ? 'space-y-1.5' : 'space-y-3'
        } min-w-0 [content-visibility:auto] [contain-intrinsic-size:auto_640px]`}
      >
        {openingTopic && (
          <ReaderTopicDivider
            topic={openingTopic}
            paperMode={paperMode}
            variant="reflow"
            pageNumber={p}
          />
        )}
        {hideTopFolio ? null : isSeamlessMidSentenceBreak ? (
          <div
            data-reflow-folio="true"
            className="flex items-center justify-between gap-2 py-0.5 text-[10px] font-mono-num opacity-55"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="whitespace-nowrap">· p. {p} (continued)</span>
              {rawVadeAnnots.length > 0 && firstNoteAnnotation && onSelectAnnotation && (
                <button
                  type="button"
                  data-testid={`reflow-page-annot-parity-${p}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectAnnotation(firstNoteAnnotation, { autoEditNote: false });
                  }}
                  aria-label={`View ${rawVadeAnnots.length} annotation${rawVadeAnnots.length === 1 ? '' : 's'} on page ${p}`}
                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-current/10 transition-colors"
                >
                  <StickyNote className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span>{rawVadeAnnots.length}</span>
                </button>
              )}
            </div>
            <button
              type="button"
              data-testid={`reflow-peek-page-${p}`}
              onClick={(e) => {
                e.stopPropagation();
                onOpenLightbox({
                  mode: 'full-page',
                  pageNumber: p,
                  totalPages,
                  kind: 'page',
                  title: `Original Page ${p}`,
                });
              }}
              aria-label={`Peek original PDF page ${p}`}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded hover:bg-current/10 transition-colors"
            >
              <Eye className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span>Peek</span>
            </button>
          </div>
        ) : (
          <div
            data-reflow-folio="true"
            className={`flex items-center justify-between gap-3 pt-2 border-t ${mutedClass}`}
          >
            <div className="flex items-center gap-2 min-w-0 text-[11px] font-mono-num tracking-wide">
              <span className="whitespace-nowrap">
                Page {p} of {totalPages}
              </span>
              {entry?.hasScannedFallback && (
                <span className="truncate opacity-80">· Scanned page</span>
              )}
              {entry?.hydratingVisuals && (
                <span className="truncate opacity-60">· Formatting visuals…</span>
              )}
              {rawVadeAnnots.length > 0 && firstNoteAnnotation && onSelectAnnotation && (
                <button
                  type="button"
                  data-testid={`reflow-page-annot-parity-${p}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectAnnotation(firstNoteAnnotation, { autoEditNote: false });
                  }}
                  title={
                    noteCount > 0
                      ? `${rawVadeAnnots.length} highlights · ${noteCount} margin note${noteCount === 1 ? '' : 's'}`
                      : `${rawVadeAnnots.length} highlight${rawVadeAnnots.length === 1 ? '' : 's'} synced with Page View`
                  }
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-current/25 hover:bg-current/10 transition-colors whitespace-nowrap shrink-0"
                >
                  <StickyNote className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span>
                    {noteCount > 0
                      ? `${rawVadeAnnots.length} · ${noteCount} note${noteCount === 1 ? '' : 's'}`
                      : `${rawVadeAnnots.length}`}
                  </span>
                </button>
              )}
            </div>
            <button
              type="button"
              data-testid={`reflow-peek-page-${p}`}
              onClick={(e) => {
                e.stopPropagation();
                onOpenLightbox({
                  mode: 'full-page',
                  pageNumber: p,
                  totalPages,
                  kind: 'page',
                  title: `Original Page ${p}`,
                });
              }}
              aria-label={`Peek original PDF page ${p}`}
              className={`relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[34px] px-3 py-1 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--vade-accent-text)] ${
                isEinkDark
                  ? 'border-white text-white hover:bg-white hover:text-black'
                  : isEinkLight
                  ? 'border-black text-black hover:bg-black hover:text-white'
                  : isNight
                  ? 'border-[#2B3540] text-slate-300 hover:bg-[#1A212A] hover:text-white'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Peek Page</span>
            </button>
          </div>
        )}

        {!entry ? (
          <div className="flex items-center gap-2 py-8 text-xs opacity-70">
            <Loader2 className="w-4 h-4 animate-spin" />
            Extracting text for page {p}…
          </div>
        ) : entry.error ? (
          <div className="rounded-xl border border-current/25 p-4 text-xs opacity-80 break-words">
            Could not reflow page {p}: {entry.error}
          </div>
        ) : entry.blocks.length === 0 ? (
          entry.hydratingVisuals ? (
            <div className="flex items-center gap-2 py-8 text-xs opacity-70">
              <Loader2 className="w-4 h-4 animate-spin" />
              Rendering scanned page {p}…
            </div>
          ) : (
            <p className="text-xs italic opacity-65 py-4">
              No selectable text or figures detected on page {p}. Use Peek Page or switch back to Page View to inspect layout.
            </p>
          )
        ) : (
          <div className="min-w-0">{renderedContent.nodes}</div>
        )}
      </section>
    );
  }
);

ReflowPageSection.displayName = 'ReflowPageSection';
