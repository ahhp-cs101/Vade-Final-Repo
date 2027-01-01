import { usePdfRelinking } from './usePdfRelinking';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  ActiveTab,
  AutoBackupSettings,
  EmbeddedPdfMetadata,
  JobAlertItem,
  PdfAnnotation,
  ReadingSessionLog,
  StudyCard,
  StudyNote,
  StudyNoteFolder,
  StudyNotebook,
  StudyNoteMediaMeta,
  TextbookMeta,
} from '../types/vade';
import {
  applyBookDraftToMeta,
  buildInitialBookDraft,
  chooseBestInitialTitle,
  type BookMetadataDraft,
} from '../lib/bookMetadata';
import {
  isActiveStudyTopic,
  mergeDeepScannedTopics,
  mergeRefreshedOutlineTopics,
} from '../lib/topicEngine';
import {
  deleteBookWithOptions,
  deletePageTextIndexForBook,
  getAllCardImageBlobs,
  getAllNoteMediaBlobs,
  getIndexedPageNumbersByBook,
  getPdfBlob,
  getStorageHealthDiagnostics,
  requestPersistentStorage,
  restoreWorkspaceSnapshot,
  saveBookMeta,
  saveImportedBook,
  savePageTextEntries,
  savePageTextEntriesChunked,
} from '../lib/vadeStorage';
import { sharedPdfDocumentPool } from '../lib/pdfDocumentPool';
import { readPortableStudy, restoreStudy } from '../lib/portableStudy';
import { computeBookDeleteImpact } from '../lib/storageHygiene';
import { recordSyncTombstones } from '../lib/syncTombstones';
import { sharedPageTextLruCache } from '../lib/searchIndexEngine';
import {
  buildRestoredIndexEntries,
  matchIndexBackupBooksToLibrary,
  type IndexRestoreMode,
  type VadeIndexBackupPayload,
} from '../lib/searchIndexBackup';
import { blobToDataUrl, dataUrlToBlob } from '../lib/cardImageCodec';
import { clearNoteMediaUrlCache } from '../lib/noteMediaCache';
import type {
  RestoreMode,
  VadeBackupPayload,
} from '../lib/backupRestore';
import {
  getAllDurableOcrCorrections,
} from '../lib/ocrCorrections';
import { loadSpeechPreferences, saveSpeechPreferences } from '../lib/speechPreferences';
import {
  buildAutoBackupFileName,
  isAutoBackupDue,
  saveAutoBackupSettings,
} from '../lib/autoBackupScheduler';
import {
  loadSavedTextbookFolder,
  saveSavedTextbookFolder,
  type RelinkCandidateFile,
  type SavedTextbookFolder,
} from '../lib/batchRelink';
import {
  checkNativeSafUriAccessible,
  consumePendingExternalPdfFromNative,
  consumePendingLaunchTabFromNative,
  deleteNativeImportedPdfFile,
  isNativeAndroid,
  isUserCancelledSafError,
  openNativeChunkedWriteSession,
  pickBackupFolderViaNativeSaf,
  pickPdfsViaNativeSaf,
  pickTextbookFolderAndScanViaNativeSaf,
  readFullPdfBytesFromNativeSaf,
  savePdfBytesAsNewDocumentViaNativeSaf,
  scanSavedTextbookFolderViaNativeSaf,
  writeBackupFileToNativeSafFolder,
  type SafPickedPdf,
} from '../lib/nativeSafBridge';
import { clearNativePdfBookCache } from '../lib/pdfEngineAdapter';
import type {
  RestoreBackupResult,
  RestoreIndexBackupResult,
} from '../components/BackupRestoreModal';
import type { ReaderSessionState, StorageQuotaInfo } from './useStudyWorkspace';

import {
  collectPdfsFromBrowserDirectory,
  type BrowserDirectoryHandle,
} from '../lib/browserPdfDirectory';
export type { BrowserDirectoryHandle, BrowserFileHandle } from '../lib/browserPdfDirectory';

export interface UseRelinkAndRestoreOptions {
  loading: boolean;
  books: TextbookMeta[];
  setBooks: React.Dispatch<React.SetStateAction<TextbookMeta[]>>;
  booksRef: React.MutableRefObject<TextbookMeta[]>;
  allAnnotations: PdfAnnotation[];
  setAllAnnotations: React.Dispatch<React.SetStateAction<PdfAnnotation[]>>;
  allAnnotationsRef: React.MutableRefObject<PdfAnnotation[]>;
  cards: StudyCard[];
  setCards: React.Dispatch<React.SetStateAction<StudyCard[]>>;
  cardsRef: React.MutableRefObject<StudyCard[]>;
  logs: ReadingSessionLog[];
  setLogs: React.Dispatch<React.SetStateAction<ReadingSessionLog[]>>;
  logsRef: React.MutableRefObject<ReadingSessionLog[]>;
  studyNotebooksRef?: React.MutableRefObject<StudyNotebook[]>;
  setStudyNotebooks?: React.Dispatch<React.SetStateAction<StudyNotebook[]>>;
  studyNoteFoldersRef?: React.MutableRefObject<StudyNoteFolder[]>;
  setStudyNoteFolders?: React.Dispatch<React.SetStateAction<StudyNoteFolder[]>>;
  studyNotesRef: React.MutableRefObject<StudyNote[]>;
  setStudyNotes?: React.Dispatch<React.SetStateAction<StudyNote[]>>;
  notesLoaded: boolean;
  ensureNotesLoaded: () => Promise<StudyNote[]>;
  onNotesReplaceAll: (notes: StudyNote[]) => void;
  noteMediaMetaRef?: React.MutableRefObject<StudyNoteMediaMeta[]>;
  setNoteMediaMeta?: React.Dispatch<React.SetStateAction<StudyNoteMediaMeta[]>>;
  readerState: ReaderSessionState | null;
  setReaderState: React.Dispatch<React.SetStateAction<ReaderSessionState | null>>;
  setActiveTab: React.Dispatch<React.SetStateAction<ActiveTab>>;
  setStorageInfo: React.Dispatch<React.SetStateAction<StorageQuotaInfo>>;
  missingPdfBookIds: Set<string>;
  autoBackupSettings: AutoBackupSettings;
  autoBackupSettingsRef: React.MutableRefObject<AutoBackupSettings>;
  setAutoBackupSettings: React.Dispatch<React.SetStateAction<AutoBackupSettings>>;
  getBookPdfSource: (
    book: TextbookMeta
  ) => Promise<Blob | { safUri: string; fileSizeBytes: number } | null>;
  refreshStorageDiagnostics: () => Promise<void>;
  persistBookMetadataDraft: (
    bookId: string,
    draft: BookMetadataDraft
  ) => Promise<TextbookMeta | null>;
  resetIndexedPagesSnapshot: (clearLoaded?: boolean) => void;
  enqueueAutoIndexBooks?: (bookIds: string[]) => void;
  setLibraryStatusMessage: (msg: string | null) => void;
  setJobAlert: (alert: JobAlertItem | null) => void;
}

