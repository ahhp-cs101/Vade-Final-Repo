import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  JobAlertItem,
  StudyNote,
  StudyNoteFolder,
  StudyNotebook,
  TextbookMeta,
} from '../types/vade';
import {
  applyStudyVaultIndexEntries,
  clearAllPageTextIndexes,
  getIndexedPagesForBook,
  getStudyVaultSlotMap,
  savePageTextEntries,
} from '../lib/vadeStorage';
import {
  buildStudyVaultIndexPlan,
  STUDY_VAULT_BOOK_ID,
  STUDY_VAULT_BOOK_TITLE,
} from '../lib/vaultSearchIndex';
import {
  resolveTrailingFailedPages,
  sharedPageTextLruCache,
  type IndexedPageTextEntry,
} from '../lib/searchIndexEngine';
import {
  buildIndexingJobAlert,
  withTimeout,
  type BookIndexingFailure,
} from '../lib/jobResilience';
import type { IntelligenceEngineStatus } from '../lib/invertedSearchEngine';

const loadIntelligenceEngine = () =>
  import('../lib/intelligenceClient').then((m) => m.intelligenceEngine);
import {
  startNativeForegroundIndexing,
  stopNativeForegroundIndexing,
  subscribeNativeIndexingCancel,
  updateNativeForegroundIndexing,
} from '../lib/nativeSearchBridge';
import { loadOcrIndexingEnabled } from '../lib/ocrPreferences';

export interface UseIndexingControllerOptions {
  loading: boolean;
  notesLoaded?: boolean;
  books: TextbookMeta[];
  booksRef: React.MutableRefObject<TextbookMeta[]>;
  studyNotes?: StudyNote[];
  studyNotebooks?: StudyNotebook[];
  studyNoteFolders?: StudyNoteFolder[];
  studyNotesRef?: React.MutableRefObject<StudyNote[]>;
  studyNotebooksRef?: React.MutableRefObject<StudyNotebook[]>;
  studyNoteFoldersRef?: React.MutableRefObject<StudyNoteFolder[]>;
  indexedCountsByBook: Record<string, number>;
  getBookPdfSource: (
    book: TextbookMeta
  ) => Promise<Blob | { safUri: string; fileSizeBytes: number } | null>;
  refreshStorageDiagnostics: () => Promise<void>;
  setLibraryStatusMessage: (msg: string | null) => void;
  setJobAlert: (alert: JobAlertItem | null) => void;
}

const EMPTY_NOTES: StudyNote[] = [];
const EMPTY_NOTEBOOKS: StudyNotebook[] = [];
const EMPTY_FOLDERS: StudyNoteFolder[] = [];

