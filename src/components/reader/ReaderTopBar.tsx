import React, { useEffect, useMemo, useRef, useState } from 'react';
import { navigateChoices } from '../SegmentedTabs';
import {
  ArrowLeft,
  BookOpen,
  Eraser,
  FileDown,
  Hand,
  List,
  Minus,
  PenTool,
  Plus,
  Redo2,
  Search,
  Undo2,
  X,
} from 'lucide-react';
import type { HighlightColor, TextbookMeta, TopicSection } from '../../types/vade';
import type { InDocPageMatch } from '../../lib/inDocSearch';
import type { ColumnSnapState } from '../../lib/pdfSmartViewport';
import type { OpenReaderTab } from '../../lib/pdfDocumentPool';
import { formatSpreadPageLabel, type SpreadPagePair } from '../../lib/readerSpread';
import { HIGHLIGHT_STYLES, PEN_WIDTH_OPTIONS, type ReaderTool } from './highlightPalette';
import { ReaderSearchBar } from './ReaderSearchBar';

interface ReaderTopBarProps {
  visible: boolean;
  activeBookId: string;
  bookTitle: string;
  currentTopic: TopicSection | null;
  spreadPair: SpreadPagePair;
  totalPages: number;
  autoCropMargins: boolean;
  columnSnap: ColumnSnapState;
  reflowMode: boolean;
  showDocSearch: boolean;
  showToc: boolean;
  unsavedAnnotCount: number;
  // Multi-volume open tabs
  openTabs: OpenReaderTab[];
  allBooks: TextbookMeta[];
  onSwitchTab?: (bookId: string) => void;
  onAddTab?: (bookId: string) => void;
  onCloseTab?: (bookId: string) => void;
  // In-doc search bar
  docSearchInputRef: React.RefObject<HTMLInputElement | null>;
  docSearchQuery: string;
  docSearchScanning: boolean;
  docSearchMatchCount: number;
  docSearchIdx: number;
  docSearchMatches?: InDocPageMatch[];
  docSearchTopics?: TopicSection[];
  onChangeDocSearchQuery: (q: string) => void;
  onStepDocSearchMatch: (delta: -1 | 1) => void;
  onSelectDocSearchMatch?: (index: number) => void;
  onCloseDocSearch: () => void;
  // Tool sub-bar
  tool: ReaderTool;
  highlightColor: HighlightColor;
  straightLineHighlight: boolean;
  penSubTool: 'draw' | 'erase';
  penStrokeWidth: number;
  palmRejection: boolean;
  canUndoAnnot: boolean;
  canRedoAnnot: boolean;
  // Actions
  onBack: () => void;
  onToggleDocSearch: () => void;
  onToggleToc: () => void;
  onOpenSaveSheet: () => void;
  onSelectColor: (col: HighlightColor) => void;
  onToggleStraightLineHighlight: () => void;
  onSelectPenSubTool: (sub: 'draw' | 'erase') => void;
  onSelectPenStrokeWidth: (widthPdf: number) => void;
  onUndoAnnot: () => void;
  onRedoAnnot: () => void;
  onTogglePalmRejection: () => void;
  onFinishTool: () => void;
  onMeasuredHeightChange?: (heightPx: number) => void;
}

