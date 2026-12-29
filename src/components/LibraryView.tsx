import React, { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {OcrQualityReport} from './OcrQualityReport';
import {
  AlertTriangle,
  AudioLines,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Database,
  FilePlus2,
  FileText,
  FolderSearch,
  HardDrive,
  Link2,
  ListTree,
  MoreHorizontal,
  Pencil,
  RotateCcw,
  ScanText,
  Search,
  SearchCheck,
  ShieldCheck,
  SlidersHorizontal,
  Square,
  Trash2,
  X,
} from 'lucide-react';
import type { TextbookMeta } from '../types/vade';
import { formatTextbookByline } from '../lib/bookMetadata';
import {
  applyCorePageRange,
  formatFileSize,
  formatQuarantineReason,
  hasTopicReadingActivity,
  isActiveStudyTopic,
  markAllTopicsUnreadInBook,
  markTopicUnreadInBook,
} from '../lib/topicEngine';
import {
  buildTocTreeIndex,
  computeInitialExpandedParentIds,
  computeVisibleTocRows,
} from '../lib/tocTree';
import { useBackHandler } from '../lib/backNavigation';
import { useDialogFocus } from '../lib/focusManagement';
import { useScrollLock } from '../lib/scrollLock';
import {
  attachWindowScrollPreservation,
  getLibraryViewSession,
  updateLibraryViewSession,
} from '../lib/viewSessionState';
import {
  ALL_LIBRARY_FILTER,
  collectLibraryFilterFacets,
  filterLibraryBooks,
  type LibraryFacetFilter,
} from '../lib/libraryFilter';

interface LibraryViewProps {
  books: TextbookMeta[];
  importingStatus: string | null;
  storageInfo: { persisted: boolean; usageBytes?: number; quotaBytes?: number };
  libraryStatusMessage: string | null;
  missingPdfBookIds: Set<string>;
  savedTextbookFolderName: string | null;
  indexedCountsByBook: Record<string, number>;
  indexingBookId: string | null;
  indexingProgressLabel: string | null;
  onEditBookInfo: (bookId: string) => void;
  onOpenTocEditor: (bookId: string) => void;
  onOpenBookAbbreviations?: (bookId: string) => void;
  onRelinkPdf: (bookId: string) => void;
  onAutoRelinkMissingPdfs: (mode?: 'saved_or_pick' | 'pick_new') => void;
  onIndexBookOffline: (
    bookId: string,
    options?: { forceReindex?: boolean; ocrScannedOnly?: boolean; forceOcrAllPages?: boolean }
  ) => void;
  onIndexRemainingBooks?: () => void;
  onCancelIndexing: () => void;
  onImportFiles: (files: FileList | File[]) => void;
  onNativeImport?: () => void;
  onOpenBook: (bookId: string, pageNumber?: number, topicId?: string) => void;
  onUpdateBook: (updated: TextbookMeta) => void;
  onDeleteBook: (bookId: string) => void;
  onOpenBackup: () => void;
  onOpenSetup?: () => void;
}

const LIBRARY_PAGE_STEP = 24;

export const LibraryView: React.FC<LibraryViewProps> = ({
  books,
  importingStatus,
  storageInfo,
  libraryStatusMessage,
  missingPdfBookIds,
  savedTextbookFolderName,
  indexedCountsByBook,
  indexingBookId,
  indexingProgressLabel,
  onEditBookInfo,
  onOpenTocEditor,
  onOpenBookAbbreviations,
  onRelinkPdf,
  onAutoRelinkMissingPdfs,
  onIndexBookOffline,
  onIndexRemainingBooks,
  onCancelIndexing,
  onImportFiles,
  onNativeImport,
  onOpenBook,
  onUpdateBook,
  onDeleteBook,
  onOpenBackup,
  onOpenSetup,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const actionSheetRef = useRef<HTMLDivElement>(null);
  const inspectorRef = useRef<HTMLDivElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [searchQuery, setSearchQuery] = useState(() => getLibraryViewSession().searchQuery);
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const [facetFilter, setFacetFilter] = useState<LibraryFacetFilter>(ALL_LIBRARY_FILTER);
  const [visibleBookLimit, setVisibleBookLimit] = useState(
    () => getLibraryViewSession().visibleBookLimit
  );
  const [inspectingBookId, setInspectingBookId] = useState<string | null>(null);
  const [actionSheetBookId, setActionSheetBookId] = useState<string | null>(null);
  const [reportId,setReportId]=useState<string>();
  const reportBook=books.find(b=>b.id===reportId);
  const [rangeStart, setRangeStart] = useState(1);
  const [rangeEnd, setRangeEnd] = useState(1);
  const [inspectorExpandedParentIds, setInspectorExpandedParentIds] = useState<Set<string>>(
    () => new Set()
  );

  const prevFilterSigRef = useRef(`${deferredSearchQuery}:${facetFilter.kind}:${facetFilter.value}`);
  useEffect(() => {
    const nextSig = `${deferredSearchQuery}:${facetFilter.kind}:${facetFilter.value}`;
    if (prevFilterSigRef.current !== nextSig) {
      prevFilterSigRef.current = nextSig;
      setVisibleBookLimit(LIBRARY_PAGE_STEP);
    }
  }, [deferredSearchQuery, facetFilter]);

  useEffect(() => {
    updateLibraryViewSession({ searchQuery, visibleBookLimit });
  }, [searchQuery, visibleBookLimit]);

  useEffect(
    () =>
      attachWindowScrollPreservation(
        () => getLibraryViewSession().scrollY,
        (scrollY) => updateLibraryViewSession({ scrollY })
      ),
    []
  );

  const facets = useMemo(
    () => collectLibraryFilterFacets(books, indexedCountsByBook),
    [books, indexedCountsByBook]
  );

  const indexableUnindexedCount = useMemo(() => {
    let count = 0;
    for (const book of books) {
      if (missingPdfBookIds.has(book.id)) continue;
      const indexed = indexedCountsByBook[book.id] ?? book.indexedPageCount ?? 0;
      if (indexed < Math.max(1, book.totalPages)) {
        count += 1;
      }
    }
    return count;
  }, [books, indexedCountsByBook, missingPdfBookIds]);

  const filteredBooks = useMemo(
    () => filterLibraryBooks(books, deferredSearchQuery, facetFilter, indexedCountsByBook),
    [books, deferredSearchQuery, facetFilter, indexedCountsByBook]
  );

  const visibleBooks = useMemo(
    () => filteredBooks.slice(0, visibleBookLimit),
    [filteredBooks, visibleBookLimit]
  );

  const inspectingBook = books.find((b) => b.id === inspectingBookId) ?? null;
  const actionSheetBook = books.find((b) => b.id === actionSheetBookId) ?? null;

  useScrollLock(Boolean(inspectingBook || actionSheetBook));
  useDialogFocus(Boolean(actionSheetBook), { containerRef: actionSheetRef });
  useDialogFocus(Boolean(inspectingBook), { containerRef: inspectorRef });

  useBackHandler(
    () => {
      if (actionSheetBookId) {
        setActionSheetBookId(null);
        return true;
      }
      if (inspectingBookId) {
        setInspectingBookId(null);
        return true;
      }
      return false;
    },
    Boolean(inspectingBookId || actionSheetBookId),
    { dismissOnEscape: true }
  );

  const openInspector = (book: TextbookMeta) => {
    setInspectingBookId(book.id);
    setRangeStart(book.coreStartPage);
    setRangeEnd(book.coreEndPage);
  };

  const handleToggleTopicExcluded = (book: TextbookMeta, topicId: string) => {
    const toggled = book.topics.map((t) => {
      if (t.id !== topicId) return t;
      const nextExcluded = !t.excluded;
      return {
        ...t,
        excluded: nextExcluded,
        quarantineReason: nextExcluded ? ('user_excluded' as const) : undefined,
      };
    });
    const activeParentIds = new Set<string>();
    const byId = new Map(toggled.map((t) => [t.id, t]));
    for (const t of toggled) {
      if (t.isContainerNode || t.excluded) continue;
      let cur = t.parentId;
      while (cur) {
        activeParentIds.add(cur);
        cur = byId.get(cur)?.parentId;
      }
    }
    const updatedTopics = toggled.map((t) => {
      if (!t.isContainerNode) return t;
      return activeParentIds.has(t.id)
        ? { ...t, excluded: false, quarantineReason: undefined }
        : { ...t, excluded: true, quarantineReason: t.quarantineReason ?? ('user_excluded' as const) };
    });
    onUpdateBook({ ...book, topics: updatedTopics });
  };

  const handleApplyCoreRange = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inspectingBook) return;
    const updated = applyCorePageRange(inspectingBook, rangeStart, rangeEnd);
    onUpdateBook(updated);
  };

  const totalBytes = useMemo(
    () => books.reduce((sum, b) => sum + b.fileSizeBytes, 0),
    [books]
  );

  const topicStatsByBook = useMemo(() => {
    const stats = new Map<
      string,
      { activeCount: number; quarantinedCount: number; completedCount: number; pct: number }
    >();
    for (const book of books) {
      let activeCount = 0;
      let quarantinedCount = 0;
      let completedCount = 0;
      for (const topic of book.topics) {
        if (topic.isContainerNode) continue;
        if (topic.excluded) {
          quarantinedCount++;
        } else {
          activeCount++;
          if (topic.status === 'completed') completedCount++;
        }
      }
      const pct = activeCount > 0 ? Math.round((completedCount / activeCount) * 100) : 0;
      stats.set(book.id, { activeCount, quarantinedCount, completedCount, pct });
    }
    return stats;
  }, [books]);

  const inspectingTopicBuckets = useMemo(() => {
    if (!inspectingBook) {
      return {
        activeTreeTopics: [] as TextbookMeta['topics'],
        activeLeafCount: 0,
        excluded: [] as TextbookMeta['topics'],
        hasAnyActivity: false,
      };
    }
    const activeTreeTopics: TextbookMeta['topics'] = [];
    const excluded: TextbookMeta['topics'] = [];
    let activeLeafCount = 0;
    let hasAnyActivity = false;
    for (const topic of inspectingBook.topics) {
      if (topic.excluded) {
        if (!topic.isContainerNode) {
          excluded.push(topic);
        }
      } else {
        activeTreeTopics.push(topic);
        if (isActiveStudyTopic(topic)) {
          activeLeafCount += 1;
        }
        if (!topic.isContainerNode && !hasAnyActivity && hasTopicReadingActivity(topic, inspectingBook.visitedPages)) {
          hasAnyActivity = true;
        }
      }
    }
    return { activeTreeTopics, activeLeafCount, excluded, hasAnyActivity };
  }, [inspectingBook]);

  const inspectingTocIndex = useMemo(
    () => buildTocTreeIndex(inspectingTopicBuckets.activeTreeTopics),
    [inspectingTopicBuckets.activeTreeTopics]
  );

  const inspectingTreeSignature = inspectingBook
    ? `${inspectingBook.id}:${inspectingTopicBuckets.activeTreeTopics.length}:${inspectingTocIndex.anyHasChildren}`
    : '';
  const prevInspectingTreeSigRef = useRef<string>('');
  useEffect(() => {
    if (!inspectingTreeSignature) {
      prevInspectingTreeSigRef.current = '';
      return;
    }
    if (prevInspectingTreeSigRef.current !== inspectingTreeSignature) {
      prevInspectingTreeSigRef.current = inspectingTreeSignature;
      setInspectorExpandedParentIds(computeInitialExpandedParentIds(inspectingTocIndex));
    }
  }, [inspectingTreeSignature, inspectingTocIndex]);

  const inspectingVisibleRows = useMemo(
    () => computeVisibleTocRows(inspectingTocIndex, inspectorExpandedParentIds, ''),
    [inspectingTocIndex, inspectorExpandedParentIds]
  );

  const toggleInspectorBranch = (parentId: string) => {
    setInspectorExpandedParentIds((prev) => {
      const next = new Set(prev);
      if (next.has(parentId)) next.delete(parentId);
      else next.add(parentId);
      return next;
    });
  };

  return (
    <div className="vade-landscape-compact mx-auto w-full max-w-6xl px-3.5 sm:px-6 lg:px-8 pt-5 pb-[calc(6.5rem+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] md:pb-12">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--vade-border-subtle)] eink:border-b-[1.5px] eink:border-black eink-dark:border-b-[1.5px] eink-dark:border-white">
        <div className="min-w-0">
          <h1 className="font-display vade-fluid-heading font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white">
            Textbook Library
          </h1>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300">
            <span className="font-mono-num">
              {books.length} {books.length === 1 ? 'volume' : 'volumes'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-num">{formatFileSize(totalBytes)} offline</span>
            {storageInfo.persisted && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white">
                  <HardDrive className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span>Protected</span>
                </span>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 max-w-full">
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf,.pdf"
            multiple
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                onImportFiles(e.target.files);
                e.target.value = '';
              }
            }}
          />
          <button
            type="button"
            onClick={onOpenBackup}
            className="vade-btn-secondary vade-fluid-btn"
          >
            <Database className="w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white shrink-0" aria-hidden="true" />
            <span>Backup</span>
          </button>
          <button
            type="button"
            disabled={Boolean(importingStatus)}
            onClick={() => (onNativeImport ? onNativeImport() : fileInputRef.current?.click())}
            className="vade-btn-primary vade-fluid-btn"
          >
            <FilePlus2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Import PDF</span>
          </button>
        </div>
      </div>

      {/* Dropzone & Status */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          if (e.dataTransfer.files?.length) {
            onImportFiles(e.dataTransfer.files);
          }
        }}
        className={`mt-4 rounded-2xl border border-dashed px-4 py-3.5 transition-colors ${
          dragOver
 ? 'border-[var(--vade-accent)] bg-[var(--vade-accent-soft)] eink:border-2 eink:border-black eink:bg-neutral-100 eink-dark:border-2 eink-dark:border-white eink-dark:bg-neutral-900'
            : 'border-slate-300/90 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white/60 dark:bg-[#14191F]/60 eink:bg-white eink-dark:bg-black'
        }`}
      >
        {importingStatus ? (
          <div className="flex items-center gap-2.5 text-xs sm:text-sm text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white font-medium min-w-0">
            <span className="h-4 w-4 rounded-full border-2 border-current border-t-transparent animate-spin shrink-0" />
            <span className="truncate">{importingStatus}</span>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-neutral-200 min-w-0">
              Drop medical PDFs here (streamed locally offline). Bookmarks and chapters are mapped automatically.
            </p>
            <button
              type="button"
              onClick={() => (onNativeImport ? onNativeImport() : fileInputRef.current?.click())}
              className="vade-btn-ghost text-xs font-semibold text-[var(--vade-accent-muted)]"
            >
              Browse files
            </button>
          </div>
        )}
      </div>

      {missingPdfBookIds.size > 0 && (
        <div
          data-testid="batch-relink-banner"
          className="mt-3 rounded-2xl border border-amber-400/60 dark:border-amber-500/45 eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white bg-amber-50/90 dark:bg-amber-950/30 eink:bg-white eink-dark:bg-black px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 overflow-hidden"
        >
          <div className="flex items-start gap-2.5 min-w-0 flex-1">
            <FolderSearch
              className="w-4 h-4 mt-0.5 text-amber-700 dark:text-amber-300 eink:text-black eink-dark:text-white shrink-0"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-semibold text-amber-950 dark:text-amber-100 eink:text-black eink-dark:text-white break-words">
                {missingPdfBookIds.size}{' '}
                {missingPdfBookIds.size === 1 ? 'textbook needs' : 'textbooks need'} a local PDF link
              </p>
              <p className="mt-0.5 text-[11px] sm:text-xs text-amber-900/90 dark:text-amber-200/90 eink:text-neutral-800 eink-dark:text-neutral-300 leading-relaxed break-words">
                Select your PDFs folder once to automatically relink all missing books while preserving highlights and flashcards.
                {savedTextbookFolderName ? ` Saved folder: ${savedTextbookFolderName}.` : ''}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={Boolean(importingStatus)}
              data-testid="batch-relink-folder-btn"
              onClick={() => onAutoRelinkMissingPdfs('saved_or_pick')}
              className="relative inline-flex items-center justify-center gap-1.5 min-h-[36px] px-4 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-400 eink:bg-black eink-dark:bg-white text-white dark:text-black eink:text-white eink-dark:text-black text-xs font-semibold transition-colors disabled:opacity-50 whitespace-nowrap before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0"
            >
              <FolderSearch className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                {savedTextbookFolderName ? 'Scan Saved Folder' : 'Auto-Relink from Folder'}
              </span>
            </button>
            {savedTextbookFolderName && (
              <button
                type="button"
                disabled={Boolean(importingStatus)}
                data-testid="batch-relink-change-folder-btn"
                onClick={() => onAutoRelinkMissingPdfs('pick_new')}
                className="vade-btn-secondary text-xs border-amber-500/50 dark:border-amber-400/50 text-amber-900 dark:text-amber-200"
              >
                <span>Choose Folder</span>
              </button>
            )}
          </div>
        </div>
      )}

      {indexingBookId && (
        <div
          role="status"
          data-testid="library-indexing-banner"
          className="mt-3 rounded-xl border border-[var(--vade-accent-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-accent-soft)] eink:bg-white eink-dark:bg-black px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 overflow-hidden"
        >
          <div className="flex items-center gap-2 min-w-0 flex-1 text-xs text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white">
            <SearchCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="truncate font-mono-num">
              {indexingProgressLabel || 'Indexing full text…'}
            </span>
          </div>
          <button
            type="button"
            data-testid="library-cancel-indexing-btn"
            onClick={onCancelIndexing}
            className="vade-btn-secondary text-xs font-semibold border-rose-300 dark:border-rose-700 text-rose-700 dark:text-rose-300"
          >
            <Square className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>Stop</span>
          </button>
        </div>
      )}

      {libraryStatusMessage && (
        <div
          role="status"
          data-testid="library-status-banner"
          className="mt-3 rounded-xl border border-[var(--vade-accent-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-accent-soft)] eink:bg-white eink-dark:bg-black px-3.5 py-2 text-xs text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white flex items-center gap-2 overflow-hidden"
        >
          <ScanText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="min-w-0 break-words">{libraryStatusMessage}</span>
        </div>
      )}

      {/* Library Search, Subject/Rotation Filters & Batch Offline Indexing */}
      {(books.length >= 2 ||
        facets.subjects.length > 0 ||
        facets.rotations.length > 0 ||
        facets.unindexedCount > 0 ||
        searchQuery.trim().length > 0 ||
        facetFilter.kind !== 'all') && (
        <div className="mt-4 space-y-2.5" data-testid="library-filter-controls">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {(books.length >= 4 || searchQuery.trim().length > 0) ? (
              <div className="flex items-center gap-2 flex-1 min-w-[220px] max-w-md">
                <div className="relative flex-1 min-w-0">
                  <Search
                    className="w-4 h-4 text-slate-400 dark:text-slate-500 eink:text-black eink-dark:text-white absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter textbooks by title, author, subject..."
                    aria-label="Filter textbooks"
                    className="w-full min-h-[42px] pl-10 pr-3 rounded-xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs sm:text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 eink:placeholder:text-neutral-600 eink-dark:placeholder:text-neutral-400 focus:outline-hidden"
                  />
                </div>
                {searchQuery.trim().length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="vade-btn-secondary text-xs shrink-0"
                  >
                    Clear
                  </button>
                )}
              </div>
            ) : (
              <div />
            )}

            {onIndexRemainingBooks && indexableUnindexedCount > 0 && !indexingBookId && (
              <button
                type="button"
                data-testid="library-index-all-unindexed-btn"
                onClick={onIndexRemainingBooks}
                className="vade-btn-secondary text-xs font-semibold border-[var(--vade-accent-border)] text-[var(--vade-accent-text)] whitespace-nowrap shrink-0"
              >
                <SearchCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Index All Unindexed ({indexableUnindexedCount})</span>
              </button>
            )}
          </div>

          {(facets.subjects.length > 0 ||
            facets.rotations.length > 0 ||
            facets.unindexedCount > 0) && (
            <div
              role="group"
              aria-label="Filter textbooks by subject, rotation, or index status"
              data-testid="library-facet-filter-row"
              className="flex flex-nowrap items-center gap-1.5 overflow-x-auto overscroll-x-contain vade-no-scrollbar py-0.5"
            >
              <button
                type="button"
                data-testid="library-filter-all"
                aria-pressed={facetFilter.kind === 'all'}
                onClick={() => setFacetFilter(ALL_LIBRARY_FILTER)}
                className={`relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[34px] px-3 py-1 rounded-lg border text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  facetFilter.kind === 'all'
                    ? 'bg-[var(--vade-accent)] eink:bg-black eink-dark:bg-white text-[var(--vade-on-accent)] eink:text-white eink-dark:text-black border-transparent font-semibold'
                    : 'bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white border-[var(--vade-border)] eink:border-black eink-dark:border-white hover:bg-[var(--vade-surface-hover)]'
                }`}
              >
                All ({books.length})
              </button>

              {facets.unindexedCount > 0 && (
                <button
                  type="button"
                  data-testid="library-filter-unindexed"
                  aria-pressed={facetFilter.kind === 'unindexed'}
                  onClick={() =>
                    setFacetFilter((prev) =>
                      prev.kind === 'unindexed'
                        ? ALL_LIBRARY_FILTER
                        : { kind: 'unindexed', value: 'unindexed' }
                    )
                  }
                  className={`relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[34px] px-3 py-1 rounded-lg border text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    facetFilter.kind === 'unindexed'
                      ? 'bg-[var(--vade-accent)] eink:bg-black eink-dark:bg-white text-[var(--vade-on-accent)] eink:text-white eink-dark:text-black border-transparent font-semibold'
                      : 'bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white border-[var(--vade-border)] eink:border-black eink-dark:border-white hover:bg-[var(--vade-surface-hover)]'
                  }`}
                >
                  Unindexed ({facets.unindexedCount})
                </button>
              )}

              {facets.subjects.map((sub) => {
                const active =
                  facetFilter.kind === 'subject' &&
                  facetFilter.value.toLowerCase() === sub.label.toLowerCase();
                return (
                  <button
                    key={`sub-${sub.label}`}
                    type="button"
                    data-testid={`library-filter-subject-${sub.label}`}
                    aria-pressed={active}
                    onClick={() =>
                      setFacetFilter((prev) =>
                        prev.kind === 'subject' &&
                        prev.value.toLowerCase() === sub.label.toLowerCase()
                          ? ALL_LIBRARY_FILTER
                          : { kind: 'subject', value: sub.label }
                      )
                    }
                    className={`relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[34px] px-3 py-1 rounded-lg border text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                      active
                        ? 'bg-[var(--vade-accent)] eink:bg-black eink-dark:bg-white text-[var(--vade-on-accent)] eink:text-white eink-dark:text-black border-transparent font-semibold'
                        : 'bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white border-[var(--vade-border)] eink:border-black eink-dark:border-white hover:bg-[var(--vade-surface-hover)]'
                    }`}
                  >
                    {sub.label} ({sub.count})
                  </button>
                );
              })}

              {facets.rotations.map((rot) => {
                const active =
                  facetFilter.kind === 'rotation' &&
                  facetFilter.value.toLowerCase() === rot.label.toLowerCase();
                return (
                  <button
                    key={`rot-${rot.label}`}
                    type="button"
                    data-testid={`library-filter-rotation-${rot.label}`}
                    aria-pressed={active}
                    onClick={() =>
                      setFacetFilter((prev) =>
                        prev.kind === 'rotation' &&
                        prev.value.toLowerCase() === rot.label.toLowerCase()
                          ? ALL_LIBRARY_FILTER
                          : { kind: 'rotation', value: rot.label }
                      )
                    }
                    className={`relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[34px] px-3 py-1 rounded-lg border text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                      active
                        ? 'bg-[var(--vade-accent)] eink:bg-black eink-dark:bg-white text-[var(--vade-on-accent)] eink:text-white eink-dark:text-black border-transparent font-semibold'
                        : 'bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white border-[var(--vade-border)] eink:border-black eink-dark:border-white hover:bg-[var(--vade-surface-hover)]'
                    }`}
                  >
                    {rot.label} ({rot.count})
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Book Cards Grid or Empty States */}
      {books.length === 0 ? (
        <div className="mt-6 rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-8 text-center">
          <BookOpen
            className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-600 eink:text-black eink-dark:text-white"
            aria-hidden="true"
          />
          <h2 className="mt-3 font-display text-lg font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white">
            Your textbook library is empty
          </h2>
          <p className="mt-1.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300 max-w-md mx-auto">
            Import clinical PDFs to browse chapter topics, highlight offline, and generate FSRS flashcards locally on your device.
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              disabled={Boolean(importingStatus)}
              onClick={() => (onNativeImport ? onNativeImport() : fileInputRef.current?.click())}
              className="vade-btn-primary text-xs"
            >
              <FilePlus2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Import PDF Textbooks</span>
            </button>
            {onOpenSetup && (
              <button
                type="button"
                data-testid="library-empty-setup-btn"
                onClick={onOpenSetup}
                className="vade-btn-secondary text-xs font-semibold"
              >
                <span>Folder Setup &amp; Restore</span>
              </button>
            )}
          </div>
        </div>
      ) : filteredBooks.length === 0 ? (
        <div className="mt-6 rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-8 text-center space-y-3">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white">
            {searchQuery.trim()
              ? `No textbooks match "${searchQuery.trim()}"`
              : 'No textbooks match the selected filter'}
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setFacetFilter(ALL_LIBRARY_FILTER);
            }}
            className="vade-btn-secondary text-xs font-semibold text-[var(--vade-accent-muted)]"
          >
            Reset filters
          </button>
        </div>
      ) : (
      <>
      <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
        {visibleBooks.map((book) => {
          const bookStats = topicStatsByBook.get(book.id) ?? {
            activeCount: 0,
            quarantinedCount: 0,
            completedCount: 0,
            pct: 0,
          };
          const { activeCount, quarantinedCount, completedCount, pct } = bookStats;

          const isMissingPdf = missingPdfBookIds.has(book.id);
          const indexedPages = Math.min(book.totalPages, indexedCountsByBook[book.id] ?? 0);
          const indexedPct =
            book.totalPages > 0 ? Math.round((indexedPages / book.totalPages) * 100) : 0;
          const isIndexingThis = indexingBookId === book.id;
          const byline = formatTextbookByline(book);

          const detectionLabel =
            book.detectionMethod === 'outline'
              ? 'Publisher TOC'
              : book.detectionMethod === 'deep_scan'
                ? 'Deep scan'
                : book.detectionMethod === 'typography'
                  ? 'Typography'
                  : 'Range-based';

          return (
            <article
              key={book.id}
              data-testid={`library-book-card-${book.id}`}
              className="min-w-0 overflow-hidden rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-5 flex flex-col justify-between [content-visibility:auto] [contain-intrinsic-size:auto_240px]"
            >
              <div className="min-w-0">
                <div className="flex items-start justify-between gap-2 min-w-0">
                  <div className="min-w-0 flex-1">
                    <h2
                      dir="auto"
                      className="font-display vade-fluid-card-title font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white break-words text-start"
                    >
                      {book.title}
                    </h2>
                    {byline && (
                      <p
                        data-testid={`book-byline-${book.id}`}
                        className="mt-0.5 text-xs text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-neutral-200 truncate"
                      >
                        {byline}
                      </p>
                    )}
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300 truncate">
                      {book.fileName} ·{' '}
                      <span className="font-mono-num">{formatFileSize(book.fileSizeBytes)}</span> ·{' '}
                      <span className="font-mono-num">{book.totalPages}</span> pp.
                    </p>
                  </div>

                  <button
                    type="button"
                    data-testid={`book-actions-btn-${book.id}`}
                    onClick={() => setActionSheetBookId(book.id)}
                    aria-label={`Manage ${book.title}`}
                    title="Manage textbook, indexing & metadata"
                    className={`vade-icon-btn -mr-1.5 -mt-1 ${
                      isMissingPdf
                        ? 'text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/35'
                        : ''
                    }`}
                  >
                    <MoreHorizontal className="w-5 h-5" aria-hidden="true" />
                  </button>
                </div>

                {isMissingPdf && (
                  <div
                    data-testid={`missing-pdf-notice-${book.id}`}
                    className="mt-3 pt-3 border-t border-amber-400/50 dark:border-amber-500/40 eink:border-black eink-dark:border-white flex flex-wrap items-center justify-between gap-2"
                  >
                    <div className="flex items-start gap-2 min-w-0 flex-1">
                      <AlertTriangle className="w-4 h-4 mt-0.5 text-amber-700 dark:text-amber-400 eink:text-black eink-dark:text-white shrink-0" aria-hidden="true" />
                      <p className="text-xs text-amber-900 dark:text-amber-200 eink:text-black eink-dark:text-white leading-snug">
                        Local PDF missing or moved. Highlights, bookmarks &amp; progress are preserved.
                      </p>
                    </div>
                    <button
                      type="button"
                      data-testid={`relink-pdf-btn-${book.id}`}
                      onClick={() => onRelinkPdf(book.id)}
                      className="relative inline-flex items-center gap-1.5 min-h-[36px] px-4 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 eink:bg-black eink-dark:bg-white text-white eink-dark:text-black text-xs font-semibold shrink-0 whitespace-nowrap before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0"
                    >
                      <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Relink PDF</span>
                    </button>
                  </div>
                )}

                {/* Progress + Clean Unboxed Metadata */}
                <div className="mt-4">
                  <div className="flex flex-wrap items-center justify-between gap-1 text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300">
                    <span className="min-w-0 truncate">
                      <span className="font-mono-num font-medium text-slate-800 dark:text-slate-200 eink:text-black eink-dark:text-white">
                        {completedCount}/{activeCount}
                      </span>{' '}
                      topics ·{' '}
                      <span className="font-mono-num">{quarantinedCount}</span> hidden
                    </span>
                    <span className="font-mono-num font-medium text-slate-700 dark:text-slate-300 eink:text-black eink-dark:text-white shrink-0">
                      {pct}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full rounded-full bg-[var(--vade-surface-elevated)] eink:bg-white eink:border eink:border-black eink-dark:bg-black eink-dark:border eink-dark:border-white overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[var(--vade-accent)] eink:bg-black eink-dark:bg-white transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                {/* Unboxed Metadata Line */}
                <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300">
                  <span className="inline-flex items-center gap-1 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white">
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{detectionLabel}</span>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-num">
                    pp. {book.coreStartPage}–{book.coreEndPage}
                  </span>
                  {book.subjects && book.subjects.length > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="truncate max-w-[14rem]">
                        {book.subjects.slice(0, 2).join(', ')}
                      </span>
                    </>
                  )}
                  {(() => {
                    const activeAbbrCount = (book.abbreviations ?? []).filter((a) => a.enabled).length;
                    if (activeAbbrCount === 0) return null;
                    return (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-num">{activeAbbrCount} TTS abbr.</span>
                      </>
                    );
                  })()}
                  {book.unsavedAnnotationCount > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-amber-700 dark:text-amber-400 eink:text-black eink-dark:text-white font-medium">
                        {book.unsavedAnnotationCount} unsaved
                      </span>
                    </>
                  )}
                  {(indexedPages > 0 || isIndexingThis) && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-num text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white">
                        {isIndexingThis ? 'Indexing…' : `${indexedPct}% searchable`}
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* Footer Actions */}
              {!isMissingPdf && book.lastViewedPage ? (
                <div className="mt-4 pt-3.5 border-t border-[var(--vade-border-subtle)] eink:border-neutral-300 eink-dark:border-neutral-700 space-y-2 min-w-0">
                  <button
                    type="button"
                    data-testid={`continue-reading-btn-${book.id}`}
                    onClick={() => {
                      const targetPage = book.lastViewedPage ?? book.coreStartPage;
                      const matchedTopic = book.topics.find(
                        (t) =>
                          !t.excluded &&
                          !t.isContainerNode &&
                          targetPage >= t.startPage &&
                          targetPage <= t.endPage
                      );
                      onOpenBook(book.id, targetPage, matchedTopic?.id);
                    }}
                    className="vade-btn-primary w-full min-w-0 vade-fluid-btn"
                  >
                    <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="truncate tabular-nums">
                      Continue · p.{book.lastViewedPage}
                    </span>
                  </button>
                  <div className="grid grid-cols-2 gap-2 min-w-0">
                    <button
                      type="button"
                      data-testid={`open-pdf-btn-${book.id}`}
                      aria-label={`Open ${book.title} from page 1`}
                      title="Open PDF from page 1"
                      onClick={() => {
                        const page1Topic = book.topics.find(
                          (t) =>
                            !t.excluded &&
                            !t.isContainerNode &&
                            1 >= t.startPage &&
                            1 <= t.endPage
                        );
                        onOpenBook(book.id, 1, page1Topic?.id);
                      }}
                      className="vade-btn-secondary w-full min-w-0 vade-fluid-btn"
                    >
                      <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span className="truncate">Open PDF</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openInspector(book)}
                      className="vade-btn-secondary w-full min-w-0 vade-fluid-btn"
                    >
                      <SlidersHorizontal className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span className="truncate">Outline</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-4 pt-3.5 border-t border-[var(--vade-border-subtle)] eink:border-neutral-300 eink-dark:border-neutral-700 grid grid-cols-[minmax(0,1.55fr)_minmax(0,0.95fr)] gap-2 min-w-0">
                  <button
                    type="button"
                    data-testid={isMissingPdf ? undefined : `open-pdf-btn-${book.id}`}
                    onClick={() => {
                      if (isMissingPdf) {
                        onRelinkPdf(book.id);
                        return;
                      }
                      const targetPage = book.coreStartPage;
                      const matchedTopic = book.topics.find(
                        (t) =>
                          !t.excluded &&
                          !t.isContainerNode &&
                          targetPage >= t.startPage &&
                          targetPage <= t.endPage
                      );
                      onOpenBook(book.id, targetPage, matchedTopic?.id);
                    }}
                    className="vade-btn-primary w-full min-w-0 vade-fluid-btn"
                  >
                    {isMissingPdf ? (
                      <>
                        <Link2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span className="truncate">Relink PDF</span>
                      </>
                    ) : (
                      <>
                        <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span className="truncate tabular-nums">Open PDF</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => openInspector(book)}
                    className="vade-btn-secondary w-full min-w-0 vade-fluid-btn"
                  >
                    <SlidersHorizontal className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">Outline</span>
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </div>

      {filteredBooks.length > visibleBookLimit && (
        <div className="mt-5 flex justify-center">
          <button
            type="button"
            onClick={() => setVisibleBookLimit((lim) => lim + LIBRARY_PAGE_STEP)}
            className="vade-btn-secondary text-xs sm:text-sm font-mono-num"
          >
            Show more textbooks ({filteredBooks.length - visibleBookLimit} remaining)
          </button>
        </div>
      )}
      </>
      )}

      {/* Book Actions Sheet */}
      {reportBook&&onIndexBookOffline&&createPortal(<OcrQualityReport book={reportBook} busy={Boolean(indexingBookId)}
        onClose={()=>setReportId(undefined)}
        openPage={page=>{setReportId(undefined);onOpenBook(reportBook.id,page);}}
        start={()=>{setReportId(undefined);onIndexBookOffline(reportBook.id,{forceOcrAllPages:true});}}/>,document.body)}
      {actionSheetBook && (() => {
        const isMissingPdf = missingPdfBookIds.has(actionSheetBook.id);
        const indexedPages = Math.min(
          actionSheetBook.totalPages,
          indexedCountsByBook[actionSheetBook.id] ?? 0
        );
        const indexedPct =
          actionSheetBook.totalPages > 0
            ? Math.round((indexedPages / actionSheetBook.totalPages) * 100)
            : 0;
        const isIndexingThis = indexingBookId === actionSheetBook.id;

        const closeSheet = () => setActionSheetBookId(null);

        const sheetContent = (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="book-actions-sheet-title"
            data-testid="book-actions-sheet"
            onClick={closeSheet}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs overscroll-none p-0 sm:p-4 vade-backdrop-in"
          >
            <div
              ref={actionSheetRef}
              onClick={(e) => e.stopPropagation()}
              className="w-full sm:max-w-md max-h-[88dvh] vade-vv-sheet-max-h sm:max-h-[88dvh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl overflow-hidden pb-safe vade-sheet-up sm:vade-modal-in"
            >
              <div className="sm:hidden flex justify-center pt-2.5 pb-1 shrink-0" aria-hidden="true">
                <span className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-600 eink:bg-black eink-dark:bg-white" />
              </div>

              <div className="px-5 py-3.5 border-b border-[var(--vade-border)] eink:border-black eink-dark:border-white flex items-center justify-between gap-3 shrink-0">
                <div className="min-w-0">
                  <h2
                    id="book-actions-sheet-title"
                    dir="auto"
                    className="font-display text-base font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white truncate text-start"
                  >
                    {actionSheetBook.title}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 font-mono-num truncate">
                    {actionSheetBook.totalPages} pp. · {formatFileSize(actionSheetBook.fileSizeBytes)}
                    {indexedPages > 0 ? ` · ${indexedPct}% searchable` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeSheet}
                  aria-label="Close book actions"
                  className="vade-icon-btn"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div
                data-vade-scroll-container="true"
                className="min-h-0 flex-1 p-3 overflow-y-auto overscroll-contain space-y-1"
              >
                {!isMissingPdf && (
                  <button
                    type="button"
                    data-testid={`sheet-open-pdf-start-${actionSheetBook.id}`}
                    onClick={() => {
                      const targetBook = actionSheetBook;
                      closeSheet();
                      const page1Topic = targetBook.topics.find(
                        (t) =>
                          !t.excluded &&
                          !t.isContainerNode &&
                          1 >= t.startPage &&
                          1 <= t.endPage
                      );
                      onOpenBook(targetBook.id, 1, page1Topic?.id);
                    }}
                    className="w-full min-h-[48px] px-4 py-2.5 rounded-xl flex items-center gap-3 text-left text-sm font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)]"
                  >
                    <FileText className="w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white shrink-0" aria-hidden="true" />
                    <span className="truncate">Open PDF (from Page 1)</span>
                  </button>
                )}

                <button
                  type="button"
                  data-testid={`sheet-edit-book-info-${actionSheetBook.id}`}
                  onClick={() => {
                    const id = actionSheetBook.id;
                    closeSheet();
                    onEditBookInfo(id);
                  }}
                  className="w-full min-h-[48px] px-4 py-2.5 rounded-xl flex items-center gap-3 text-left text-sm font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)]"
                >
                  <Pencil className="w-4 h-4 text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white shrink-0" aria-hidden="true" />
                  <span className="truncate">Edit Book Info &amp; Export Fixed PDF</span>
                </button>

                <button
                  type="button"
                  data-testid={`sheet-edit-toc-${actionSheetBook.id}`}
                  onClick={() => {
                    const id = actionSheetBook.id;
                    closeSheet();
                    onOpenTocEditor(id);
                  }}
                  className="w-full min-h-[48px] px-4 py-2.5 rounded-xl flex items-center gap-3 text-left text-sm font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)]"
                >
                  <ListTree className="w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white shrink-0" aria-hidden="true" />
                  <span className="truncate">Detect / Edit Table of Contents</span>
                </button>

                {onOpenBookAbbreviations && (
                  <button
                    type="button"
                    data-testid={`sheet-book-abbreviations-${actionSheetBook.id}`}
                    onClick={() => {
                      const id = actionSheetBook.id;
                      closeSheet();
                      onOpenBookAbbreviations(id);
                    }}
                    className="w-full min-h-[48px] px-4 py-2.5 rounded-xl flex items-center justify-between gap-3 text-left text-sm font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)]"
                  >
                    <span className="inline-flex items-center gap-3 min-w-0">
                      <AudioLines className="w-4 h-4 text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white shrink-0" aria-hidden="true" />
                      <span className="truncate">Book TTS Abbreviations</span>
                    </span>
                    <span className="font-mono-num text-xs text-slate-400 dark:text-slate-500 eink:text-neutral-700 eink-dark:text-neutral-300 shrink-0">
                      {(actionSheetBook.abbreviations ?? []).filter((a) => a.enabled).length}
                    </span>
                  </button>
                )}

                {!isMissingPdf && (
                  <>
                    <button
                      type="button"
                      disabled={Boolean(indexingBookId) && !isIndexingThis}
                      data-testid={`sheet-index-offline-${actionSheetBook.id}`}
                      onClick={() => {
                        const id = actionSheetBook.id;
                        closeSheet();
                        if (isIndexingThis) {
                          onCancelIndexing();
                        } else {
                          onIndexBookOffline(id, {
                            forceReindex: indexedPct >= 100,
                          });
                        }
                      }}
                      className="w-full min-h-[48px] px-4 py-2.5 rounded-xl flex items-center justify-between gap-3 text-left text-sm font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] disabled:opacity-50"
                    >
                      <span className="inline-flex items-center gap-3 min-w-0">
                        <SearchCheck className="w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white shrink-0" aria-hidden="true" />
                        <span className="truncate">
                          {isIndexingThis
                            ? 'Stop Indexing'
                            : indexedPct >= 100
                              ? 'Rebuild Search Index'
                              : indexedPages > 0
                                ? 'Resume Search Indexing'
                                : 'Index Full Text Offline'}
                        </span>
                      </span>
                      <span className="font-mono-num text-xs text-slate-400 dark:text-slate-500 eink:text-neutral-700 eink-dark:text-neutral-300 shrink-0">
                        {indexedPct}%
                      </span>
                    </button>

                    {indexedPages > 0 && !isIndexingThis && (
                      <button
                        type="button"
                        disabled={Boolean(indexingBookId)}
                        data-testid={`sheet-reocr-book-${actionSheetBook.id}`}
                        onClick={() => {
                          const id = actionSheetBook.id;
                          closeSheet();
                          onIndexBookOffline(id, { ocrScannedOnly: true });
                        }}
                        className="w-full min-h-[48px] px-4 py-2.5 rounded-xl flex items-center gap-3 text-left text-sm font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] disabled:opacity-50"
                      >
                        <ScanText className="w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white shrink-0" aria-hidden="true" />
                        <span className="truncate">Re-OCR Scanned Pages</span>
                      </button>
                    )}

                    {!isIndexingThis && (
                      <button
                        type="button"
                        disabled={Boolean(indexingBookId)}
                        data-testid={`sheet-verify-ocr-book-${actionSheetBook.id}`}
                        onClick={() => {
                          const id = actionSheetBook.id;
                          closeSheet();
                          setReportId(id);
                        }}
                        className="w-full min-h-[48px] px-4 py-2.5 rounded-xl flex items-center gap-3 text-left text-sm font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] disabled:opacity-50"
                      >
                        <ScanText className="w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white shrink-0" aria-hidden="true" />
                        <span>OCR quality report · Verify text layer</span>
                      </button>
                    )}
                  </>
                )}

                <button
                  type="button"
                  data-testid={`sheet-relink-pdf-${actionSheetBook.id}`}
                  onClick={() => {
                    const id = actionSheetBook.id;
                    closeSheet();
                    onRelinkPdf(id);
                  }}
                  className="w-full min-h-[48px] px-4 py-2.5 rounded-xl flex items-center gap-3 text-left text-sm font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)]"
                >
                  <Link2 className="w-4 h-4 text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white shrink-0" aria-hidden="true" />
                  <span className="truncate">Relink Local PDF File</span>
                </button>

                <div className="my-1.5 border-t border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white" />

                <button
                  type="button"
                  data-testid={`sheet-delete-book-${actionSheetBook.id}`}
                  onClick={() => {
                    const id = actionSheetBook.id;
                    closeSheet();
                    onDeleteBook(id);
                  }}
                  className="w-full min-h-[48px] px-4 py-2.5 rounded-xl flex items-center gap-3 text-left text-sm font-medium text-rose-700 dark:text-rose-400 eink:text-black eink-dark:text-white hover:bg-rose-50 dark:hover:bg-rose-950/35"
                >
                  <Trash2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">Remove Textbook from Library</span>
                </button>
              </div>
            </div>
          </div>
        );

        return typeof document !== 'undefined'
          ? createPortal(sheetContent, document.body)
          : sheetContent;
      })()}

      {/* Outline & Core Reading Range Inspector Modal */}
      {inspectingBook && (() => {
        const inspectorContent = (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="inspector-title"
            onClick={() => setInspectingBookId(null)}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs overscroll-none p-0 sm:p-4 vade-backdrop-in"
          >
            <div
              ref={inspectorRef}
              onClick={(e) => e.stopPropagation()}
              className="w-full sm:max-w-2xl max-h-[88dvh] vade-vv-sheet-max-h sm:max-h-[88dvh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl overflow-hidden pb-safe vade-sheet-up sm:vade-modal-in"
            >
              <div className="sm:hidden flex justify-center pt-2.5 pb-0.5 shrink-0" aria-hidden="true">
                <span className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-600 eink:bg-black eink-dark:bg-white" />
              </div>

              <div className="px-4 sm:px-6 py-4 border-b border-[var(--vade-border)] eink:border-black eink-dark:border-white flex items-center justify-between gap-3 shrink-0">
                <div className="min-w-0">
                  <h2
                    id="inspector-title"
                    className="font-display text-base sm:text-lg font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white truncate"
                  >
                    {inspectingBook.title}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate">
                    Topics, offline structure scan &amp; core page range
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Close topic inspector"
                  onClick={() => setInspectingBookId(null)}
                  className="vade-icon-btn"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div
                data-vade-scroll-container="true"
                className="min-h-0 flex-1 p-4 sm:p-6 overflow-y-auto overscroll-contain space-y-5"
              >
              {/* Unified Table of Contents Detection & Editor Card */}
              <div className="rounded-xl bg-[var(--vade-accent-soft)] eink:bg-white eink-dark:bg-black border border-[var(--vade-accent-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white">
                    Table of Contents
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300 eink:text-neutral-800 eink-dark:text-neutral-300 leading-relaxed">
                    Detects embedded PDF bookmarks, printed Contents, or chapter headings, and lets you customize the outline.
                  </p>
                </div>
                <button
                  type="button"
                  data-testid="inspector-edit-toc-btn"
                  onClick={() => {
                    const id = inspectingBook.id;
                    setInspectingBookId(null);
                    onOpenTocEditor(id);
                  }}
                  className="vade-btn-primary w-full sm:w-auto text-xs"
                >
                  <ListTree className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Detect / Edit TOC</span>
                </button>
              </div>

              {/* Core Page Range Override */}
              <form
                onSubmit={handleApplyCoreRange}
                className="rounded-xl bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border-subtle)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-4"
              >
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white">
                  Core Reading Range (1–{inspectingBook.totalPages})
                </p>
                <div className="mt-3 flex flex-wrap items-end gap-2.5">
                  <div>
                    <label
                      htmlFor="core-start-page"
                      className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300"
                    >
                      First Page
                    </label>
                    <input
                      id="core-start-page"
                      type="number"
                      min={1}
                      max={inspectingBook.totalPages}
                      value={rangeStart}
                      onChange={(e) => setRangeStart(Number(e.target.value))}
                      className="mt-1 w-24 min-h-[40px] px-2.5 rounded-lg border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black font-mono-num text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="core-end-page"
                      className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300"
                    >
                      Last Page
                    </label>
                    <input
                      id="core-end-page"
                      type="number"
                      min={rangeStart}
                      max={inspectingBook.totalPages}
                      value={rangeEnd}
                      onChange={(e) => setRangeEnd(Number(e.target.value))}
                      className="mt-1 w-24 min-h-[40px] px-2.5 rounded-lg border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black font-mono-num text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
                    />
                  </div>
                  <button
                    type="submit"
                    className="vade-btn-primary text-xs"
                  >
                    Apply
                  </button>
                </div>
              </form>

              {/* Active Topics (Collapsible Nested Outline Tree) */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white">
                    Active Topics ({inspectingTopicBuckets.activeLeafCount})
                  </h3>
                  {inspectingTopicBuckets.hasAnyActivity && (
                    <button
                      type="button"
                      data-testid="inspector-mark-all-unread-btn"
                      onClick={() => onUpdateBook(markAllTopicsUnreadInBook(inspectingBook))}
                      className="vade-btn-secondary text-[11px] px-3"
                    >
                      <RotateCcw className="w-3 h-3 shrink-0" aria-hidden="true" />
                      <span>Mark all unread</span>
                    </button>
                  )}
                </div>
                <div className="mt-2 divide-y divide-[var(--vade-border-subtle)] eink:divide-black eink-dark:divide-white border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white rounded-2xl overflow-hidden">
                  {inspectingVisibleRows.map((row) => {
                      const topic = row.topic;
                      const leafTarget = row.singleLeaf ?? (!topic.isContainerNode ? topic : null);
                      const isContainer = Boolean(topic.isContainerNode && !row.singleLeaf);
                      const hasActivity = leafTarget
                        ? hasTopicReadingActivity(leafTarget, inspectingBook.visitedPages)
                        : row.completedLeafCount > 0;
                      const isDone = leafTarget
                        ? (leafTarget.status as string) === 'completed'
                        : row.leafCount > 0 && row.completedLeafCount === row.leafCount;
                      const indentPx = inspectingTocIndex.anyHasChildren
                        ? Math.min(row.depth, 4) * 12
                        : 0;

                      return (
                        <div
                          key={topic.id}
                          data-testid={`inspector-topic-row-${topic.id}`}
                          data-depth={row.depth}
                          style={{ paddingLeft: `${10 + indentPx}px` }}
                          className="pr-3 py-2 flex items-center justify-between gap-1.5 min-w-0"
                        >
                          {inspectingTocIndex.anyHasChildren &&
                            (row.hasChildren ? (
                              <button
                                type="button"
                                data-testid={`inspector-branch-toggle-${topic.id}`}
                                aria-label={row.isExpanded ? `Collapse ${topic.title}` : `Expand ${topic.title}`}
                                aria-expanded={row.isExpanded}
                                onClick={() => toggleInspectorBranch(topic.id)}
                                className="vade-icon-btn min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 sm:w-8 sm:h-8"
                              >
                                {row.isExpanded ? (
                                  <ChevronDown className="w-4 h-4" aria-hidden="true" />
                                ) : (
                                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                                )}
                              </button>
                            ) : row.depth > 0 ? (
                              <span
                                aria-hidden="true"
                                className="w-3 self-stretch border-l border-[var(--vade-border)] eink:border-black/35 eink-dark:border-white/35 ml-1 shrink-0"
                              />
                            ) : (
                              <span aria-hidden="true" className="w-1.5 shrink-0" />
                            ))}

                          <button
                            type="button"
                            onClick={() => {
                              const target = row.singleLeaf ?? topic;
                              setInspectingBookId(null);
                              onOpenBook(inspectingBook.id, target.startPage, target.id);
                            }}
                            className="min-w-0 flex-1 text-left group py-1"
                          >
                            <p
                              dir="auto"
                              className={`text-xs sm:text-sm truncate group-hover:text-[var(--vade-accent-muted)] text-start ${
                                isContainer
                                  ? 'font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white'
                                  : 'font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white'
                              }`}
                            >
                              {topic.title}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 font-mono-num truncate">
                              pp. {topic.startPage}–{topic.endPage} ({topic.pageCount}p)
                              {isContainer
                                ? ` · ${row.leafCount} ${row.leafCount === 1 ? 'topic' : 'topics'}${
                                    row.completedLeafCount > 0 ? ` · ${row.completedLeafCount} done` : ''
                                  }`
                                : ''}
                              {topic.subject ? ` · ${topic.subject}` : ''}
                              {!isContainer && topic.subSections && topic.subSections.length > 0
                                ? ` · ${topic.subSections.length} subtopics`
                                : ''}
                              {!isContainer && isDone
                                ? ` · Done${leafTarget?.confidence ? ` (${leafTarget.confidence})` : ''}`
                                : !isContainer && hasActivity
                                ? ' · In progress'
                                : ''}
                            </p>
                          </button>
                          <div className="flex items-center gap-1 shrink-0">
                            {hasActivity && leafTarget && (
                              <button
                                type="button"
                                data-testid={`inspector-unread-${leafTarget.id}`}
                                onClick={() => onUpdateBook(markTopicUnreadInBook(inspectingBook, leafTarget.id))}
                                className="vade-btn-secondary text-[11px] px-3"
                              >
                                <RotateCcw className="w-3 h-3 shrink-0" aria-hidden="true" />
                                <span>Unread</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleToggleTopicExcluded(inspectingBook, topic.id)}
                              className="vade-btn-ghost text-[11px] px-3 hover:text-rose-600 dark:hover:text-rose-400"
                            >
                              Hide
                            </button>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>

              {/* Excluded Topics */}
              <div>
                <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white">
                  Hidden ({inspectingTopicBuckets.excluded.length})
                </h3>
                <div className="mt-2 divide-y divide-[var(--vade-border-subtle)] eink:divide-black eink-dark:divide-white border border-slate-200/70 dark:border-[#1E252D] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white rounded-xl overflow-hidden">
                  {inspectingTopicBuckets.excluded.map((topic) => (
                      <div
                        key={topic.id}
                        className="px-3.5 py-2.5 flex items-center justify-between gap-2 bg-slate-50/50 dark:bg-[#0E1217]/50 eink:bg-white eink-dark:bg-black"
                      >
                        <div className="min-w-0">
                          <p
                            dir="auto"
                            className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 line-through truncate text-start"
                          >
                            {topic.title}
                          </p>
                          <p className="text-[11px] text-slate-400 dark:text-slate-500 eink:text-neutral-600 eink-dark:text-neutral-400 truncate">
                            <span className="font-mono-num">
                              pp. {topic.startPage}–{topic.endPage}
                            </span>{' '}
                            · {formatQuarantineReason(topic.quarantineReason)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleToggleTopicExcluded(inspectingBook, topic.id)}
                          className="vade-btn-ghost text-xs text-[var(--vade-accent-muted)]"
                        >
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Include</span>
                        </button>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </div>
          </div>
        );

        return typeof document !== 'undefined'
          ? createPortal(inspectorContent, document.body)
          : inspectorContent;
      })()}
    </div>
  );
};
