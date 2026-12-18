import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import {
  AlignJustify,
  BookOpen,
  Check,
  ChevronLeft,
  Copy,
  Eye,
  GripHorizontal,
  Layers,
  Library,
  Loader2,
  Minus,
  NotebookPen,
  Plus,
  ScanText,
  Square,
  StickyNote,
  Type,
  Underline as UnderlineIcon,
  Volume2,
  X,
  ZoomIn,
} from 'lucide-react';
import type {
  HighlightColor,
  PdfAnnotation,
  PdfRect,
  ReaderPaperMode,
  TopicSection,
} from '../../types/vade';
import { buildTopicBreakIndex } from '../../lib/topicBreaks';
import { findTopicForPage } from '../../lib/topicEngine';
import {
  canStitchCrossPageParagraphs,
  canStitchCrossPageTables,
  extractReflowPageWordTokens,
  extractTextForPositionedRects,
  matchSelectedTextToPdfRects,
  type PositionedPageInput,
  type ReflowBlock,
  type ReflowInlineSpan,
  type ReflowPdfRect,
  type ReflowTableData,
} from '../../lib/pdfReflowEngine';
import {
  extractPdfPageReflowContent,
  extractPdfPageReflowTextContent,
} from '../../lib/pdfReaderEngine';
import type { InDocPageMatch } from '../../lib/inDocSearch';
import { isNativeAndroid } from '../../lib/nativeSafBridge';
import { copyTextWithFallback } from '../../lib/clipboard';
import { getEinkHighlightStyle } from '../../lib/displayTheme';
import { evaluateReaderTapZone } from '../../lib/pdfSwipe';
import { computeGrabOffsetY } from '../../lib/pdfWordSelection';
import {
  computeReflowHandleAnchors,
  extractReflowPageSlicesFromRange,
  findWordBoundsAtOffset,
  mergeReflowClientRects,
  normalizeReflowSelectedText,
  REFLOW_CARET_PROBE_OFFSETS,
  type ReflowHighlightRect,
  type ReflowPageSelectionSlice,
  type ReflowSelectionHandleAnchors,
} from '../../lib/reflowWordSelection';
import { HIGHLIGHT_STYLES, type ReaderTool } from './highlightPalette';
import {
  ReaderMediaLightbox,
  type ActiveReflowLightboxMedia,
} from './ReaderMediaLightbox';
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
import {
  resolveReadableWordRange,
  resolveSentenceWordRange,
  type BionicReadingConfig,
  type PacerWordTokenLike,
  type WordPacerConfig,
} from '../../lib/bionicReading';
import { createGlidingHighlightController } from '../../lib/glidingHighlightOverlay';
import type { WordHighlightStyle } from '../../lib/speechPreferences';
import { UnifiedMarkdownEditor } from '../noteEditor/UnifiedMarkdownEditor';
import { useKeyboardViewport } from '../../lib/keyboardViewport';
import { useFloatingWindowDrag } from '../../lib/floatingWindowDrag';
import type { PacerCursorStore } from '../../lib/pacerCursorStore';
import { getIndexedPageEntry } from '../../lib/vadeStorage';
import {
  buildBlocksFromIndexedText,
  recognizeScannedPdfPage,
} from '../../lib/scannedPageOcr';

const EMPTY_REFLOW_TOPICS: TopicSection[] = [];
const EMPTY_REFLOW_PAGE_ANNOTS: PdfAnnotation[] = [];
const EMPTY_REFLOW_WORDS: ReadonlyArray<PacerWordTokenLike> = [];

export interface ReflowAnnotationSegment {
  pageNumber: number;
  selectedText: string;
  rects: PdfRect[];
}

export interface ReflowCreateAnnotationInput {
  pageNumber: number;
  kind: 'highlight' | 'underline';
  color: HighlightColor;
  selectedText: string;
  rects: PdfRect[];
  noteText?: string;
  openNoteEditor?: boolean;
  segments?: ReflowAnnotationSegment[];
}

interface ReaderReflowViewProps {
  pdfDoc: PDFDocumentProxy;
  bookId: string;
  bookTitle?: string;
  totalPages: number;
  currentPage: number;
  paperMode: ReaderPaperMode;
  topics?: TopicSection[];
  annotations: PdfAnnotation[];
  tool: ReaderTool;
  highlightColor: HighlightColor;
  bionicReading?: BionicReadingConfig;
  wordPacer?: WordPacerConfig;
  wordHighlightStyle?: WordHighlightStyle;
  sentenceTrack?: boolean;
  spotlightActive?: boolean;
  pacerActivePage?: number | null;
  pacerActiveWordIndex?: number | null;
  pacerFocusNonce?: number;
  pacerCursorStore?: PacerCursorStore;
  chromeVisible?: boolean;
  searchQuery?: string;
  activeSearchMatch?: InDocPageMatch | null;
  onSelectHighlightColor: (color: HighlightColor) => void;
  onVisiblePageChange: (pageNumber: number) => void;
  onToggleChrome: () => void;
  onOpenPageInLayout?: (pageNumber: number) => void;
  onCreateAnnotationFromReflow?: (input: ReflowCreateAnnotationInput) => void;
  onSelectAnnotation?: (ann: PdfAnnotation, options?: { autoEditNote?: boolean }) => void;
  onCreateCardFromText?: (pageNumber: number, selectedText: string) => void;
  onSendToStudyNote?: (
    pageNumber: number,
    selectedText: string,
    rects: PdfRect[],
    draftNote?: string
  ) => void;
  onCompareAcrossBooks?: (selectedText: string) => void;
  onListenSelection?: (selectedText: string, pageNumber: number) => void;
  isSpeakingSelection?: boolean;
  onCopyPassage?: (text: string) => void;
  onSelectionActiveChange?: (active: boolean) => void;
  onTypographyChange?: (metrics: { fontSize: number; lineHeight: number }) => void;
  onPacerPageWordsChange?: (pageNumber: number, words: ReadonlyArray<PacerWordTokenLike>) => void;
  onPacerSelectWord?: (pageNumber: number, wordIndex: number) => void;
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
}

interface ReflowPageEntry {
  pageNumber: number;
  blocks: ReflowBlock[];
  hasScannedFallback: boolean;
  hasOcrText?: boolean;
  positioned?: PositionedPageInput;
  embeddedAnnotations?: PdfAnnotation[];
  hydratingVisuals?: boolean;
  loading?: boolean;
  error?: string;
}

type ReflowFontFamily = 'serif' | 'sans';
type ReflowLineSpacing = 'compact' | 'normal' | 'airy';

interface ReflowWordAnchor {
  node: Node;
  startOffset: number;
  endOffset: number;
  pageNumber: number;
  contextText?: string;
}

interface CustomReflowSelection {
  anchor: ReflowWordAnchor;
  focus: ReflowWordAnchor;
  pageNumber: number;
  text: string;
  contextText?: string;
  pageSegments?: ReflowPageSelectionSlice[];
  rects: ReflowHighlightRect[];
  handles: ReflowSelectionHandleAnchors;
  kind: 'highlight' | 'underline';
}

const REFLOW_FONT_SIZE_KEY = 'vade_reflow_font_size';
const REFLOW_FONT_FAMILY_KEY = 'vade_reflow_font_family';
const REFLOW_LINE_SPACING_KEY = 'vade_reflow_line_spacing';
const REFLOW_SEAMLESS_FLOW_KEY = 'vade_reflow_seamless_pages';
const MAX_CACHED_REFLOW_PAGES = 28;
const REFLOW_LONG_PRESS_MS = 320;
const REFLOW_LONG_PRESS_MOVE_SLOP_PX = 10;
const REFLOW_DOUBLE_TAP_MS = 320;
const REFLOW_DOUBLE_TAP_RADIUS_PX = 44;

interface OutgoingCrossPageStitch {
  kind: 'paragraph' | 'table';
  nextPageNumber: number;
  headBlock: ReflowBlock;
  joinHyphenated: boolean;
  mergedTableData?: ReflowTableData;
  rawVadeAnnots: PdfAnnotation[];
  embeddedAnnotations: PdfAnnotation[];
  positioned?: PositionedPageInput;
  activeSearchMatch?: InDocPageMatch | null;
}

interface ReflowPageSectionProps {
  pageNumber: number;
  totalPages: number;
  entry: ReflowPageEntry | undefined;
  prevEndedMidSentence: boolean;
  skipFirstBlockId?: string;
  hideTopFolio?: boolean;
  outgoingStitch?: OutgoingCrossPageStitch | null;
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
  ocrBusy?: boolean;
  ocrNotice?: string | null;
  onRunPageOcr?: (pageNumber: number) => void;
}