export function useIndexingController({
  loading,
  notesLoaded = true,
  books,
  booksRef,
  studyNotes = EMPTY_NOTES,
  studyNotebooks = EMPTY_NOTEBOOKS,
  studyNoteFolders = EMPTY_FOLDERS,
  studyNotesRef,
  studyNotebooksRef,
  studyNoteFoldersRef,
  indexedCountsByBook,
  getBookPdfSource,
  refreshStorageDiagnostics,
  setLibraryStatusMessage,
  setJobAlert,
}: UseIndexingControllerOptions) {
  const [indexedPagesByBook, setIndexedPagesByBook] = useState<
    Record<string, IndexedPageTextEntry[]>
  >({});
  const indexedPagesCountSnapRef = useRef<Record<string, number>>({});
  const [indexingBookId, setIndexingBookId] = useState<string | null>(null);
  const [indexingProgressLabel, setIndexingProgressLabel] = useState<string | null>(null);
  const [intelligenceStatus, setIntelligenceStatus] =
    useState<IntelligenceEngineStatus | null>(null);
  const [vaultIndexing, setVaultIndexing] = useState(false);
  const indexingAbortRef = useRef<AbortController | null>(null);
  const vaultSyncInFlightRef = useRef(false);
  const vaultSyncQueuedRef = useRef(false);

  // Quiet low-priority background auto-indexing queue after PDF import
  const [autoIndexQueue, setAutoIndexQueue] = useState<string[]>([]);
  const [autoIndexActiveBookId, setAutoIndexActiveBookId] = useState<string | null>(null);
  const [autoIndexPaused, setAutoIndexPaused] = useState(false);
  const [autoIndexDismissed, setAutoIndexDismissed] = useState(false);
  const [autoIndexProgressLabel, setAutoIndexProgressLabel] = useState<string | null>(null);
  const autoIndexAbortRef = useRef<AbortController | null>(null);
  const autoIndexRunningRef = useRef(false);
  const unmountedRef = useRef(false);

  useEffect(() => {
    unmountedRef.current = false;
    return () => {
      unmountedRef.current = true;
      autoIndexAbortRef.current?.abort();
    };
  }, []);

  // Subscribe to off-thread Hybrid Search Engine status + Android foreground cancel action
  useEffect(() => {
    let active = true;
    let unsubscribe = () => {};
    void loadIntelligenceEngine()
      .then((engine) => {
        if (!active) return;
        unsubscribe = engine.subscribeStatus((status) => {
          setIntelligenceStatus(status);
        });
        void engine.getStatus().then((status) => {
          if (active) setIntelligenceStatus(status);
        }).catch(() => {});
      })
      .catch(() => {});
    const unsubNativeCancel = subscribeNativeIndexingCancel(() => {
      if (indexingAbortRef.current) {
        indexingAbortRef.current.abort();
        setIndexingProgressLabel('Stopping indexing…');
      }
    });
    return () => {
      active = false;
      unsubscribe();
      unsubNativeCancel();
    };
  }, []);

  // Stabilized signatures so page turns / annotation edits never re-trigger search backfill
  const booksBackfillSig = useMemo(
    () => books.map((b) => `${b.id}:${b.title}`).sort().join('|'),
    [books]
  );

  const indexedCountsBackfillSig = useMemo(
    () =>
      Object.entries(indexedCountsByBook)
        .filter(([, count]) => count > 0)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([bookId, count]) => `${bookId}:${count}`)
        .join('|'),
    [indexedCountsByBook]
  );

  const buildCompactBooksWithVault = useCallback(
    () => [
      ...booksRef.current.map((b) => ({ id: b.id, title: b.title })),
      { id: STUDY_VAULT_BOOK_ID, title: STUDY_VAULT_BOOK_TITLE },
    ],
    [booksRef]
  );

  useEffect(() => {
    if (loading || !indexedCountsBackfillSig) return;
    const compactBooks = buildCompactBooksWithVault();
    if (compactBooks.length === 0) return;
    void loadIntelligenceEngine()
      .then((engine) => engine.syncBackfill(compactBooks))
      .catch(() => {});
  }, [loading, booksBackfillSig, indexedCountsBackfillSig, buildCompactBooksWithVault]);

  const syncStudyVaultIndex = useCallback(
    async (options?: { forceRebuild?: boolean; silent?: boolean }): Promise<number> => {
      if (!notesLoaded) {
        return 0;
      }
      if (vaultSyncInFlightRef.current) {
        vaultSyncQueuedRef.current = true;
        return 0;
      }
      vaultSyncInFlightRef.current = true;
      if (!options?.silent) {
        setVaultIndexing(true);
      }

      try {
        const curNotes = studyNotesRef?.current ?? studyNotes;
        const curNotebooks = studyNotebooksRef?.current ?? studyNotebooks;
        const curFolders = studyNoteFoldersRef?.current ?? studyNoteFolders;

        const existingMap = await getStudyVaultSlotMap().catch(() => null);
        const plan = buildStudyVaultIndexPlan(
          curNotes,
          curNotebooks,
          curFolders,
          existingMap,
          Date.now(),
          { forceRebuild: options?.forceRebuild }
        );

        if (
          !options?.forceRebuild &&
          plan.changedCount === 0 &&
          plan.removedCount === 0
        ) {
          return plan.activeNoteCount;
        }

        await applyStudyVaultIndexEntries(plan);

        const intelligenceEngine = await loadIntelligenceEngine();
        if (plan.needsFullRebuild) {
          await intelligenceEngine.removeBook(STUDY_VAULT_BOOK_ID).catch(() => {});
          const entriesToPush = options?.forceRebuild
            ? plan.changedEntries
            : await getIndexedPagesForBook(STUDY_VAULT_BOOK_ID).catch(() => plan.changedEntries);
          for (let i = 0; i < entriesToPush.length; i += 80) {
            await intelligenceEngine
              .indexPagesBatch(
                STUDY_VAULT_BOOK_ID,
                STUDY_VAULT_BOOK_TITLE,
                entriesToPush.slice(i, i + 80)
              )
              .catch(() => {});
          }
        } else if (plan.changedEntries.length > 0) {
          for (let i = 0; i < plan.changedEntries.length; i += 80) {
            await intelligenceEngine
              .indexPagesBatch(
                STUDY_VAULT_BOOK_ID,
                STUDY_VAULT_BOOK_TITLE,
                plan.changedEntries.slice(i, i + 80)
              )
              .catch(() => {});
          }
        }

        if (!unmountedRef.current) {
          await refreshStorageDiagnostics();
          if (!options?.silent) {
            setLibraryStatusMessage(
              `Indexed ${plan.activeNoteCount} study note${plan.activeNoteCount === 1 ? '' : 's'} & vault entries offline.`
            );
            window.setTimeout(() => setLibraryStatusMessage(null), 3200);
          }
        }
        return plan.activeNoteCount;
      } finally {
        vaultSyncInFlightRef.current = false;
        if (!options?.silent && !unmountedRef.current) {
          setVaultIndexing(false);
        }
        if (vaultSyncQueuedRef.current && !unmountedRef.current) {
          vaultSyncQueuedRef.current = false;
          void syncStudyVaultIndex({ silent: true });
        }
      }
    },
    [
      notesLoaded,
      studyNotes,
      studyNotebooks,
      studyNoteFolders,
      studyNotesRef,
      studyNotebooksRef,
      studyNoteFoldersRef,
      refreshStorageDiagnostics,
      setLibraryStatusMessage,
    ]
  );

  const studyVaultSyncSig = useMemo(() => {
    const notePart = studyNotes
      .map((n) => `${n.id}:${n.updatedAt}`)
      .sort()
      .join('|');
    const nbPart = studyNotebooks
      .map((nb) => `${nb.id}:${nb.updatedAt}`)
      .sort()
      .join('|');
    const fldPart = studyNoteFolders
      .map((f) => `${f.id}:${f.updatedAt}`)
      .sort()
      .join('|');
    return `${notePart}::${nbPart}::${fldPart}`;
  }, [studyNotes, studyNotebooks, studyNoteFolders]);

  useEffect(() => {
    if (loading || !notesLoaded) return;
    const timer = window.setTimeout(() => {
      void syncStudyVaultIndex({ silent: true });
    }, 650);
    return () => window.clearTimeout(timer);
  }, [loading, notesLoaded, studyVaultSyncSig, syncStudyVaultIndex]);

  const resetIndexedPagesSnapshot = useCallback((clearLoaded = false) => {
    indexedPagesCountSnapRef.current = {};
    if (clearLoaded) {
      setIndexedPagesByBook({});
    }
  }, []);

  // Memory-safe hydration: only hydrate into main-thread state on explicit reader request when <4,000 pp
  const hydrateIndexedPages = useCallback(
    async (force = false) => {
      const currentCounts = indexedCountsByBook;
      const totalIndexed = Object.values(currentCounts).reduce((s, n) => s + n, 0);
      if (totalIndexed > 4000) {
        return;
      }
      const prevCounts = force ? {} : indexedPagesCountSnapRef.current;

      const booksToLoad = Object.entries(currentCounts)
        .filter(([bookId, count]) => count > 0 && prevCounts[bookId] !== count)
        .map(([bookId]) => bookId);
      const booksToPrune = Object.keys(prevCounts).filter(
        (bookId) => !(currentCounts[bookId] > 0)
      );

      if (booksToLoad.length === 0 && booksToPrune.length === 0) return;

      const loadedEntries: Record<string, IndexedPageTextEntry[]> = {};
      for (const bookId of booksToLoad) {
        try {
          loadedEntries[bookId] = await getIndexedPagesForBook(bookId);
        } catch {
          loadedEntries[bookId] = [];
        }
      }

      setIndexedPagesByBook((prev) => {
        const next: Record<string, IndexedPageTextEntry[]> = force ? {} : { ...prev };
        for (const bookId of booksToPrune) {
          delete next[bookId];
        }
        for (const [bookId, entries] of Object.entries(loadedEntries)) {
          next[bookId] = entries;
        }
        return next;
      });
      indexedPagesCountSnapRef.current = { ...currentCounts };
    },
    [indexedCountsByBook]
  );

  const enqueueAutoIndexBooks = useCallback((bookIds: string[]) => {
    const cleanIds = bookIds.filter(Boolean);
    if (cleanIds.length === 0) return;
    setAutoIndexDismissed(false);
    setAutoIndexQueue((prev) => {
      const next = [...prev];
      for (const id of cleanIds) {
        if (!next.includes(id)) next.push(id);
      }
      return next;
    });
  }, []);

  const pauseAutoIndexing = useCallback(() => {
    setAutoIndexPaused(true);
    if (autoIndexAbortRef.current) {
      autoIndexAbortRef.current.abort();
    }
  }, []);

  const togglePauseAutoIndexing = useCallback(() => {
    setAutoIndexPaused((prev) => {
      const nextPaused = !prev;
      if (nextPaused && autoIndexAbortRef.current) {
        autoIndexAbortRef.current.abort();
      }
      return nextPaused;
    });
  }, []);

  const dismissAutoIndexBanner = useCallback(() => {
    setAutoIndexDismissed(true);
  }, []);

  const waitForAutoIndexIdle = useCallback(async (maxWaitMs = 800) => {
    const deadline = Date.now() + maxWaitMs;
    while (autoIndexRunningRef.current && Date.now() < deadline) {
      await new Promise((r) => setTimeout(r, 40));
    }
  }, []);

  // Quiet low-priority background auto-indexing worker loop (concurrency=1, yields cleanly, zero modal interruption).
  // Cancellation is driven strictly by controller.signal.aborted + unmountedRef so appending a 2nd book
  // to autoIndexQueue never cancels or freezes the active book's progress.
  useEffect(() => {
    if (loading || autoIndexPaused || indexingBookId || autoIndexRunningRef.current) return;
    if (autoIndexQueue.length === 0) return;

    const targetBookId = autoIndexQueue[0];
    const book = booksRef.current.find((b) => b.id === targetBookId);
    if (!book) {
      setAutoIndexQueue((prev) => prev.filter((id) => id !== targetBookId));
      return;
    }

    const controller = new AbortController();
    autoIndexAbortRef.current = controller;
    autoIndexRunningRef.current = true;
    setAutoIndexActiveBookId(targetBookId);
    setAutoIndexProgressLabel(`Preparing "${book.title}"…`);

    void (async () => {
      let shouldDequeue = false;
      try {
        const source = await getBookPdfSource(book);
        if (controller.signal.aborted || unmountedRef.current) {
          return;
        }
        if (!source) {
          shouldDequeue = true;
          return;
        }
        const { indexBookFullTextOffline } = await import('../lib/pdfReaderEngine');
        if (controller.signal.aborted || unmountedRef.current) {
          return;
        }
        const res = await indexBookFullTextOffline(book.id, source, {
          signal: controller.signal,
          concurrency: 1,
          batchSize: 10,
          enableOcr: loadOcrIndexingEnabled(),
          onDetailedProgress: (p) => {
            if (unmountedRef.current || controller.signal.aborted) return;
            const pct = p.totalPages > 0 ? Math.round((p.indexedCount / p.totalPages) * 100) : 0;
            setAutoIndexProgressLabel(
              `${book.title} · ${p.indexedCount}/${p.totalPages} pp (${pct}%)`
            );
          },
        });
        indexedPagesCountSnapRef.current = {};
        if (!unmountedRef.current) {
          await refreshStorageDiagnostics();
          void loadIntelligenceEngine()
            .then((engine) => engine.syncBackfill(buildCompactBooksWithVault()))
            .catch(() => {});
        }

        // Only dequeue if finished (or errored); if paused/aborted, keep at head so Resume continues cleanly
        if (!res.aborted && !controller.signal.aborted && !unmountedRef.current) {
          shouldDequeue = true;
        }
      } catch {
        if (!controller.signal.aborted && !unmountedRef.current) {
          shouldDequeue = true;
        }
      } finally {
        autoIndexAbortRef.current = null;
        autoIndexRunningRef.current = false;
        if (!unmountedRef.current) {
          if (shouldDequeue) {
            setAutoIndexQueue((prev) => prev.filter((id) => id !== targetBookId));
          }
          setAutoIndexActiveBookId(null);
          setAutoIndexProgressLabel(null);
        }
      }
    })();
  }, [
    loading,
    autoIndexQueue,
    autoIndexActiveBookId,
    autoIndexPaused,
    indexingBookId,
    booksRef,
    getBookPdfSource,
    refreshStorageDiagnostics,
  ]);

  const handleCancelIndexing = useCallback(() => {
    if (indexingAbortRef.current) {
      indexingAbortRef.current.abort();
      setIndexingProgressLabel('Stopping indexing…');
    }
  }, []);

  const handleIndexBookOffline = useCallback(
    async (
      bookId: string,
      options?: {
        forceReindex?: boolean;
        upgradeLegacyOnly?: boolean;
        ocrScannedOnly?: boolean;
        forceOcrAllPages?: boolean;
      }
    ) => {
      const book = booksRef.current.find((b) => b.id === bookId);
      if (!book || indexingBookId) return;
      if (autoIndexAbortRef.current) {
        autoIndexAbortRef.current.abort();
        await waitForAutoIndexIdle(800);
      }
      setAutoIndexQueue((prev) => prev.filter((id) => id !== bookId));
      const controller = new AbortController();
      indexingAbortRef.current = controller;
      const isForceOcrAllPages = Boolean(options?.forceOcrAllPages);
      const isOcrScannedOnly = Boolean(options?.ocrScannedOnly) && !isForceOcrAllPages;
      const isOcrMode = isForceOcrAllPages || isOcrScannedOnly;
      setIndexingBookId(bookId);
      setIndexingProgressLabel(
        isForceOcrAllPages
          ? `Verifying OCR 0/${book.totalPages}…`
          : isOcrScannedOnly
            ? `Scanning OCR pages…`
            : `Indexing 0/${book.totalPages}…`
      );
      const failures: BookIndexingFailure[] = [];
      let totalPagesIndexed = 0;

      void startNativeForegroundIndexing({
        title: isForceOcrAllPages
          ? `Verifying ${book.title} with OCR`
          : isOcrScannedOnly
            ? `OCR Scanning ${book.title}`
            : `Indexing ${book.title}`,
        subtitle: isForceOcrAllPages
          ? `Comparing text layer against OCR…`
          : isOcrScannedOnly
            ? `Checking scanned pages…`
            : `0 / ${book.totalPages} pages`,
        processed: 0,
        total: book.totalPages,
      });

      try {
        const source = await getBookPdfSource(book);
        if (!source) {
          failures.push({
            bookId: book.id,
            bookTitle: book.title,
            reason:
              'Local PDF file is missing or moved. Use Auto-Relink Folder or Relink PDF first.',
            skippedPages: [],
          });
        } else {
          if (!isOcrMode && (options?.forceReindex || options?.upgradeLegacyOnly)) {
            await loadIntelligenceEngine()
              .then((engine) => engine.removeBook(book.id))
              .catch(() => {});
          }
          const { indexBookFullTextOffline } = await import('../lib/pdfReaderEngine');
          const res = await indexBookFullTextOffline(book.id, source, {
            signal: controller.signal,
            forceReindex: options?.forceReindex,
            upgradeLegacyOnly: options?.upgradeLegacyOnly,
            ocrScannedOnly: isOcrScannedOnly,
            forceOcrAllPages: isForceOcrAllPages,
            enableOcr: isOcrMode ? true : loadOcrIndexingEnabled(),
            onDetailedProgress: (p) => {
              const ratePart = p.pagesPerSec > 0 ? ` · ${p.pagesPerSec} p/s` : '';
              const etaPart =
                typeof p.etaSeconds === 'number' && p.etaSeconds > 0
                  ? p.etaSeconds >= 60
                    ? ` · ~${Math.ceil(p.etaSeconds / 60)}m`
                    : ` · ~${p.etaSeconds}s`
                  : '';
              const label = isForceOcrAllPages
                ? `Verify OCR ${p.indexedCount}/${p.totalPages}${ratePart}${etaPart}`
                : isOcrScannedOnly
                  ? `OCR ${p.indexedCount}/${p.totalPages}${ratePart}${etaPart}`
                  : `p. ${p.indexedCount}/${p.totalPages}${ratePart}${etaPart}`;
              setIndexingProgressLabel(label);
              void updateNativeForegroundIndexing({
                title: isForceOcrAllPages
                  ? `Verifying ${book.title} with OCR`
                  : isOcrScannedOnly
                    ? `OCR Scanning ${book.title}`
                    : `Indexing ${book.title}`,
                subtitle: label,
                processed: p.indexedCount,
                total: p.totalPages,
              });
            },
          });
          totalPagesIndexed += res.indexedCount;
          let remainingSkipped = res.skippedPages;
          if (!res.fatalError && !res.aborted && remainingSkipped.length > 0) {
            const { trailingPlaceholders, remainingSkippedPages } = resolveTrailingFailedPages({
              bookId: book.id,
              totalPages: res.totalPages || book.totalPages,
              failedPages: remainingSkipped.map((pageNumber) => ({
                pageNumber,
                reason: res.skippedPageReasons?.[pageNumber] ?? 'Skipped after retry',
              })),
            });
            if (trailingPlaceholders.length > 0) {
              await savePageTextEntries(trailingPlaceholders).catch(() => {});
              totalPagesIndexed += trailingPlaceholders.length;
              remainingSkipped = remainingSkippedPages;
            }
          }
          if (res.fatalError) {
            failures.push({
              bookId: book.id,
              bookTitle: book.title,
              reason: res.fatalError,
              skippedPages: remainingSkipped,
              pageErrorSamples: res.skippedPageReasons
                ? Array.from(new Set(Object.values(res.skippedPageReasons))).slice(0, 2)
                : undefined,
            });
          } else if (remainingSkipped.length > 0) {
            failures.push({
              bookId: book.id,
              bookTitle: book.title,
              reason:
                'Some pages timed out or could not be extracted after retry and were safely skipped.',
              skippedPages: remainingSkipped,
              pageErrorSamples: res.skippedPageReasons
                ? Array.from(new Set(Object.values(res.skippedPageReasons))).slice(0, 2)
                : undefined,
            });
          } else if (!res.aborted) {
            let msg: string;
            if (isOcrMode && res.ocrUnavailableMessage) {
              msg = res.ocrUnavailableMessage;
            } else if (isForceOcrAllPages) {
              const matched = res.ocrMatchedPages?.length ?? 0;
              const mismatches = res.ocrMismatchPages ?? [];
              const mismatchSample =
                mismatches.length > 0
                  ? ` (p. ${mismatches.slice(0, 6).join(', ')}${mismatches.length > 6 ? '…' : ''})`
                  : '';
              msg = `OCR checked ${res.ocrPages.length}/${res.totalPages} pages in "${book.title}": ${matched} matched, ${mismatches.length} need review${mismatchSample}. Open the OCR quality report in book actions. Index unchanged.`;
            } else if (isOcrScannedOnly) {
              msg =
                res.ocrPages.length > 0
                  ? `OCR updated ${res.ocrPages.length} scanned page${res.ocrPages.length === 1 ? '' : 's'} in "${book.title}".`
                  : `No low-text pages needed OCR in "${book.title}". Use Verify Text Layer with OCR to check pages that already have text.`;
            } else {
              msg = `Indexed ${Math.min(res.totalPages, totalPagesIndexed)}/${res.totalPages} pages of "${book.title}" with Search Engine v2.`;
            }
            setLibraryStatusMessage(msg);
            window.setTimeout(() => setLibraryStatusMessage(null), 6000);
          }
        }
      } catch (err) {
        failures.push({
          bookId: book.id,
          bookTitle: book.title,
          reason: err instanceof Error ? err.message : 'Unexpected indexing error.',
          skippedPages: [],
        });
      } finally {
        indexingAbortRef.current = null;
        setIndexingBookId(null);
        setIndexingProgressLabel(null);
        void stopNativeForegroundIndexing();
        indexedPagesCountSnapRef.current = {};
        await withTimeout(
          refreshStorageDiagnostics(),
          8_000,
          'Storage diagnostics refresh timed out'
        ).catch(() => {});
        void loadIntelligenceEngine()
          .then((engine) => engine.syncBackfill(buildCompactBooksWithVault()))
          .catch(() => {});
      }

      if(isForceOcrAllPages&&!failures.length)return;
      const alert = buildIndexingJobAlert({
        totalBooksAttempted: 1,
        totalPagesIndexed,
        failures,
        abortedByUser: controller.signal.aborted,
        onRetry: () => void handleIndexBookOffline(bookId, options),
      });
      if (alert) {
        setJobAlert(alert);
      }
    },
    [
      booksRef,
      getBookPdfSource,
      indexingBookId,
      refreshStorageDiagnostics,
      setJobAlert,
      setLibraryStatusMessage,
      waitForAutoIndexIdle,
    ]
  );

  const handleIndexAllBooksOffline = useCallback(
    async (options?: { upgradeLegacyOnly?: boolean; onlyBookIds?: string[] }) => {
      if (indexingBookId) return;
      if (autoIndexAbortRef.current) {
        autoIndexAbortRef.current.abort();
        await waitForAutoIndexIdle(800);
      }
      const allBooks = options?.onlyBookIds
        ? booksRef.current.filter((b) => options.onlyBookIds!.includes(b.id))
        : [...booksRef.current];
      if (allBooks.length === 0) return;
      setAutoIndexQueue((prev) =>
        prev.filter((id) => !allBooks.some((b) => b.id === id))
      );

      const controller = new AbortController();
      indexingAbortRef.current = controller;
      const failures: BookIndexingFailure[] = [];
      let totalPagesIndexed = 0;

      void startNativeForegroundIndexing({
        title: `Indexing Library (${allBooks.length} textbooks)`,
        subtitle: 'Preparing offline search index…',
        processed: 0,
        total: allBooks.reduce((sum, b) => sum + b.totalPages, 0),
      });

      try {
        for (let i = 0; i < allBooks.length; i++) {
          if (controller.signal.aborted) break;
          const book = allBooks[i];
          setIndexingBookId(book.id);
          setIndexingProgressLabel(`(${i + 1}/${allBooks.length}) ${book.title}: starting…`);
          try {
            const source = await getBookPdfSource(book);
            if (!source) {
              failures.push({
                bookId: book.id,
                bookTitle: book.title,
                reason: 'Local PDF file is missing or moved (relink required).',
                skippedPages: [],
              });
              continue;
            }
            if (options?.upgradeLegacyOnly) {
              await loadIntelligenceEngine()
                .then((engine) => engine.removeBook(book.id))
                .catch(() => {});
            }
            const { indexBookFullTextOffline } = await import('../lib/pdfReaderEngine');
            const res = await indexBookFullTextOffline(book.id, source, {
              signal: controller.signal,
              upgradeLegacyOnly: options?.upgradeLegacyOnly,
              enableOcr: loadOcrIndexingEnabled(),
              onDetailedProgress: (p) => {
                const ratePart = p.pagesPerSec > 0 ? ` · ${p.pagesPerSec} p/s` : '';
                const etaPart =
                  typeof p.etaSeconds === 'number' && p.etaSeconds > 0
                    ? p.etaSeconds >= 60
                      ? ` · ~${Math.ceil(p.etaSeconds / 60)}m`
                      : ` · ~${p.etaSeconds}s`
                    : '';
                const label = `(${i + 1}/${allBooks.length}) ${book.title}: p. ${p.indexedCount}/${p.totalPages}${ratePart}${etaPart}`;
                setIndexingProgressLabel(label);
                void updateNativeForegroundIndexing({
                  title: `Indexing (${i + 1}/${allBooks.length}) ${book.title}`,
                  subtitle: `p. ${p.indexedCount}/${p.totalPages}${ratePart}${etaPart}`,
                  processed: p.indexedCount,
                  total: p.totalPages,
                });
              },
            });
            totalPagesIndexed += res.indexedCount;
            let remainingSkipped = res.skippedPages;
            if (!res.fatalError && !res.aborted && remainingSkipped.length > 0) {
              const { trailingPlaceholders, remainingSkippedPages } = resolveTrailingFailedPages({
                bookId: book.id,
                totalPages: res.totalPages || book.totalPages,
                failedPages: remainingSkipped.map((pageNumber) => ({
                  pageNumber,
                  reason: res.skippedPageReasons?.[pageNumber] ?? 'Skipped after retry',
                })),
              });
              if (trailingPlaceholders.length > 0) {
                await savePageTextEntries(trailingPlaceholders).catch(() => {});
                totalPagesIndexed += trailingPlaceholders.length;
                remainingSkipped = remainingSkippedPages;
              }
            }
            if (res.fatalError) {
              failures.push({
                bookId: book.id,
                bookTitle: book.title,
                reason: res.fatalError,
                skippedPages: remainingSkipped,
                pageErrorSamples: res.skippedPageReasons
                  ? Array.from(new Set(Object.values(res.skippedPageReasons))).slice(0, 2)
                  : undefined,
              });
            } else if (remainingSkipped.length > 0) {
              failures.push({
                bookId: book.id,
                bookTitle: book.title,
                reason:
                  'Some pages stalled or were unreadable after retry and were safely skipped.',
                skippedPages: remainingSkipped,
                pageErrorSamples: res.skippedPageReasons
                  ? Array.from(new Set(Object.values(res.skippedPageReasons))).slice(0, 2)
                  : undefined,
              });
            }
          } catch (err) {
            failures.push({
              bookId: book.id,
              bookTitle: book.title,
              reason: err instanceof Error ? err.message : 'Unexpected indexing error.',
              skippedPages: [],
            });
          }
        }
      } finally {
        indexingAbortRef.current = null;
        setIndexingBookId(null);
        setIndexingProgressLabel(null);
        void stopNativeForegroundIndexing();
        indexedPagesCountSnapRef.current = {};
        await withTimeout(
          refreshStorageDiagnostics(),
          8_000,
          'Storage diagnostics refresh timed out'
        ).catch(() => {});
        void loadIntelligenceEngine()
          .then((engine) => engine.syncBackfill(buildCompactBooksWithVault()))
          .catch(() => {});
      }

      const alert = buildIndexingJobAlert({
        totalBooksAttempted: allBooks.length,
        totalPagesIndexed,
        failures,
        abortedByUser: controller.signal.aborted,
        onRetry: () => void handleIndexAllBooksOffline(options),
      });
      if (alert) {
        setJobAlert(alert);
      }
    },
    [booksRef, buildCompactBooksWithVault, getBookPdfSource, indexingBookId, refreshStorageDiagnostics, setJobAlert, waitForAutoIndexIdle]
  );

  const handleIndexRemainingBooksOffline = useCallback(async () => {
    const remainingIds = booksRef.current
      .filter((b) => (indexedCountsByBook[b.id] ?? 0) < b.totalPages)
      .map((b) => b.id);
    if (remainingIds.length === 0) {
      await syncStudyVaultIndex({ silent: true });
      return;
    }
    await handleIndexAllBooksOffline({ onlyBookIds: remainingIds });
    await syncStudyVaultIndex({ silent: true });
  }, [booksRef, handleIndexAllBooksOffline, indexedCountsByBook, syncStudyVaultIndex]);

  const handleIndexStudyVaultOffline = useCallback(async () => {
    await syncStudyVaultIndex({ forceRebuild: true, silent: false });
  }, [syncStudyVaultIndex]);

  const handleClearSearchIndex = useCallback(async () => {
    if (autoIndexAbortRef.current) {
      autoIndexAbortRef.current.abort();
    }
    setAutoIndexQueue([]);
    await clearAllPageTextIndexes();
    await loadIntelligenceEngine()
      .then((engine) => engine.clearAll())
      .catch(() => {});
    sharedPageTextLruCache.clear();
    indexedPagesCountSnapRef.current = {};
    setIndexedPagesByBook({});
    await refreshStorageDiagnostics();
  }, [refreshStorageDiagnostics]);

  return {
    indexedPagesByBook,
    indexingBookId,
    indexingProgressLabel,
    vaultIndexing,
    intelligenceStatus,
    autoIndexQueue,
    autoIndexActiveBookId,
    autoIndexPaused,
    autoIndexDismissed,
    autoIndexProgressLabel,
    enqueueAutoIndexBooks,
    pauseAutoIndexing,
    togglePauseAutoIndexing,
    dismissAutoIndexBanner,
    hydrateIndexedPages,
    resetIndexedPagesSnapshot,
    handleCancelIndexing,
    handleIndexBookOffline,
    handleIndexAllBooksOffline,
    handleIndexRemainingBooksOffline,
    handleIndexStudyVaultOffline,
    handleClearSearchIndex,
  };
}