export function useRelinkAndRestore({
  loading,
  books,
  setBooks,
  booksRef,
  allAnnotations,
  setAllAnnotations,
  allAnnotationsRef,
  cards,
  setCards,
  cardsRef,
  setLogs,
  logsRef,
  studyNotebooksRef,
  setStudyNotebooks,
  studyNoteFoldersRef,
  setStudyNoteFolders,
  studyNotesRef,
  setStudyNotes,
  notesLoaded,
  ensureNotesLoaded,
  onNotesReplaceAll,
  noteMediaMetaRef,
  setNoteMediaMeta,
  readerState,
  setReaderState,
  setActiveTab,
  setStorageInfo,
  missingPdfBookIds,
  autoBackupSettingsRef,
  setAutoBackupSettings,
  getBookPdfSource,
  refreshStorageDiagnostics,
  persistBookMetadataDraft,
  resetIndexedPagesSnapshot,
  enqueueAutoIndexBooks,
  setLibraryStatusMessage,
  setJobAlert,
}: UseRelinkAndRestoreOptions) {
  const [importingStatus, setImportingStatus] = useState<string | null>(null);
  const [scanBusyBookId, setScanBusyBookId] = useState<string | null>(null);
  const [relinkNonce, setRelinkNonce] = useState(0);
  const [savedTextbookFolder, setSavedTextbookFolder] = useState<SavedTextbookFolder | null>(() =>
    loadSavedTextbookFolder()
  );
  const [metadataReviewQueue, setMetadataReviewQueue] = useState<
    Array<{
      bookId: string;
      embeddedMetadata?: EmbeddedPdfMetadata;
      autoOpenAfterSave?: boolean;
      queueTotal: number;
      queueIndex: number;
    }>
  >([]);
  const [editingBookInfoId, setEditingBookInfoId] = useState<string | null>(null);
  const [deletingBookId, setDeletingBookId] = useState<string | null>(null);

  const quickFileInputRef = useRef<HTMLInputElement>(null);
  const webTextbookDirHandleRef = useRef<BrowserDirectoryHandle | null>(null);
  const webBackupDirHandleRef = useRef<BrowserDirectoryHandle | null>(null);
  const startupAutoBackupAttemptedRef = useRef(false);

  const handleDeepScanStructure = useCallback(
    async (bookId: string) => {
      const book = booksRef.current.find((b) => b.id === bookId);
      if (!book) return;
      setScanBusyBookId(bookId);
      setLibraryStatusMessage(`Deep-scanning "${book.title}" offline…`);
      try {
        const source = await getBookPdfSource(book);
        if (!source) {
          setJobAlert({
            id: `deep-scan-missing-${Date.now()}`,
            title: 'Deep Scan Halted — PDF Missing',
            severity: 'error',
            summary: `Could not run Deep Scan Structure because the local PDF for "${book.title}" is missing or moved.`,
            details: [
              `Book: ${book.title}`,
              `Expected file: ${book.fileName}`,
              'Use Auto-Relink Folder or Relink PDF in Library first.',
            ],
          });
          return;
        }

        const { deepScanPdfStructure } = await import('../lib/pdfReaderEngine');
        const scanned = await deepScanPdfStructure(book.id, source, book.totalPages, (msg) =>
          setLibraryStatusMessage(`${book.title}: ${msg}`)
        );

        if (scanned.sections.length === 0) {
          setJobAlert({
            id: `deep-scan-empty-${Date.now()}`,
            title: 'Deep Scan Found No Headings',
            severity: 'warning',
            summary: `No printed Table of Contents or distinct chapter headings could be detected in "${book.title}".`,
            details: [
              'Try adjusting the Core Reading Range in the Topics inspector, or use a text-based (OCR) PDF.',
            ],
          });
          return;
        }

        setBooks((prev) =>
          prev.map((b) => {
            if (b.id !== bookId) return b;
            const updated =
              scanned.topics.length > 0
                ? mergeRefreshedOutlineTopics(
                    b,
                    scanned.topics,
                    scanned.usedPrintedToc ? 'deep_scan' : 'typography',
                    scanned.coreStartPage,
                    scanned.coreEndPage
                  )
                : mergeDeepScannedTopics(b, scanned.sections);
            void saveBookMeta(updated);
            return updated;
          })
        );
        const activeCount =
          scanned.topics.length > 0
            ? scanned.topics.filter(isActiveStudyTopic).length
            : scanned.sections.filter((s) => !s.excluded).length;
        const sourceNote = scanned.usedPrintedToc
          ? scanned.offsetDetection
            ? ` from printed TOC (Printed p.1 = PDF p.${scanned.offsetDetection.printedPage1PdfPage})`
            : ' from printed TOC'
          : ' from typography headings';
        setLibraryStatusMessage(`Deep scan mapped ${activeCount} sections offline${sourceNote}.`);
        window.setTimeout(() => setLibraryStatusMessage(null), 4000);
      } catch (err) {
        setJobAlert({
          id: `deep-scan-err-${Date.now()}`,
          title: 'Deep Scan Failed',
          severity: 'error',
          summary: `Deep Scan Structure could not finish parsing "${book.title}".`,
          details: [err instanceof Error ? err.message : 'Unexpected PDF parsing error'],
          retryLabel: 'Retry Scan',
          onRetry: () => void handleDeepScanStructure(bookId),
        });
      } finally {
        setScanBusyBookId(null);
      }
    },
    [booksRef, getBookPdfSource, setBooks, setJobAlert, setLibraryStatusMessage]
  );

  const handleImportFiles = useCallback(
    async (
      fileList: FileList | File[],
      options?: { suppressMetadataReview?: boolean }
    ): Promise<number> => {
      const files = Array.from(fileList).filter(
        (f) => f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf')
      );
      if (files.length === 0) return 0;

      const importedQueue: Array<{
        bookId: string;
        embeddedMetadata?: EmbeddedPdfMetadata;
        autoOpenAfterSave?: boolean;
        queueTotal: number;
        queueIndex: number;
      }> = [];

      for (const file of files) {
        const bookId = `book_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
        try {
          setImportingStatus(`Storing ${file.name} offline...`);

          const { analyzePdfStructure } = await import('../lib/pdfReaderEngine');
          const analyzed = await analyzePdfStructure(
            bookId,
            file,
            (msg) => setImportingStatus(`${file.name}: ${msg}`),
            file.name
          );

          const { title: initialTitle } = chooseBestInitialTitle(
            analyzed.metadataTitle,
            file.name
          );

          const baseBook: TextbookMeta = {
            id: bookId,
            title: initialTitle,
            fileName: file.name,
            fileSizeBytes: file.size,
            totalPages: analyzed.totalPages,
            addedAt: Date.now(),
            detectionMethod: analyzed.detectionMethod,
            coreStartPage: analyzed.coreStartPage,
            coreEndPage: analyzed.coreEndPage,
            topics: analyzed.topics,
            unsavedAnnotationCount: 0,
          };

          const initialDraft = buildInitialBookDraft(baseBook, analyzed.embeddedMetadata);
          const hasExtractedBibliographic = Boolean(
            initialDraft.authorsText ||
              initialDraft.isbn ||
              initialDraft.publishYearText ||
              initialDraft.edition
          );
          const newBook: TextbookMeta = hasExtractedBibliographic
            ? {
                ...applyBookDraftToMeta(baseBook, initialDraft),
                bookInfo: {
                  ...applyBookDraftToMeta(baseBook, initialDraft).bookInfo!,
                  userEdited: false,
                },
              }
            : baseBook;

          await saveImportedBook(newBook, file);
          if (analyzed.sampledIndexEntries.length > 0) {
            await savePageTextEntries(analyzed.sampledIndexEntries).catch(() => {});
            void import('../lib/intelligenceClient')
              .then((m) =>
                m.intelligenceEngine.indexPagesBatch(
                  newBook.id,
                  newBook.title,
                  analyzed.sampledIndexEntries
                )
              )
              .catch(() => {});
          }
          setBooks((prev) => [newBook, ...prev]);
          importedQueue.push({
            bookId,
            embeddedMetadata: analyzed.embeddedMetadata,
            queueTotal: files.length,
            queueIndex: importedQueue.length + 1,
          });
          const updatedStorage = await requestPersistentStorage();
          setStorageInfo(updatedStorage);
        } catch (err) {
          console.error('Failed to import PDF:', err);
          setJobAlert({
            id: `import-err-${Date.now()}`,
            title: 'PDF Import Failed',
            severity: 'error',
            summary: `Vade could not import "${file.name}". The file may be encrypted, corrupted, or exceed browser storage limits.`,
            details: [err instanceof Error ? err.message : 'Unable to parse PDF file'],
          });
        }
      }

      setImportingStatus(null);
      if (importedQueue.length > 0) {
        if (!options?.suppressMetadataReview) {
          const normalized = importedQueue.map((item, idx) => ({
            ...item,
            queueTotal: importedQueue.length,
            queueIndex: idx + 1,
          }));
          setMetadataReviewQueue((prev) => [...prev, ...normalized]);
        }
        enqueueAutoIndexBooks?.(importedQueue.map((item) => item.bookId));
      }
      return importedQueue.length;
    },
    [enqueueAutoIndexBooks, setBooks, setJobAlert, setStorageInfo]
  );

  const importNativeSafPickedPdf = useCallback(
    async (
      picked: SafPickedPdf,
      autoOpen: boolean,
      queueMeta?: { queueIndex: number; queueTotal: number },
      options?: { suppressMetadataReview?: boolean; suppressTabSwitch?: boolean }
    ): Promise<TextbookMeta | null> => {
      const existing = booksRef.current.find((b) => b.nativeSafUri === picked.uri);
      if (existing) {
        if (autoOpen) {
          const targetPage = existing.lastViewedPage ?? existing.coreStartPage;
          setReaderState({ bookId: existing.id, pageNumber: targetPage });
        } else if (!options?.suppressTabSwitch) {
          setActiveTab('library');
        }
        return existing;
      }

      const bookId = `book_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

      const { analyzePdfStructure } = await import('../lib/pdfReaderEngine');
      const analyzed = await analyzePdfStructure(
        bookId,
        { safUri: picked.uri, fileSizeBytes: picked.fileSizeBytes },
        (msg) => setImportingStatus(`${picked.fileName}: ${msg}`),
        picked.fileName
      );

      const { title: initialTitle } = chooseBestInitialTitle(
        analyzed.metadataTitle,
        picked.fileName
      );

      const baseBook: TextbookMeta = {
        id: bookId,
        title: initialTitle,
        fileName: picked.fileName,
        fileSizeBytes: picked.fileSizeBytes,
        totalPages: analyzed.totalPages,
        addedAt: Date.now(),
        detectionMethod: analyzed.detectionMethod,
        coreStartPage: analyzed.coreStartPage,
        coreEndPage: analyzed.coreEndPage,
        topics: analyzed.topics,
        unsavedAnnotationCount: 0,
        nativeSafUri: picked.uri,
        nativeSafWritable: picked.writable,
      };

      const initialDraft = buildInitialBookDraft(baseBook, analyzed.embeddedMetadata);
      const hasExtractedBibliographic = Boolean(
        initialDraft.authorsText ||
          initialDraft.isbn ||
          initialDraft.publishYearText ||
          initialDraft.edition
      );
      const newBook: TextbookMeta = hasExtractedBibliographic
        ? {
            ...applyBookDraftToMeta(baseBook, initialDraft),
            bookInfo: {
              ...applyBookDraftToMeta(baseBook, initialDraft).bookInfo!,
              userEdited: false,
            },
          }
        : baseBook;

      await saveImportedBook(newBook);
      if (analyzed.sampledIndexEntries.length > 0) {
        await savePageTextEntries(analyzed.sampledIndexEntries).catch(() => {});
        void import('../lib/intelligenceClient')
          .then((m) =>
            m.intelligenceEngine.indexPagesBatch(
              newBook.id,
              newBook.title,
              analyzed.sampledIndexEntries
            )
          )
          .catch(() => {});
      }
      setBooks((prev) => [newBook, ...prev]);
      enqueueAutoIndexBooks?.([newBook.id]);

      if (!options?.suppressTabSwitch) {
        setActiveTab('library');
      }
      if (!options?.suppressMetadataReview) {
        setMetadataReviewQueue((prev) => [
          ...prev,
          {
            bookId: newBook.id,
            embeddedMetadata: analyzed.embeddedMetadata,
            autoOpenAfterSave: autoOpen,
            queueTotal: queueMeta?.queueTotal ?? 1,
            queueIndex: queueMeta?.queueIndex ?? 1,
          },
        ]);
      }
      return newBook;
    },
    [booksRef, enqueueAutoIndexBooks, setActiveTab, setBooks, setReaderState]
  );

  const handleNativeSafPick = useCallback(
    async (options?: {
      suppressMetadataReview?: boolean;
      suppressTabSwitch?: boolean;
    }): Promise<number> => {
      let importedCount = 0;
      try {
        setImportingStatus('Opening Android document picker...');
        const pickedList = await pickPdfsViaNativeSaf();
        const total = pickedList.length;
        for (let i = 0; i < total; i++) {
          const item = pickedList[i];
          setImportingStatus(
            total > 1
              ? `Importing ${i + 1}/${total}: ${item.fileName}...`
              : `Importing ${item.fileName}...`
          );
          const imported = await importNativeSafPickedPdf(
            item,
            false,
            { queueIndex: i + 1, queueTotal: total },
            options
          );
          if (imported) importedCount += 1;
        }
        void refreshStorageDiagnostics();
      } catch (err) {
        const msg = err instanceof Error ? err.message : '';
        if (!isUserCancelledSafError(err) && !/cancel/i.test(msg)) {
          setJobAlert({
            id: `saf-import-err-${Date.now()}`,
            title: 'Android PDF Import Halted',
            severity: 'error',
            summary:
              'Could not open one or more selected PDF files via Android Storage Access Framework.',
            details: [msg || 'Permission denied or unreadable PDF'],
          });
        }
      } finally {
        setImportingStatus(null);
      }
      return importedCount;
    },
    [importNativeSafPickedPdf, refreshStorageDiagnostics, setJobAlert]
  );

  // Android Open-With / Share PDF Intent + Home-Screen Widget deep-link hooks
  useEffect(() => {
    if (loading) return;

    const applyLaunchTab = (rawTab: string | null | undefined) => {
      if (rawTab === 'explore' || rawTab === 'today') {
        setReaderState(null);
        setActiveTab('today');
      } else if (rawTab === 'library' || rawTab === 'notebook' || rawTab === 'review') {
        setReaderState(null);
        setActiveTab(rawTab);
      }
    };

    const checkIncomingExternalPdf = async () => {
      const pending = await consumePendingExternalPdfFromNative();
      if (!pending) return;
      try {
        setImportingStatus(`Opening ${pending.fileName}...`);
        await importNativeSafPickedPdf(pending, true);
      } catch (err) {
        console.error('Failed to import external PDF intent:', err);
        setImportingStatus(`Could not open ${pending.fileName}.`);
        await new Promise((r) => setTimeout(r, 1800));
      } finally {
        setImportingStatus(null);
      }
    };

    window.__vadeLaunchTab = (tab: string) => applyLaunchTab(tab);
    window.__vadeIncomingPdf = () => {
      void checkIncomingExternalPdf();
    };

    void consumePendingLaunchTabFromNative().then(applyLaunchTab);
    void checkIncomingExternalPdf();

    return () => {
      delete window.__vadeLaunchTab;
      delete window.__vadeIncomingPdf;
    };
  }, [loading, importNativeSafPickedPdf, setActiveTab, setReaderState]);

  const handleDeleteBook = useCallback((bookId: string) => {
    setDeletingBookId(bookId);
  }, []);

  const handleConfirmDeleteBook = useCallback(
    async (bookId: string, options: { deleteLinkedCards: boolean }) => {
      const targetBook = booksRef.current.find((b) => b.id === bookId);
      const { deletedAnnotationIds, deletedCardIds } = await deleteBookWithOptions(bookId, options);
      if (targetBook) {
        try { localStorage.removeItem(`vade_annotation_history_v1:${bookId}:${targetBook.addedAt}`); }
        catch { /* Storage unavailable. */ }
      }
      const deletedAt = Date.now();
      recordSyncTombstones([
        { entityType: 'book', id: bookId, deletedAt },
        ...deletedAnnotationIds.map((id) => ({ entityType: 'annotation' as const, id, deletedAt })),
        ...deletedCardIds.map((id) => ({ entityType: 'card' as const, id, deletedAt })),
      ]);
      if (targetBook?.nativeSafUri) {
        void clearNativePdfBookCache(targetBook.nativeSafUri);
      }
      void sharedPdfDocumentPool.release(bookId);
      if (targetBook?.nativeSafUri?.startsWith('file://') &&
          !booksRef.current.some((book) => book.id !== bookId && book.nativeSafUri === targetBook.nativeSafUri)) {
        void deleteNativeImportedPdfFile(targetBook.nativeSafUri);
      }
      await import('../lib/intelligenceClient')
        .then((m) => m.intelligenceEngine.removeBook(bookId))
        .catch(() => {});
      sharedPageTextLruCache.deleteBook(bookId);
      setBooks((prev) => prev.filter((b) => b.id !== bookId));
      setAllAnnotations((prev) => prev.filter((a) => a.bookId !== bookId));
      if (options.deleteLinkedCards) {
        setCards((prev) => prev.filter((c) => c.bookId !== bookId));
      }
      setReaderState((prev) => (prev?.bookId === bookId ? null : prev));
      setDeletingBookId(null);
      await refreshStorageDiagnostics();
      setLibraryStatusMessage(
        options.deleteLinkedCards
          ? 'Removed textbook, linked flashcards, and unreferenced diagram images.'
          : 'Removed textbook while keeping linked flashcards in Review.'
      );
      window.setTimeout(() => setLibraryStatusMessage(null), 3500);
    },
    [
      booksRef,
      refreshStorageDiagnostics,
      setAllAnnotations,
      setBooks,
      setCards,
      setLibraryStatusMessage,
      setReaderState,
    ]
  );

  const {
    batchRelinkResolveRef, batchRelinkFolderInputRef, runBatchRelinkWithCandidates,
    relinkFileInputRef, handleRelinkFileSelected, handleRelinkBookPdf,
    handleAutoRelinkMissingPdfs,
  } = usePdfRelinking({
    setBooks, setRelinkNonce, booksRef, setImportingStatus, refreshStorageDiagnostics,
    setLibraryStatusMessage, missingPdfBookIds, setJobAlert, savedTextbookFolder,
    setSavedTextbookFolder, webTextbookDirHandleRef,
  });
  const handleGrantAndScanTextbookFolder = useCallback(async (): Promise<{
    cancelled?: boolean;
    folderName: string;
    candidates: RelinkCandidateFile[];
    autoRelinkedCount: number;
    message: string;
  }> => {
    try {
      let folderName = '';
      let candidates: RelinkCandidateFile[] = [];

      if (isNativeAndroid()) {
        setImportingStatus('Grant access to your textbooks folder…');
        const scanned = await pickTextbookFolderAndScanViaNativeSaf();
        folderName = scanned.folderName;
        const nextFolder: SavedTextbookFolder = {
          treeUri: scanned.treeUri,
          folderName: scanned.folderName,
          savedAt: Date.now(),
        };
        setSavedTextbookFolder(nextFolder);
        saveSavedTextbookFolder(nextFolder);
        candidates = scanned.files.map((f) => ({
          id: f.uri,
          fileName: f.fileName,
          fileSizeBytes: f.fileSizeBytes,
          uri: f.uri,
          writable: f.writable,
        }));
      } else if (typeof window !== 'undefined' && typeof window.showDirectoryPicker === 'function') {
        setImportingStatus('Select your PDF textbooks folder…');
        const dirHandle = await window.showDirectoryPicker({ mode: 'read' });
        webTextbookDirHandleRef.current = dirHandle;
        folderName = dirHandle.name;
        const nextFolder: SavedTextbookFolder = {
          treeUri: `web-session://${dirHandle.name}`,
          folderName: dirHandle.name,
          savedAt: Date.now(),
        };
        setSavedTextbookFolder(nextFolder);
        saveSavedTextbookFolder(nextFolder);
        setImportingStatus(`Scanning "${dirHandle.name}" for PDFs…`);
        candidates = await collectPdfsFromBrowserDirectory(dirHandle);
      } else {
        const pickedFiles = await new Promise<File[]>((resolve) => {
          batchRelinkResolveRef.current = resolve;
          const input = batchRelinkFolderInputRef.current;
          if (!input) {
            batchRelinkResolveRef.current = null;
            resolve([]);
            return;
          }
          const handleCancel = () => {
            window.setTimeout(() => {
              if (batchRelinkResolveRef.current === resolve) {
                batchRelinkResolveRef.current = null;
                resolve([]);
              }
            }, 350);
          };
          window.addEventListener('focus', handleCancel, { once: true });
          input.click();
        });

        if (pickedFiles.length === 0) {
          return {
            cancelled: true,
            folderName: savedTextbookFolder?.folderName ?? '',
            candidates: [],
            autoRelinkedCount: 0,
            message: '',
          };
        }
        folderName = 'Selected PDFs';
        candidates = pickedFiles
          .filter((f) => f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf'))
          .map((f, idx) => ({
            id: `${f.name}_${f.size}_${idx}`,
            fileName: f.name,
            fileSizeBytes: f.size,
            file: f,
          }));
      }

      let autoRelinkedCount = 0;
      if (booksRef.current.length > 0 && missingPdfBookIds.size > 0 && candidates.length > 0) {
        const relinkRes = await runBatchRelinkWithCandidates(candidates, {
          silentIfEmpty: true,
        });
        autoRelinkedCount = relinkRes.matchedCount;
      }

      const msg =
        autoRelinkedCount > 0
          ? `Linked "${folderName}" (${candidates.length} PDF${candidates.length === 1 ? '' : 's'}) and auto-relinked ${autoRelinkedCount} restored textbook${autoRelinkedCount === 1 ? '' : 's'}.`
          : `Linked "${folderName}" — found ${candidates.length} PDF${candidates.length === 1 ? '' : 's'}.`;

      return {
        folderName,
        candidates,
        autoRelinkedCount,
        message: msg,
      };
    } catch (err) {
      if (isUserCancelledSafError(err)) {
        return {
          cancelled: true,
          folderName: savedTextbookFolder?.folderName ?? '',
          candidates: [],
          autoRelinkedCount: 0,
          message: '',
        };
      }
      const errMsg = err instanceof Error ? err.message : 'Could not access folder.';
      return {
        folderName: savedTextbookFolder?.folderName ?? '',
        candidates: [],
        autoRelinkedCount: 0,
        message: errMsg,
      };
    } finally {
      setImportingStatus(null);
    }
  }, [
    booksRef,
    missingPdfBookIds.size,
    runBatchRelinkWithCandidates,
    savedTextbookFolder,
  ]);

  const handleImportFolderCandidates = useCallback(
    async (candidates: RelinkCandidateFile[]): Promise<{ importedCount: number }> => {
      if (candidates.length === 0) return { importedCount: 0 };

      const existingKeys = new Set(
        booksRef.current.map((b) => `${b.fileName.toLowerCase()}::${b.fileSizeBytes}`)
      );
      const existingUris = new Set(
        booksRef.current.map((b) => b.nativeSafUri).filter((u): u is string => Boolean(u))
      );

      const toImport = candidates.filter((c) => {
        if (c.uri && existingUris.has(c.uri)) return false;
        if (existingKeys.has(`${c.fileName.toLowerCase()}::${c.fileSizeBytes}`)) return false;
        return true;
      });

      if (toImport.length === 0) return { importedCount: 0 };

      let importedCount = 0;
      const webFiles = toImport.map((c) => c.file).filter((f): f is File => Boolean(f));
      if (webFiles.length > 0) {
        importedCount += await handleImportFiles(webFiles, { suppressMetadataReview: true });
      }

      const safItems = toImport.filter((c) => Boolean(c.uri));
      for (let i = 0; i < safItems.length; i++) {
        const item = safItems[i];
        if (!item.uri) continue;
        setImportingStatus(
          safItems.length > 1
            ? `Importing ${i + 1}/${safItems.length}: ${item.fileName}...`
            : `Importing ${item.fileName}...`
        );
        try {
          const imported = await importNativeSafPickedPdf(
            {
              uri: item.uri,
              fileName: item.fileName,
              fileSizeBytes: item.fileSizeBytes,
              writable: Boolean(item.writable),
            },
            false,
            { queueIndex: i + 1, queueTotal: safItems.length },
            { suppressMetadataReview: true, suppressTabSwitch: true }
          );
          if (imported) importedCount += 1;
        } catch (err) {
          console.error('Failed to import SAF folder PDF:', item.fileName, err);
        }
      }

      setImportingStatus(null);
      if (importedCount > 0) {
        void refreshStorageDiagnostics();
      }
      return { importedCount };
    },
    [
      booksRef,
      handleImportFiles,
      importNativeSafPickedPdf,
      refreshStorageDiagnostics,
    ]
  );

  const handlePickAutoBackupFolder = useCallback(async (): Promise<{
    ok: boolean;
    message: string;
  }> => {
    const curSettings = autoBackupSettingsRef.current;
    if (isNativeAndroid()) {
      try {
        const picked = await pickBackupFolderViaNativeSaf();
        const next: AutoBackupSettings = {
          ...curSettings,
          enabled: true,
          folderUri: picked.uri,
          folderName: picked.folderName,
          lastAutoBackupError: undefined,
          lastAutoBackupErrorAt: undefined,
        };
        autoBackupSettingsRef.current = next;
        setAutoBackupSettings(next);
        saveAutoBackupSettings(next);
        return {
          ok: true,
          message: `Backup folder linked: ${picked.folderName}`,
        };
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Folder selection cancelled.';
        return { ok: false, message: msg };
      }
    }

    if (typeof window !== 'undefined' && typeof window.showDirectoryPicker === 'function') {
      try {
        const dirHandle = await window.showDirectoryPicker({ mode: 'readwrite' });
        webBackupDirHandleRef.current = dirHandle;
        const next: AutoBackupSettings = {
          ...curSettings,
          enabled: true,
          folderName: dirHandle.name,
          lastAutoBackupError: undefined,
          lastAutoBackupErrorAt: undefined,
        };
        autoBackupSettingsRef.current = next;
        setAutoBackupSettings(next);
        saveAutoBackupSettings(next);
        return {
          ok: true,
          message: `Local folder linked for this session: ${dirHandle.name}`,
        };
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Folder selection cancelled.';
        return { ok: false, message: msg };
      }
    }

    const next: AutoBackupSettings = {
      ...curSettings,
      enabled: true,
      folderName: 'Device Downloads (.json)',
      lastAutoBackupError: undefined,
      lastAutoBackupErrorAt: undefined,
    };
    autoBackupSettingsRef.current = next;
    setAutoBackupSettings(next);
    saveAutoBackupSettings(next);
    return {
      ok: true,
      message:
        'Scheduled backup reminders enabled. On Android APK, pick a SAF folder like Documents/VadeBackups for silent auto-writes.',
    };
  }, [autoBackupSettingsRef, setAutoBackupSettings]);

  const handleRunAutoBackupNow = useCallback(async (): Promise<{
    ok: boolean;
    message: string;
    cancelled?: boolean;
  }> => {
    const now = Date.now();
    const curSettings = autoBackupSettingsRef.current;
    try {
      const imageBlobMap = await getAllCardImageBlobs();
      const hasCardImages = Object.keys(imageBlobMap).length > 0;
      const noteMediaBlobMap = await getAllNoteMediaBlobs();
      const hasNoteMedia = Object.keys(noteMediaBlobMap).length > 0;
      const fileName = buildAutoBackupFileName(now);

      const { streamSerializeVadeBackupToSink } = await import('../lib/backupRestore');
      const speechPrefs = loadSpeechPreferences();
      const notesForBackup = notesLoaded ? studyNotesRef.current : await ensureNotesLoaded();
      const ocrCorrections = await getAllDurableOcrCorrections();
      const snapshotCore = {
        books: booksRef.current,
        annotations: allAnnotationsRef.current,
        cards: cardsRef.current,
        logs: logsRef.current,
        studyNotebooks: studyNotebooksRef?.current ?? [],
        studyNoteFolders: studyNoteFoldersRef?.current ?? [],
        studyNotes: notesForBackup,
        noteMediaMeta: noteMediaMetaRef?.current ?? [],
        speechCustomRules: speechPrefs.customPronunciations,
        studyPreferences: readPortableStudy(),
        ocrCorrections,
      };
      const streamOptions = {
        nowMs: now,
        ...(hasCardImages
          ? {
              streamCardImages: {
                blobs: imageBlobMap,
                encodeBlob: blobToDataUrl,
              },
            }
          : {}),
        ...(hasNoteMedia
          ? {
              streamNoteMedia: {
                blobs: noteMediaBlobMap,
                encodeBlob: blobToDataUrl,
              },
            }
          : {}),
      };

      let destinationLabel = fileName;

      if (isNativeAndroid() && curSettings.folderUri) {
        const session = await openNativeChunkedWriteSession();
        let fallbackChunks: Uint8Array[] | null = null;
        try {
          await streamSerializeVadeBackupToSink(
            snapshotCore,
            async (chunk) => {
              await session.write(chunk);
            },
            streamOptions
          );
          try {
            await session.commitToBackupFolder(curSettings.folderUri, fileName, {
              mimeType: 'application/json',
              maxRetainedFiles: 10,
              prunePrefix: 'vade-autobackup-',
            });
          } catch (commitErr) {
            const commitMsg = commitErr instanceof Error ? commitErr.message : '';
            if (/not implemented|unimplemented/i.test(commitMsg)) {
              await session.abort();
              fallbackChunks = [];
              await streamSerializeVadeBackupToSink(
                snapshotCore,
                (chunk) => {
                  fallbackChunks!.push(chunk);
                },
                streamOptions
              );
              const totalLen = fallbackChunks.reduce((acc, c) => acc + c.byteLength, 0);
              const mergedBytes = new Uint8Array(totalLen);
              let off = 0;
              for (const part of fallbackChunks) {
                mergedBytes.set(part, off);
                off += part.byteLength;
              }
              await writeBackupFileToNativeSafFolder(
                curSettings.folderUri,
                fileName,
                new TextDecoder('utf-8').decode(mergedBytes)
              );
            } else {
              throw commitErr;
            }
          }
        } catch (err) {
          await session.abort();
          throw err;
        }
        destinationLabel = `${curSettings.folderName ?? 'SAF Folder'}/${fileName}`;
      } else if (isNativeAndroid()) {
        const session = await openNativeChunkedWriteSession();
        try {
          await streamSerializeVadeBackupToSink(
            snapshotCore,
            async (chunk) => {
              await session.write(chunk);
            },
            streamOptions
          );
          const saved = await session.commitAsDocument(fileName, 'application/json');
          destinationLabel = saved.fileName || fileName;
        } catch (err) {
          await session.abort();
          throw err;
        }
      } else if (webBackupDirHandleRef.current) {
        const fileHandle = await webBackupDirHandleRef.current.getFileHandle(fileName, {
          create: true,
        });
        const writable = await fileHandle.createWritable();
        try {
          await streamSerializeVadeBackupToSink(
            snapshotCore,
            async (chunk) => {
              await writable.write(chunk);
            },
            streamOptions
          );
        } finally {
          await writable.close();
        }
        destinationLabel = `${webBackupDirHandleRef.current.name}/${fileName}`;
      } else {
        const parts: BlobPart[] = [];
        await streamSerializeVadeBackupToSink(
          snapshotCore,
          (chunk) => {
            const copy = new Uint8Array(chunk.byteLength);
            copy.set(chunk);
            parts.push(copy.buffer);
          },
          streamOptions
        );
        const blob = new Blob(parts, { type: 'application/json;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        a.rel = 'noopener';
        a.style.display = 'none';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.setTimeout(() => URL.revokeObjectURL(url), 15_000);
      }

      const next: AutoBackupSettings = {
        ...autoBackupSettingsRef.current,
        lastAutoBackupAt: now,
        lastAutoBackupError: undefined,
        lastAutoBackupErrorAt: undefined,
      };
      autoBackupSettingsRef.current = next;
      setAutoBackupSettings(next);
      saveAutoBackupSettings(next);
      try {
        localStorage.setItem('vade_last_backup_at', String(now));
      } catch {
        // Ignore private browsing quota errors
      }

      return { ok: true, message: `Saved ${destinationLabel}` };
    } catch (err) {
      if (isUserCancelledSafError(err)) {
        return { ok: false, message: 'Backup save cancelled.', cancelled: true };
      }
      const msg = err instanceof Error ? err.message : 'Auto-backup failed.';
      const failedState: AutoBackupSettings = {
        ...autoBackupSettingsRef.current,
        lastAutoBackupError: msg,
        lastAutoBackupErrorAt: now,
      };
      autoBackupSettingsRef.current = failedState;
      setAutoBackupSettings(failedState);
      saveAutoBackupSettings(failedState);
      return { ok: false, message: msg };
    }
  }, [
    allAnnotationsRef,
    autoBackupSettingsRef,
    booksRef,
    cardsRef,
    logsRef,
    setAutoBackupSettings,
    studyNoteFoldersRef,
    studyNotebooksRef,
    studyNotesRef,
    notesLoaded,
    ensureNotesLoaded,
    noteMediaMetaRef,
  ]);

  const maybeRunSessionCompleteAutoBackup = useCallback(
    (now: number) => {
      const curSettings = autoBackupSettingsRef.current;
      if (
        isAutoBackupDue(curSettings, now, 'session_complete') &&
        ((isNativeAndroid() && Boolean(curSettings.folderUri)) ||
          Boolean(webBackupDirHandleRef.current))
      ) {
        void handleRunAutoBackupNow().then((res) => {
          if (!res.ok && !res.cancelled) {
            setLibraryStatusMessage(`Auto-backup failed: ${res.message}`);
            setJobAlert({
              id: `autobackup_fail_${Date.now()}`,
              title: 'Scheduled auto-backup failed',
              severity: 'warning',
              summary: res.message,
              details: [
                'Your study progress is still safely saved in local offline storage, but the scheduled backup folder write did not complete.',
                'Open Backup & Sync to re-link the backup folder or tap Retry Backup now.',
              ],
              retryLabel: 'Retry Backup',
              onRetry: () => {
                void handleRunAutoBackupNow();
              },
            });
          }
        });
      }
    },
    [autoBackupSettingsRef, handleRunAutoBackupNow, setJobAlert, setLibraryStatusMessage]
  );

  // Run scheduled daily/weekly auto-backup automatically on Android startup when a SAF folder is linked
  useEffect(() => {
    if (loading || startupAutoBackupAttemptedRef.current) return;
    startupAutoBackupAttemptedRef.current = true;
    const curSettings = autoBackupSettingsRef.current;
    if (
      isNativeAndroid() &&
      Boolean(curSettings.folderUri) &&
      booksRef.current.length > 0 &&
      isAutoBackupDue(curSettings, Date.now(), 'startup')
    ) {
      void handleRunAutoBackupNow().then((res) => {
        if (!res.ok && !res.cancelled) {
          setJobAlert({
            id: `autobackup_startup_fail_${Date.now()}`,
            title: 'Scheduled auto-backup failed',
            severity: 'warning',
            summary: res.message,
            details: [
              'Your study progress is safely saved locally, but the scheduled backup folder write could not complete.',
              'Open Backup & Restore to choose your backup folder again or retry.',
            ],
            retryLabel: 'Retry Backup',
            onRetry: () => {
              void handleRunAutoBackupNow();
            },
          });
        }
      });
    }
  }, [loading, autoBackupSettingsRef, booksRef, handleRunAutoBackupNow, setJobAlert]);

  const handleRestoreIndexBackup = useCallback(
    async (
      payload: VadeIndexBackupPayload,
      mode: IndexRestoreMode
    ): Promise<RestoreIndexBackupResult> => {
      const existingNumsByBook = await getIndexedPageNumbersByBook();

      const plan = matchIndexBackupBooksToLibrary(payload.books, booksRef.current);
      const { entriesToSave, bookIdsToClearFirst, booksUpdated, pagesAdded } =
        buildRestoredIndexEntries(plan, existingNumsByBook, mode);

      for (const clearBookId of bookIdsToClearFirst) {
        await deletePageTextIndexForBook(clearBookId);
        await import('../lib/intelligenceClient')
          .then((m) => m.intelligenceEngine.removeBook(clearBookId))
          .catch(() => {});
      }

      if (entriesToSave.length > 0) {
        await savePageTextEntriesChunked(entriesToSave, 200);
        sharedPageTextLruCache.clear();
      }

      resetIndexedPagesSnapshot(mode === 'overwrite' || pagesAdded > 0);
      await refreshStorageDiagnostics();
      if (pagesAdded > 0 || bookIdsToClearFirst.length > 0) {
        void import('../lib/intelligenceClient')
          .then((m) =>
            m.intelligenceEngine.syncBackfill(
              booksRef.current.map((b) => ({ id: b.id, title: b.title }))
            )
          )
          .catch(() => {});
      }
      return {
        restoredPages: pagesAdded,
        matchedBooks: booksUpdated > 0 ? booksUpdated : plan.matchedBookCount,
        skippedBooks: plan.unmatchedBookCount,
      };
    },
    [booksRef, refreshStorageDiagnostics, resetIndexedPagesSnapshot]
  );

  const handleRestoreBackup = useCallback(
    async (payload: VadeBackupPayload, mode: RestoreMode): Promise<RestoreBackupResult> => {
      const curSpeechPrefs = loadSpeechPreferences();
      // React may not have published the loaded array to the ref yet.
      const currentNotes = mode === 'merge' && !notesLoaded
        ? await ensureNotesLoaded()
        : studyNotesRef.current;
      const { mergeVadeBackup } = await import('../lib/backupRestore');
      const merged = mergeVadeBackup(
        {
          books: booksRef.current,
          annotations: allAnnotationsRef.current,
          cards: cardsRef.current,
          logs: logsRef.current,
          studyNotebooks: studyNotebooksRef?.current ?? [],
          studyNoteFolders: studyNoteFoldersRef?.current ?? [],
          studyNotes: currentNotes,
          noteMediaMeta: noteMediaMetaRef?.current ?? [],
          speechCustomRules: curSpeechPrefs.customPronunciations,
        },
        payload,
        mode
      );

      // Strip Android-only SAF fields when restoring onto Web so missing PDF detection works accurately
      let resolvedBooks: TextbookMeta[] = isNativeAndroid()
        ? merged.books
        : merged.books.map(({ nativeSafUri: _uri, nativeSafWritable: _w, ...portable }) => portable);

      const cardImageBlobs: Record<string, Blob> = {};
      if (mode !== 'sync' && merged.cardImages) {
        for (const [id, dataUrl] of Object.entries(merged.cardImages)) {
          try {
            cardImageBlobs[id] = dataUrlToBlob(dataUrl);
          } catch {
            throw new Error('Cannot decode a card image. Workspace unchanged.');
          }
        }
      }
      const noteMediaBlobs: Record<string, Blob> = {};
      if (mode !== 'sync' && merged.noteMedia) {
        for (const [id, dataUrl] of Object.entries(merged.noteMedia)) {
          try {
            noteMediaBlobs[id] = dataUrlToBlob(dataUrl);
          } catch {
            throw new Error('Cannot decode a note attachment. Workspace unchanged.');
          }
        }
      }
      const nextNoteMediaMeta = merged.noteMediaMeta ?? [];
      const restoredCorrectionsCount = await restoreWorkspaceSnapshot({
        ...merged,
        // Compare with the latest local correction inside the write transaction.
        ocrCorrections: payload.ocrCorrections,
        books: resolvedBooks,
        cardImageBlobs: Object.keys(cardImageBlobs).length > 0 ? cardImageBlobs : undefined,
        mode,
        noteMediaMeta: nextNoteMediaMeta,
        noteMediaBlobs: Object.keys(noteMediaBlobs).length > 0 ? noteMediaBlobs : undefined,
      }).catch((cause) => {
        throw new Error(
          'Could not save the workspace and OCR corrections. Restore rolled back. Check available storage and retry.',
          { cause }
        );
      });
      const studyRestoreFailed = mode !== 'sync' && !!payload.studyPreferences &&
        !restoreStudy(payload.studyPreferences,mode === 'replace');
      if (merged.speechCustomRules !== undefined || mode === 'replace') {
        saveSpeechPreferences({
          ...curSpeechPrefs,
          customPronunciations: merged.speechCustomRules ?? [],
        });
      }
      clearNoteMediaUrlCache();

      const nextStudyNotebooks = merged.studyNotebooks ?? [];
      const nextStudyNoteFolders = merged.studyNoteFolders ?? [];
      const nextStudyNotes = merged.studyNotes ?? [];

      if (mode === 'replace') {
        try {
          for (const book of booksRef.current) localStorage.removeItem(`vade_annotation_history_v1:${book.id}:${book.addedAt}`);
        } catch { /* Storage unavailable. */ }
      }
      if (readerState) setRelinkNonce((n) => n+1);
      booksRef.current = resolvedBooks;
      allAnnotationsRef.current = merged.annotations;
      cardsRef.current = merged.cards;
      logsRef.current = merged.logs;
      if (studyNotebooksRef) studyNotebooksRef.current = nextStudyNotebooks;
      if (studyNoteFoldersRef) studyNoteFoldersRef.current = nextStudyNoteFolders;
      studyNotesRef.current = nextStudyNotes;
      if (noteMediaMetaRef) noteMediaMetaRef.current = nextNoteMediaMeta;
      setBooks(resolvedBooks);
      setAllAnnotations(merged.annotations);
      setCards(merged.cards);
      setLogs(merged.logs);
      setStudyNotebooks?.(nextStudyNotebooks);
      setStudyNoteFolders?.(nextStudyNoteFolders);
      setStudyNotes?.(nextStudyNotes);
      onNotesReplaceAll(nextStudyNotes);
      setNoteMediaMeta?.(nextNoteMediaMeta);

      if (readerState) {
        const activeBookExists = resolvedBooks.some((b) => b.id === readerState.bookId);
        if (!activeBookExists) {
          setReaderState(null);
        }
      }

      const accessibleSafUris = new Set<string>();
      if (isNativeAndroid()) {
        await Promise.all(
          resolvedBooks
            .filter((b) => Boolean(b.nativeSafUri))
            .map(async (b) => {
              if (!b.nativeSafUri) return;
              const ok = await checkNativeSafUriAccessible(b.nativeSafUri);
              if (ok) accessibleSafUris.add(b.nativeSafUri);
            })
        );
      }

      // A temporarily offline provider must not lose its local grant during sync.
      const deadSafBooks = resolvedBooks.filter(
        (b) => mode !== 'sync' && Boolean(b.nativeSafUri) && !accessibleSafUris.has(b.nativeSafUri!)
      );
      if (deadSafBooks.length > 0) {
        const deadSet = new Set(deadSafBooks.map((b) => b.id));
        resolvedBooks = resolvedBooks.map((b) => {
          if (!deadSet.has(b.id)) return b;
          const { nativeSafUri: _uri, nativeSafWritable: _w, ...cleaned } = b;
          void saveBookMeta(cleaned);
          return cleaned;
        });
        booksRef.current = resolvedBooks;
        setBooks(resolvedBooks);
      }

      const diag = await getStorageHealthDiagnostics(accessibleSafUris);
      let missingIds = new Set(diag.missingPdfBookIds);
      let autoRelinkedCount = 0;

      if (mode !== 'sync' && missingIds.size > 0 && isNativeAndroid() && savedTextbookFolder?.treeUri) {
        try {
          const scanned = await scanSavedTextbookFolderViaNativeSaf(savedTextbookFolder.treeUri);
          const candidates: RelinkCandidateFile[] = scanned.files.map((f) => ({
            id: f.uri,
            fileName: f.fileName,
            fileSizeBytes: f.fileSizeBytes,
            uri: f.uri,
            writable: f.writable,
          }));
          const res = await runBatchRelinkWithCandidates(candidates, {
            booksOverride: resolvedBooks,
            missingIdsOverride: missingIds,
            silentIfEmpty: true,
          });
          autoRelinkedCount = res.matchedCount;
          const matchedSet = new Set(res.matchedBookIds);
          missingIds = new Set(Array.from(missingIds).filter((id) => !matchedSet.has(id)));
        } catch {
          // Saved folder inaccessible; user can tap Auto-Relink Folder in modal/Library
        }
      }

      if (mode === 'replace') {
        await import('../lib/intelligenceClient')
          .then((m) => m.intelligenceEngine.clearAll())
          .catch(() => {});
      }
      if (mode === 'replace' || restoredCorrectionsCount > 0) {
        resetIndexedPagesSnapshot(true);
      }

      let restoredIndexPagesCount = 0;
      let indexRestoreFailed = false;
      if (mode !== 'sync' && payload.searchIndex && payload.searchIndex.length > 0) {
        try {
          const existingNumsByBook = await getIndexedPageNumbersByBook();
          const plan = matchIndexBackupBooksToLibrary(payload.searchIndex, booksRef.current);
          const restored = buildRestoredIndexEntries(
            plan,
            existingNumsByBook,
            mode === 'replace' ? 'overwrite' : 'merge'
          );
          for (const clearBookId of restored.bookIdsToClearFirst) {
            await deletePageTextIndexForBook(clearBookId);
            await import('../lib/intelligenceClient')
              .then((m) => m.intelligenceEngine.removeBook(clearBookId))
              .catch(() => {});
          }
          if (restored.entriesToSave.length > 0) {
            await savePageTextEntriesChunked(restored.entriesToSave, 200);
            sharedPageTextLruCache.clear();
            resetIndexedPagesSnapshot(true);
            restoredIndexPagesCount = restored.pagesAdded;
          }
        } catch {
          // The workspace committed before this optional, chunked import.
          indexRestoreFailed = true;
          sharedPageTextLruCache.clear();
          resetIndexedPagesSnapshot(true);
        }
      }

      await refreshStorageDiagnostics();
      if (restoredIndexPagesCount > 0 || restoredCorrectionsCount > 0 || mode === 'replace') {
        void import('../lib/intelligenceClient')
          .then((m) =>
            m.intelligenceEngine.syncBackfill(
              booksRef.current.map((b) => ({ id: b.id, title: b.title }))
            )
          )
          .catch(() => {});
      }
      return {
        missingPdfCount: missingIds.size,
        studyRestoreFailed,
        indexRestoreFailed,
        autoRelinkedCount,
        restoredIndexPagesCount,
        restoredCorrectionsCount,
      };
    },
    [
      allAnnotationsRef,
      booksRef,
      cardsRef,
      logsRef,
      readerState,
      refreshStorageDiagnostics,
      resetIndexedPagesSnapshot,
      runBatchRelinkWithCandidates,
      savedTextbookFolder,
      setAllAnnotations,
      setBooks,
      setCards,
      setLogs,
      setReaderState,
      setStudyNoteFolders,
      setStudyNotebooks,
      setStudyNotes,
      setNoteMediaMeta,
      studyNoteFoldersRef,
      studyNotebooksRef,
      studyNotesRef,
      notesLoaded,
      ensureNotesLoaded,
      onNotesReplaceAll,
      noteMediaMetaRef,
    ]
  );

  const activeReviewItem = metadataReviewQueue[0] ?? null;
  const activeMetadataModalMode: 'import' | 'edit' = activeReviewItem ? 'import' : 'edit';
  const activeMetadataModalBookId = activeReviewItem?.bookId ?? editingBookInfoId;
  const activeMetadataModalBook = useMemo(
    () =>
      activeMetadataModalBookId
        ? books.find((b) => b.id === activeMetadataModalBookId) ?? null
        : null,
    [books, activeMetadataModalBookId]
  );

  const handleCloseMetadataModal = useCallback(() => {
    if (activeReviewItem) {
      const shouldOpen = activeReviewItem.autoOpenAfterSave;
      const targetBook = booksRef.current.find((b) => b.id === activeReviewItem.bookId);
      setMetadataReviewQueue((prev) => prev.slice(1));
      if (shouldOpen && targetBook) {
        setReaderState({ bookId: targetBook.id, pageNumber: targetBook.coreStartPage });
      }
      return;
    }
    setEditingBookInfoId(null);
  }, [activeReviewItem, booksRef, setReaderState]);

  const handleSaveBookMetadata = useCallback(
    async (bookId: string, draft: BookMetadataDraft) => {
      const updated = await persistBookMetadataDraft(bookId, draft);
      if (updated) {
        setLibraryStatusMessage(`Saved book info for "${updated.title}".`);
        window.setTimeout(() => setLibraryStatusMessage(null), 3200);
      }
      if (activeReviewItem && activeReviewItem.bookId === bookId) {
        const shouldOpen = activeReviewItem.autoOpenAfterSave;
        setMetadataReviewQueue((prev) => prev.slice(1));
        if (shouldOpen && updated) {
          setReaderState({ bookId: updated.id, pageNumber: updated.coreStartPage });
        }
      } else {
        setEditingBookInfoId(null);
      }
    },
    [activeReviewItem, persistBookMetadataDraft, setLibraryStatusMessage, setReaderState]
  );

  const handleExportFixedMetadataPdf = useCallback(
    async (
      bookId: string,
      draft: BookMetadataDraft,
      onProgress: (status: string) => void
    ): Promise<{ ok: boolean; message: string }> => {
      const updated = await persistBookMetadataDraft(bookId, draft);
      if (!updated) {
        return { ok: false, message: 'Textbook record not found.' };
      }

      onProgress('Reading PDF…');
      let rawBytes: Uint8Array | null = null;
      if (updated.nativeSafUri && isNativeAndroid()) {
        rawBytes = await readFullPdfBytesFromNativeSaf(
          updated.nativeSafUri,
          updated.fileSizeBytes,
          (pct) => onProgress(`Reading PDF (${pct}%)…`)
        );
      } else {
        const blob = await getPdfBlob(updated.id);
        if (blob) {
          rawBytes = new Uint8Array(await blob.arrayBuffer());
        }
      }

      if (!rawBytes || rawBytes.byteLength === 0) {
        return {
          ok: false,
          message: 'Original PDF file is unavailable locally on this device.',
        };
      }

      onProgress('Embedding metadata…');
      const {
        buildFixedMetadataPdfFileName,
        embedMetadataIntoPdf,
        triggerWebPdfDownload,
      } = await import('../lib/pdfAnnotationWriter');
      const fixedBytes = await embedMetadataIntoPdf(rawBytes, {
        title: updated.title,
        authors: updated.bookInfo?.authors,
        edition: updated.bookInfo?.edition,
        publisher: updated.bookInfo?.publisher,
        publishYear: updated.bookInfo?.publishYear,
        isbn: updated.bookInfo?.isbn,
        overview: updated.bookInfo?.overview,
        rotationTags: updated.rotationTags,
      });

      const outFileName = buildFixedMetadataPdfFileName(updated.title, updated.fileName);

      if (isNativeAndroid()) {
        try {
          const saved = await savePdfBytesAsNewDocumentViaNativeSaf(
            outFileName,
            fixedBytes,
            (pct) => onProgress(`Saving (${pct}%)…`)
          );
          return {
            ok: true,
            message: `Saved "${saved.fileName || outFileName}" with corrected embedded PDF metadata.`,
          };
        } catch (err) {
          if (isUserCancelledSafError(err)) {
            return { ok: false, message: 'PDF export cancelled.' };
          }
          return {
            ok: false,
            message: err instanceof Error ? err.message : 'Failed to save fixed PDF on device.',
          };
        }
      }

      triggerWebPdfDownload(outFileName, fixedBytes);
      return {
        ok: true,
        message: `Downloaded "${outFileName}" with corrected embedded PDF metadata.`,
      };
    },
    [persistBookMetadataDraft]
  );

  const deletingBookImpact = useMemo(() => {
    if (!deletingBookId) return null;
    const book = books.find((b) => b.id === deletingBookId);
    if (!book) return null;
    return computeBookDeleteImpact(book, allAnnotations, cards);
  }, [deletingBookId, books, allAnnotations, cards]);

  return {
    importingStatus,
    scanBusyBookId,
    relinkNonce,
    savedTextbookFolder,
    metadataReviewQueue,
    setMetadataReviewQueue,
    editingBookInfoId,
    setEditingBookInfoId,
    deletingBookId,
    setDeletingBookId,
    deletingBookImpact,
    activeReviewItem,
    activeMetadataModalMode,
    activeMetadataModalBook,
    quickFileInputRef,
    relinkFileInputRef,
    batchRelinkFolderInputRef,
    batchRelinkResolveRef,
    handleImportFiles,
    handleNativeSafPick,
    handleDeepScanStructure,
    handleDeleteBook,
    handleConfirmDeleteBook,
    handleRelinkFileSelected,
    handleRelinkBookPdf,
    runBatchRelinkWithCandidates,
    handleAutoRelinkMissingPdfs,
    handleGrantAndScanTextbookFolder,
    handleImportFolderCandidates,
    handlePickAutoBackupFolder,
    handleRunAutoBackupNow,
    maybeRunSessionCompleteAutoBackup,
    handleRestoreBackup,
    handleRestoreIndexBackup,
    handleCloseMetadataModal,
    handleSaveBookMetadata,
    handleExportFixedMetadataPdf,
  };
}