export const ReaderTopBar: React.FC<ReaderTopBarProps> = React.memo(
  ({
    visible,
    activeBookId,
    bookTitle,
    currentTopic,
    spreadPair,
    totalPages,
    autoCropMargins,
    columnSnap,
    reflowMode,
    showDocSearch,
    showToc,
    unsavedAnnotCount,
    openTabs,
    allBooks,
    onSwitchTab,
    onAddTab,
    onCloseTab,
    docSearchInputRef,
    docSearchQuery,
    docSearchScanning,
    docSearchMatchCount,
    docSearchIdx,
    docSearchMatches,
    docSearchTopics,
    onChangeDocSearchQuery,
    onStepDocSearchMatch,
    onSelectDocSearchMatch,
    onCloseDocSearch,
    tool,
    highlightColor,
    straightLineHighlight,
    penSubTool,
    penStrokeWidth,
    palmRejection,
    canUndoAnnot,
    canRedoAnnot,
    onBack,
    onToggleDocSearch,
    onToggleToc,
    onOpenSaveSheet,
    onSelectColor,
    onToggleStraightLineHighlight,
    onSelectPenSubTool,
    onSelectPenStrokeWidth,
    onUndoAnnot,
    onRedoAnnot,
    onTogglePalmRejection,
    onFinishTool,
    onMeasuredHeightChange,
  }) => {
    const [showVolumePicker, setShowVolumePicker] = useState(false);
    const headerRef = useRef<HTMLElement>(null);
    const pickerRef = useRef<HTMLDivElement>(null);
    const pickerBtnRef = useRef<HTMLButtonElement>(null);

    const openTabIds = useMemo(() => new Set(openTabs.map((t) => t.bookId)), [openTabs]);
    const availableVolumes = useMemo(
      () => allBooks.filter((b) => !openTabIds.has(b.id)),
      [allBooks, openTabIds]
    );
    const showTabStrip =
      Boolean(onSwitchTab) && (openTabs.length > 1 || availableVolumes.length > 0);

    useEffect(() => {
      const node = headerRef.current;
      if (!node || !onMeasuredHeightChange) return;
      const reportHeight = () => {
        const heightPx = Math.round(node.getBoundingClientRect().height);
        if (heightPx > 0) {
          onMeasuredHeightChange(heightPx);
        }
      };
      reportHeight();
      if (typeof ResizeObserver === 'undefined') {
        window.addEventListener('resize', reportHeight);
        return () => window.removeEventListener('resize', reportHeight);
      }
      const ro = new ResizeObserver(reportHeight);
      ro.observe(node);
      return () => ro.disconnect();
    }, [onMeasuredHeightChange]);

    // Close picker when bars hide or user clicks outside
    useEffect(() => {
      if (!visible && showVolumePicker) {
        setShowVolumePicker(false);
      }
    }, [visible, showVolumePicker]);

    useEffect(() => {
      if (!showVolumePicker) return;
      const onPointerDown = (e: PointerEvent) => {
        const target = e.target as Node | null;
        if (!target) return;
        if (pickerRef.current?.contains(target) || pickerBtnRef.current?.contains(target)) {
          return;
        }
        setShowVolumePicker(false);
      };
      document.addEventListener('pointerdown', onPointerDown);
      return () => document.removeEventListener('pointerdown', onPointerDown);
    }, [showVolumePicker]);

    return (
      <header
        ref={headerRef}
        aria-hidden={!visible}
        className={`absolute top-0 inset-x-0 z-30 pt-safe bg-[var(--vade-surface-bar)] eink:bg-white eink-dark:bg-black backdrop-blur-md border-b border-[var(--vade-border-subtle)] eink:border-b-[1.5px] eink:border-black eink-dark:border-b-[1.5px] eink-dark:border-white transition-transform duration-200 ease-out ${
          visible ? 'translate-y-0' : '-translate-y-full pointer-events-none'
        }`}
      >
        {/* Slim Primary Reader Header (52px) */}
        <div className="h-[52px] px-2 sm:px-4 flex items-center justify-between gap-1.5 sm:gap-2">
          <div className="flex items-center gap-1 min-w-0 flex-1">
            <button
              type="button"
              onClick={onBack}
              aria-label="Return to reading desk"
              className="vade-icon-btn shrink-0"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="min-w-0 flex-1">
              <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white truncate leading-tight">
                {currentTopic ? currentTopic.title : bookTitle}
              </p>
              <p
                data-testid="reader-folio-label"
                className="text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300 font-mono-num truncate leading-tight mt-0.5"
              >
                {formatSpreadPageLabel(spreadPair, totalPages)}
                {reflowMode ? ' · Reflow' : ''}
                {autoCropMargins ? ' · Cropped' : ''}
                {columnSnap !== 'full'
                  ? ` · ${columnSnap === 'left' ? 'Left col' : 'Right col'}`
                  : ''}
                {currentTopic ? (
                  <span className="hidden md:inline">
                    {currentTopic.endPage > currentTopic.startPage
                      ? ` · pp. ${currentTopic.startPage}–${currentTopic.endPage}`
                      : ` · p. ${currentTopic.startPage}`}
                  </span>
                ) : null}
              </p>
            </div>
          </div>

          {/* Primary Header Actions: Annotation Undo/Redo, Search, TOC, Save PDF */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              data-testid="annot-undo-btn"
              disabled={!canUndoAnnot}
              onClick={onUndoAnnot}
              aria-label="Undo last annotation"
              title="Undo annotation"
              className="vade-icon-btn"
            >
              <Undo2 className="w-4 h-4" />
            </button>

            <button
              type="button"
              data-testid="annot-redo-btn"
              disabled={!canRedoAnnot}
              onClick={onRedoAnnot}
              aria-label="Redo annotation"
              title="Redo annotation"
              className="vade-icon-btn"
            >
              <Redo2 className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onToggleDocSearch}
              aria-label="Search inside this textbook"
              aria-pressed={showDocSearch}
              className={`vade-icon-btn ${
                showDocSearch
 ? '!bg-[var(--vade-accent-tint)] !text-[var(--vade-accent-text)] eink:!bg-black eink:!text-white eink-dark:!bg-white eink-dark:!text-black'
                  : ''
              }`}
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              type="button"
              data-testid="reader-toc-btn"
              onClick={onToggleToc}
              aria-label="Open textbook table of contents"
              aria-pressed={showToc}
              className={`vade-icon-btn ${
                showToc
 ? '!bg-[var(--vade-accent-tint)] !text-[var(--vade-accent-text)] eink:!bg-black eink:!text-white eink-dark:!bg-white eink-dark:!text-black'
                  : ''
              }`}
            >
              <List className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onOpenSaveSheet}
              aria-label={
                unsavedAnnotCount > 0
                  ? `Save ${unsavedAnnotCount} highlights into PDF`
                  : 'Save highlights into PDF'
              }
              className={`vade-btn-secondary w-9 sm:w-auto !px-0 sm:!px-3.5 text-xs ${
                unsavedAnnotCount > 0
                  ? '!bg-amber-700/12 !text-amber-800 dark:!bg-amber-500/18 dark:!text-amber-300 !border-amber-600/35 eink:!bg-black eink:!text-white eink:!border-black eink-dark:!bg-white eink-dark:!text-black eink-dark:!border-white font-semibold'
                  : ''
              }`}
            >
              <FileDown className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">
                {unsavedAnnotCount > 0 ? `Save (${unsavedAnnotCount})` : 'Save PDF'}
              </span>
            </button>
          </div>
        </div>

        {/* Multi-Volume Open Textbooks Tab Strip (36px, auto-hides with header) */}
        {showTabStrip && (
          <div
            data-testid="reader-volume-tabs"
            className="relative min-h-[40px] h-[40px] px-2 sm:px-4 py-1 border-t border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white/40 flex items-center gap-1.5"
          >
            <div
              role="tablist"
              aria-label="Open textbook volumes"
              onKeyDown={navigateChoices}
              className="flex-1 min-w-0 flex items-center gap-1.5 overflow-x-auto vade-no-scrollbar h-full"
            >
              {openTabs.map((tab) => {
                const isActive = tab.bookId === activeBookId;
                return (
                  <div
                    key={tab.bookId}
                    className={`group relative h-full inline-flex items-center gap-1 max-w-[200px] sm:max-w-[230px] shrink-0 rounded-lg border transition-colors ${
                      isActive
                        ? 'border-[var(--vade-accent-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-accent-soft)] eink:bg-black eink-dark:bg-white text-slate-900 dark:text-white eink:text-white eink-dark:text-black'
                        : 'border-transparent text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 hover:bg-[var(--vade-surface-hover)] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      tabIndex={isActive ? 0 : -1}
                      data-testid={`reader-tab-${tab.bookId}`}
                      onClick={() => {
                        if (!isActive) onSwitchTab?.(tab.bookId);
                      }}
                      className="h-full ps-2.5 pe-1.5 py-1 flex items-center gap-1.5 min-w-0 text-start text-[11px] font-medium"
                    >
                      <span className={`truncate ${isActive ? 'font-semibold' : ''}`}>
                        {tab.title}
                      </span>
                      <span className="font-mono-num text-[10px] opacity-65 shrink-0">
                        p.{tab.pageNumber}
                      </span>
                    </button>
                    {openTabs.length > 1 && onCloseTab && (
                      <button
                        type="button"
                        aria-label={`Close ${tab.title} tab`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onCloseTab(tab.bookId);
                        }}
                        className="relative w-6 h-6 me-0.5 rounded-md flex items-center justify-center opacity-70 hover:opacity-100 hover:bg-slate-200/70 dark:hover:bg-white/10 eink:hover:bg-neutral-200 eink-dark:hover:bg-white/15 shrink-0 before:content-[''] before:absolute before:-inset-y-1.5 before:-inset-x-1"
                      >
                        <X className="w-3 h-3" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {/* + Open Volume Tab Picker Trigger */}
            {availableVolumes.length > 0 && onAddTab && (
              <div className="relative shrink-0">
                <button
                  ref={pickerBtnRef}
                  type="button"
                  data-testid="reader-add-volume-tab-btn"
                  aria-label="Open another textbook volume in a tab"
                  aria-expanded={showVolumePicker}
                  onClick={() => setShowVolumePicker((o) => !o)}
                  className={`vade-btn-ghost !min-h-[30px] !px-2.5 !py-1 text-[11px] ${
                    showVolumePicker
 ? '!bg-[var(--vade-accent-tint)] !text-[var(--vade-accent-text)] eink:!bg-black eink:!text-white eink-dark:!bg-white eink-dark:!text-black'
                      : ''
                  }`}
                >
                  <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="hidden sm:inline">Volume</span>
                </button>

                {showVolumePicker && (
                  <div
                    ref={pickerRef}
                    role="menu"
                    aria-label="Open textbook volume"
                    data-testid="reader-volume-picker-menu"
                    className="absolute end-0 top-[calc(100%+6px)] z-50 w-72 max-w-[calc(100vw-20px)] max-h-[min(300px,calc(var(--vade-vv-height,100dvh)-120px))] overflow-y-auto rounded-xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white shadow-2xl p-1.5 vade-popover-in"
                  >
                    <p className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 eink:text-neutral-700 eink-dark:text-neutral-300">
                      Open Textbook in Tab
                    </p>
                    {availableVolumes.map((vol) => (
                      <button
                        key={vol.id}
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setShowVolumePicker(false);
                          onAddTab(vol.id);
                        }}
                        className="w-full min-h-[40px] px-3.5 py-2 rounded-lg flex items-center gap-2.5 text-start hover:bg-[var(--vade-surface-hover)] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15 transition-colors"
                      >
                        <BookOpen
                          className="w-4 h-4 shrink-0 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white"
                          aria-hidden="true"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-medium text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white truncate">
                            {vol.title}
                          </p>
                          <p className="text-[10px] font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300">
                            p. {vol.lastViewedPage ?? vol.coreStartPage} / {vol.totalPages}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* In-Document Page Search & Jump-to-Match Bar */}
        {showDocSearch && (
          <ReaderSearchBar
            inputRef={docSearchInputRef}
            query={docSearchQuery}
            scanning={docSearchScanning}
            matchCount={docSearchMatchCount}
            activeMatchIdx={docSearchIdx}
            matches={docSearchMatches}
            topics={docSearchTopics}
            onChangeQuery={onChangeDocSearchQuery}
            onStepMatch={onStepDocSearchMatch}
            onSelectMatch={onSelectDocSearchMatch}
            onClose={onCloseDocSearch}
            isBottomRow={tool === 'read'}
          />
        )}

        {/* Tool sub-bar when Highlight, Underline, Free Pen, or Snip is active */}
        {tool !== 'read' && (
          <div
            data-testid="pdf-tool-subbar"
            className="px-3 sm:px-4 py-2 bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border-t border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white flex flex-wrap items-center justify-between gap-2 text-xs"
          >
            {tool === 'highlight' || tool === 'underline' || tool === 'pen' ? (
              <div className="flex items-center gap-2.5 flex-wrap">
                {/* 6 Clinical Color Swatches */}
                <div className="flex items-center gap-1.5">
                  {(Object.keys(HIGHLIGHT_STYLES) as HighlightColor[]).map((col) => (
                    <button
                      key={col}
                      type="button"
                      data-testid={`subbar-color-${col}`}
                      aria-label={`${
                        tool === 'pen' ? 'Pen' : tool === 'underline' ? 'Underline' : 'Highlight'
                      } color ${HIGHLIGHT_STYLES[col].label}`}
                      aria-pressed={highlightColor === col}
                      onClick={() => onSelectColor(col)}
                      className={`w-7 h-7 rounded-full ${HIGHLIGHT_STYLES[col].swatch} eink:border eink:border-black/40 eink-dark:border eink-dark:border-white/50 transition-transform ${
                        highlightColor === col
                          ? 'ring-2 ring-offset-2 ring-slate-900 dark:ring-white dark:ring-offset-[#14191F] eink:ring-black eink-dark:ring-white eink-dark:ring-offset-black scale-105'
                          : 'opacity-75 hover:opacity-100'
                      }`}
                    />
                  ))}
                </div>

                {reflowMode && (tool === 'highlight' || tool === 'underline') && (
                  <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white/85 whitespace-nowrap">
                    {tool === 'underline'
                      ? 'Select text to underline'
                      : 'Select text to highlight'}
                  </span>
                )}

                {/* Straight-Line Highlighter Mode toggle (Page View only) */}
                {!reflowMode && tool === 'highlight' && (
                  <button
                    type="button"
                    aria-pressed={straightLineHighlight}
                    data-testid="straight-line-hl-toggle"
                    onClick={onToggleStraightLineHighlight}
                    className={`relative before:content-[''] before:absolute before:-inset-y-1.5 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[32px] px-3 py-1 rounded-lg border text-[11px] font-medium transition-colors whitespace-nowrap ${
                      straightLineHighlight
 ? 'border-[var(--vade-accent)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white'
                        : 'border-[var(--vade-border)] eink:border-black eink-dark:border-white text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white'
                    }`}
                  >
                    <Minus className="w-3 h-3" aria-hidden="true" />
                    <span>Straight Line</span>
                  </button>
                )}

                {/* Pen Draw/Eraser, Stroke Width, Undo & Redo controls */}
                {tool === 'pen' && (
                  <div className="flex items-center gap-1 ps-1.5 border-s border-[var(--vade-border)] eink:border-black eink-dark:border-white/50 flex-wrap">
                    <button
                      type="button"
                      aria-pressed={penSubTool === 'draw'}
                      aria-label="Pen draw mode"
                      onClick={() => onSelectPenSubTool('draw')}
                      className={`relative before:content-[''] before:absolute before:-inset-y-1.5 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[32px] px-3 py-1 rounded-lg text-[11px] font-medium transition-colors whitespace-nowrap ${
                        penSubTool === 'draw'
                          ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black'
                          : 'text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)]'
                      }`}
                    >
                      <PenTool className="w-3 h-3" aria-hidden="true" />
                      <span>Draw</span>
                    </button>
                    <button
                      type="button"
                      aria-pressed={penSubTool === 'erase'}
                      data-testid="pen-eraser-toggle"
                      aria-label="Single-stroke eraser"
                      onClick={() =>
                        onSelectPenSubTool(penSubTool === 'erase' ? 'draw' : 'erase')
                      }
                      className={`relative before:content-[''] before:absolute before:-inset-y-1.5 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[32px] px-3 py-1 rounded-lg text-[11px] font-medium transition-colors whitespace-nowrap ${
                        penSubTool === 'erase'
                          ? 'bg-rose-600 text-white eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black'
                          : 'text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)]'
                      }`}
                    >
                      <Eraser className="w-3 h-3" aria-hidden="true" />
                      <span>Eraser</span>
                    </button>

                    {penSubTool === 'draw' &&
                      PEN_WIDTH_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          aria-label={`Pen stroke ${opt.label}`}
                          aria-pressed={penStrokeWidth === opt.widthPdf}
                          onClick={() => onSelectPenStrokeWidth(opt.widthPdf)}
                          className={`relative before:content-[''] before:absolute before:-inset-y-1.5 before:inset-x-0 min-h-[32px] px-3 py-1 rounded-lg text-[11px] font-medium transition-colors whitespace-nowrap ${
                            penStrokeWidth === opt.widthPdf
                              ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black'
                              : 'text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                  </div>
                )}

                {/* Stylus Palm Rejection quick toggle (Page View only) */}
                {!reflowMode && (
                  <button
                    type="button"
                    aria-pressed={palmRejection}
                    data-testid="palm-rejection-toggle"
                    onClick={onTogglePalmRejection}
                    className={`relative before:content-[''] before:absolute before:-inset-y-1.5 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[32px] px-3 py-1 rounded-lg border text-[11px] font-medium transition-colors whitespace-nowrap ${
                      palmRejection
 ? 'border-[var(--vade-accent)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white'
                        : 'border-[var(--vade-border)] eink:border-black eink-dark:border-white text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white'
                    }`}
                  >
                    <Hand className="w-3 h-3" aria-hidden="true" />
                    <span>{palmRejection ? 'Stylus Only' : 'Palm Guard'}</span>
                  </button>
                )}
              </div>
            ) : (
              <span className="font-medium text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white">
                Drag a box over any figure, ECG, or algorithm to send to Study Note or Occlusion.
              </span>
            )}
            <button
              type="button"
              data-testid="tool-subbar-done"
              onClick={onFinishTool}
              className="vade-btn-secondary !min-h-[32px] !px-3.5 !py-1 text-xs font-semibold"
            >
              Done
            </button>
          </div>
        )}
      </header>
    );
  }
);

ReaderTopBar.displayName = 'ReaderTopBar';