const ReflowPageSection: React.FC<ReflowPageSectionProps> = React.memo(
  ({
    pageNumber: p,
    totalPages,
    entry,
    prevEndedMidSentence,
    skipFirstBlockId,
    hideTopFolio = false,
    outgoingStitch = null,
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
    ocrBusy = false,
    ocrNotice = null,
    onRunPageOcr,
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
              ? 'border-l-4 border-white bg-white/10 text-white'
              : isEinkLight
              ? 'border-l-4 border-black bg-black/5 text-black'
              : isNight
              ? 'border-l-4 border-[var(--vade-pacer-night-accent,#4DA897)] bg-[#1A242E]'
              : 'border-l-4 border-[var(--vade-pacer-paper-accent,#1E4D45)] bg-[#EEF3F1]';
            const bannerInlineStyle: React.CSSProperties = {
              ...(block.isSansHeading ? { fontFamily: 'var(--font-sans)' } : undefined),
              ...(accent.bannerBg ? { backgroundColor: accent.bannerBg } : undefined),
              ...(accent.bannerBorder ? { borderLeftColor: accent.bannerBorder } : undefined),
              ...(accent.text ? { color: accent.text } : undefined),
            };
            return (
              <h3
                key={block.id}
                data-reflow-block-id={block.id}
                data-reflow-block-text={block.text}
                style={bannerInlineStyle}
                className={`mt-5 mb-1.5 px-3 py-1.5 rounded-r-lg text-[1.05em] font-bold leading-snug tracking-tight break-words ${bannerClass}`}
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
              data-reflow-block-id={block.id}
              data-reflow-block-text={block.text}
              style={fontStyle}
              className={cls}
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
            level >= 2 ? 'ml-8 sm:ml-10' : level === 1 ? 'ml-4 sm:ml-5' : '';
          const topGap = afterHeading
            ? 'mt-1.5'
            : prevBlockKind === 'list-item'
            ? level > 0
              ? 'mt-1'
              : 'mt-1.5'
            : 'mt-2.5';

          // Structured clinical handbook key-value dosing row (Dose:, SE:, CI:, Onset:, Duration:, etc.)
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
                data-reflow-block-id={block.id}
                data-reflow-block-text={block.text}
                data-list-level={level}
                data-reflow-kv-row="true"
                className={`${levelIndentClass} ${topGap} flex flex-col sm:flex-row sm:items-baseline gap-0.5 sm:gap-2.5 rounded-lg px-2.5 py-1.5 ${kvRowClass} break-words`}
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
          const hangClass = isNumbered ? 'pl-6 -indent-5' : 'pl-5 -indent-3.5';
          return (
            <div
              key={block.id}
              data-reflow-block-id={block.id}
              data-reflow-block-text={block.text}
              data-list-level={level}
              className={`${levelIndentClass} ${hangClass} ${topGap} break-words`}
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
              data-reflow-block-id={block.id}
              data-reflow-block-text={block.text}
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

        // Native Reflowable HTML Table (font scaling, 4-theme parity, text selection, search & Word Glow inside cells)
        if (block.kind === 'table' && block.tableData) {
          const isStitchedTableTail = Boolean(
            outgoingStitch?.kind === 'table' &&
              outgoingStitch.mergedTableData &&
              stitchTailId === block.id
          );
          const baseRowCount = block.tableData.rows.length;
          const tableData =
            isStitchedTableTail && outgoingStitch?.mergedTableData
              ? outgoingStitch.mergedTableData
              : block.tableData;
          const fig = block.figure;
          const tableLabel = tableData.caption || `Table · Page ${p}`;
          const nextTablePage = isStitchedTableTail ? outgoingStitch!.nextPageNumber : null;
          const nextTableAnnots = isStitchedTableTail && outgoingStitch
            ? hydrateAnnots(
                outgoingStitch.positioned,
                outgoingStitch.embeddedAnnotations,
                outgoingStitch.rawVadeAnnots
              )
            : EMPTY_REFLOW_PAGE_ANNOTS;
          const nextTableWordTracker: ReflowPageWordTracker | undefined =
            isStitchedTableTail && pacerEnabled && nextTablePage !== null
              ? { pageNumber: nextTablePage, words: [] }
              : undefined;
          const nextTableSearchTracker: ReflowSearchTracker | undefined =
            isStitchedTableTail && trimmedQuery.length >= 2 && outgoingStitch && nextTablePage !== null
              ? {
                  query: trimmedQuery,
                  activeMatchIndex:
                    outgoingStitch.activeSearchMatch &&
                    outgoingStitch.activeSearchMatch.pageNumber === nextTablePage
                      ? outgoingStitch.activeSearchMatch.matchIndexInPage
                      : null,
                  seenCount: 0,
                  isNight,
                  isEinkDark,
                  isEinkLight,
                }
              : undefined;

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
              data-reflow-stitched-table={isStitchedTableTail ? 'true' : undefined}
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
                <table className="w-full border-collapse text-[0.88em] leading-snug text-left">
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
                                scope={hCell.colSpan && hCell.colSpan > 1 ? 'colgroup' : 'col'}
                                colSpan={hCell.colSpan}
                                rowSpan={hCell.rowSpan}
                                className={`px-3 py-2 font-semibold align-bottom break-words border-r last:border-r-0 border-current/15 ${
                                  hCell.align === 'center'
                                    ? 'text-center'
                                    : hCell.align === 'right'
                                    ? 'text-right font-mono-num'
                                    : 'text-left'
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
                    {tableData.rows.map((row, rIdx) => {
                      const isContinuedRow = isStitchedTableTail && rIdx >= baseRowCount;
                      const showContDivider =
                        isStitchedTableTail &&
                        rIdx === baseRowCount &&
                        nextTablePage !== null;
                      const rowAnnots = isContinuedRow ? nextTableAnnots : pageAnnotations;
                      const rowWordTracker = isContinuedRow ? nextTableWordTracker : wordTracker;
                      const rowSearchTracker = isContinuedRow ? nextTableSearchTracker : searchTracker;
                      const rowPageHeight =
                        isContinuedRow && outgoingStitch?.positioned
                          ? outgoingStitch.positioned.pageHeight
                          : pageHeight;
                      const rowBlock =
                        isContinuedRow && outgoingStitch ? outgoingStitch.headBlock : block;

                      return (
                        <React.Fragment key={rIdx}>
                          {showContDivider && nextTablePage !== null && (
                            <tr
                              data-reflow-folio="true"
                              className={
                                isEinkDark
                                  ? 'border-y border-white/30 bg-white/[0.06] text-white'
                                  : isEinkLight
                                  ? 'border-y border-black/25 bg-black/[0.04] text-black'
                                  : isNight
                                  ? 'border-y border-[#2A3441] bg-[#19222C] text-slate-300'
                                  : 'border-y border-slate-200 bg-slate-50/90 text-slate-600'
                              }
                            >
                              <td
                                colSpan={tableData.columnCount}
                                className="px-3 py-1 text-[10.5px] font-mono-num"
                              >
                                <button
                                  type="button"
                                  data-reflow-folio="true"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onOpenLightbox({
                                      mode: 'full-page',
                                      pageNumber: nextTablePage,
                                      totalPages,
                                      kind: 'page',
                                      title: `Original Page ${nextTablePage}`,
                                    });
                                  }}
                                  className="underline decoration-dotted underline-offset-2 opacity-75 hover:opacity-100"
                                >
                                  Continued on p. {nextTablePage}
                                </button>
                              </td>
                            </tr>
                          )}
                          <tr
                            data-reflow-page={
                              isContinuedRow && nextTablePage !== null ? nextTablePage : undefined
                            }
                            data-reflow-stitched={isContinuedRow ? 'true' : undefined}
                            className={`${zebraRowClass} last:border-b-0`}
                          >
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                colSpan={cell.colSpan}
                                rowSpan={cell.rowSpan}
                                className={`px-3 py-2 align-top break-words border-r last:border-r-0 border-current/10 ${
                                  cell.align === 'center'
                                    ? 'text-center font-semibold'
                                    : cell.align === 'right'
                                    ? 'text-right font-mono-num'
                                    : 'text-left'
                                }`}
                              >
                                {renderAnnotatedRuns(
                                  cell.runs,
                                  cell.text,
                                  rowAnnots,
                                  paperMode,
                                  onSelectAnnotation,
                                  bionicReading,
                                  pacerEnabled,
                                  rowWordTracker,
                                  rowSearchTracker,
                                  {
                                    blockYFraction: rowBlock.yFraction,
                                    pageHeight: rowPageHeight,
                                    blockId: rowBlock.id,
                                    blockKind: rowBlock.kind,
                                    visualLabel: tableData.caption || undefined,
                                  }
                                )}
                              </td>
                            ))}
                          </tr>
                        </React.Fragment>
                      );
                    })}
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
                    {isStitchedTableTail && nextTablePage !== null
                      ? `Reflowed table · pp. ${p}–${nextTablePage}`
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
                className={`group block w-full text-left ${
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
                  {renderFormattedCaptionLabel(visualLabel)}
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

        const isStitchedTail = Boolean(
          outgoingStitch?.kind === 'paragraph' && stitchTailId === block.id
        );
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
            data-reflow-block-id={block.id}
            data-reflow-block-text={block.text}
            className={`${pGap} break-words hyphens-auto`}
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

      // Group consecutive blocks sharing the same shaded PDF box (calloutGroupId) into unified <aside> cards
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

      // When pacerEnabled, compute full-page token list matching entry.blocks so page indices always align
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

    return (
      <section
        ref={(el) => onRegisterNode(p, el)}
        data-reflow-page={p}
        data-testid={`reflow-page-${p}`}
        className={`${
          hideTopFolio ? 'space-y-3 -mt-3' : isSeamlessMidSentenceBreak ? 'space-y-1.5' : 'space-y-3'
        } min-w-0`}
      >
        {openingTopic && (
          <ReaderTopicDivider
            topic={openingTopic}
            paperMode={paperMode}
            variant="reflow"
            pageNumber={p}
          />
        )}
        {/* Subtle EPUB page folio divider (hidden when opening paragraph stitched seamlessly onto prev page) */}
        {hideTopFolio ? null : isSeamlessMidSentenceBreak ? (
          <div
            data-reflow-folio="true"
            className="flex items-center justify-between gap-2 py-0.5 text-[10px] font-mono-num opacity-55"
          >
            <span className="whitespace-nowrap">· p. {p} (continued)</span>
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
              {entry?.hasOcrText ? (
                <span className="truncate opacity-80">· OCR text</span>
              ) : (
                entry?.hasScannedFallback && (
                  <span className="truncate opacity-80">· Scanned page</span>
                )
              )}
              {entry?.hydratingVisuals && (
                <span className="truncate opacity-60">· Formatting visuals…</span>
              )}
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {onRunPageOcr &&
                entry &&
                !entry.hydratingVisuals &&
                (entry.hasScannedFallback || entry.blocks.length === 0) && (
                  <button
                    type="button"
                    disabled={ocrBusy}
                    data-testid={`reflow-ocr-page-${p}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onRunPageOcr(p);
                    }}
                    aria-label={`Run offline OCR on page ${p}`}
                    className={`relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[34px] px-2.5 py-1 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors disabled:opacity-50 ${
                      isEinkDark
                        ? 'border-white text-white hover:bg-white hover:text-black'
                        : isEinkLight
                        ? 'border-black text-black hover:bg-black hover:text-white'
                        : isNight
                        ? 'border-[#2B3540] text-slate-200 hover:bg-[#1A212A]'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {ocrBusy ? (
                      <Loader2 className="w-3.5 h-3.5 shrink-0 animate-spin" aria-hidden="true" />
                    ) : (
                      <ScanText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    )}
                    <span>{ocrBusy ? 'Scanning…' : 'Scan OCR'}</span>
                  </button>
                )}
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
          </div>
        )}

        {ocrNotice && (
          <div
            role="status"
            data-testid={`reflow-ocr-status-${p}`}
            className={`rounded-lg border px-3 py-2 text-xs break-words ${
              isEinkDark
                ? 'border-white text-white bg-black'
                : isEinkLight
                ? 'border-black text-black bg-white'
                : isNight
                ? 'border-[#2B3540] bg-[#161C23] text-slate-200'
                : 'border-[var(--vade-accent-border)] bg-[var(--vade-accent-soft)] text-[var(--vade-ink)]'
            }`}
          >
            {ocrNotice}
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
            <div className="rounded-xl border border-current/20 p-4 space-y-2.5 text-xs">
              <p className="opacity-80">
                No selectable text or figures detected on page {p}. Run on-device OCR to extract
                searchable text or inspect the original layout.
              </p>
              {onRunPageOcr && (
                <button
                  type="button"
                  disabled={ocrBusy}
                  data-testid={`reflow-ocr-page-${p}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onRunPageOcr(p);
                  }}
                  className="min-h-[38px] px-3 py-1.5 rounded-lg border border-current/30 font-semibold inline-flex items-center gap-1.5 hover:bg-current/10 disabled:opacity-50"
                >
                  {ocrBusy ? (
                    <Loader2 className="w-3.5 h-3.5 shrink-0 animate-spin" aria-hidden="true" />
                  ) : (
                    <ScanText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  )}
                  <span>{ocrBusy ? 'Scanning Page…' : 'Run Page OCR'}</span>
                </button>
              )}
            </div>
          )
        ) : (
          <div className="min-w-0">{renderedContent.nodes}</div>
        )}
      </section>
    );
  }
);

ReflowPageSection.displayName = 'ReflowPageSection';

/**
 * Responsive single-column EPUB-like Reading Mode (Text Reflow).
 * Dynamically extracts semantic paragraphs, headings, lists, callouts, and cropped
 * inline figures/tables from the active PDF window with full two-way annotation sync.
 */
export const ReaderReflowView: React.FC<ReaderReflowViewProps> = React.memo(({
  pdfDoc,
  bookId,
  bookTitle,
  totalPages,
  currentPage,
  paperMode,
  topics = EMPTY_REFLOW_TOPICS,
  annotations,
  tool,
  highlightColor,
  bionicReading,
  wordPacer,
  wordHighlightStyle = 'pill',
  sentenceTrack = true,
  spotlightActive = false,
  pacerActivePage = null,
  pacerActiveWordIndex = null,
  pacerFocusNonce = 0,
  pacerCursorStore,
  chromeVisible = true,
  searchQuery,
  activeSearchMatch = null,
  onSelectHighlightColor,
  onVisiblePageChange,
  onToggleChrome,
  onOpenPageInLayout,
  onCreateAnnotationFromReflow,
  onSelectAnnotation,
  onCreateCardFromText,
  onSendToStudyNote,
  onCompareAcrossBooks,
  onListenSelection,
  isSpeakingSelection = false,
  onCopyPassage,
  onSelectionActiveChange,
  onTypographyChange,
  onPacerPageWordsChange,
  onPacerSelectWord,
  onSendCropToStudyNote,
  onCreateOcclusionFromCrop,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const contentWrapperRef = useRef<HTMLDivElement>(null);
  const pageNodeRefs = useRef<Map<number, HTMLElement>>(new Map());
  const cacheRef = useRef<Map<number, ReflowPageEntry>>(new Map());
  const peekCacheRef = useRef<Map<number, string>>(new Map());
  const inflightRef = useRef<Set<number>>(new Set());
  const activeDocRef = useRef<PDFDocumentProxy>(pdfDoc);
  const lastProgrammaticPageRef = useRef<number>(currentPage);
  const selfReportedPagesRef = useRef<Set<number>>(new Set());
  const pendingScrollPageRef = useRef<number | null>(currentPage);
  const ignoreObserverUntilRef = useRef<number>(Date.now() + 450);
  const visibleRatiosRef = useRef<Map<number, number>>(new Map());
  const touchSelectionTimerRef = useRef<number | null>(null);
  const selectionChangeTimerRef = useRef<number | null>(null);
  const pageWordsMapRef = useRef<Map<number, ReadonlyArray<PacerWordTokenLike>>>(new Map());
  const lastReportedPageWordsRef = useRef<Map<number, string>>(new Map());
  const activeGlowNodesRef = useRef<HTMLElement[]>([]);
  const activeSpotlightNodesRef = useRef<HTMLElement[]>([]);
  const pacerActiveWordIndexRef = useRef<number | null>(pacerActiveWordIndex);
  pacerActiveWordIndexRef.current = pacerActiveWordIndex;
  const typographyAnchorRef = useRef<{ blockId: string; offsetTop: number } | null>(null);
  const prependAnchorRef = useRef<{ prevScrollHeight: number; prevScrollTop: number } | null>(null);

  // Native Android disables Chromium DOM selection in Reflow Mode to prevent dual-menu ActionMode conflicts
  const nativeAndroid = useMemo(() => isNativeAndroid(), []);

  // Custom word-snap selection state (teardrop handles + SVG highlight quads + 1-swipe Highlight/Underline)
  const [customSelection, setCustomSelection] = useState<CustomReflowSelection | null>(null);
  const customSelectionRef = useRef<CustomReflowSelection | null>(null);
  customSelectionRef.current = customSelection;
  const [isCustomDragging, setIsCustomDragging] = useState(false);
  const isCustomDraggingRef = useRef(false);
  const [activeReflowHandle, setActiveReflowHandle] = useState<'start' | 'end' | null>(null);
  const dragSessionCleanupRef = useRef<(() => void) | null>(null);
  const longPressTimerRef = useRef<number | null>(null);
  const longPressOriginRef = useRef<{
    pointerId: number;
    clientX: number;
    clientY: number;
  } | null>(null);
  const lastTapRef = useRef<{ x: number; y: number; at: number } | null>(null);
  const suppressNextClickUntilRef = useRef<number>(0);

  const [fontSize, setFontSize] = useState<number>(() => {
    try {
      const n = Number(localStorage.getItem(REFLOW_FONT_SIZE_KEY));
      return Number.isFinite(n) && n >= 14 && n <= 26 ? n : 17;
    } catch {
      return 17;
    }
  });
  const [fontFamily, setFontFamily] = useState<ReflowFontFamily>(() => {
    try {
      return localStorage.getItem(REFLOW_FONT_FAMILY_KEY) === 'sans' ? 'sans' : 'serif';
    } catch {
      return 'serif';
    }
  });
  const [lineSpacing, setLineSpacing] = useState<ReflowLineSpacing>(() => {
    try {
      const v = localStorage.getItem(REFLOW_LINE_SPACING_KEY);
      return v === 'compact' || v === 'airy' ? v : 'normal';
    } catch {
      return 'normal';
    }
  });
  const [seamlessFlow, setSeamlessFlow] = useState<boolean>(() => {
    try {
      const v = localStorage.getItem(REFLOW_SEAMLESS_FLOW_KEY);
      return v === 'false' ? false : true;
    } catch {
      return true;
    }
  });

  // Dynamic continuous window of pages rendered in the DOM (starts at currentPage to preserve exact reading position)
  const [windowRange, setWindowRange] = useState<{ start: number; end: number }>(() => ({
    start: Math.max(1, currentPage),
    end: Math.min(totalPages, currentPage + 3),
  }));
  const [cacheVersion, setCacheVersion] = useState(0);
  const [ocrBusyPage, setOcrBusyPage] = useState<number | null>(null);
  const [ocrNoticeByPage, setOcrNoticeByPage] = useState<Record<number, string>>({});
  const [selectionPrompt, setSelectionPrompt] = useState<{
    pageNumber: number;
    text: string;
    contextText?: string;
    pageSegments?: ReflowPageSelectionSlice[];
  } | null>(null);
  const reflowSelectionBarRef = useRef<HTMLDivElement>(null);
  const reflowNoteInputRef = useRef<HTMLTextAreaElement>(null);
  const [showReflowNoteComposer, setShowReflowNoteComposer] = useState(false);
  const [reflowNoteDraft, setReflowNoteDraft] = useState('');
  const {
    visualWidth,
    visualHeight,
    visualOffsetTop,
    safeAreaTop,
    bottomInset,
    isCompactLandscape,
    isKeyboardOpen,
  } = useKeyboardViewport();

  const reflowTopClearance = isKeyboardOpen ? 8 : chromeVisible ? 62 : 12;
  const reflowBottomClearance = isKeyboardOpen
    ? 8
    : wordPacer?.enabled
    ? chromeVisible
      ? 136
      : 82
    : chromeVisible
    ? 72
    : 16;

  const {
    manualCoords: reflowBarManualCoords,
    isDragging: isReflowBarDragging,
    handleDragPointerDown: handleReflowBarDragPointerDown,
    resetPosition: resetReflowBarPosition,
  } = useFloatingWindowDrag({
    containerRef: reflowSelectionBarRef,
    isOpen: Boolean(selectionPrompt && tool === 'read'),
    resetKey: selectionPrompt ? `${selectionPrompt.pageNumber}:${selectionPrompt.text}` : '',
    viewport: {
      visualWidth,
      visualHeight,
      visualOffsetTop,
      safeAreaTop,
      isKeyboardOpen,
    },
    margin: 8,
    topClearance: reflowTopClearance,
    bottomClearance: reflowBottomClearance,
  });

  useEffect(() => {
    setShowReflowNoteComposer(false);
    setReflowNoteDraft('');
  }, [selectionPrompt?.pageNumber, selectionPrompt?.text]);

  useEffect(() => {
    if (showReflowNoteComposer) {
      window.setTimeout(() => reflowNoteInputRef.current?.focus(), 20);
    }
  }, [showReflowNoteComposer, isCompactLandscape]);

  const [activeLightboxMedia, setActiveLightboxMedia] = useState<ActiveReflowLightboxMedia | null>(
    null
  );

  useEffect(() => {
    onSelectionActiveChange?.(Boolean((selectionPrompt || customSelection) && tool === 'read'));
    return () => {
      onSelectionActiveChange?.(false);
    };
  }, [selectionPrompt, customSelection, tool, onSelectionActiveChange]);

  const handleCacheFullPagePeek = useCallback((pageNum: number, dataUrl: string) => {
    const map = peekCacheRef.current;
    map.delete(pageNum);
    map.set(pageNum, dataUrl);
    while (map.size > 4) {
      const oldest = map.keys().next().value;
      if (oldest !== undefined) map.delete(oldest);
      else break;
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(REFLOW_FONT_SIZE_KEY, String(fontSize));
      localStorage.setItem(REFLOW_FONT_FAMILY_KEY, fontFamily);
      localStorage.setItem(REFLOW_LINE_SPACING_KEY, lineSpacing);
      localStorage.setItem(REFLOW_SEAMLESS_FLOW_KEY, seamlessFlow ? 'true' : 'false');
    } catch {
      // Ignore storage quota issues
    }
  }, [fontSize, fontFamily, lineSpacing, seamlessFlow]);

  // Reset cache when pdfDoc changes & clean up touch timer on unmount
  useEffect(() => {
    activeDocRef.current = pdfDoc;
    cacheRef.current.clear();
    peekCacheRef.current.clear();
    inflightRef.current.clear();
    visibleRatiosRef.current.clear();
    selfReportedPagesRef.current.clear();
    setActiveLightboxMedia(null);
    setCacheVersion((v) => v + 1);
  }, [pdfDoc]);

  const cancelPendingReflowLongPress = useCallback(() => {
    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
    longPressOriginRef.current = null;
  }, []);

  const clearCustomSelection = useCallback(() => {
    cancelPendingReflowLongPress();
    dragSessionCleanupRef.current?.();
    dragSessionCleanupRef.current = null;
    isCustomDraggingRef.current = false;
    setIsCustomDragging(false);
    setActiveReflowHandle(null);
    customSelectionRef.current = null;
    setCustomSelection(null);
    setSelectionPrompt(null);
    window.getSelection()?.removeAllRanges();
  }, [cancelPendingReflowLongPress]);

  useEffect(() => {
    return () => {
      cancelPendingReflowLongPress();
      dragSessionCleanupRef.current?.();
      dragSessionCleanupRef.current = null;
      if (touchSelectionTimerRef.current !== null) {
        window.clearTimeout(touchSelectionTimerRef.current);
      }
      if (selectionChangeTimerRef.current !== null) {
        window.clearTimeout(selectionChangeTimerRef.current);
      }
    };
  }, [cancelPendingReflowLongPress]);

  const loadPage = useCallback(
    async (pageNum: number) => {
      if (pageNum < 1 || pageNum > totalPages) return;
      const existing = cacheRef.current.get(pageNum);
      if ((existing && !existing.hydratingVisuals) || inflightRef.current.has(pageNum)) return;
      const targetDoc = pdfDoc;
      inflightRef.current.add(pageNum);
      try {
        const topicTitle = findTopicForPage(topics, pageNum)?.title;
        // Stage 1: Instant text-first reflow (<15ms) so prose renders immediately without waiting for canvas crops
        const textFirst = await extractPdfPageReflowTextContent(targetDoc, pageNum, bookId, {
          bookTitle,
          topicTitle,
        });
        if (activeDocRef.current !== targetDoc) return;

        cacheRef.current.set(pageNum, {
          pageNumber: pageNum,
          blocks: textFirst.blocks,
          hasScannedFallback: false,
          positioned: textFirst.positioned,
          embeddedAnnotations: textFirst.embeddedAnnotations,
          hydratingVisuals: true,
        });
        setCacheVersion((v) => v + 1);

        // Stage 2: Enrich with PostScript font styles, textbook colors, shaded boxes & visual crops
        const res = await extractPdfPageReflowContent(targetDoc, pageNum, bookId, {
          bookTitle,
          topicTitle,
          preExtracted: {
            positioned: textFirst.positioned,
            embeddedAnnotations: textFirst.embeddedAnnotations,
          },
        });
        if (activeDocRef.current !== targetDoc) return;
        // Preserve current viewport sentence position if Stage 2 adds visuals on a page above view
        if (pageNum < lastProgrammaticPageRef.current && !typographyAnchorRef.current) {
          const scroller = scrollContainerRef.current;
          if (scroller) {
            const containerTop = scroller.getBoundingClientRect().top;
            const blocks = scroller.querySelectorAll<HTMLElement>('[data-reflow-block-id]');
            for (const el of blocks) {
              const rect = el.getBoundingClientRect();
              if (rect.bottom > containerTop + 8) {
                const blockId = el.dataset.reflowBlockId;
                if (blockId) {
                  typographyAnchorRef.current = { blockId, offsetTop: rect.top - containerTop };
                }
                break;
              }
            }
          }
        }
        let nextBlocks = res.blocks;
        let nextHasScanned = res.hasScannedFallback;
        let hasOcrText = false;
        const hasProseBlocks = nextBlocks.some((b) => b.kind !== 'figure');
        if ((nextHasScanned || !hasProseBlocks) && bookId) {
          const indexedHit = await getIndexedPageEntry(bookId, pageNum).catch(() => undefined);
          if (indexedHit?.text?.trim()) {
            const hydratedOcrBlocks = buildBlocksFromIndexedText(pageNum, indexedHit.text);
            if (hydratedOcrBlocks.length > 0) {
              const nonFullFigures = nextBlocks.filter(
                (b) => b.kind === 'figure' && !nextHasScanned
              );
              nextBlocks = [...hydratedOcrBlocks, ...nonFullFigures];
              nextHasScanned = false;
              hasOcrText = true;
            }
          }
        }
        const cache = cacheRef.current;
        cache.set(pageNum, {
          pageNumber: pageNum,
          blocks: nextBlocks,
          hasScannedFallback: nextHasScanned,
          hasOcrText,
          positioned: res.positioned,
          embeddedAnnotations: res.embeddedAnnotations,
          hydratingVisuals: false,
        });
        // Bounded furthest-page eviction to keep Android/mobile WebView RAM low
        while (cache.size > MAX_CACHED_REFLOW_PAGES) {
          let victimKey: number | null = null;
          let maxDistance = 4;
          for (const key of cache.keys()) {
            const dist = Math.abs(key - currentPage);
            if (dist > maxDistance) {
              maxDistance = dist;
              victimKey = key;
            }
          }
          if (victimKey !== null) {
            cache.delete(victimKey);
          } else {
            break;
          }
        }
      } catch (err) {
        if (activeDocRef.current !== targetDoc) return;
        cacheRef.current.set(pageNum, {
          pageNumber: pageNum,
          blocks: [],
          hasScannedFallback: false,
          hydratingVisuals: false,
          error: err instanceof Error ? err.message : 'Unable to extract page text',
        });
      } finally {
        if (activeDocRef.current === targetDoc) {
          inflightRef.current.delete(pageNum);
          setCacheVersion((v) => v + 1);
        }
      }
    },
    [pdfDoc, bookId, bookTitle, topics, totalPages, currentPage]
  );

  const handleRunPageOcr = useCallback(
    async (targetPage: number) => {
      if (ocrBusyPage !== null) return;
      setOcrBusyPage(targetPage);
      setOcrNoticeByPage((prev) => {
        const next = { ...prev };
        delete next[targetPage];
        return next;
      });
      try {
        const topicTitle = findTopicForPage(topics, targetPage)?.title;
        const result = await recognizeScannedPdfPage({
          pdfDoc,
          bookId,
          pageNumber: targetPage,
          bookTitle,
          topicTitle,
          saveToIndex: true,
        });
        if (result.ok && result.blocks.length > 0) {
          const prevEntry = cacheRef.current.get(targetPage);
          cacheRef.current.set(targetPage, {
            pageNumber: targetPage,
            blocks: result.blocks,
            hasScannedFallback: false,
            hasOcrText: true,
            positioned: result.positioned ?? prevEntry?.positioned,
            embeddedAnnotations: prevEntry?.embeddedAnnotations ?? [],
            hydratingVisuals: false,
          });
          setCacheVersion((v) => v + 1);
        }
        setOcrNoticeByPage((prev) => ({
          ...prev,
          [targetPage]: result.message,
        }));
      } finally {
        setOcrBusyPage(null);
      }
    },
    [ocrBusyPage, pdfDoc, bookId, bookTitle, topics]
  );

  // Sync window when user jumps programmatically (TOC, scrubber, Next/Prev, Search)
  useEffect(() => {
    // Ignore echoes of pages we just reported from user scrolling
    if (
      pendingScrollPageRef.current !== currentPage &&
      selfReportedPagesRef.current.has(currentPage)
    ) {
      selfReportedPagesRef.current.delete(currentPage);
      lastProgrammaticPageRef.current = currentPage;
      return;
    }

    const insideWindow = currentPage >= windowRange.start && currentPage <= windowRange.end;
    if (!insideWindow) {
      selfReportedPagesRef.current.clear();
      pendingScrollPageRef.current = currentPage;
      ignoreObserverUntilRef.current = Date.now() + 450;
      setWindowRange({
        start: Math.max(1, currentPage),
        end: Math.min(totalPages, currentPage + 3),
      });
      return;
    }

    const shouldScroll =
      pendingScrollPageRef.current === currentPage ||
      lastProgrammaticPageRef.current !== currentPage;
    if (shouldScroll) {
      const node = pageNodeRefs.current.get(currentPage);
      if (node) {
        selfReportedPagesRef.current.clear();
        lastProgrammaticPageRef.current = currentPage;
        pendingScrollPageRef.current = null;
        ignoreObserverUntilRef.current = Date.now() + 550;
        const snap = pacerCursorStore?.getSnapshot();
        const activePacerPage = snap ? snap.activePage : pacerActivePage;
        const activeWordIdx = snap ? snap.wordIndex : pacerActiveWordIndexRef.current;
        const pacerWordRendered =
          Boolean(wordPacer?.enabled) &&
          activePacerPage === currentPage &&
          activeWordIdx !== null &&
          Boolean(
            contentWrapperRef.current?.querySelector(
              `[data-pacer-page="${currentPage}"][data-pacer-word-idx="${activeWordIdx}"]`
            )
          );
        if (!pacerWordRendered) {
          node.scrollIntoView({ behavior: 'auto', block: 'start' });
        }
      }
    }
  }, [currentPage, totalPages, windowRange.start, windowRange.end, wordPacer?.enabled, pacerActivePage, pacerCursorStore]);

  const topicBreaks = useMemo(
    () => buildTopicBreakIndex(topics, totalPages),
    [topics, totalPages]
  );

  const renderedPages = useMemo(() => {
    const list: number[] = [];
    for (let p = windowRange.start; p <= windowRange.end; p++) {
      list.push(p);
    }
    return list;
  }, [windowRange.start, windowRange.end]);

  // Trigger extraction for all pages in the current visible window
  useEffect(() => {
    for (const p of renderedPages) {
      void loadPage(p);
    }
  }, [renderedPages, loadPage]);

  // Observe visible page markers to sync currentPage + lazily grow window forward/backward
  useEffect(() => {
    const root = scrollContainerRef.current;
    if (!root || typeof IntersectionObserver === 'undefined') return;

    const ratios = visibleRatiosRef.current;
    const renderedSet = new Set(renderedPages);
    for (const key of Array.from(ratios.keys())) {
      if (!renderedSet.has(key)) ratios.delete(key);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const p = Number((entry.target as HTMLElement).dataset.reflowPage);
          if (!Number.isFinite(p)) continue;
          if (entry.isIntersecting && entry.intersectionRatio > 0) {
            ratios.set(p, entry.intersectionRatio);
          } else {
            ratios.delete(p);
          }
        }

        let bestPage: number | null = null;
        let bestRatio = 0;
        for (const [p, ratio] of ratios.entries()) {
          if (ratio > bestRatio || (ratio === bestRatio && (bestPage === null || p < bestPage))) {
            bestRatio = ratio;
            bestPage = p;
          }
        }
        if (bestPage !== null && Date.now() >= ignoreObserverUntilRef.current) {
          if (bestPage !== lastProgrammaticPageRef.current) {
            lastProgrammaticPageRef.current = bestPage;
            selfReportedPagesRef.current.add(bestPage);
            onVisiblePageChange(bestPage);
          }
          // Expand continuous stream seamlessly ahead (earlier pages load on explicit button tap to avoid scroll jump)
          if (bestPage >= windowRange.end - 1 && windowRange.end < totalPages) {
            setWindowRange((prev) => ({
              start: prev.start,
              end: Math.min(totalPages, prev.end + 3),
            }));
          }
        }
      },
      {
        root,
        threshold: [0.15, 0.4, 0.7],
        rootMargin: '-12% 0px -35% 0px',
      }
    );

    for (const p of renderedPages) {
      const node = pageNodeRefs.current.get(p);
      if (node) observer.observe(node);
    }

    return () => observer.disconnect();
  }, [renderedPages, totalPages, windowRange.start, windowRange.end, onVisiblePageChange]);

  // Commit a Reading Mode highlight/underline (automatically splitting cross-page selections into paired annotations)
  const commitReflowAnnotation = useCallback(
    (
      pageNum: number,
      kind: 'highlight' | 'underline',
      color: HighlightColor,
      text: string,
      contextText?: string,
      openNoteEditor = false,
      noteText?: string,
      pageSegments?: ReflowPageSelectionSlice[]
    ) => {
      if (!onCreateAnnotationFromReflow) return;
      const validSegments = (pageSegments ?? []).filter((s) => s.text.trim().length >= 2);
      if (validSegments.length > 1) {
        const resolvedSegments: ReflowAnnotationSegment[] = validSegments.map((seg) => {
          const entry = cacheRef.current.get(seg.pageNumber);
          const rects = entry?.positioned
            ? matchSelectedTextToPdfRects(entry.positioned, seg.text, seg.contextText)
            : [];
          return {
            pageNumber: seg.pageNumber,
            selectedText: seg.text,
            rects,
          };
        });
        onCreateAnnotationFromReflow({
          pageNumber: resolvedSegments[0].pageNumber,
          kind,
          color,
          selectedText: text,
          rects: resolvedSegments[0].rects,
          noteText: noteText?.trim() || undefined,
          openNoteEditor,
          segments: resolvedSegments,
        });
        clearCustomSelection();
        return;
      }

      const targetPage = validSegments[0]?.pageNumber ?? pageNum;
      const targetText = validSegments[0]?.text ?? text;
      const targetContext = validSegments[0]?.contextText ?? contextText;
      const entry = cacheRef.current.get(targetPage);
      const rects = entry?.positioned
        ? matchSelectedTextToPdfRects(entry.positioned, targetText, targetContext)
        : [];
      onCreateAnnotationFromReflow({
        pageNumber: targetPage,
        kind,
        color,
        selectedText: targetText,
        rects,
        noteText: noteText?.trim() || undefined,
        openNoteEditor,
      });
      clearCustomSelection();
    },
    [onCreateAnnotationFromReflow, clearCustomSelection]
  );

  // Hit-test a word inside Reflow text nodes using detached caret APIs (never triggers Android ActionMode)
  const hitTestReflowWordAtClientPoint = useCallback(
    (clientX: number, clientY: number): ReflowWordAnchor | null => {
      const container = scrollContainerRef.current;
      if (!container) return null;

      const doc = document as Document & {
        caretRangeFromPoint?: (x: number, y: number) => Range | null;
        caretPositionFromPoint?: (
          x: number,
          y: number
        ) => { offsetNode: Node; offset: number } | null;
      };

      for (const [dx, dy] of REFLOW_CARET_PROBE_OFFSETS) {
        const px = clientX + dx;
        const py = clientY + dy;
        let textNode: Text | null = null;
        let offset = 0;

        if (typeof doc.caretRangeFromPoint === 'function') {
          const r = doc.caretRangeFromPoint(px, py);
          if (r && r.startContainer.nodeType === Node.TEXT_NODE) {
            textNode = r.startContainer as Text;
            offset = r.startOffset;
          }
        } else if (typeof doc.caretPositionFromPoint === 'function') {
          const pos = doc.caretPositionFromPoint(px, py);
          if (pos && pos.offsetNode.nodeType === Node.TEXT_NODE) {
            textNode = pos.offsetNode as Text;
            offset = pos.offset;
          }
        }

        if (!textNode || !container.contains(textNode)) continue;
        const parentEl = textNode.parentElement;
        if (!parentEl) continue;
        if (
          parentEl.closest(
            'button, a, input, textarea, figure, [data-reflow-table-chrome], [data-reflow-folio], [data-reflow-selection-handle]'
          )
        ) {
          continue;
        }

        const wordEl = parentEl.closest<HTMLElement>('[data-reflow-word="true"]');

        let walk: Node | null = parentEl;
        let detectedPage = currentPage;
        let foundPage = false;
        let contextText: string | undefined;
        while (walk && walk !== container) {
          if (walk instanceof HTMLElement) {
            if (!contextText && walk.dataset.reflowBlockText) {
              contextText = walk.dataset.reflowBlockText;
            }
            if (walk.dataset.reflowPage) {
              const p = Number(walk.dataset.reflowPage);
              if (Number.isFinite(p)) {
                detectedPage = p;
                foundPage = true;
              }
              break;
            }
          }
          walk = walk.parentNode;
        }
        if (!foundPage) continue;

        if (wordEl && wordEl.childNodes.length > 0 && wordEl.textContent?.trim()) {
          return {
            node: wordEl,
            startOffset: 0,
            endOffset: wordEl.childNodes.length,
            pageNumber: detectedPage,
            contextText,
          };
        }

        const bounds = findWordBoundsAtOffset(textNode.data, offset);
        if (!bounds) continue;

        return {
          node: textNode,
          startOffset: bounds.start,
          endOffset: bounds.end,
          pageNumber: detectedPage,
          contextText,
        };
      }

      return null;
    },
    [currentPage]
  );

  // Build wrapper-relative SVG highlight quads & handle anchors from two word anchors using a detached Range
  const computeCustomReflowSnapshot = useCallback(
    (
      anchor: ReflowWordAnchor,
      focus: ReflowWordAnchor,
      kind: 'highlight' | 'underline'
    ): CustomReflowSelection | null => {
      const wrapper = contentWrapperRef.current;
      if (!wrapper || !anchor.node.isConnected || !focus.node.isConnected) {
        return null;
      }

      try {
        const anchorRange = document.createRange();
        anchorRange.setStart(anchor.node, anchor.startOffset);
        anchorRange.setEnd(anchor.node, anchor.endOffset);

        const focusRange = document.createRange();
        focusRange.setStart(focus.node, focus.startOffset);
        focusRange.setEnd(focus.node, focus.endOffset);

        const cmp = anchorRange.compareBoundaryPoints(Range.START_TO_START, focusRange);
        const startWord = cmp <= 0 ? anchor : focus;
        const endWord = cmp <= 0 ? focus : anchor;

        const range = document.createRange();
        range.setStart(startWord.node, startWord.startOffset);
        range.setEnd(endWord.node, endWord.endOffset);

        const container = scrollContainerRef.current ?? wrapper;
        const sliced = extractReflowPageSlicesFromRange(range, container, startWord.pageNumber);
        const text =
          sliced.combinedText || normalizeReflowSelectedText(range.toString());
        if (!text) return null;

        const wrapRect = wrapper.getBoundingClientRect();
        const rawRects: ReflowHighlightRect[] = Array.from(range.getClientRects()).map((r) => ({
          left: r.left - wrapRect.left,
          top: r.top - wrapRect.top,
          width: r.width,
          height: r.height,
        }));
        const rects = mergeReflowClientRects(rawRects);
        const handles = computeReflowHandleAnchors(rects);
        if (!handles || rects.length === 0) return null;

        return {
          anchor: startWord,
          focus: endWord,
          pageNumber: sliced.slices[0]?.pageNumber ?? startWord.pageNumber,
          text,
          contextText: startWord.contextText ?? endWord.contextText,
          pageSegments: sliced.slices.length > 0 ? sliced.slices : undefined,
          rects,
          handles,
          kind,
        };
      } catch {
        return null;
      }
    },
    []
  );

  // Recompute custom Reflow quads cleanly if typography changes while a selection is visible
  useEffect(() => {
    const active = customSelectionRef.current;
    if (!active) return;
    const raf = window.requestAnimationFrame(() => {
      const updated = computeCustomReflowSnapshot(active.anchor, active.focus, active.kind);
      if (updated) {
        setCustomSelection(updated);
      } else {
        clearCustomSelection();
      }
    });
    return () => window.cancelAnimationFrame(raf);
  }, [fontSize, fontFamily, lineSpacing, computeCustomReflowSnapshot, clearCustomSelection]);

  // Anchor topmost visible block before typography resize so current sentence stays on screen
  const captureTypographyAnchor = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const containerTop = container.getBoundingClientRect().top;
    const blocks = container.querySelectorAll<HTMLElement>('[data-reflow-block-id]');
    for (const el of blocks) {
      const rect = el.getBoundingClientRect();
      if (rect.bottom > containerTop + 8) {
        const blockId = el.dataset.reflowBlockId;
        if (blockId) {
          typographyAnchorRef.current = { blockId, offsetTop: rect.top - containerTop };
        }
        break;
      }
    }
  }, []);

  useLayoutEffect(() => {
    const anchor = typographyAnchorRef.current;
    const container = scrollContainerRef.current;
    if (!anchor || !container) return;
    typographyAnchorRef.current = null;
    const target = container.querySelector<HTMLElement>(
      `[data-reflow-block-id="${anchor.blockId}"]`
    );
    if (!target) return;
    const containerTop = container.getBoundingClientRect().top;
    const newOffsetTop = target.getBoundingClientRect().top - containerTop;
    const delta = newOffsetTop - anchor.offsetTop;
    if (Math.abs(delta) > 1) {
      ignoreObserverUntilRef.current = Date.now() + 200;
      container.scrollTop += delta;
    }
  }, [fontSize, fontFamily, lineSpacing, cacheVersion]);

  // Compensate scrollTop seamlessly when earlier pages prepend above current view
  useLayoutEffect(() => {
    const prepend = prependAnchorRef.current;
    const container = scrollContainerRef.current;
    if (!prepend || !container) return;
    prependAnchorRef.current = null;
    const heightDelta = container.scrollHeight - prepend.prevScrollHeight;
    if (heightDelta > 0) {
      ignoreObserverUntilRef.current = Date.now() + 260;
      container.scrollTop = prepend.prevScrollTop + heightDelta;
    }
  }, [windowRange.start, cacheVersion]);

  // Auto-scroll active In-Book Search match cleanly into view in Reflow Mode
  useEffect(() => {
    if (!activeSearchMatch || !searchQuery?.trim()) return;
    const container = scrollContainerRef.current;
    if (!container) return;
    const activeEl =
      container.querySelector<HTMLElement>(
        `[data-reflow-page="${activeSearchMatch.pageNumber}"] [data-reflow-search-active="true"]`
      ) ??
      container.querySelector<HTMLElement>(
        `[data-reflow-page="${activeSearchMatch.pageNumber}"] [data-reflow-search-match="true"]`
      );
    if (!activeEl) return;
    const raf = window.requestAnimationFrame(() => {
      ignoreObserverUntilRef.current = Date.now() + 450;
      activeEl.scrollIntoView({
        behavior: paperMode === 'eink' || paperMode === 'eink-dark' ? 'auto' : 'smooth',
        block: 'center',
      });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [activeSearchMatch, searchQuery, cacheVersion, windowRange.start, windowRange.end, paperMode]);

  // Non-passive touchmove scroll lock on Reflow scroll container + seamless upward prepend trigger
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const handleTouchMove = (e: TouchEvent) => {
      if (isCustomDraggingRef.current) {
        e.preventDefault();
      }
    };
    const handleScroll = () => {
      cancelPendingReflowLongPress();
      if (
        container.scrollTop < 140 &&
        windowRange.start > 1 &&
        !prependAnchorRef.current &&
        Date.now() >= ignoreObserverUntilRef.current
      ) {
        prependAnchorRef.current = {
          prevScrollHeight: container.scrollHeight,
          prevScrollTop: container.scrollTop,
        };
        setWindowRange((prev) => ({
          start: Math.max(1, prev.start - 2),
          end: prev.end,
        }));
      }
    };
    container.addEventListener('touchmove', handleTouchMove, { passive: false });
    container.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      container.removeEventListener('touchmove', handleTouchMove);
      container.removeEventListener('scroll', handleScroll);
    };
  }, [cancelPendingReflowLongPress, windowRange.start]);

  // Shared 60fps rAF drag session for handle dragging, long-press-and-slide, and native 1-swipe marking
  const startReflowDragSession = useCallback(
    (params: {
      pointerId: number;
      fixedWord: ReflowWordAnchor;
      initialFocusWord: ReflowWordAnchor;
      kind: 'highlight' | 'underline';
      grabOffsetY: number;
      initialHandle: 'start' | 'end' | null;
      autoCommitOnRelease: boolean;
      captureEl?: Element | null;
    }) => {
      dragSessionCleanupRef.current?.();
      dragSessionCleanupRef.current = null;

      const {
        pointerId,
        fixedWord,
        kind,
        grabOffsetY,
        initialHandle,
        autoCommitOnRelease,
        captureEl,
      } = params;

      if (captureEl) {
        try {
          captureEl.setPointerCapture(pointerId);
        } catch {
          // Synthetic test pointer without active capture table
        }
      }

      let currentFocusWord = params.initialFocusWord;
      let latestSnapshot = computeCustomReflowSnapshot(fixedWord, currentFocusWord, kind);
      if (!latestSnapshot) return;

      isCustomDraggingRef.current = true;
      setIsCustomDragging(true);
      setActiveReflowHandle(initialHandle);
      setCustomSelection(latestSnapshot);
      if (!autoCommitOnRelease) {
        setSelectionPrompt({
          pageNumber: latestSnapshot.pageNumber,
          text: latestSnapshot.text,
          contextText: latestSnapshot.contextText,
          pageSegments: latestSnapshot.pageSegments,
        });
      }

      let latestClientX = 0;
      let latestClientY = 0;
      let hasMoved = false;
      let rafId: number | null = null;

      const flushFrame = () => {
        rafId = null;
        if (!hasMoved) return;
        const hit = hitTestReflowWordAtClientPoint(latestClientX, latestClientY + grabOffsetY);
        if (!hit) return;
        if (
          hit.node === currentFocusWord.node &&
          hit.startOffset === currentFocusWord.startOffset &&
          hit.endOffset === currentFocusWord.endOffset
        ) {
          return;
        }
        const nextSnap = computeCustomReflowSnapshot(fixedWord, hit, kind);
        if (!nextSnap) return;
        currentFocusWord = hit;
        latestSnapshot = nextSnap;
        setCustomSelection(nextSnap);
        if (initialHandle !== null) {
          const isBefore =
            nextSnap.anchor.node === hit.node && nextSnap.anchor.startOffset === hit.startOffset;
          setActiveReflowHandle(isBefore ? 'start' : 'end');
        }
      };

      const onWindowMove = (ev: PointerEvent) => {
        if (ev.pointerId !== pointerId) return;
        ev.preventDefault();
        latestClientX = ev.clientX;
        latestClientY = ev.clientY;
        hasMoved = true;
        if (rafId === null) {
          rafId = window.requestAnimationFrame(flushFrame);
        }
      };

      const cleanupListeners = () => {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
        window.removeEventListener('pointermove', onWindowMove);
        window.removeEventListener('pointerup', onWindowEnd);
        window.removeEventListener('pointercancel', onWindowEnd);
        if (captureEl) {
          try {
            if (captureEl.hasPointerCapture(pointerId)) {
              captureEl.releasePointerCapture(pointerId);
            }
          } catch {
            // ignore
          }
        }
      };

      const onWindowEnd = (ev: PointerEvent) => {
        if (ev.pointerId !== pointerId) return;
        if (hasMoved) {
          latestClientX = ev.clientX;
          latestClientY = ev.clientY;
          if (rafId !== null) {
            window.cancelAnimationFrame(rafId);
            rafId = null;
          }
          flushFrame();
        }
        cleanupListeners();
        dragSessionCleanupRef.current = null;
        isCustomDraggingRef.current = false;
        setIsCustomDragging(false);
        setActiveReflowHandle(null);
        suppressNextClickUntilRef.current = Date.now() + 450;

        if (autoCommitOnRelease && latestSnapshot) {
          commitReflowAnnotation(
            latestSnapshot.pageNumber,
            kind,
            highlightColor,
            latestSnapshot.text,
            latestSnapshot.contextText,
            false,
            undefined,
            latestSnapshot.pageSegments
          );
          return;
        }

        if (latestSnapshot) {
          setCustomSelection(latestSnapshot);
          setSelectionPrompt({
            pageNumber: latestSnapshot.pageNumber,
            text: latestSnapshot.text,
            contextText: latestSnapshot.contextText,
            pageSegments: latestSnapshot.pageSegments,
          });
        }
      };

      window.addEventListener('pointermove', onWindowMove, { passive: false });
      window.addEventListener('pointerup', onWindowEnd);
      window.addEventListener('pointercancel', onWindowEnd);
      dragSessionCleanupRef.current = cleanupListeners;
    },
    [
      commitReflowAnnotation,
      computeCustomReflowSnapshot,
      highlightColor,
      hitTestReflowWordAtClientPoint,
    ]
  );

  // Teardrop handle pointerdown in Reflow Mode
  const handleReflowTeardropPointerDown = useCallback(
    (handle: 'start' | 'end', e: React.PointerEvent<SVGGElement>) => {
      e.stopPropagation();
      e.preventDefault();
      const active = customSelectionRef.current;
      const wrapper = contentWrapperRef.current;
      if (!active || !wrapper) return;

      const wrapRect = wrapper.getBoundingClientRect();
      const handleAnchor = handle === 'start' ? active.handles.start : active.handles.end;
      const anchorClientY = wrapRect.top + (handleAnchor.yTop + handleAnchor.yBottom) * 0.5;
      const grabOffsetY = computeGrabOffsetY(anchorClientY, e.clientY, 44);

      const fixedWord = handle === 'start' ? active.focus : active.anchor;
      const movingWord = handle === 'start' ? active.anchor : active.focus;

      startReflowDragSession({
        pointerId: e.pointerId,
        fixedWord,
        initialFocusWord: movingWord,
        kind: 'highlight',
        grabOffsetY,
        initialHandle: handle,
        autoCommitOnRelease: false,
        captureEl: e.currentTarget,
      });
    },
    [startReflowDragSession]
  );

  // Reflow stream pointer handlers: instant double-tap, 320ms stationary long-press, and native 1-swipe Highlight/Underline
  const handleStreamPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      const target = e.target as HTMLElement | null;
      if (
        target?.closest(
          'button, a, input, textarea, figure, [data-reflow-table-chrome], [data-reflow-folio], [data-reflow-selection-handle]'
        )
      ) {
        return;
      }

      // Native Android 1-swipe word-snap Highlight / Underline (replaces browser DOM drag selection)
      if ((tool === 'highlight' || tool === 'underline') && nativeAndroid && onCreateAnnotationFromReflow) {
        const word = hitTestReflowWordAtClientPoint(e.clientX, e.clientY);
        if (word) {
          e.preventDefault();
          startReflowDragSession({
            pointerId: e.pointerId,
            fixedWord: word,
            initialFocusWord: word,
            kind: tool,
            grabOffsetY: 0,
            initialHandle: null,
            autoCommitOnRelease: true,
          });
        }
        return;
      }

      if (tool !== 'read') return;

      const now = Date.now();
      const prevTap = lastTapRef.current;
      if (
        prevTap &&
        now - prevTap.at <= REFLOW_DOUBLE_TAP_MS &&
        Math.hypot(e.clientX - prevTap.x, e.clientY - prevTap.y) <= REFLOW_DOUBLE_TAP_RADIUS_PX
      ) {
        lastTapRef.current = null;
        cancelPendingReflowLongPress();
        const word = hitTestReflowWordAtClientPoint(e.clientX, e.clientY);
        if (word) {
          const snap = computeCustomReflowSnapshot(word, word, 'highlight');
          if (snap) {
            e.preventDefault();
            window.getSelection()?.removeAllRanges();
            setCustomSelection(snap);
            setSelectionPrompt({
              pageNumber: snap.pageNumber,
              text: snap.text,
              contextText: snap.contextText,
              pageSegments: snap.pageSegments,
            });
            suppressNextClickUntilRef.current = Date.now() + 450;
            if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
              try {
                navigator.vibrate(10);
              } catch {
                // ignore
              }
            }
            return;
          }
        }
      } else {
        lastTapRef.current = { x: e.clientX, y: e.clientY, at: now };
      }

      // Schedule 320ms stationary long-press word-snap trigger (supports both tap-hold-lift and hold-and-slide)
      cancelPendingReflowLongPress();
      const pointerId = e.pointerId;
      const startX = e.clientX;
      const startY = e.clientY;
      longPressOriginRef.current = { pointerId, clientX: startX, clientY: startY };
      longPressTimerRef.current = window.setTimeout(() => {
        longPressTimerRef.current = null;
        const origin = longPressOriginRef.current;
        longPressOriginRef.current = null;
        if (!origin || origin.pointerId !== pointerId) return;
        const word = hitTestReflowWordAtClientPoint(origin.clientX, origin.clientY);
        if (!word) return;
        window.getSelection()?.removeAllRanges();
        suppressNextClickUntilRef.current = Date.now() + 600;
        if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
          try {
            navigator.vibrate(12);
          } catch {
            // ignore
          }
        }
        startReflowDragSession({
          pointerId,
          fixedWord: word,
          initialFocusWord: word,
          kind: 'highlight',
          grabOffsetY: 0,
          initialHandle: 'end',
          autoCommitOnRelease: false,
        });
      }, REFLOW_LONG_PRESS_MS);
    },
    [
      cancelPendingReflowLongPress,
      computeCustomReflowSnapshot,
      hitTestReflowWordAtClientPoint,
      nativeAndroid,
      onCreateAnnotationFromReflow,
      startReflowDragSession,
      tool,
    ]
  );

  const handleStreamPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const origin = longPressOriginRef.current;
      if (origin && origin.pointerId === e.pointerId) {
        if (
          Math.hypot(e.clientX - origin.clientX, e.clientY - origin.clientY) >
          REFLOW_LONG_PRESS_MOVE_SLOP_PX
        ) {
          cancelPendingReflowLongPress();
        }
      }
    },
    [cancelPendingReflowLongPress]
  );

  const handleStreamPointerEnd = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (longPressOriginRef.current?.pointerId === e.pointerId) {
        cancelPendingReflowLongPress();
      }
    },
    [cancelPendingReflowLongPress]
  );

  // Extract selected text, owning page number(s), and surrounding block context inside Reflow stream (desktop fallback)
  const readActiveReflowSelection = useCallback((): {
    pageNumber: number;
    text: string;
    contextText?: string;
    pageSegments?: ReflowPageSelectionSlice[];
  } | null => {
    const container = scrollContainerRef.current;
    const sel = window.getSelection();
    if (!container || !sel || sel.isCollapsed || sel.rangeCount === 0) {
      return null;
    }
    const range = sel.getRangeAt(0);
    if (!container.contains(range.commonAncestorContainer)) {
      return null;
    }

    let node: Node | null = range.startContainer;
    let detectedPage = currentPage;
    let contextText: string | undefined;
    while (node && node !== container) {
      if (node instanceof HTMLElement) {
        if (!contextText && node.dataset.reflowBlockText) {
          contextText = node.dataset.reflowBlockText;
        }
        if (node.dataset.reflowPage) {
          const p = Number(node.dataset.reflowPage);
          if (Number.isFinite(p)) detectedPage = p;
          break;
        }
      }
      node = node.parentNode;
    }

    const sliced = extractReflowPageSlicesFromRange(range, container, detectedPage);
    const text = sliced.combinedText || normalizeReflowSelectedText(sel.toString());
    if (text.length < 2) {
      return null;
    }

    return {
      pageNumber: sliced.slices[0]?.pageNumber ?? detectedPage,
      text,
      contextText: sliced.slices[0]?.contextText ?? contextText,
      pageSegments: sliced.slices.length > 0 ? sliced.slices : undefined,
    };
  }, [currentPage]);

  // Handle desktop browser DOM selection completion (bypassed completely on native Android or when custom selection is active)
  const handleSelectionCheck = useCallback(() => {
    if (nativeAndroid || customSelectionRef.current) return;
    const draft = readActiveReflowSelection();
    if (!draft) {
      setSelectionPrompt(null);
      return;
    }

    if ((tool === 'highlight' || tool === 'underline') && onCreateAnnotationFromReflow) {
      commitReflowAnnotation(
        draft.pageNumber,
        tool,
        highlightColor,
        draft.text,
        draft.contextText,
        false,
        undefined,
        draft.pageSegments
      );
      return;
    }

    setSelectionPrompt(draft);
  }, [
    nativeAndroid,
    readActiveReflowSelection,
    tool,
    highlightColor,
    onCreateAnnotationFromReflow,
    commitReflowAnnotation,
  ]);

  // Keep floating selection bar synced with desktop selection changes in Read mode (disabled on native Android)
  useEffect(() => {
    if (nativeAndroid) return;
    const onSelChange = () => {
      if (tool !== 'read' || customSelectionRef.current) return;
      if (selectionChangeTimerRef.current !== null) {
        window.clearTimeout(selectionChangeTimerRef.current);
      }
      selectionChangeTimerRef.current = window.setTimeout(() => {
        if (customSelectionRef.current) return;
        const draft = readActiveReflowSelection();
        setSelectionPrompt(draft);
      }, 160);
    };
    document.addEventListener('selectionchange', onSelChange);
    return () => {
      document.removeEventListener('selectionchange', onSelChange);
      if (selectionChangeTimerRef.current !== null) {
        window.clearTimeout(selectionChangeTimerRef.current);
      }
    };
  }, [nativeAndroid, tool, readActiveReflowSelection]);

  // Clear floating selection bar & custom handles when switching into an active marking tool
  useEffect(() => {
    if (tool !== 'read') {
      clearCustomSelection();
    }
  }, [tool, clearCustomSelection]);

  useEffect(() => {
    if (!selectionPrompt && !customSelection) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        clearCustomSelection();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectionPrompt, customSelection, clearCustomSelection]);

  const isEinkLight = paperMode === 'eink';
  const isEinkDark = paperMode === 'eink-dark';
  const isNight = paperMode === 'night';

  const surfaceClass = isEinkDark
    ? 'bg-black text-white'
    : isEinkLight
    ? 'bg-white text-black'
    : isNight
    ? 'bg-[#12161B] text-[#E6ECF2]'
    : 'bg-[#FBF9F5] text-[#1A1F24]';

  const mutedClass = isEinkDark
    ? 'text-white/75 border-white/35'
    : isEinkLight
    ? 'text-black/75 border-black/30'
    : isNight
    ? 'text-[#95A4B4] border-[#26303B]'
    : 'text-slate-500 border-slate-200';

  const toolbarBgClass = isEinkDark
    ? 'bg-black border-b border-white text-white'
    : isEinkLight
    ? 'bg-white border-b border-black text-black'
    : isNight
    ? 'bg-[#171C22]/95 border-b border-[#26303B] text-[#E6ECF2]'
    : 'bg-white/95 border-b border-slate-200 text-slate-800';

  const lineHeightValue =
    lineSpacing === 'compact' ? 1.48 : lineSpacing === 'airy' ? 1.88 : 1.68;

  useEffect(() => {
    onTypographyChange?.({ fontSize, lineHeight: lineHeightValue });
  }, [fontSize, lineHeightValue, onTypographyChange]);

  const cycleLineSpacing = () => {
    captureTypographyAnchor();
    setLineSpacing((prev) =>
      prev === 'compact' ? 'normal' : prev === 'normal' ? 'airy' : 'compact'
    );
  };

  // Pre-group book annotations by page number for O(1) lookup per reflowed page
  const vadeAnnotationsByPage = useMemo(() => {
    const map = new Map<number, PdfAnnotation[]>();
    for (const ann of annotations) {
      if (ann.kind === 'ink') continue;
      const list = map.get(ann.pageNumber);
      if (list) list.push(ann);
      else map.set(ann.pageNumber, [ann]);
    }
    return map;
  }, [annotations]);

  const customHighlightVisual = useMemo(() => {
    const spec = HIGHLIGHT_STYLES[highlightColor] ?? HIGHLIGHT_STYLES.amber;
    const einkStyle = getEinkHighlightStyle(highlightColor, isEinkDark);
    const fill =
      isEinkLight || isEinkDark
        ? einkStyle.fill
        : isNight
        ? spec.nightFill
        : spec.daylightFill;
    const stroke = isEinkDark
      ? '#FFFFFF'
      : isEinkLight
      ? '#000000'
      : isNight
      ? spec.nightStroke
      : spec.daylightStroke;
    const accent = isEinkDark
      ? '#FFFFFF'
      : isEinkLight
      ? '#000000'
      : isNight
      ? 'var(--vade-pacer-night-accent, #5EEAD4)'
      : 'var(--vade-pacer-paper-accent, #1E4D45)';
    const halo = isEinkDark ? '#000000' : '#FFFFFF';
    const opacity = isEinkLight || isEinkDark ? 0.36 : isNight ? 0.42 : 0.44;
    return { fill, stroke, accent, halo, opacity };
  }, [highlightColor, isEinkDark, isEinkLight, isNight]);

  // Force usage of cacheVersion so React re-renders when background extraction completes
  void cacheVersion;

  const pacerEnabled = Boolean(wordPacer?.enabled);
  const pacerEnabledRef = useRef<boolean>(pacerEnabled);
  pacerEnabledRef.current = pacerEnabled;
  const pacerChunkSize = wordPacer?.chunkSize ?? 1;
  const onPacerPageWordsChangeRef = useRef(onPacerPageWordsChange);
  onPacerPageWordsChangeRef.current = onPacerPageWordsChange;

  const handleRegisterPageNode = useCallback((pageNum: number, el: HTMLElement | null) => {
    if (el) pageNodeRefs.current.set(pageNum, el);
    else pageNodeRefs.current.delete(pageNum);
  }, []);

  const handlePageWordsComputed = useCallback(
    (pageNum: number, words: ReadonlyArray<{ text: string }>, isLoaded: boolean) => {
      if (!pacerEnabledRef.current) {
        pageWordsMapRef.current.delete(pageNum);
        return;
      }
      pageWordsMapRef.current.set(pageNum, words);
      if (!isLoaded || !onPacerPageWordsChangeRef.current) return;
      const sig = `${words.length}:${words[0]?.text ?? ''}:${words[words.length - 1]?.text ?? ''}`;
      if (lastReportedPageWordsRef.current.get(pageNum) !== sig) {
        lastReportedPageWordsRef.current.set(pageNum, sig);
        onPacerPageWordsChangeRef.current(pageNum, words);
      }
    },
    []
  );

  // Clear tracked page words cleanly if Word Glow pacer is disabled
  useEffect(() => {
    if (!pacerEnabled) {
      pageWordsMapRef.current.clear();
      lastReportedPageWordsRef.current.clear();
    }
  }, [pacerEnabled]);

  // Expand Reflow window proactively before Pacer crosses either page boundary
  useEffect(() => {
    if (!pacerEnabled || pacerActivePage == null) return;
    if (
      (pacerActivePage >= windowRange.end && windowRange.end < totalPages) ||
      (pacerActivePage <= windowRange.start && windowRange.start > 1)
    ) {
      setWindowRange((prev) => ({
        start:
          pacerActivePage <= prev.start && prev.start > 1
            ? Math.max(1, prev.start - 2)
            : prev.start,
        end:
          pacerActivePage >= prev.end && prev.end < totalPages
            ? Math.min(totalPages, prev.end + 2)
            : prev.end,
      }));
    }
  }, [pacerEnabled, pacerActivePage, windowRange.start, windowRange.end, totalPages]);

  const lastPacerFocusNonceRef = useRef<number>(pacerFocusNonce);
  const pendingPacerFocusRef = useRef<boolean>(false);
  const glidingHighlightRef = useRef<ReturnType<typeof createGlidingHighlightController> | null>(
    null
  );

  useEffect(() => {
    return () => {
      glidingHighlightRef.current?.destroy();
      glidingHighlightRef.current = null;
    };
  }, []);

  // Imperatively highlight active Pacer word chunk with zero full-tree React re-renders + smooth gliding track + viewport follow
  useEffect(() => {
    if (!glidingHighlightRef.current) {
      glidingHighlightRef.current = createGlidingHighlightController();
    }

    const applyGlowAndFollow = (allowScroll = true) => {
      const snap = pacerCursorStore?.getSnapshot();
      const activePage = snap ? snap.activePage : pacerActivePage;
      const activeWordIdx = snap ? snap.wordIndex : pacerActiveWordIndex;
      const curFocusNonce = snap ? snap.focusNonce : pacerFocusNonce;

      if (curFocusNonce !== lastPacerFocusNonceRef.current) {
        lastPacerFocusNonceRef.current = curFocusNonce;
        pendingPacerFocusRef.current = true;
      }

      for (const prevEl of activeGlowNodesRef.current) {
        prevEl.removeAttribute('data-pacer-active');
      }
      activeGlowNodesRef.current = [];
      for (const prevSpot of activeSpotlightNodesRef.current) {
        prevSpot.removeAttribute('data-speech-spotlight-focus');
      }
      activeSpotlightNodesRef.current = [];

      const wrapperEl = contentWrapperRef.current;
      if (!pacerEnabled || activePage == null || activeWordIdx == null) {
        glidingHighlightRef.current?.clear();
        return;
      }

      const pageEl = pageNodeRefs.current.get(activePage);
      if (!wrapperEl && !pageEl) {
        glidingHighlightRef.current?.clear();
        return;
      }

      const words = pageWordsMapRef.current.get(activePage) ?? [];
      const activeIndices = resolveReadableWordRange(words, activeWordIdx, pacerChunkSize);
      const nextNodes: HTMLElement[] = [];

      for (const idx of activeIndices) {
        const span =
          wrapperEl?.querySelector<HTMLElement>(
            `[data-pacer-page="${activePage}"][data-pacer-word-idx="${idx}"]`
          ) ?? pageEl?.querySelector<HTMLElement>(`[data-pacer-word-idx="${idx}"]`);
        if (span) {
          span.setAttribute('data-pacer-active', 'true');
          nextNodes.push(span);
        }
      }
      activeGlowNodesRef.current = nextNodes;

      const sentenceNodes: HTMLElement[] = [];
      if (sentenceTrack && nextNodes.length > 0 && wrapperEl) {
        const sentenceIndices = resolveSentenceWordRange(words, activeWordIdx);
        for (const idx of sentenceIndices) {
          const span =
            wrapperEl.querySelector<HTMLElement>(
              `[data-pacer-page="${activePage}"][data-pacer-word-idx="${idx}"]`
            ) ?? pageEl?.querySelector<HTMLElement>(`[data-pacer-word-idx="${idx}"]`);
          if (span) {
            sentenceNodes.push(span);
          }
        }
      }

      glidingHighlightRef.current?.sync({
        hostEl: wrapperEl ?? null,
        activeElements: nextNodes,
        sentenceElements: sentenceNodes,
        paperMode,
        highlightStyle: wordHighlightStyle,
        sentenceTrack,
      });

      const lead = nextNodes[0];
      if (spotlightActive && lead) {
        const spotTargets: HTMLElement[] = [];
        const activeBlock = lead.closest<HTMLElement>('[data-reflow-block-id]');
        if (activeBlock) {
          activeBlock.setAttribute('data-speech-spotlight-focus', 'true');
          spotTargets.push(activeBlock);
        }
        const activeCalloutGroup = lead.closest<HTMLElement>('[data-reflow-callout-group="true"]');
        if (activeCalloutGroup && activeCalloutGroup !== activeBlock) {
          activeCalloutGroup.setAttribute('data-speech-spotlight-focus', 'true');
          spotTargets.push(activeCalloutGroup);
        }
        activeSpotlightNodesRef.current = spotTargets;
      }
      const scroller = scrollContainerRef.current;
      if (allowScroll && lead && scroller) {
        const forceFocus = pendingPacerFocusRef.current;
        pendingPacerFocusRef.current = false;
        const wordRect = lead.getBoundingClientRect();
        const viewRect = scroller.getBoundingClientRect();
        const safeTop = viewRect.top + viewRect.height * (forceFocus ? 0.20 : 0.16);
        const safeBottom = viewRect.bottom - viewRect.height * (forceFocus ? 0.28 : 0.24);
        if (wordRect.top < safeTop || wordRect.bottom > safeBottom) {
          const delta = wordRect.top - (viewRect.top + viewRect.height * 0.35);
          const jumpDist = Math.abs(delta);
          ignoreObserverUntilRef.current = Date.now() + 650;
          scroller.scrollBy({
            top: delta,
            behavior: isEinkLight || isEinkDark || jumpDist > viewRect.height * 1.1 ? 'auto' : 'smooth',
          });
        }
      }
    };

    const handleCursorTick = () => applyGlowAndFollow(true);
    handleCursorTick();

    const unsubCursor = pacerCursorStore
      ? pacerCursorStore.subscribe(handleCursorTick)
      : undefined;

    let ro: ResizeObserver | null = null;
    if (pacerEnabled && contentWrapperRef.current && typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => applyGlowAndFollow(false));
      ro.observe(contentWrapperRef.current);
    }

    return () => {
      unsubCursor?.();
      ro?.disconnect();
    };
  }, [
    pacerEnabled,
    spotlightActive,
    wordHighlightStyle,
    sentenceTrack,
    paperMode,
    pacerActivePage,
    pacerActiveWordIndex,
    pacerChunkSize,
    pacerFocusNonce,
    pacerCursorStore,
    cacheVersion,
    renderedPages,
    isEinkLight,
    isEinkDark,
  ]);

  return (
    <div
      data-testid="pdf-reflow-view"
      data-paper-mode={paperMode}
      data-pacer-highlight-style={wordHighlightStyle}
      data-bionic-dim={bionicReading?.enabled && bionicReading.dimSuffix ? 'true' : 'false'}
      data-native-custom-selection={nativeAndroid ? 'true' : 'false'}
      className={`flex-1 flex flex-col min-h-0 min-w-0 w-full overflow-hidden ${surfaceClass}`}
    >
      {/* Compact EPUB Reading Mode typography bar (collapses cleanly when reader chrome is hidden) */}
      {chromeVisible && (
        <div
          className={`shrink-0 flex flex-wrap items-center justify-between gap-2 px-3 sm:px-5 py-2 text-xs ${toolbarBgClass}`}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center gap-1.5 min-w-0">
            <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="font-semibold whitespace-nowrap">Reading Mode</span>
            <span className="hidden sm:inline opacity-65 text-[11px] truncate">
              {tool === 'highlight'
                ? '· Highlight active'
                : tool === 'underline'
                ? '· Underline active'
                : '· Text Reflow'}
            </span>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <div className="inline-flex items-center rounded-lg border border-current/25 overflow-hidden">
              <button
                type="button"
                data-testid="reflow-font-dec"
                onClick={() => {
                  captureTypographyAnchor();
                  setFontSize((s) => Math.max(14, s - 1));
                }}
                aria-label="Decrease reading font size"
                className="relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[34px] min-w-[34px] px-2 flex items-center justify-center hover:bg-current/10"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="px-2 py-0.5 font-mono-num text-[11px] font-medium">
                {fontSize}px
              </span>
              <button
                type="button"
                data-testid="reflow-font-inc"
                onClick={() => {
                  captureTypographyAnchor();
                  setFontSize((s) => Math.min(26, s + 1));
                }}
                aria-label="Increase reading font size"
                className="relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[34px] min-w-[34px] px-2 flex items-center justify-center hover:bg-current/10"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              data-testid="reflow-font-family-btn"
              onClick={() => {
                captureTypographyAnchor();
                setFontFamily((f) => (f === 'serif' ? 'sans' : 'serif'));
              }}
              className="relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[34px] rounded-lg border border-current/25 px-3 py-1 text-[11px] font-medium hover:bg-current/10 whitespace-nowrap"
              title="Switch font family"
            >
              <Type className="w-3 h-3" />
              {fontFamily === 'serif' ? 'Serif' : 'Sans'}
            </button>

            <button
              type="button"
              data-testid="reflow-spacing-btn"
              onClick={cycleLineSpacing}
              className="relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[34px] rounded-lg border border-current/25 px-3 py-1 text-[11px] font-medium hover:bg-current/10 capitalize whitespace-nowrap"
              title="Cycle line spacing"
            >
              <AlignJustify className="w-3 h-3" />
              {lineSpacing}
            </button>

            <button
              type="button"
              data-testid="reflow-seamless-flow-btn"
              aria-pressed={seamlessFlow}
              onClick={() => {
                captureTypographyAnchor();
                setSeamlessFlow((v) => !v);
              }}
              className={`relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[34px] rounded-lg border px-2.5 py-1 text-[11px] font-medium whitespace-nowrap transition-colors ${
                seamlessFlow
                  ? isEinkDark
                    ? 'border-white bg-white text-black'
                    : isEinkLight
                    ? 'border-black bg-black text-white'
                    : isNight
                    ? 'border-[var(--vade-pacer-night-accent,#4DA897)]/60 bg-[var(--vade-pacer-night-accent,#4DA897)]/15 text-[var(--vade-pacer-night-accent,#7CD0BF)]'
                    : 'border-[var(--vade-accent-border)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)]'
                  : 'border-current/25 hover:bg-current/10 opacity-80'
              }`}
              title={
                seamlessFlow
                  ? 'Seamless cross-page paragraph flow ON'
                  : 'Show visual breaks at every page boundary'
              }
            >
              <BookOpen className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span>{seamlessFlow ? 'Flow' : 'Breaks'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Floating, Movable, Theme-Matched Selection & Unified Note Window */}
      {selectionPrompt &&
        tool === 'read' &&
        (onCreateAnnotationFromReflow || onCreateCardFromText || onSendToStudyNote) && (() => {
          const useCompactLandscapeNote = showReflowNoteComposer && isCompactLandscape;
          const secondaryBtnClass =
            'relative before:content-[\'\'] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1.5 rounded-lg bg-[var(--vade-surface-subtle)] hover:bg-[var(--vade-surface-hover)] text-[var(--vade-ink)] border border-[var(--vade-border)] eink:bg-white eink:border-black eink:text-black eink:hover:bg-black eink:hover:text-white eink-dark:bg-black eink-dark:border-white eink-dark:text-white eink-dark:hover:bg-white eink-dark:hover:text-black text-xs font-medium whitespace-nowrap shrink-0 transition-colors';
          const activeBtnClass =
            'relative before:content-[\'\'] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1.5 rounded-lg bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] border border-[var(--vade-accent-border)] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors';
          const primaryBtnClass =
            'relative before:content-[\'\'] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[34px] px-3.5 py-1.5 rounded-lg bg-[var(--vade-accent)] hover:bg-[var(--vade-accent-hover)] text-[var(--vade-on-accent)] border border-transparent eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors';
          const subtleChipClass =
            'relative before:content-[\'\'] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center justify-center gap-1 min-h-[32px] px-3 py-1 rounded-lg bg-[var(--vade-surface-subtle)] hover:bg-[var(--vade-surface-hover)] text-[var(--vade-ink)] border border-[var(--vade-border)] eink:bg-white eink:border-black eink:text-black eink:hover:bg-black eink:hover:text-white eink-dark:bg-black eink-dark:border-white eink-dark:text-white eink-dark:hover:bg-white eink-dark:hover:text-black text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors';

          const handleSaveReflowNote = (e?: React.FormEvent) => {
            e?.preventDefault();
            const cleaned = reflowNoteDraft.trim();
            commitReflowAnnotation(
              selectionPrompt.pageNumber,
              'highlight',
              highlightColor,
              selectionPrompt.text,
              selectionPrompt.contextText,
              false,
              cleaned || undefined,
              selectionPrompt.pageSegments
            );
            setShowReflowNoteComposer(false);
            setReflowNoteDraft('');
          };

          const handleSendReflowDraftToStudyNote = () => {
            if (!onSendToStudyNote) return;
            const entry = cacheRef.current.get(selectionPrompt.pageNumber);
            const rects = entry?.positioned
              ? matchSelectedTextToPdfRects(
                  entry.positioned,
                  selectionPrompt.text,
                  selectionPrompt.contextText
                )
              : [];
            const cleaned = reflowNoteDraft.trim();
            onSendToStudyNote(
              selectionPrompt.pageNumber,
              selectionPrompt.text,
              rects,
              cleaned || undefined
            );
            setShowReflowNoteComposer(false);
            setReflowNoteDraft('');
            clearCustomSelection();
          };

          const positionStyle: React.CSSProperties | undefined = reflowBarManualCoords
            ? { left: `${reflowBarManualCoords.left}px`, top: `${reflowBarManualCoords.top}px` }
            : isKeyboardOpen
            ? { bottom: `${bottomInset + 8}px`, left: '50%', transform: 'translateX(-50%)' }
            : undefined;

          const fallbackBottomClass = pacerEnabled
            ? chromeVisible
              ? 'bottom-[calc(132px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] left-1/2 -translate-x-1/2'
              : 'bottom-[calc(78px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] left-1/2 -translate-x-1/2'
            : chromeVisible
            ? 'bottom-[calc(68px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] left-1/2 -translate-x-1/2'
            : 'bottom-[calc(16px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] left-1/2 -translate-x-1/2';

          return (
            <div
              ref={reflowSelectionBarRef}
              data-testid="reflow-selection-bar"
              data-floating-moved={reflowBarManualCoords ? 'true' : 'false'}
              data-dragging-hidden={isCustomDragging ? 'true' : 'false'}
              onClick={(e) => e.stopPropagation()}
              onPointerDown={(e) => e.stopPropagation()}
              style={positionStyle}
              className={`fixed z-50 ${
                useCompactLandscapeNote
                  ? 'w-[min(680px,calc(100vw-16px))] px-3 py-2'
                  : showReflowNoteComposer
                    ? 'w-[min(32rem,calc(100vw-16px))] px-3 pt-1.5 pb-2.5'
                    : 'max-w-[calc(100vw-16px)] px-3 pt-1.5 pb-2.5'
              } vade-vv-modal-max-h overflow-y-auto overscroll-contain flex flex-col gap-1.5 rounded-2xl bg-[var(--vade-surface-card)]/96 eink:bg-white eink-dark:bg-black text-[var(--vade-ink)] eink:text-black eink-dark:text-white border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white shadow-xl eink:shadow-none eink-dark:shadow-none backdrop-blur-md vade-popover-in ${
                isReflowBarDragging
                  ? 'transition-none select-none'
                  : 'transition-[opacity,transform] duration-120 ease-out'
              } ${positionStyle ? '' : fallbackBottomClass} ${
                isCustomDragging
                  ? 'opacity-0 translate-y-1.5 pointer-events-none'
                  : 'opacity-100 translate-y-0'
              }`}
            >
              {/* Drag Handle + Header Row */}
              <div
                role="group"
                aria-label="Drag to move floating selection window"
                title="Drag to move window (double-tap to reset position)"
                data-testid="reflow-selection-drag-handle"
                onPointerDown={handleReflowBarDragPointerDown}
                onDoubleClick={resetReflowBarPosition}
                className="flex flex-col gap-1 cursor-grab active:cursor-grabbing touch-none select-none"
              >
                <div className="flex justify-center pt-0.5" aria-hidden="true">
                  <span className="w-9 h-1 rounded-full bg-[var(--vade-border-strong)] eink:bg-black eink-dark:bg-white opacity-70" />
                </div>

                <div className="flex items-center justify-between gap-2 min-w-0">
                  {useCompactLandscapeNote ? (
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <GripHorizontal
                        className="w-3.5 h-3.5 text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white shrink-0"
                        aria-hidden="true"
                      />
                      <button
                        type="button"
                        onClick={() => setShowReflowNoteComposer(false)}
                        aria-label="Back to selection actions"
                        className={subtleChipClass}
                      >
                        <ChevronLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Actions</span>
                      </button>
                      <p className="text-[11px] text-[var(--vade-ink-muted)] eink:text-neutral-800 eink-dark:text-neutral-300 truncate min-w-0">
                        {selectionPrompt.text}
                      </p>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 min-w-0">
                      <GripHorizontal
                        className="w-3.5 h-3.5 text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white shrink-0 mr-0.5"
                        aria-hidden="true"
                      />
                      {(Object.keys(HIGHLIGHT_STYLES) as HighlightColor[]).map((col) => (
                        <button
                          key={col}
                          type="button"
                          data-testid={`reflow-select-color-${col}`}
                          aria-label={`Highlight in ${HIGHLIGHT_STYLES[col].label}`}
                          onClick={() => {
                            onSelectHighlightColor(col);
                            commitReflowAnnotation(
                              selectionPrompt.pageNumber,
                              'highlight',
                              col,
                              selectionPrompt.text,
                              selectionPrompt.contextText,
                              false,
                              undefined,
                              selectionPrompt.pageSegments
                            );
                          }}
                          className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full ${HIGHLIGHT_STYLES[col].swatch} border border-black/15 dark:border-white/20 eink:border-black/60 eink-dark:border-white/70 transition-transform ${
                            highlightColor === col
                              ? 'ring-2 ring-[var(--vade-ink)] ring-offset-2 ring-offset-[var(--vade-surface-card)] eink:ring-black eink:ring-offset-white eink-dark:ring-white eink-dark:ring-offset-black scale-105'
                              : 'opacity-85 hover:opacity-100 hover:scale-105'
                          }`}
                        />
                      ))}
                    </div>
                  )}

                  <div className="flex items-center gap-1.5 shrink-0">
                    {useCompactLandscapeNote &&
                      (Object.keys(HIGHLIGHT_STYLES) as HighlightColor[]).map((col) => (
                        <button
                          key={col}
                          type="button"
                          data-testid={`reflow-select-color-${col}`}
                          aria-label={`Select ${HIGHLIGHT_STYLES[col].label} highlight color`}
                          onClick={() => onSelectHighlightColor(col)}
                          className={`w-5 h-5 rounded-full ${HIGHLIGHT_STYLES[col].swatch} border border-black/15 dark:border-white/20 transition-transform ${
                            highlightColor === col
                              ? 'ring-2 ring-[var(--vade-ink)] ring-offset-1 ring-offset-[var(--vade-surface-card)] eink:ring-black eink:ring-offset-white eink-dark:ring-white eink-dark:ring-offset-black scale-110'
                              : 'opacity-80 hover:opacity-100'
                          }`}
                        />
                      ))}
                    <button
                      type="button"
                      aria-label="Dismiss selection toolbar"
                      onClick={clearCustomSelection}
                      className="relative before:content-[''] before:absolute before:-inset-1 min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-[var(--vade-ink-muted)] hover:text-[var(--vade-ink)] hover:bg-[var(--vade-surface-hover)] eink:text-black eink:hover:bg-neutral-100 eink-dark:text-white eink-dark:hover:bg-neutral-900 shrink-0 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {useCompactLandscapeNote ? (
                <form onSubmit={handleSaveReflowNote} className="space-y-1.5">
                  <UnifiedMarkdownEditor
                    editorKey={`reflow-sel-${selectionPrompt.text.slice(0, 32)}`}
                    density="floating"
                    defaultMode="edit"
                    value={reflowNoteDraft}
                    onChange={setReflowNoteDraft}
                    textareaRef={reflowNoteInputRef}
                    autoFocus
                    rows={2}
                    onSubmitShortcut={() => handleSaveReflowNote()}
                    testIdPrefix="reflow-note-md"
                    placeholder="Write note or clinical pearl (/ for templates & callouts)…"
                  />
                  <div className="flex items-center justify-end gap-1.5">
                    {onSendToStudyNote && (
                      <button
                        type="button"
                        data-testid="reflow-select-cite"
                        aria-label="Send note and citation to Study Note"
                        onClick={handleSendReflowDraftToStudyNote}
                        className={`${subtleChipClass} min-h-[34px]`}
                      >
                        <NotebookPen
                          className="w-3.5 h-3.5 text-[var(--vade-accent-text)] eink:text-current eink-dark:text-current shrink-0"
                          aria-hidden="true"
                        />
                        <span>Study Note</span>
                      </button>
                    )}
                    {onCreateAnnotationFromReflow && (
                      <button
                        type="submit"
                        data-testid="reflow-save-note-btn"
                        className={`${primaryBtnClass} justify-center min-h-[34px]`}
                      >
                        <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Save Note</span>
                      </button>
                    )}
                  </div>
                </form>
              ) : (
                <>
                  {/* Row 2: Unified Actions (collapses to 1 clean horizontal strip while note composer is open) */}
                  <div
                    className={
                      showReflowNoteComposer
                        ? 'flex items-center gap-1.5 flex-nowrap overflow-x-auto overscroll-x-contain vade-no-scrollbar py-0.5'
                        : 'flex items-center gap-1.5 flex-wrap'
                    }
                  >
                    {onCreateAnnotationFromReflow && (
                      <button
                        type="button"
                        data-testid="reflow-select-underline"
                        onClick={() =>
                          commitReflowAnnotation(
                            selectionPrompt.pageNumber,
                            'underline',
                            highlightColor,
                            selectionPrompt.text,
                            selectionPrompt.contextText,
                            false,
                            undefined,
                            selectionPrompt.pageSegments
                          )
                        }
                        className={secondaryBtnClass}
                      >
                        <UnderlineIcon
                          className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 eink:text-current eink-dark:text-current shrink-0"
                          aria-hidden="true"
                        />
                        <span>Underline</span>
                      </button>
                    )}

                    {(onCreateAnnotationFromReflow || onSendToStudyNote) && (
                      <button
                        type="button"
                        data-testid="reflow-select-note"
                        aria-expanded={showReflowNoteComposer}
                        onClick={() => setShowReflowNoteComposer((open) => !open)}
                        className={showReflowNoteComposer ? activeBtnClass : secondaryBtnClass}
                      >
                        <StickyNote
                          className="w-3.5 h-3.5 text-[var(--vade-accent-text)] eink:text-current eink-dark:text-current shrink-0"
                          aria-hidden="true"
                        />
                        <span>+ Note</span>
                      </button>
                    )}

                    {onCreateCardFromText && (
                      <button
                        type="button"
                        data-testid="reflow-select-card"
                        onClick={() => {
                          onCreateCardFromText(selectionPrompt.pageNumber, selectionPrompt.text);
                          clearCustomSelection();
                        }}
                        className={primaryBtnClass}
                      >
                        <Layers className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>+ Card</span>
                      </button>
                    )}

                    {onCompareAcrossBooks && (
                      <button
                        type="button"
                        data-testid="reflow-select-compare"
                        onClick={() => {
                          onCompareAcrossBooks(selectionPrompt.text);
                          clearCustomSelection();
                        }}
                        className={secondaryBtnClass}
                      >
                        <Library
                          className="w-3.5 h-3.5 text-[var(--vade-accent-text)] eink:text-current eink-dark:text-current shrink-0"
                          aria-hidden="true"
                        />
                        <span>Compare</span>
                      </button>
                    )}

                    {onListenSelection && (
                      <button
                        type="button"
                        data-testid="reflow-select-listen"
                        aria-label={isSpeakingSelection ? 'Stop reading selection aloud' : 'Read selection aloud'}
                        aria-pressed={isSpeakingSelection}
                        onClick={() => onListenSelection(selectionPrompt.text, selectionPrompt.pageNumber)}
                        className={isSpeakingSelection ? activeBtnClass : secondaryBtnClass}
                      >
                        {isSpeakingSelection ? (
                          <Square className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        ) : (
                          <Volume2
                            className="w-3.5 h-3.5 text-[var(--vade-accent-text)] eink:text-current eink-dark:text-current shrink-0"
                            aria-hidden="true"
                          />
                        )}
                        <span>{isSpeakingSelection ? 'Stop' : 'Listen'}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      aria-label="Copy selected text"
                      onClick={() => {
                        const textToCopy = selectionPrompt.text;
                        clearCustomSelection();
                        if (textToCopy) {
                          void copyTextWithFallback(textToCopy).then((copied) => {
                            if (copied) onCopyPassage?.(textToCopy);
                          });
                        }
                      }}
                      className="relative before:content-[''] before:absolute before:-inset-1 inline-flex items-center justify-center min-h-[34px] min-w-[34px] rounded-lg text-[var(--vade-ink-muted)] hover:text-[var(--vade-ink)] hover:bg-[var(--vade-surface-hover)] border border-transparent eink:border-black eink:text-black eink:hover:bg-black eink:hover:text-white eink-dark:border-white eink-dark:text-white eink-dark:hover:bg-white eink-dark:hover:text-black shrink-0 transition-colors"
                    >
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  {/* Unified Inline Note Composer (Save on Highlight OR Send to Study Note) */}
                  {showReflowNoteComposer && (
                    <form
                      onSubmit={handleSaveReflowNote}
                      className="pt-1.5 border-t border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white/40 flex flex-col gap-2"
                    >
                      <UnifiedMarkdownEditor
                        editorKey={`reflow-sel-${selectionPrompt.text.slice(0, 32)}`}
                        density="floating"
                        defaultMode="edit"
                        value={reflowNoteDraft}
                        onChange={setReflowNoteDraft}
                        textareaRef={reflowNoteInputRef}
                        autoFocus
                        onSubmitShortcut={() => handleSaveReflowNote()}
                        testIdPrefix="reflow-note-md"
                        placeholder="Add note, / for callouts & templates, or build a table…"
                      />
                      <div className="flex flex-wrap items-center justify-end gap-1.5">
                        {onSendToStudyNote && (
                          <button
                            type="button"
                            data-testid="reflow-select-cite"
                            aria-label="Send selected passage and note draft to Study Note"
                            onClick={handleSendReflowDraftToStudyNote}
                            className={`${subtleChipClass} min-h-[34px]`}
                          >
                            <NotebookPen
                              className="w-3.5 h-3.5 text-[var(--vade-accent-text)] eink:text-current eink-dark:text-current shrink-0"
                              aria-hidden="true"
                            />
                            <span>Study Note</span>
                          </button>
                        )}
                        {onCreateAnnotationFromReflow && (
                          <button
                            type="submit"
                            data-testid="reflow-save-note-btn"
                            className={primaryBtnClass}
                          >
                            <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>Save Note</span>
                          </button>
                        )}
                      </div>
                    </form>
                  )}
                </>
              )}
            </div>
          );
        })()}

      {/* Continuous EPUB-like single-column scroll stream */}
      <div
        ref={scrollContainerRef}
        onPointerDown={handleStreamPointerDown}
        onPointerMove={handleStreamPointerMove}
        onPointerUp={handleStreamPointerEnd}
        onPointerCancel={handleStreamPointerEnd}
        onContextMenu={(e) => {
          if (nativeAndroid || customSelectionRef.current) {
            e.preventDefault();
          }
        }}
        onMouseUp={nativeAndroid ? undefined : handleSelectionCheck}
        onTouchEnd={
          nativeAndroid
            ? undefined
            : () => {
                if (customSelectionRef.current) return;
                if (touchSelectionTimerRef.current !== null) {
                  window.clearTimeout(touchSelectionTimerRef.current);
                }
                touchSelectionTimerRef.current = window.setTimeout(handleSelectionCheck, 140);
              }
        }
        onClick={(e) => {
          if (e.detail > 1) return;
          if (Date.now() < suppressNextClickUntilRef.current) return;
          const target = e.target as HTMLElement | null;
          if (
            target?.closest(
              'button, a, input, textarea, [data-reflow-selection-handle], [data-reflow-annot-id]'
            )
          ) {
            return;
          }
          if (customSelectionRef.current || selectionPrompt) {
            clearCustomSelection();
            return;
          }
          const sel = window.getSelection();
          if (sel && !sel.isCollapsed && sel.toString().trim().length > 0) return;
          if (pacerEnabled && tool === 'read' && onPacerSelectWord) {
            const wordEl = target?.closest<HTMLElement>('[data-pacer-word-idx]');
            if (wordEl) {
              const pgAttr = Number(wordEl.dataset.pacerPage);
              const idxAttr = Number(wordEl.dataset.pacerWordIdx);
              if (Number.isFinite(pgAttr) && Number.isFinite(idxAttr)) {
                onPacerSelectWord(pgAttr, idxAttr);
                return;
              }
            }
          }
          const rect = e.currentTarget.getBoundingClientRect();
          const xFraction = rect.width > 0 ? (e.clientX - rect.left) / rect.width : 0.5;
          const yFraction = rect.height > 0 ? (e.clientY - rect.top) / rect.height : 0.5;
          const tapAction = evaluateReaderTapZone({
            xFraction,
            yFraction,
            isEinkTapZonesEnabled: false,
            mode: 'reflow',
          });
          if (tapAction !== 'center') return;
          onToggleChrome();
        }}
        className={`flex-1 overflow-y-auto overflow-x-hidden px-4 sm:px-8 py-6 ${
          nativeAndroid ? 'vade-reflow-native-custom select-none' : 'select-text'
        } ${isCustomDragging ? 'touch-none' : ''}`}
      >
        <div
          ref={contentWrapperRef}
          data-speech-spotlight={spotlightActive && pacerEnabled ? 'true' : undefined}
          className={`relative mx-auto w-full max-w-[68ch] space-y-6 ${pacerEnabled ? 'pb-32' : 'pb-20'}`}
          style={{
            fontFamily:
              fontFamily === 'serif'
                ? 'Georgia, "Fraunces", Cambria, "Times New Roman", serif'
                : 'var(--font-sans)',
            fontSize: `${fontSize}px`,
            lineHeight: lineHeightValue,
          }}
        >
          {/* Custom Word-Snap Reflow Selection Quads + Teardrop Drag Handles (zero native ActionMode conflict) */}
          {customSelection && customSelection.rects.length > 0 && (
            <>
              <svg
                data-testid="reflow-custom-selection-overlay"
                aria-hidden="true"
                className="pointer-events-none select-none absolute inset-0 w-full h-full z-20 overflow-visible"
                style={{
                  mixBlendMode: isNight || isEinkDark ? 'screen' : 'multiply',
                }}
              >
                {customSelection.rects.map((rc, idx) =>
                  customSelection.kind === 'underline' ? (
                    <rect
                      key={idx}
                      data-testid="reflow-custom-selection-rect"
                      x={rc.left.toFixed(1)}
                      y={(rc.top + rc.height - 2.5).toFixed(1)}
                      width={Math.max(4, rc.width).toFixed(1)}
                      height="2.5"
                      rx="1"
                      fill={customHighlightVisual.stroke}
                      opacity="0.92"
                    />
                  ) : (
                    <rect
                      key={idx}
                      data-testid="reflow-custom-selection-rect"
                      x={rc.left.toFixed(1)}
                      y={rc.top.toFixed(1)}
                      width={Math.max(4, rc.width).toFixed(1)}
                      height={Math.max(8, rc.height).toFixed(1)}
                      rx="3"
                      fill={customHighlightVisual.fill}
                      opacity={customHighlightVisual.opacity}
                    />
                  )
                )}
              </svg>

              {tool === 'read' && (
                <svg
                  data-testid="reflow-custom-selection-handles"
                  className="pointer-events-none select-none absolute inset-0 w-full h-full z-30 overflow-visible"
                >
                  {/* Start Teardrop Handle */}
                  <g
                    data-testid="reflow-selection-handle-start"
                    data-reflow-selection-handle="start"
                    data-active={activeReflowHandle === 'start' ? 'true' : 'false'}
                    role="slider"
                    aria-label="Reflow selection start handle"
                    transform={`translate(${customSelection.handles.start.x.toFixed(1)}, ${customSelection.handles.start.yBottom.toFixed(1)})`}
                    className="pointer-events-auto touch-none cursor-grab active:cursor-grabbing"
                    onPointerDown={(e) => handleReflowTeardropPointerDown('start', e)}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <line
                      x1={0}
                      y1={(-Math.max(10, customSelection.handles.start.yBottom - customSelection.handles.start.yTop)).toFixed(1)}
                      x2={0}
                      y2={2}
                      stroke={customHighlightVisual.halo}
                      strokeWidth={4.2}
                      strokeLinecap="round"
                    />
                    <line
                      x1={0}
                      y1={(-Math.max(10, customSelection.handles.start.yBottom - customSelection.handles.start.yTop)).toFixed(1)}
                      x2={0}
                      y2={2}
                      stroke={customHighlightVisual.accent}
                      strokeWidth={2.4}
                      strokeLinecap="round"
                    />
                    <path
                      d="M 0 0 L 0 9.5 A 8.5 8.5 0 1 1 -9.35 5.68 Z"
                      fill={customHighlightVisual.accent}
                      stroke={customHighlightVisual.halo}
                      strokeWidth={2}
                      strokeLinejoin="round"
                      transform={
                        activeReflowHandle === 'start'
                          ? 'translate(-5 10) scale(1.16) translate(5 -10)'
                          : undefined
                      }
                    />
                    <circle cx={-5} cy={10} r={24} fill="transparent" />
                  </g>

                  {/* End Teardrop Handle */}
                  <g
                    data-testid="reflow-selection-handle-end"
                    data-reflow-selection-handle="end"
                    data-active={activeReflowHandle === 'end' ? 'true' : 'false'}
                    role="slider"
                    aria-label="Reflow selection end handle"
                    transform={`translate(${customSelection.handles.end.x.toFixed(1)}, ${customSelection.handles.end.yBottom.toFixed(1)})`}
                    className="pointer-events-auto touch-none cursor-grab active:cursor-grabbing"
                    onPointerDown={(e) => handleReflowTeardropPointerDown('end', e)}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <line
                      x1={0}
                      y1={(-Math.max(10, customSelection.handles.end.yBottom - customSelection.handles.end.yTop)).toFixed(1)}
                      x2={0}
                      y2={2}
                      stroke={customHighlightVisual.halo}
                      strokeWidth={4.2}
                      strokeLinecap="round"
                    />
                    <line
                      x1={0}
                      y1={(-Math.max(10, customSelection.handles.end.yBottom - customSelection.handles.end.yTop)).toFixed(1)}
                      x2={0}
                      y2={2}
                      stroke={customHighlightVisual.accent}
                      strokeWidth={2.4}
                      strokeLinecap="round"
                    />
                    <path
                      d="M 0 0 L 0 9.5 A 8.5 8.5 0 1 0 9.35 5.68 Z"
                      fill={customHighlightVisual.accent}
                      stroke={customHighlightVisual.halo}
                      strokeWidth={2}
                      strokeLinejoin="round"
                      transform={
                        activeReflowHandle === 'end'
                          ? 'translate(5 10) scale(1.16) translate(-5 -10)'
                          : undefined
                      }
                    />
                    <circle cx={5} cy={10} r={24} fill="transparent" />
                  </g>
                </svg>
              )}
            </>
          )}
          {windowRange.start > 1 && (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setWindowRange((prev) => ({
                    start: Math.max(1, prev.start - 3),
                    end: prev.end,
                  }));
                }}
                className="min-h-[38px] rounded-lg border border-current/25 px-4 py-2 text-xs font-medium hover:bg-current/10"
              >
                Load earlier pages (p. {Math.max(1, windowRange.start - 3)}–{windowRange.start - 1})
              </button>
            </div>
          )}

          {renderedPages.map((p, idx) => {
            const curEntry = cacheRef.current.get(p);
            const prevPage = idx > 0 ? renderedPages[idx - 1] : null;
            const nextPage = idx < renderedPages.length - 1 ? renderedPages[idx + 1] : null;
            const prevEntry = prevPage !== null ? cacheRef.current.get(prevPage) : undefined;
            const nextEntry = nextPage !== null ? cacheRef.current.get(nextPage) : undefined;

            const openingTopic = topicBreaks.topicByStartPage.get(p);
            const nextOpeningTopic =
              nextPage !== null ? topicBreaks.topicByStartPage.get(nextPage) : undefined;

            const incomingParagraphStitch =
              seamlessFlow && prevPage !== null
                ? canStitchCrossPageParagraphs(
                    prevEntry?.blocks,
                    curEntry?.blocks,
                    Boolean(openingTopic)
                  )
                : null;

            const incomingTableStitch =
              !incomingParagraphStitch && seamlessFlow && prevPage !== null
                ? canStitchCrossPageTables(
                    prevEntry?.blocks,
                    curEntry?.blocks,
                    Boolean(openingTopic)
                  )
                : null;

            const outgoingParagraphMatch =
              seamlessFlow && nextPage !== null
                ? canStitchCrossPageParagraphs(
                    curEntry?.blocks,
                    nextEntry?.blocks,
                    Boolean(nextOpeningTopic)
                  )
                : null;

            const outgoingTableMatch =
              !outgoingParagraphMatch && seamlessFlow && nextPage !== null
                ? canStitchCrossPageTables(
                    curEntry?.blocks,
                    nextEntry?.blocks,
                    Boolean(nextOpeningTopic)
                  )
                : null;

            const outgoingStitch: OutgoingCrossPageStitch | null =
              outgoingParagraphMatch && nextPage !== null
                ? {
                    kind: 'paragraph',
                    nextPageNumber: nextPage,
                    headBlock: outgoingParagraphMatch.headBlock,
                    joinHyphenated: outgoingParagraphMatch.joinHyphenated,
                    rawVadeAnnots: vadeAnnotationsByPage.get(nextPage) ?? EMPTY_REFLOW_PAGE_ANNOTS,
                    embeddedAnnotations: nextEntry?.embeddedAnnotations ?? EMPTY_REFLOW_PAGE_ANNOTS,
                    positioned: nextEntry?.positioned,
                    activeSearchMatch,
                  }
                : outgoingTableMatch && nextPage !== null
                ? {
                    kind: 'table',
                    nextPageNumber: nextPage,
                    headBlock: outgoingTableMatch.headTableBlock,
                    joinHyphenated: false,
                    mergedTableData: outgoingTableMatch.mergedTableData,
                    rawVadeAnnots: vadeAnnotationsByPage.get(nextPage) ?? EMPTY_REFLOW_PAGE_ANNOTS,
                    embeddedAnnotations: nextEntry?.embeddedAnnotations ?? EMPTY_REFLOW_PAGE_ANNOTS,
                    positioned: nextEntry?.positioned,
                    activeSearchMatch,
                  }
                : null;

            const prevBlocks = cacheRef.current.get(p - 1)?.blocks;
            const prevLastText = prevBlocks
              ? [...prevBlocks].reverse().find((b) => b.kind !== 'figure' && b.kind !== 'table')
              : undefined;

            return (
              <ReflowPageSection
                key={p}
                pageNumber={p}
                totalPages={totalPages}
                entry={curEntry}
                prevEndedMidSentence={Boolean(prevLastText?.endsMidSentence)}
                skipFirstBlockId={
                  incomingParagraphStitch?.headBlock.id ??
                  incomingTableStitch?.headTableBlock.id
                }
                hideTopFolio={Boolean(incomingParagraphStitch || incomingTableStitch)}
                outgoingStitch={outgoingStitch}
                rawVadeAnnots={vadeAnnotationsByPage.get(p) ?? EMPTY_REFLOW_PAGE_ANNOTS}
                openingTopic={openingTopic}
                paperMode={paperMode}
                mutedClass={mutedClass}
                isEinkLight={isEinkLight}
                isEinkDark={isEinkDark}
                isNight={isNight}
                bionicReading={bionicReading}
                pacerEnabled={pacerEnabled}
                searchQuery={searchQuery}
                activeSearchMatch={activeSearchMatch}
                onSelectAnnotation={onSelectAnnotation}
                onOpenLightbox={setActiveLightboxMedia}
                onSendCropToStudyNote={onSendCropToStudyNote}
                onCreateOcclusionFromCrop={onCreateOcclusionFromCrop}
                onRegisterNode={handleRegisterPageNode}
                onPageWordsComputed={handlePageWordsComputed}
                ocrBusy={ocrBusyPage === p}
                ocrNotice={ocrNoticeByPage[p] ?? null}
                onRunPageOcr={handleRunPageOcr}
              />
            );
          })}

          {windowRange.end < totalPages && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                data-testid="reflow-load-more-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  setWindowRange((prev) => ({
                    start: prev.start,
                    end: Math.min(totalPages, prev.end + 4),
                  }));
                }}
                className="min-h-[38px] rounded-lg border border-current/25 px-4 py-2 text-xs font-semibold hover:bg-current/10"
              >
                Continue to page {windowRange.end + 1}…
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Tap-to-Zoom Lightbox for Cropped Tables, Embedded Figures, and Original Page Peeks */}
      {activeLightboxMedia && (
        <ReaderMediaLightbox
          media={activeLightboxMedia}
          pdfDoc={pdfDoc}
          paperMode={paperMode}
          cachedFullPageUrl={
            activeLightboxMedia.mode === 'full-page'
              ? peekCacheRef.current.get(activeLightboxMedia.pageNumber)
              : undefined
          }
          onCacheFullPageUrl={handleCacheFullPagePeek}
          onClose={() => setActiveLightboxMedia(null)}
          onOpenInPageView={onOpenPageInLayout}
          onSendCropToStudyNote={
            onSendCropToStudyNote && activeLightboxMedia.mode === 'crop'
              ? (imgUrl) =>
                  onSendCropToStudyNote({
                    imageUrl: imgUrl,
                    pageNumber: activeLightboxMedia.pageNumber,
                    caption: activeLightboxMedia.caption || activeLightboxMedia.title,
                    kind: activeLightboxMedia.kind === 'table' ? 'table' : 'figure',
                    pdfRect: activeLightboxMedia.pdfRect,
                  })
              : undefined
          }
          onCreateOcclusionFromCrop={
            onCreateOcclusionFromCrop && activeLightboxMedia.mode === 'crop'
              ? (imgUrl) =>
                  onCreateOcclusionFromCrop({
                    imageUrl: imgUrl,
                    pageNumber: activeLightboxMedia.pageNumber,
                    caption: activeLightboxMedia.caption || activeLightboxMedia.title,
                    kind: activeLightboxMedia.kind === 'table' ? 'table' : 'figure',
                    pdfRect: activeLightboxMedia.pdfRect,
                  })
              : undefined
          }
        />
      )}
    </div>
  );
});

ReaderReflowView.displayName = 'ReaderReflowView';
