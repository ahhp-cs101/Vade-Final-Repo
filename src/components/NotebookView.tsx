import React, { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { VadeSelect } from './VadeSelect';
import { navigateChoices } from './SegmentedTabs';
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  FileText,
  Highlighter,
  Layers,
  NotebookPen,
  Search,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import type {
  DisplayTheme,
  HighlightColor,
  PdfAnnotation,
  StudyCard,
  StudyNote,
  StudyNoteFolder,
  StudyNoteMediaMeta,
  StudyNotebook,
  TextbookMeta,
} from '../types/vade';
import type { ReaderHandedness } from '../lib/ergonomicsPreferences';
import type { SpeechPreferences } from '../lib/speechPreferences';
import type { ObsidianImportPlan } from '../lib/obsidianImporter';
import type { SmartCardSeed } from './SmartClozeComposerModal';
import {
  buildTextbookHighlightSummaries,
  exportNotebookToMarkdown,
  filterAndGroupNotebookEntries,
  getDefaultExpandedTopicGroupIds,
  HIGHLIGHT_SEMANTIC_META,
  type NotebookEntry,
  type NotebookGroupBy,
  type NotebookKindFilter,
} from '../lib/clinicalNotebook';
import {
  isNativeAndroid,
  saveTextFileWithAndroidSafFallback,
} from '../lib/nativeSafBridge';
import { copyTextWithFallback } from '../lib/clipboard';
import { ensureDailyStudyLogNote } from '../lib/studyNotesVault';
import { useBackHandler } from '../lib/backNavigation';
import { MarkdownRichText } from './MarkdownRichText';
import { StudyNotesWorkspace } from './StudyNotesWorkspace';
import {
  attachWindowScrollPreservation,
  getNotebookViewSession,
  updateNotebookViewSession,
  type NotebookWorkspaceMode,
} from '../lib/viewSessionState';

import type { EnqueueToastOptions } from '../lib/toastQueue';

interface NotebookViewProps {
  books: TextbookMeta[];
  annotations: PdfAnnotation[];
  cards?: StudyCard[];
  studyNotebooks?: StudyNotebook[];
  studyNoteFolders?: StudyNoteFolder[];
  studyNotes?: StudyNote[];
  noteMediaMeta?: StudyNoteMediaMeta[];
  displayTheme?: DisplayTheme;
  readerHandedness?: ReaderHandedness;
  speechPreferences?: SpeechPreferences;
  onUpdateSpeechPreferences?: (prefs: SpeechPreferences) => void;
  onNoteSpeechDockActiveChange?: (active: boolean) => void;
  externalActiveNoteId?: string | null;
  onClearExternalActiveNoteId?: () => void;
  onMobileFullScreenChange?: (active: boolean) => void;
  onSaveStudyNotebook?: (notebook: StudyNotebook) => void;
  onDeleteStudyNotebook?: (notebookId: string) => void;
  onSaveStudyNoteFolder?: (folder: StudyNoteFolder) => void;
  onDeleteStudyNoteFolder?: (folderId: string) => void;
  onSaveStudyNoteImmediate?: (note: StudyNote) => void;
  onScheduleStudyNoteAutosave?: (note: StudyNote) => void;
  onDeleteStudyNote?: (noteId: string) => void;
  onSaveNoteMediaAsset?: (
    blob: Blob,
    options?: {
      id?: string;
      fileName?: string;
      vaultPath?: string;
      mimeType?: string;
    }
  ) => Promise<StudyNoteMediaMeta>;
  onImportMediaPdfToLibrary?: (media: StudyNoteMediaMeta) => Promise<void> | void;
  onOpenOrCreateDailyStudyNote?: () => StudyNote;
  onImportStudyVault?: (plan: ObsidianImportPlan) => Promise<void> | void;
  onCreateFlashcardFromNote?: (seed: SmartCardSeed) => void;
  onSendEntryToStudyNote?: (entry: NotebookEntry) => void;
  onOpenLocation: (bookId: string, pageNumber: number, topicId?: string) => void;
  onOpenLocationFromNote?: (
    bookId: string,
    pageNumber: number,
    topicId: string | undefined,
    noteContext: { noteId: string; noteTitle: string }
  ) => void;
  onCreateCardFromEntry: (entry: NotebookEntry) => void;
  onOpenSmartClozeFromEntry?: (entry: NotebookEntry) => void;
  onDistillChapterToNote?: (params: {
    bookId: string;
    topicId?: string;
    topicTitle?: string;
    currentPage?: number;
  }) => void;
  onDeleteAnnotation: (annotationId: string) => void;
  onNotify?: (toast: EnqueueToastOptions) => void;
}

const COLOR_ORDER: HighlightColor[] = ['rose', 'amber', 'sage', 'slate', 'violet', 'peach'];
const NOTEBOOK_PAGE_STEP = 40;
const noop = () => {};

export const NotebookView: React.FC<NotebookViewProps> = ({
  books,
  annotations,
  cards,
  studyNotebooks = [],
  studyNoteFolders = [],
  studyNotes = [],
  noteMediaMeta = [],
  displayTheme,
  readerHandedness,
  speechPreferences,
  onUpdateSpeechPreferences,
  onNoteSpeechDockActiveChange,
  externalActiveNoteId,
  onClearExternalActiveNoteId,
  onMobileFullScreenChange,
  onSaveStudyNotebook = noop,
  onDeleteStudyNotebook = noop,
  onSaveStudyNoteFolder = noop,
  onDeleteStudyNoteFolder = noop,
  onSaveStudyNoteImmediate = noop,
  onScheduleStudyNoteAutosave = noop,
  onDeleteStudyNote = noop,
  onSaveNoteMediaAsset,
  onImportMediaPdfToLibrary,
  onOpenOrCreateDailyStudyNote,
  onImportStudyVault,
  onCreateFlashcardFromNote,
  onSendEntryToStudyNote,
  onOpenLocation,
  onOpenLocationFromNote,
  onCreateCardFromEntry,
  onOpenSmartClozeFromEntry,
  onDistillChapterToNote,
  onDeleteAnnotation,
  onNotify,
}) => {
  const [mode, setMode] = useState<NotebookWorkspaceMode>(() =>
    externalActiveNoteId ? 'notes' : getNotebookViewSession().mode
  );
  const [selectedBookId, setSelectedBookId] = useState<string>(
    () => getNotebookViewSession().selectedBookId
  );
  const [selectedColor, setSelectedColor] = useState<HighlightColor | 'all'>(
    () => getNotebookViewSession().selectedColor
  );
  const [selectedKind, setSelectedKind] = useState<NotebookKindFilter>(
    () => getNotebookViewSession().selectedKind
  );
  const [bookGroupBy, setBookGroupBy] = useState<NotebookGroupBy>(
    () => getNotebookViewSession().bookGroupBy
  );
  const [expandedTopicIdsByBook, setExpandedTopicIdsByBook] = useState<Record<string, string[]>>(
    () => getNotebookViewSession().expandedTopicIdsByBook
  );
  const [expandedCardIds, setExpandedCardIds] = useState<Set<string>>(
    () => new Set(getNotebookViewSession().expandedHighlightCardIds)
  );
  const [showShelfMatchingPassages, setShowShelfMatchingPassages] = useState(false);
  const [searchQuery, setSearchQuery] = useState(() => getNotebookViewSession().searchQuery);
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const [visibleEntryLimit, setVisibleEntryLimit] = useState(
    () => getNotebookViewSession().visibleEntryLimit
  );
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [since,setSince] = useState('');
  const [until,setUntil] = useState('');
  const [chapter,setChapter] = useState('');
  useEffect(() => setChapter(''), [selectedBookId]);
  const [isMobileNoteFocused, setIsMobileNoteFocused] = useState(false);
  const [copiedNotice, setCopiedNotice] = useState(false);
  const [cardCreatedId, setCardCreatedId] = useState<string | null>(null);
  const copiedTimerRef = useRef<number | null>(null);
  const cardCreatedTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const active = mode === 'notes' && isMobileNoteFocused;
    onMobileFullScreenChange?.(active);
    return () => onMobileFullScreenChange?.(false);
  }, [mode, isMobileNoteFocused, onMobileFullScreenChange]);

  useEffect(() => {
    return () => {
      if (copiedTimerRef.current !== null) window.clearTimeout(copiedTimerRef.current);
      if (cardCreatedTimerRef.current !== null) window.clearTimeout(cardCreatedTimerRef.current);
    };
  }, []);

  const prevFilterSigRef = useRef(
    `${selectedBookId}|${selectedColor}|${selectedKind}|${bookGroupBy}|${deferredSearchQuery}`
  );
  useEffect(() => {
    const nextSig = `${selectedBookId}|${selectedColor}|${selectedKind}|${bookGroupBy}|${deferredSearchQuery}`;
    if (prevFilterSigRef.current !== nextSig) {
      prevFilterSigRef.current = nextSig;
      setVisibleEntryLimit(NOTEBOOK_PAGE_STEP);
    }
  }, [selectedBookId, selectedColor, selectedKind, bookGroupBy, deferredSearchQuery]);

  useEffect(() => {
    if (externalActiveNoteId) {
      setMode('notes');
    }
  }, [externalActiveNoteId]);

  useEffect(() => {
    updateNotebookViewSession({
      mode,
      selectedBookId,
      selectedColor,
      selectedKind,
      bookGroupBy,
      expandedTopicIdsByBook,
      expandedHighlightCardIds: Array.from(expandedCardIds),
      searchQuery,
      visibleEntryLimit,
    });
  }, [
    mode,
    selectedBookId,
    selectedColor,
    selectedKind,
    bookGroupBy,
    expandedTopicIdsByBook,
    expandedCardIds,
    searchQuery,
    visibleEntryLimit,
  ]);

  useBackHandler(
    () => {
      if (mode === 'highlights' && selectedBookId !== 'all') {
        setSelectedBookId('all');
        return true;
      }
      return false;
    },
    mode === 'highlights' && selectedBookId !== 'all',
    { dismissOnEscape: false }
  );

  useEffect(
    () =>
      attachWindowScrollPreservation(
        () => getNotebookViewSession().scrollY,
        (scrollY) => updateNotebookViewSession({ scrollY })
      ),
    []
  );

  const isShelfView = selectedBookId === 'all';
  const isSearchActive = deferredSearchQuery.trim().length > 0;
  const activeBookMeta = useMemo(
    () => (selectedBookId !== 'all' ? books.find((b) => b.id === selectedBookId) ?? null : null),
    [books, selectedBookId]
  );

  const activeFilterCount =
    Number(!!since) + Number(!!until) + Number(!!chapter) +
    (selectedColor !== 'all' ? 1 : 0) +
    (selectedKind !== 'all' ? 1 : 0) +
    (!isShelfView && bookGroupBy !== 'chapter' ? 1 : 0);

  const { entries, groups } = useMemo(
    () =>
      filterAndGroupNotebookEntries({
        since,until,chapter,
        annotations,
        books,
        bookId: selectedBookId,
        color: selectedColor,
        kind: selectedKind,
        query: deferredSearchQuery,
        groupBy: isShelfView ? 'chapter' : bookGroupBy,
      }),
    [annotations, books, selectedBookId, selectedColor, selectedKind, deferredSearchQuery, isShelfView, bookGroupBy,since,until,chapter]
  );

  const shelfSummaries = useMemo(
    () => buildTextbookHighlightSummaries(entries, books),
    [entries, books]
  );

  const activeBookTitle = useMemo(() => {
    if (isShelfView) return '';
    return activeBookMeta?.title ?? entries[0]?.bookTitle ?? 'Selected Textbook';
  }, [isShelfView, activeBookMeta, entries]);

  // Topic section expansion per textbook (defaults to smart threshold; auto-expands during search)
  const effectiveExpandedTopicIds = useMemo(() => {
    if (groups.length === 0) return new Set<string>();
    if (isSearchActive) {
      return new Set(groups.map((g) => g.id));
    }
    const saved = expandedTopicIdsByBook[selectedBookId];
    if (saved) {
      return new Set(saved);
    }
    return new Set(getDefaultExpandedTopicGroupIds(groups, false));
  }, [groups, isSearchActive, expandedTopicIdsByBook, selectedBookId]);

  const allTopicsExpanded =
    groups.length > 0 && groups.every((g) => effectiveExpandedTopicIds.has(g.id));

  const allCardsExpanded =
    entries.length > 0 && entries.every((e) => expandedCardIds.has(e.annotation.id));

  const toggleTopicSection = (topicGroupId: string) => {
    setExpandedTopicIdsByBook((prev) => {
      const base =
        prev[selectedBookId] ?? getDefaultExpandedTopicGroupIds(groups, isSearchActive);
      const nextSet = new Set(base);
      if (nextSet.has(topicGroupId)) {
        nextSet.delete(topicGroupId);
      } else {
        nextSet.add(topicGroupId);
      }
      return {
        ...prev,
        [selectedBookId]: Array.from(nextSet),
      };
    });
  };

  const toggleAllTopics = () => {
    setExpandedTopicIdsByBook((prev) => ({
      ...prev,
      [selectedBookId]: allTopicsExpanded ? [] : groups.map((g) => g.id),
    }));
  };

  const toggleHighlightCard = (annotationId: string) => {
    setExpandedCardIds((prev) => {
      const next = new Set(prev);
      if (next.has(annotationId)) {
        next.delete(annotationId);
      } else {
        next.add(annotationId);
      }
      return next;
    });
  };

  const toggleAllVisibleCards = () => {
    setExpandedCardIds((prev) => {
      const next = new Set(prev);
      if (allCardsExpanded) {
        for (const e of entries) next.delete(e.annotation.id);
      } else {
        for (const e of entries) next.add(e.annotation.id);
      }
      return next;
    });
  };

  const openTextbookOnShelf = (bookId: string) => {
    setSelectedBookId(bookId);
    setShowShelfMatchingPassages(false);
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const visibleGroups = useMemo(() => {
    if (entries.length <= visibleEntryLimit) return groups;
    const sliced: typeof groups = [];
    let remaining = visibleEntryLimit;
    for (const group of groups) {
      if (remaining <= 0) break;
      if (group.entries.length <= remaining) {
        sliced.push(group);
        remaining -= group.entries.length;
      } else {
        sliced.push({
          ...group,
          entries: group.entries.slice(0, remaining),
        });
        remaining = 0;
      }
    }
    return sliced;
  }, [groups, entries.length, visibleEntryLimit]);

  const filterSummary = useMemo(() => {
    const parts: string[] = [];
    if (selectedBookId !== 'all') {
      const b = books.find((x) => x.id === selectedBookId);
      if (b) parts.push(b.title);
    }
    if (selectedColor !== 'all') {
      parts.push(HIGHLIGHT_SEMANTIC_META[selectedColor].label);
    }
    if (selectedKind !== 'all') {
      parts.push(selectedKind);
    }
    if (searchQuery.trim()) {
      parts.push(`"${searchQuery.trim()}"`);
    }
    return parts.length > 0 ? parts.join(' · ') : 'All textbooks & highlights';
  }, [books, selectedBookId, selectedColor, selectedKind, searchQuery]);

  const handleExportMarkdown = async () => {
    const markdown = exportNotebookToMarkdown(groups, { filterSummary });
    const dateStamp = new Date().toISOString().slice(0, 10);
    const fileName = `vade-clinical-notebook-${dateStamp}.md`;

    if (!isNativeAndroid()) {
      const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
      const file = new File([blob], fileName, { type: 'text/markdown' });
      if (
        typeof navigator !== 'undefined' &&
        typeof navigator.canShare === 'function' &&
        navigator.canShare({ files: [file] })
      ) {
        try {
          await navigator.share({
            files: [file],
            title: 'Vade Clinical Pearls Notebook',
            text: `${entries.length} clinical highlights & notes exported for Obsidian / Markdown`,
          });
          return;
        } catch {
          // Fallback to direct download below
        }
      }
    }

    await saveTextFileWithAndroidSafFallback(fileName, markdown, 'text/markdown');
    onNotify?.({
      tone: 'success',
      message: `Exported ${entries.length} notebook ${entries.length === 1 ? 'entry' : 'entries'} to Markdown.`,
    });
  };

  const handleCopyMarkdown = async () => {
    const markdown = exportNotebookToMarkdown(groups, { filterSummary });
    const copied = await copyTextWithFallback(markdown);
    if (copied) {
      setCopiedNotice(true);
      onNotify?.({
        tone: 'success',
        message: 'Copied clinical notebook Markdown to clipboard.',
      });
      if (copiedTimerRef.current !== null) window.clearTimeout(copiedTimerRef.current);
      copiedTimerRef.current = window.setTimeout(() => setCopiedNotice(false), 2200);
    } else {
      // Fallback: trigger file download if clipboard is unavailable
      void handleExportMarkdown();
    }
  };

  const hideOuterHeaderOnMobile = mode === 'notes' && isMobileNoteFocused;

  const renderHighlightCard = (
    entry: NotebookEntry,
    options?: {
      headerLabel?: string;
      showTopicSubtitle?: boolean;
    }
  ) => {
    const isCardExpanded = expandedCardIds.has(entry.annotation.id);
    const created = cardCreatedId === entry.annotation.id;
    const cardHeaderLabel = options?.headerLabel ?? entry.colorMeta.shortLabel;

    return (
      <article
        key={entry.annotation.id}
        data-testid={`highlight-card-${entry.annotation.id}`}
        className="rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white flex flex-col justify-between min-w-0 overflow-hidden [content-visibility:auto] [contain-intrinsic-size:auto_140px]"
      >
        <button
          type="button"
          aria-expanded={isCardExpanded}
          onClick={() => toggleHighlightCard(entry.annotation.id)}
          className="w-full p-3.5 sm:p-4 text-start hover:bg-[var(--vade-surface-hover)]/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--vade-accent-ring)]"
        >
          <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300 min-w-0">
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white truncate min-w-0">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0 border border-black/20 eink:border-black eink-dark:border-white"
                style={{ backgroundColor: entry.colorMeta.swatchHex }}
                aria-hidden="true"
              />
              <span className="truncate">{cardHeaderLabel}</span>
            </span>
            <span className="inline-flex items-center gap-1 font-mono-num shrink-0 whitespace-nowrap">
              <span>
                p. {entry.pageNumber} · {entry.annotation.kind}
                {entry.noteText ? ' · Note' : ''}
              </span>
              {isCardExpanded ? (
                <ChevronDown className="w-3.5 h-3.5 opacity-75" aria-hidden="true" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 opacity-75" aria-hidden="true" />
              )}
            </span>
          </div>

          {options?.showTopicSubtitle && (
            <p className="mt-1 text-xs font-medium text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white truncate">
              {entry.chapterTitle}
            </p>
          )}

          {entry.excerpt ? (
            <blockquote
              className={`mt-2 text-sm leading-relaxed text-slate-800 dark:text-slate-200 eink:text-black eink-dark:text-white break-words ${
                isCardExpanded ? '' : 'line-clamp-2'
              }`}
            >
              &ldquo;{entry.excerpt}&rdquo;
            </blockquote>
          ) : (
            <p className="mt-2 text-xs italic text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300">
              Highlighted passage on page {entry.pageNumber}
            </p>
          )}

          {entry.noteText && !isCardExpanded && (
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 line-clamp-1">
              Note: {entry.noteText}
            </p>
          )}
        </button>

        {isCardExpanded && (
          <div className="px-3.5 sm:px-4 pb-3.5 space-y-3">
            {entry.noteText && (
              <div className="pt-2.5 border-t border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white text-xs leading-relaxed text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white space-y-1 min-w-0">
                <span className="block font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white">
                  Note
                </span>
                <MarkdownRichText text={entry.noteText} variant="note" />
              </div>
            )}

            <div className="pt-2.5 border-t border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white flex flex-wrap items-center justify-between gap-2 min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenLocation(entry.bookId, entry.pageNumber, entry.topicId);
                  }}
                  className="vade-btn-secondary text-xs min-w-0"
                >
                  <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="font-mono-num truncate">p.{entry.pageNumber}</span>
                </button>

                {onSendEntryToStudyNote && (
                  <button
                    type="button"
                    data-testid={`notebook-send-to-note-${entry.annotation.id}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSendEntryToStudyNote(entry);
                    }}
                    className="vade-btn-secondary text-xs"
                  >
                    <NotebookPen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>To Note</span>
                  </button>
                )}

                {onOpenSmartClozeFromEntry && (entry.excerpt || entry.noteText) && (
                  <button
                    type="button"
                    data-testid={`notebook-smart-cloze-${entry.annotation.id}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenSmartClozeFromEntry(entry);
                    }}
                    className="vade-btn-secondary text-xs font-semibold border-[var(--vade-accent-border)] text-[var(--vade-accent-text)]"
                  >
                    <span>Cloze</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onCreateCardFromEntry(entry);
                    setCardCreatedId(entry.annotation.id);
                    onNotify?.({
                      tone: 'success',
                      message: `Added flashcard from ${entry.bookTitle} (p. ${entry.pageNumber}).`,
                    });
                    if (cardCreatedTimerRef.current !== null) {
                      window.clearTimeout(cardCreatedTimerRef.current);
                    }
                    cardCreatedTimerRef.current = window.setTimeout(
                      () => setCardCreatedId(null),
                      1800
                    );
                  }}
                  className="vade-btn-ghost text-xs font-semibold text-[var(--vade-accent-muted)]"
                >
                  {created ? (
                    <>
                      <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Added</span>
                    </>
                  ) : (
                    <>
                      <Layers className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>+ Card</span>
                    </>
                  )}
                </button>
              </div>

              {entry.annotation.source === 'vade' && (
                <button
                  type="button"
                  aria-label="Delete highlight from notebook"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteAnnotation(entry.annotation.id);
                  }}
                  className="vade-icon-btn text-slate-400 hover:text-rose-600 dark:hover:text-rose-400"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}
      </article>
    );
  };

  return (
    <div
      data-testid="notebook-view"
      className={
        hideOuterHeaderOnMobile
          ? 'mx-auto w-full max-w-6xl lg:px-8 lg:pt-6 lg:pb-12'
          : 'mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 pt-3.5 sm:pt-6 pb-[calc(6.5rem+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] md:pb-12'
      }
    >
      {/* Header */}
      <div
        className={`${
          hideOuterHeaderOnMobile ? 'hidden lg:flex' : 'flex'
        } flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-3 pb-3 sm:pb-4 border-b border-[var(--vade-border-subtle)] eink:border-b-[1.5px] eink:border-black eink-dark:border-b-[1.5px] eink-dark:border-white`}
      >
        <div className="min-w-0">
          <h1 className="font-display vade-fluid-heading font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white">
            Clinical Notebook
          </h1>
          <p className="mt-1 text-xs font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300">
            {mode === 'notes' ? (
              <>
                <span>{studyNotes.length}</span>{' '}
                {studyNotes.length === 1 ? 'note' : 'notes'} ·{' '}
                <span>{studyNotebooks.length}</span>{' '}
                {studyNotebooks.length === 1 ? 'notebook' : 'notebooks'}
              </>
            ) : isShelfView ? (
              <>
                <span>{entries.length}</span>{' '}
                {entries.length === 1 ? 'passage' : 'passages'} ·{' '}
                <span>{shelfSummaries.length}</span>{' '}
                {shelfSummaries.length === 1 ? 'textbook' : 'textbooks'}
              </>
            ) : (
              <>
                <span>{entries.length}</span>{' '}
                {entries.length === 1 ? 'passage' : 'passages'} ·{' '}
                <span>{groups.length}</span>{' '}
                {bookGroupBy === 'color'
                  ? groups.length === 1 ? 'category' : 'categories'
                  : groups.length === 1 ? 'topic' : 'topics'}
              </>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          {/* Two-way Notebook Workspace Mode Switch */}
          <div
            role="tablist"
            aria-label="Notebook workspace mode"
            onKeyDown={navigateChoices}
            className="vade-segmented-track grid grid-cols-2 w-full sm:w-auto sm:inline-grid gap-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'notes'}
              id="notebook-mode-notes" aria-controls="notebook-panel" tabIndex={mode === 'notes' ? 0 : -1}
              data-testid="notebook-mode-notes"
              onClick={() => setMode('notes')}
              className={`relative inline-flex items-center justify-center gap-1.5 min-h-[34px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap before:content-[''] before:absolute before:-inset-y-1.5 before:inset-x-0 ${
                mode === 'notes'
                  ? 'bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <NotebookPen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Study Notes</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'highlights'}
              id="notebook-mode-highlights" aria-controls="notebook-panel" tabIndex={mode === 'highlights' ? 0 : -1}
              data-testid="notebook-mode-highlights"
              onClick={() => setMode('highlights')}
              className={`relative inline-flex items-center justify-center gap-1.5 min-h-[34px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap before:content-[''] before:absolute before:-inset-y-1.5 before:inset-x-0 ${
                mode === 'highlights'
                  ? 'bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Highlighter className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Book Highlights</span>
            </button>
          </div>

          {mode === 'highlights' && (
            <>
              <button
                type="button"
                disabled={entries.length === 0}
                onClick={() => void handleCopyMarkdown()}
                data-testid="notebook-copy-md-btn"
                className="vade-btn-secondary vade-fluid-btn"
              >
                {copiedNotice ? (
                  <Check className="w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white shrink-0" aria-hidden="true" />
                ) : (
                  <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                <span>{copiedNotice ? 'Copied' : 'Copy .md'}</span>
              </button>

              <button
                type="button"
                disabled={entries.length === 0}
                onClick={() => void handleExportMarkdown()}
                data-testid="notebook-export-md-btn"
                className="vade-btn-primary vade-fluid-btn"
              >
                <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Export .md</span>
              </button>
            </>
          )}
        </div>
      </div>

      <div id="notebook-panel" role="tabpanel" aria-labelledby={`notebook-mode-${mode}`} tabIndex={0}>
      {mode === 'notes' ? (
        <StudyNotesWorkspace
          books={books}
          cards={cards}
          annotations={annotations}
          notebooks={studyNotebooks}
          folders={studyNoteFolders}
          notes={studyNotes}
          noteMediaMeta={noteMediaMeta}
          displayTheme={displayTheme}
          readerHandedness={readerHandedness}
          speechPreferences={speechPreferences}
          onUpdateSpeechPreferences={onUpdateSpeechPreferences}
          onNoteSpeechDockActiveChange={onNoteSpeechDockActiveChange}
          externalActiveNoteId={externalActiveNoteId}
          onClearExternalActiveNoteId={onClearExternalActiveNoteId}
          onMobileFullScreenChange={setIsMobileNoteFocused}
          onSaveNotebook={onSaveStudyNotebook}
          onDeleteNotebook={onDeleteStudyNotebook}
          onSaveFolder={onSaveStudyNoteFolder}
          onDeleteFolder={onDeleteStudyNoteFolder}
          onSaveNoteImmediate={onSaveStudyNoteImmediate}
          onScheduleNoteAutosave={onScheduleStudyNoteAutosave}
          onDeleteNote={onDeleteStudyNote}
          onSaveNoteMediaAsset={onSaveNoteMediaAsset}
          onImportMediaPdfToLibrary={onImportMediaPdfToLibrary}
          onOpenOrCreateDailyNote={
            onOpenOrCreateDailyStudyNote ??
            (() =>
              ensureDailyStudyLogNote({
                notes: studyNotes,
                notebooks: studyNotebooks,
              }).note)
          }
          onImportVault={onImportStudyVault}
          onCreateFlashcardFromNote={onCreateFlashcardFromNote}
          onOpenLocation={onOpenLocation}
          onOpenLocationWithNoteContext={onOpenLocationFromNote}
          onNotify={onNotify}
        />
      ) : (
        <>
      {/* Drilled-In Textbook Header Bar */}
      {!isShelfView && (
        <div
          data-testid="highlights-book-header"
          className="mt-4 pb-3 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white flex flex-wrap items-center justify-between gap-2.5"
        >
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              data-testid="highlights-back-to-shelf-btn"
              onClick={() => setSelectedBookId('all')}
              className="vade-btn-secondary min-h-[40px] px-3 text-xs shrink-0"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>All Textbooks</span>
            </button>
            <div className="min-w-0">
              <h2 className="font-display text-base sm:text-lg font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white truncate">
                {activeBookTitle}
              </h2>
              <p className="font-mono-num text-[11px] text-slate-500 dark:text-slate-400">
                {entries.length} {entries.length === 1 ? 'entry' : 'entries'}
                {bookGroupBy !== 'book' ? ` · ${groups.length} ${bookGroupBy === 'color' ? 'colors' : 'topics'}` : ''}
              </p>
            </div>
          </div>

          {entries.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              {onDistillChapterToNote && activeBookMeta && (
                <button
                  type="button"
                  data-testid="notebook-distill-book-btn"
                  onClick={() =>
                    onDistillChapterToNote({
                      bookId: activeBookMeta.id,
                      topicTitle: activeBookMeta.title,
                    })
                  }
                  className="vade-btn-secondary min-h-[38px] px-3 text-xs font-semibold whitespace-nowrap border-[var(--vade-accent-border)] text-[var(--vade-accent-text)]"
                >
                  <Layers className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Distill to Note</span>
                </button>
              )}
              {bookGroupBy !== 'book' && groups.length > 1 && (
                <button
                  type="button"
                  data-testid="toggle-all-topics-btn"
                  onClick={toggleAllTopics}
                  className="vade-btn-ghost min-h-[38px] px-3 text-xs font-medium whitespace-nowrap"
                >
                  {allTopicsExpanded ? 'Collapse Topics' : 'Expand Topics'}
                </button>
              )}
              <button
                type="button"
                data-testid="toggle-all-cards-btn"
                onClick={toggleAllVisibleCards}
                className="vade-btn-ghost min-h-[38px] px-3 text-xs font-medium whitespace-nowrap"
              >
                {allCardsExpanded ? 'Compact Cards' : 'Expand Cards'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Filter & Grouping Controls (Search + Mobile Collapsible Filter Disclosure) */}
      <div className="mt-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
          {/* Search Input + Mobile Filters Toggle */}
          <div className={`${isShelfView ? 'md:col-span-12' : 'md:col-span-7'} flex items-center gap-2 min-w-0`}>
            <div className="relative flex-1 flex items-center min-w-0">
              <Search
                className="w-4 h-4 text-slate-400 dark:text-slate-500 eink:text-black eink-dark:text-white absolute start-3.5 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  isShelfView
                    ? 'Search textbooks, topics, drugs, highlights...'
                    : `Filter highlights in ${activeBookTitle}...`
                }
                aria-label="Filter clinical notebook"
                className="w-full min-h-[44px] ps-10 pe-3 rounded-xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs sm:text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400 eink:placeholder:text-neutral-600 eink-dark:placeholder:text-neutral-400"
              />
            </div>

            <button
              type="button"
              data-testid="notebook-filters-toggle"
              aria-expanded={showMobileFilters}
              onClick={() => setShowMobileFilters((v) => !v)}
              className={`vade-btn-secondary md:hidden text-xs ${
                showMobileFilters || activeFilterCount > 0
                  ? 'border-[var(--vade-accent-border)] eink:border-black eink-dark:border-white bg-[var(--vade-accent-soft)] eink:bg-black eink-dark:bg-white text-[var(--vade-accent-text)] eink:text-white eink-dark:text-black'
                  : ''
              }`}
            >
              <SlidersHorizontal className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
            </button>
          </div>

          {/* Group By Switcher inside Drilled-In Textbook View */}
          {!isShelfView && (
            <div
              role="group"
              aria-label="Group textbook highlights by"
              className={`${showMobileFilters ? 'grid' : 'hidden'} md:grid md:col-span-5 grid-cols-3 gap-1 vade-segmented-track`}
            >
              {(
                [
                  { id: 'chapter', label: 'Topic' },
                  { id: 'color', label: 'Color' },
                  { id: 'book', label: 'Page Order' },
                ] as const
              ).map((opt) => {
                const active = bookGroupBy === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setBookGroupBy(opt.id)}
                    className={`relative min-h-[34px] min-w-0 px-1.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap truncate before:content-[''] before:absolute before:-inset-y-1.5 before:inset-x-0 ${
                      active
                        ? 'bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs font-semibold'
                        : 'text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-900 dark:hover:text-white eink:hover:text-black eink-dark:hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Semantic Color Filter Row + Kind Filter (always visible md+, collapsible on mobile) */}
        <div
          data-testid="notebook-filters-panel"
          className={`${showMobileFilters ? 'flex' : 'hidden'} md:flex flex-wrap items-center justify-between gap-2`}
        >
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by highlight color">
            <button
              type="button"
              onClick={() => setSelectedColor('all')}
              className={`relative min-h-[34px] px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 ${
                selectedColor === 'all'
                  ? 'bg-[var(--vade-accent)] border-[var(--vade-accent)] text-[var(--vade-on-accent)] eink:bg-black eink:border-black eink:text-white eink-dark:bg-white eink-dark:border-white eink-dark:text-black font-semibold'
                  : 'bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border-[var(--vade-border)] eink:border-black eink-dark:border-white text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white'
              }`}
            >
              All Colors
            </button>
            {COLOR_ORDER.map((colorKey) => {
              const meta = HIGHLIGHT_SEMANTIC_META[colorKey];
              const active = selectedColor === colorKey;
              return (
                <button
                  key={colorKey}
                  type="button"
                  onClick={() => setSelectedColor(active ? 'all' : colorKey)}
                  className={`relative inline-flex items-center gap-1.5 min-h-[34px] px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 ${
                    active
                      ? 'bg-[#14191F] border-[#14191F] text-white dark:bg-[#F1F5F9] dark:border-[#F1F5F9] dark:text-[#0B0E11] eink:bg-black eink:border-black eink:text-white eink-dark:bg-white eink-dark:border-white eink-dark:text-black font-semibold'
                      : 'bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border-[var(--vade-border)] eink:border-black eink-dark:border-white text-slate-700 dark:text-slate-300 eink:text-black eink-dark:text-white'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0 border border-black/20 eink:border-black eink-dark:border-white"
                    style={{ backgroundColor: meta.swatchHex }}
                    aria-hidden="true"
                  />
                  <span>{meta.shortLabel}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1 text-xs">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'highlight', label: 'Highlights' },
                { id: 'underline', label: 'Underlines' },
                { id: 'note', label: 'Notes' },
                { id: 'ink', label: 'Handwriting' },
              ] as const
            ).map((k) => (
              <button
                key={k.id}
                type="button"
                onClick={() => setSelectedKind(k.id)}
                className={`relative min-h-[34px] px-3 py-1.5 rounded-lg font-medium transition-colors whitespace-nowrap before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 ${
                  selectedKind === k.id
                    ? 'bg-slate-200/80 dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-slate-900 dark:text-white eink:text-white eink-dark:text-black font-semibold'
                    : 'text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-800 dark:hover:text-slate-200 eink:hover:text-black eink-dark:hover:text-white'
                }`}
              >
                {k.label}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <label>From<input className="vade-field" type="date" value={since} onChange={(e) => setSince(e.target.value)}/></label>
            <label>Through<input className="vade-field" type="date" value={until} onChange={(e) => setUntil(e.target.value)}/></label>
            {activeBookMeta && <div className="col-span-2">
              <VadeSelect
                aria-label="Chapter"
                value={chapter}
                className="!min-h-[38px] text-xs"
                options={[{value:'',label:'All chapters'},...activeBookMeta.topics.filter((t) => !t.isContainerNode).map((t) => ({value:t.id,label:t.title}))]}
                onChange={setChapter}
              />
            </div>}
          </div>
        </div>
      </div>

      {/* Empty States vs Textbook Shelf vs Drilled-In Topic View */}
      {entries.length === 0 ? (
        <div className="mt-8 rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-8 text-center">
          <Highlighter
            className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-600 eink:text-black eink-dark:text-white"
            aria-hidden="true"
          />
          {annotations.length > 0 && (selectedBookId !== 'all' || activeFilterCount || searchQuery.trim().length > 0) ? (
            <>
              <h2 className="mt-3 font-display text-lg font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white">
                No matching highlights or notes
              </h2>
              <p className="mt-1.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300 max-w-md mx-auto">
                {selectedBookId !== 'all'
                  ? `No highlights match your active filters inside ${activeBookTitle}.`
                  : 'None of your saved passages match the active filters.'}
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                {selectedBookId !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setSelectedBookId('all')}
                    className="vade-btn-secondary text-xs"
                  >
                    Back to all textbooks
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedColor('all');
                    setSelectedKind('all');
                    setSince(''); setUntil(''); setChapter('');
                    setSearchQuery('');
                  }}
                  className="vade-btn-primary text-xs"
                >
                  Clear filters
                </button>
              </div>
            </>
          ) : (
            <>
              <h2 className="mt-3 font-display text-lg font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white">
                No highlights captured here yet
              </h2>
              <p className="mt-1.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300 max-w-md mx-auto">
                Highlight or underline passages while reading any textbook. Color-code Red Flags (Rose), Core Concepts (Amber), or Pharmacology (Violet) and organize them by textbook and topic.
              </p>
            </>
          )}
        </div>
      ) : isShelfView ? (
        /* TEXTBOOK SHELF OVERVIEW */
        <div className="mt-5 space-y-5" data-testid="highlights-textbook-shelf">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300">
              {isSearchActive
                ? `Matching textbooks (${shelfSummaries.length})`
                : `Select a textbook to browse by topic (${shelfSummaries.length})`}
            </p>
            {isSearchActive && (
              <button
                type="button"
                data-testid="toggle-shelf-matching-passages-btn"
                onClick={() => setShowShelfMatchingPassages((v) => !v)}
                className="vade-btn-secondary min-h-[36px] px-3 text-xs"
              >
                {showShelfMatchingPassages
                  ? 'Hide matching passages'
                  : `Show ${entries.length} matching ${entries.length === 1 ? 'passage' : 'passages'}`}
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {shelfSummaries.map((summary) => {
              const metaParts: string[] = [];
              if (summary.highlightCount > 0) {
                metaParts.push(
                  `${summary.highlightCount} ${summary.highlightCount === 1 ? 'highlight' : 'highlights'}`
                );
              }
              if (summary.underlineCount > 0) {
                metaParts.push(
                  `${summary.underlineCount} ${summary.underlineCount === 1 ? 'underline' : 'underlines'}`
                );
              }
              if (summary.withNoteCount > 0 || summary.stickyNoteCount > 0) {
                const noteTotal = Math.max(summary.withNoteCount, summary.stickyNoteCount);
                metaParts.push(`${noteTotal} ${noteTotal === 1 ? 'note' : 'notes'}`);
              }
              metaParts.push(
                `${summary.topicCount} ${summary.topicCount === 1 ? 'topic' : 'topics'}`
              );

              return (
                <button
                  key={summary.bookId}
                  type="button"
                  data-testid={`highlight-shelf-card-${summary.bookId}`}
                  onClick={() => openTextbookOnShelf(summary.bookId)}
                  className="group text-start rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-4 sm:p-5 flex flex-col justify-between gap-3.5 min-h-[120px] hover:bg-[var(--vade-surface-hover)] hover:border-[var(--vade-accent-border)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--vade-accent-ring)]"
                >
                  <div className="flex items-start justify-between gap-3 min-w-0">
                    <div className="min-w-0 flex-1">
                      <h2 className="font-display text-base sm:text-lg font-medium leading-snug text-[var(--vade-ink)] eink:text-black eink-dark:text-white line-clamp-2">
                        {summary.bookTitle}
                      </h2>
                      <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 leading-relaxed">
                        {metaParts.join(' · ')}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 font-mono-num text-xs font-semibold text-[var(--vade-accent-text)] shrink-0">
                      <span>{summary.totalCount}</span>
                      <ChevronRight
                        className="w-4 h-4 text-slate-400 group-hover:text-[var(--vade-accent-text)] transition-colors"
                        aria-hidden="true"
                      />
                    </span>
                  </div>

                  {/* Proportional semantic color distribution strip */}
                  <div className="space-y-1.5">
                    <div
                      className="h-1.5 w-full rounded-full overflow-hidden flex bg-slate-100 dark:bg-[#1E252D] eink:bg-neutral-200 eink-dark:bg-neutral-800"
                      aria-hidden="true"
                    >
                      {COLOR_ORDER.map((colorKey) => {
                        const count = summary.colorCounts[colorKey] ?? 0;
                        if (count === 0) return null;
                        const pct = (count / Math.max(1, summary.totalCount)) * 100;
                        return (
                          <span
                            key={colorKey}
                            style={{
                              width: `${pct}%`,
                              backgroundColor: HIGHLIGHT_SEMANTIC_META[colorKey].swatchHex,
                            }}
                          />
                        );
                      })}
                    </div>
                    <p className="font-mono-num text-[11px] text-slate-400 dark:text-slate-500 truncate">
                      Starts p. {summary.firstPageNumber}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Cross-book matching passages escape hatch during active search */}
          {isSearchActive && showShelfMatchingPassages && (
            <div className="pt-2 space-y-4">
              {visibleGroups.map((group) => (
                <section key={group.id} className="space-y-2.5">
                  <div className="flex items-baseline justify-between gap-2 pb-1.5 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white">
                    <div className="min-w-0">
                      <h3 className="font-display text-base font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white truncate">
                        {group.title}
                      </h3>
                      {group.subtitle && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate">
                          {group.subtitle}
                        </p>
                      )}
                    </div>
                    <span className="font-mono-num text-xs text-slate-500 shrink-0">
                      {group.entries.length}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {group.entries.map((entry) => renderHighlightCard(entry))}
                  </div>
                </section>
              ))}
              {entries.length > visibleEntryLimit && (
                <div className="flex justify-center pt-1">
                  <button
                    type="button"
                    onClick={() => setVisibleEntryLimit((limit) => limit + NOTEBOOK_PAGE_STEP)}
                    className="vade-btn-secondary text-xs"
                  >
                    Show more ({entries.length - visibleEntryLimit} remaining)
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        /* DRILLED-IN SINGLE TEXTBOOK VIEW (Collapsible Topic Sections + Compact Tap-to-Expand Cards) */
        <div className="mt-4 space-y-3.5" data-testid="highlights-book-topics">
          {(bookGroupBy === 'book' ? visibleGroups : groups).map((group) => {
            const showAccordionHeader = bookGroupBy !== 'book';
            const isTopicExpanded = !showAccordionHeader || effectiveExpandedTopicIds.has(group.id);
            const pageLabel =
              group.minPage !== undefined && group.maxPage !== undefined
                ? group.minPage === group.maxPage
                  ? `p. ${group.minPage}`
                  : `pp. ${group.minPage}–${group.maxPage}`
                : '';

            return (
              <section key={group.id} className="space-y-2.5">
                {showAccordionHeader && (
                  <div className="flex items-stretch gap-2 min-w-0">
                    <button
                      type="button"
                      aria-expanded={isTopicExpanded}
                      data-testid={`topic-accordion-${group.id}`}
                      onClick={() => toggleTopicSection(group.id)}
                      className="flex-1 min-w-0 min-h-[48px] px-4 py-2.5 rounded-xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white flex items-center justify-between gap-3 text-start hover:bg-[var(--vade-surface-hover)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--vade-accent-ring)]"
                    >
                      <span className="inline-flex items-center gap-2.5 min-w-0 flex-1">
                        {isTopicExpanded ? (
                          <ChevronDown
                            className="w-4 h-4 text-[var(--vade-accent-text)] shrink-0"
                            aria-hidden="true"
                          />
                        ) : (
                          <ChevronRight
                            className="w-4 h-4 text-slate-400 shrink-0"
                            aria-hidden="true"
                          />
                        )}
                        <span className="font-display text-sm sm:text-base font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white truncate">
                          {group.title}
                        </span>
                      </span>
                      <span className="font-mono-num text-xs text-slate-500 dark:text-slate-400 shrink-0 whitespace-nowrap">
                        {pageLabel ? `${pageLabel} · ` : ''}
                        {group.entries.length}
                      </span>
                    </button>

                    {onDistillChapterToNote && activeBookMeta && bookGroupBy === 'chapter' && (
                      <button
                        type="button"
                        data-testid={`topic-distill-${group.id}`}
                        onClick={() =>
                          onDistillChapterToNote({
                            bookId: activeBookMeta.id,
                            topicId: group.entries[0]?.topicId,
                            topicTitle: group.title,
                            currentPage: group.minPage,
                          })
                        }
                        title={`Distill "${group.title}" highlights into a Study Note`}
                        className="vade-btn-secondary shrink-0 min-h-[48px] px-3 text-xs font-medium whitespace-nowrap"
                      >
                        <Layers className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span className="hidden sm:inline">Distill</span>
                      </button>
                    )}
                  </div>
                )}

                {isTopicExpanded && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {group.entries.map((entry) =>
                      renderHighlightCard(entry, {
                        headerLabel:
                          bookGroupBy === 'color' ? entry.chapterTitle : entry.colorMeta.shortLabel,
                        showTopicSubtitle: bookGroupBy === 'book',
                      })
                    )}
                  </div>
                )}
              </section>
            );
          })}
          {bookGroupBy === 'book' && entries.length > visibleEntryLimit && (
            <div className="flex justify-center pt-1">
              <button
                type="button"
                onClick={() => setVisibleEntryLimit((limit) => limit + NOTEBOOK_PAGE_STEP)}
                className="vade-btn-secondary text-xs"
              >
                Show more ({entries.length - visibleEntryLimit} remaining)
              </button>
            </div>
          )}
        </div>
      )}

      {/* Quiet Obsidian / Markdown tip */}
      <div className="mt-8 rounded-xl bg-slate-50 dark:bg-[#12171D] eink:bg-white eink-dark:bg-black border border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white px-4 py-3 flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-neutral-200">
        <FileText className="w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white shrink-0 mt-0.5" aria-hidden="true" />
        <p className="leading-relaxed">
          <span className="font-semibold text-slate-800 dark:text-slate-200 eink:text-black eink-dark:text-white">
            Obsidian &amp; Logseq Tip:
          </span>{' '}
          Exports include YAML frontmatter and semantic tags (<code className="font-mono-num">#red-flag</code>,{' '}
          <code className="font-mono-num">#core-concept</code>, <code className="font-mono-num">#pharmacology</code>) so your clinical pearls automatically link inside your vault.
        </p>
      </div>
        </>
      )}
      </div>
    </div>
  );
};
