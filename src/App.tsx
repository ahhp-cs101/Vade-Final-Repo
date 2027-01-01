import { WorkspaceFilePickers } from './components/WorkspaceFilePickers';
import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StudyPlans } from './components/StudyPlans';
import { RecoveryReview } from './components/RecoveryReview';
import { shortcuts, useWorkspaceOptions } from './lib/workspaceOptions';
import { startupTab,useSettingsRuntime } from './hooks/useSettingsRuntime';
import { Zap } from 'lucide-react';
import {
  Compass,
  Layers,
  Library,
  NotebookPen,
  Pause,
  Play,
  Search,
  SlidersHorizontal,
  Volume2,
  WifiOff,
  X,
} from 'lucide-react';
import type { ActiveTab, JobAlertItem, StudyNoteMediaMeta } from './types/vade';
import type { NotebookEntry } from './lib/clinicalNotebook';
import type { RestoreMode, VadeBackupPayload } from './lib/backupRestore';
import type { SmartCardSeed } from './components/SmartClozeComposerModal';
import type {
  SendToStudyNoteCommitParams,
  SendToStudyNotePayload,
} from './components/SendToStudyNoteModal';
import { ScopedErrorBoundary } from './components/ScopedErrorBoundary';
import {
  ReaderViewportSkeleton,
  TabPanelSkeleton,
  WorkspaceBootstrapSkeleton,
} from './components/LoadingSkeletons';
import { ToastRegion } from './components/ToastRegion';
import { useStudyWorkspace } from './hooks/useStudyWorkspace';
import { useIndexingController } from './hooks/useIndexingController';
import { useRelinkAndRestore } from './hooks/useRelinkAndRestore';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { useBackHandler } from './lib/backNavigation';
import { getAppIconSrc } from './lib/displayTheme';
import { isNativeAndroid } from './lib/nativeSafBridge';
import { sharedPdfDocumentPool } from './lib/pdfDocumentPool';
import { installPdfMemoryHygieneListeners } from './lib/pdfMemoryHygiene';
import { loadSpeechPreferences } from './lib/speechPreferences';
import { flushAutosaves, getNoteMediaBlob, hasUnsavedChangesAfterError, subscribeToAutosaves } from './lib/vadeStorage';
import {
  dismissToastItem,
  enqueueToastItem,
  type EnqueueToastOptions,
  type ToastItem,
} from './lib/toastQueue';
import { updateNotebookViewSession } from './lib/viewSessionState';
import {
  getGlobalSpeechStateSnapshot,
  subscribeGlobalSpeechState,
  type GlobalSpeechStateSnapshot,
} from './lib/globalSpeechState';

const ExploreView = lazy(() =>
  import('./components/ExploreView').then((m) => ({ default: m.ExploreView }))
);
const LibraryView = lazy(() =>
  import('./components/LibraryView').then((m) => ({ default: m.LibraryView }))
);
const NotebookView = lazy(() =>
  import('./components/NotebookView').then((m) => ({ default: m.NotebookView }))
);
const ReviewView = lazy(() =>
  import('./components/ReviewView').then((m) => ({ default: m.ReviewView }))
);
const PdfReaderView = lazy(() =>
  import('./components/PdfReaderView').then((m) => ({ default: m.PdfReaderView }))
);
const GlobalSearchModal = lazy(() =>
  import('./components/GlobalSearchModal').then((m) => ({ default: m.GlobalSearchModal }))
);
const BackupRestoreModal = lazy(() =>
  import('./components/BackupRestoreModal').then((m) => ({ default: m.BackupRestoreModal }))
);
const BookMetadataModal = lazy(() =>
  import('./components/BookMetadataModal').then((m) => ({ default: m.BookMetadataModal }))
);
const DeleteBookModal = lazy(() =>
  import('./components/DeleteBookModal').then((m) => ({ default: m.DeleteBookModal }))
);
const JobAlertModal = lazy(() =>
  import('./components/JobAlertModal').then((m) => ({ default: m.JobAlertModal }))
);
const WorkspacePreferencesDrawer = lazy(() =>
  import('./components/WorkspacePreferencesDrawer').then((m) => ({
    default: m.WorkspacePreferencesDrawer,
  }))
);
const SmartClozeComposerModal = lazy(() =>
  import('./components/SmartClozeComposerModal').then((m) => ({
    default: m.SmartClozeComposerModal,
  }))
);
const SendToStudyNoteModal = lazy(() =>
  import('./components/SendToStudyNoteModal').then((m) => ({
    default: m.SendToStudyNoteModal,
  }))
);
const FirstRunSetupView = lazy(() =>
  import('./components/FirstRunSetupView').then((m) => ({ default: m.FirstRunSetupView }))
);
const BookAbbreviationsModal = lazy(() =>
  import('./components/BookAbbreviationsModal').then((m) => ({
    default: m.BookAbbreviationsModal,
  }))
);
const TocEditorModal = lazy(() =>
  import('./components/TocEditorModal').then((m) => ({ default: m.TocEditorModal }))
);

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>(startupTab);
  const [globalSearchOpen, setGlobalSearchOpen] = useState(false);
  const [prefsOpen, setPrefsOpen] = useState(false);
  const [backupModalOpen, setBackupModalOpen] = useState(false);
  const [backupInitialTab, setBackupInitialTab] = useState<'backup' | 'health'>('backup');
  const [jobAlert, setJobAlert] = useState<JobAlertItem | null>(null);
  const [libraryStatusMessage, setLibraryStatusMessage] = useState<string | null>(null);
  const libraryStatusRef = useRef<string | null>(null);
  libraryStatusRef.current = libraryStatusMessage;

  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [smartClozeSeed, setSmartClozeSeed] = useState<SmartCardSeed | null>(null);
  const [sendToNotePayload, setSendToNotePayload] = useState<SendToStudyNotePayload | null>(null);
  const [abbreviationsBookId, setAbbreviationsBookId] = useState<string | null>(null);
  const [tocEditorBookId, setTocEditorBookId] = useState<string | null>(null);
  const [externalActiveNoteId, setExternalActiveNoteId] = useState<string | null>(null);
  const [notebookMobileFullScreen, setNotebookMobileFullScreen] = useState(false);
  const [notebookSpeechDockActive, setNotebookSpeechDockActive] = useState(false);
  const [returnToNotebookLabel, setReturnToNotebookLabel] = useState<string | null>(null);
  const [globalSpeech, setGlobalSpeech] = useState<GlobalSpeechStateSnapshot>(() =>
    getGlobalSpeechStateSnapshot()
  );

  useEffect(() => {
    return subscribeGlobalSpeechState(setGlobalSpeech);
  }, []);

  const handleDismissToast = useCallback((id: string) => {
    setToasts((prev) => dismissToastItem(prev, id));
  }, []);

  const handleNotify = useCallback((options: EnqueueToastOptions) => {
    setToasts((prev) => enqueueToastItem(prev, options));
  }, []);

  useEffect(() => {
    if (toasts.length === 0) return;
    const timers = toasts.map((toast) => {
      const elapsed = Math.max(0, Date.now() - toast.createdAt);
      const remaining = Math.max(250, toast.durationMs - elapsed);
      return window.setTimeout(() => {
        setToasts((prev) => dismissToastItem(prev, toast.id));
      }, remaining);
    });
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [toasts]);

  const handleSetLibraryStatus = useCallback(
    (next: string | null) => {
      const resolved = typeof next === 'function' ? (next as (p: string | null) => string | null)(libraryStatusRef.current) : next;
      if (!resolved) {
        setLibraryStatusMessage(null);
        return;
      }
      const lower = resolved.toLowerCase();
      if (lower.includes('deep-scanning') && lower.endsWith('…')) {
        setLibraryStatusMessage(resolved);
      } else {
        setLibraryStatusMessage(null);
        if (resolved !== libraryStatusRef.current) {
          const tone =
            lower.includes('failed') || lower.includes('error')
              ? 'error'
              : lower.includes('could not') || lower.includes('no matching') || lower.includes('cancelled')
                ? 'warning'
                : lower.includes('relinked') ||
                    lower.includes('mapped') ||
                    lower.includes('saved') ||
                    lower.includes('indexed')
                  ? 'success'
                  : 'info';
          handleNotify({ message: resolved, tone });
        }
      }
    },
    [handleNotify]
  );

  const isOnline = useOnlineStatus();
  const workspace = useStudyWorkspace();
  const options = useWorkspaceOptions();
  const alertSettings=useCallback((message:string)=>handleNotify({tone:'info',message}),[handleNotify]);
  useSettingsRuntime(activeTab,workspace.activeReaderBook?.id,workspace.displayTheme,workspace.handleChangeDisplayTheme,
    alertSettings,workspace.autoBackupSettings.lastAutoBackupError,workspace.storageHealth?.usagePercent,workspace.dueCards.length);
  const [plansOpen, setPlansOpen] = useState(false);
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.density = options.density;
    root.dataset.amoled = String(options.amoled);
    root.dir = 'ltr';
  }, [options]);

  const resolvedClozeSeed = useMemo<SmartCardSeed | null>(() => {
    if (!smartClozeSeed) return null;
    if (smartClozeSeed.contextBreadcrumb) return smartClozeSeed;
    const book = workspace.books.find((b) => b.id === smartClozeSeed.bookId);
    if (!book) return smartClozeSeed;
    const topic =
      book.topics.find((t) => t.id === smartClozeSeed.topicId) ??
      book.topics.find(
        (t) =>
          smartClozeSeed.pageNumber >= t.startPage &&
          smartClozeSeed.pageNumber <= t.endPage &&
          !t.excluded &&
          !t.isContainerNode
      );
    return {
      ...smartClozeSeed,
      contextBreadcrumb: smartClozeSeed.contextBreadcrumb ?? topic?.contextBreadcrumb,
    };
  }, [smartClozeSeed, workspace.books]);

  const abbreviationsBook = useMemo(
    () =>
      abbreviationsBookId
        ? workspace.books.find((b) => b.id === abbreviationsBookId) ?? null
        : null,
    [abbreviationsBookId, workspace.books]
  );

  const tocEditorBook = useMemo(
    () =>
      tocEditorBookId ? workspace.books.find((b) => b.id === tocEditorBookId) ?? null : null,
    [tocEditorBookId, workspace.books]
  );

  const indexing = useIndexingController({
    loading: workspace.loading,
    notesLoaded: workspace.notesLoaded,
    books: workspace.books,
    booksRef: workspace.booksRef,
    studyNotes: workspace.studyNotes,
    studyNotebooks: workspace.studyNotebooks,
    studyNoteFolders: workspace.studyNoteFolders,
    studyNotesRef: workspace.studyNotesRef,
    studyNotebooksRef: workspace.studyNotebooksRef,
    studyNoteFoldersRef: workspace.studyNoteFoldersRef,
    indexedCountsByBook: workspace.indexedCountsByBook,
    getBookPdfSource: workspace.getBookPdfSource,
    refreshStorageDiagnostics: workspace.refreshStorageDiagnostics,
    setLibraryStatusMessage: handleSetLibraryStatus,
    setJobAlert,
  });

  const relink = useRelinkAndRestore({
    loading: workspace.loading,
    books: workspace.books,
    setBooks: workspace.setBooks,
    booksRef: workspace.booksRef,
    allAnnotations: workspace.allAnnotations,
    setAllAnnotations: workspace.setAllAnnotations,
    allAnnotationsRef: workspace.allAnnotationsRef,
    cards: workspace.cards,
    setCards: workspace.setCards,
    cardsRef: workspace.cardsRef,
    logs: workspace.logs,
    setLogs: workspace.setLogs,
    logsRef: workspace.logsRef,
    studyNotebooksRef: workspace.studyNotebooksRef,
    setStudyNotebooks: workspace.setStudyNotebooks,
    studyNoteFoldersRef: workspace.studyNoteFoldersRef,
    setStudyNoteFolders: workspace.setStudyNoteFolders,
    studyNotesRef: workspace.studyNotesRef,
    setStudyNotes: workspace.setStudyNotes,
    notesLoaded: workspace.notesLoaded,
    ensureNotesLoaded: workspace.ensureNotesLoaded,
    onNotesReplaceAll: workspace.replaceAllNotes,
    noteMediaMetaRef: workspace.noteMediaMetaRef,
    setNoteMediaMeta: workspace.setNoteMediaMeta,
    readerState: workspace.readerState,
    setReaderState: workspace.setReaderState,
    setActiveTab,
    setStorageInfo: workspace.setStorageInfo,
    missingPdfBookIds: workspace.missingPdfBookIds,
    autoBackupSettings: workspace.autoBackupSettings,
    autoBackupSettingsRef: workspace.autoBackupSettingsRef,
    setAutoBackupSettings: workspace.setAutoBackupSettings,
    getBookPdfSource: workspace.getBookPdfSource,
    refreshStorageDiagnostics: workspace.refreshStorageDiagnostics,
    persistBookMetadataDraft: workspace.persistBookMetadataDraft,
    resetIndexedPagesSnapshot: indexing.resetIndexedPagesSnapshot,
    enqueueAutoIndexBooks: indexing.enqueueAutoIndexBooks,
    setLibraryStatusMessage: handleSetLibraryStatus,
    setJobAlert,
  });

  useEffect(() => {
    if (
      !workspace.loading &&
      !workspace.notesLoaded &&
      !workspace.notesLoadError &&
      (activeTab === 'notebook' || globalSearchOpen || backupModalOpen || sendToNotePayload)
    ) {
      void workspace.ensureNotesLoaded().catch(() => {});
    }
  }, [
    activeTab,
    backupModalOpen,
    globalSearchOpen,
    sendToNotePayload,
    workspace.ensureNotesLoaded,
    workspace.loading,
    workspace.notesLoadError,
    workspace.notesLoaded,
  ]);

  useBackHandler(
    () => {
      if (activeTab !== 'today') {
        setActiveTab('today');
        return true;
      }
      return false;
    },
    !workspace.readerState && !workspace.needsFirstRunSetup
  );

  useEffect(() => {
    if (workspace.needsFirstRunSetup) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        if(document.querySelector('.settings-root')){
          e.preventDefault();
          document.querySelector<HTMLInputElement>('.settings-search input')?.focus();
          return;
        }
        e.preventDefault();
        setGlobalSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [workspace.needsFirstRunSetup]);

  const openBackupModal = useCallback((tab: 'backup' | 'health' = 'backup') => {
    setBackupInitialTab(tab);
    setBackupModalOpen(true);
  }, []);

  const handleRestoreBackupWithPrefs = useCallback(
    async (payload: VadeBackupPayload, mode: RestoreMode) => {
      const res = await relink.handleRestoreBackup(payload, mode);
      workspace.setSpeechPreferences(loadSpeechPreferences());
      return res;
    },
    [relink.handleRestoreBackup, workspace.setSpeechPreferences]
  );

  const handleCompleteTopic = useCallback(
    (
      bookId: string,
      topicId: string,
      confidence: 'shaky' | 'solid' | 'mastered',
      cardsCaptured: number
    ) => {
      const completedAt = workspace.completeTopicCore(bookId, topicId, confidence, cardsCaptured);
      relink.maybeRunSessionCompleteAutoBackup(completedAt);
    },
    [workspace.completeTopicCore, relink.maybeRunSessionCompleteAutoBackup]
  );

  const handleToggleTopicComplete = useCallback(
    (bookId: string, topicId: string): 'completed' | 'unread' | null => {
      const res = workspace.toggleTopicCompleteCore(bookId, topicId);
      if (res?.nextStatus === 'completed' && res.completedAt) {
        relink.maybeRunSessionCompleteAutoBackup(res.completedAt);
      }
      return res?.nextStatus ?? null;
    },
    [workspace.toggleTopicCompleteCore, relink.maybeRunSessionCompleteAutoBackup]
  );

  const handleTriggerImport = useCallback(() => {
    if (isNativeAndroid()) {
      void relink.handleNativeSafPick();
    } else {
      relink.quickFileInputRef.current?.click();
    }
  }, [relink]);

  const handleOpenReviewTab = useCallback(() => setActiveTab('review'), []);
  const handleOpenLibraryTab = useCallback(() => setActiveTab('library'), []);
  const handleOpenExploreTab = useCallback(() => setActiveTab('today'), []);
  const handleOpenGlobalSearch = useCallback(() => setGlobalSearchOpen(true), []);
  const handleCloseGlobalSearch = useCallback(() => setGlobalSearchOpen(false), []);
  const handleCloseBackupModal = useCallback(() => setBackupModalOpen(false), []);
  const handleOpenBackupSync = useCallback(() => openBackupModal('backup'), [openBackupModal]);
  const handleOpenStorageHealth = useCallback(() => openBackupModal('health'), [openBackupModal]);
  const handleClosePrefs = useCallback(() => setPrefsOpen(false), []);
  const handleCloseSmartCloze = useCallback(() => setSmartClozeSeed(null), []);
  const handleCloseSendToNote = useCallback(() => setSendToNotePayload(null), []);
  const handleDismissJobAlert = useCallback(() => setJobAlert(null), []);
  const handleRequestLoadIndexedPages = useCallback(
    () => void indexing.hydrateIndexedPages(false),
    [indexing.hydrateIndexedPages]
  );
  const handleEditBookInfo = useCallback(
    (bookId: string) => relink.setEditingBookInfoId(bookId),
    [relink.setEditingBookInfoId]
  );
  const handleOpenTocEditor = useCallback((bookId: string) => setTocEditorBookId(bookId), []);
  const handleCloseTocEditor = useCallback(() => setTocEditorBookId(null), []);
  const handleOpenBookAbbreviations = useCallback(
    (bookId: string) => setAbbreviationsBookId(bookId),
    []
  );
  const handleCloseBookAbbreviations = useCallback(() => setAbbreviationsBookId(null), []);
  const handleRelinkPdf = useCallback(
    (bookId: string) => void relink.handleRelinkBookPdf(bookId),
    [relink.handleRelinkBookPdf]
  );
  const handleAutoRelinkMissingPdfs = useCallback(
    (mode?: 'saved_or_pick' | 'pick_new') => void relink.handleAutoRelinkMissingPdfs(mode),
    [relink.handleAutoRelinkMissingPdfs]
  );
  const handleIndexBookOffline = useCallback(
    (
      bookId: string,
      options?: { forceReindex?: boolean; ocrScannedOnly?: boolean; forceOcrAllPages?: boolean }
    ) => void indexing.handleIndexBookOffline(bookId, options),
    [indexing.handleIndexBookOffline]
  );
  const handleImportFiles = useCallback(
    (files: FileList | File[]) => void relink.handleImportFiles(files),
    [relink.handleImportFiles]
  );
  const handleImportMediaPdfToLibrary = useCallback(
    async (media: StudyNoteMediaMeta) => {
      const blob = await getNoteMediaBlob(media.id);
      if (!blob) {
        handleNotify({
          tone: 'error',
          message: 'PDF attachment file was not found in local storage.',
        });
        return;
      }
      const pdfFile = new File([blob], media.fileName || 'clinical-document.pdf', {
        type: 'application/pdf',
      });
      await relink.handleImportFiles([pdfFile]);
    },
    [handleNotify, relink.handleImportFiles]
  );
  const handleSetupImportFiles = useCallback(
    (files: FileList | File[]) => relink.handleImportFiles(files, { suppressMetadataReview: true }),
    [relink.handleImportFiles]
  );
  const handleSetupNativeImport = useMemo(
    () =>
      isNativeAndroid()
        ? () => relink.handleNativeSafPick({ suppressMetadataReview: true, suppressTabSwitch: true })
        : undefined,
    [relink.handleNativeSafPick]
  );
  const handleCompleteFirstRunSetup = useCallback(
    (destination?: 'today' | 'library') => {
      workspace.completeFirstRunSetup();
      if (destination) setActiveTab(destination);
    },
    [workspace.completeFirstRunSetup]
  );
  const handleNativeImportForLibrary = useMemo(
    () => (isNativeAndroid() ? () => void relink.handleNativeSafPick() : undefined),
    [relink.handleNativeSafPick]
  );
  const handleOpenSmartClozeFromEntry = useCallback((entry: NotebookEntry) => {
    setSmartClozeSeed({
      sourceText: entry.excerpt || entry.noteText || '',
      noteContext: entry.excerpt && entry.noteText ? entry.noteText : undefined,
      bookId: entry.bookId,
      bookTitle: entry.bookTitle,
      topicId: entry.topicId ?? 'notebook',
      topicTitle: entry.chapterTitle ?? 'Clinical Pearl',
      pageNumber: entry.pageNumber,
    });
  }, []);
  const handleOpenSmartClozeManual = useCallback((initialText?: string) => {
    setSmartClozeSeed({
      sourceText:
        initialText ||
        'Dantrolene is administered at an initial bolus of 2.5 mg/kg IV and inhibits RYR1 calcium release from the sarcoplasmic reticulum.',
      bookId: 'manual',
      bookTitle: 'Clinical Pearls',
      topicId: 'manual',
      topicTitle: 'Spaced Recall',
      pageNumber: 1,
    });
  }, []);
  const activeReaderBookIdRef = useRef<string | null>(null);
  activeReaderBookIdRef.current = workspace.activeReaderBook?.id ?? null;
  useEffect(() => installPdfMemoryHygieneListeners(() => activeReaderBookIdRef.current), []);

  const handleRetryActiveReader = useCallback(() => {
    if (workspace.activeReaderBook) {
      void sharedPdfDocumentPool.release(workspace.activeReaderBook.id);
    }
  }, [workspace.activeReaderBook]);
  const handleOpenIndexSettingsFromReader = useCallback(() => {
    workspace.setReaderState(null);
    workspace.setCrossBookReturnStack([]);
    openBackupModal('health');
  }, [workspace.setReaderState, workspace.setCrossBookReturnStack, openBackupModal]);
  const handleReaderJobError = useCallback((alert: JobAlertItem) => setJobAlert(alert), []);
  const handleSearchOpenLocation = useCallback(
    (bookId: string, pageNumber: number, topicId?: string) =>
      workspace.handleOpenBook(bookId, pageNumber, topicId),
    [workspace.handleOpenBook]
  );
  const handleSearchOpenReview = useCallback(() => {
    workspace.setReaderState(null);
    setActiveTab('review');
  }, [workspace.setReaderState]);
  const handleOpenStudyNote = useCallback(
    (noteId: string) => {
      workspace.setReaderState(null);
      updateNotebookViewSession({
        mode: 'notes',
        activeNoteId: noteId,
        mobilePane: 'editor',
      });
      setExternalActiveNoteId(noteId);
      setActiveTab('notebook');
    },
    [workspace.setReaderState]
  );
  const handleReviewJumpToSource = useCallback(
    (bookId: string, pageNumber: number, topicId?: string) => {
      if (bookId === '__study_note__' && topicId) {
        handleOpenStudyNote(topicId);
        return;
      }
      workspace.handleOpenBook(bookId, pageNumber, topicId);
    },
    [workspace.handleOpenBook, handleOpenStudyNote]
  );
  const handleSendEntryToStudyNote = useCallback((entry: NotebookEntry) => {
    setSendToNotePayload({
      bookId: entry.bookId,
      bookTitle: entry.bookTitle,
      pageNumber: entry.pageNumber,
      topicId: entry.topicId,
      topicTitle: entry.chapterTitle,
      excerpt: entry.excerpt,
      existingNoteText: entry.noteText,
    });
  }, []);
  const handleCommitSendToNote = useCallback(
    (params: SendToStudyNoteCommitParams) => {
      const note = workspace.handleSendSnippetToStudyNote(params);
      if (note) {
        handleNotify({ tone: 'success', message: `Added citation to "${note.title}".` });
        if (params.openNoteAfter) {
          handleOpenStudyNote(note.id);
        }
      }
    },
    [workspace.handleSendSnippetToStudyNote, handleNotify, handleOpenStudyNote]
  );
  const handleClearExternalActiveNoteId = useCallback(() => setExternalActiveNoteId(null), []);
  const handleIndexAllBooksOffline = useCallback(
    () => indexing.handleIndexAllBooksOffline(),
    [indexing.handleIndexAllBooksOffline]
  );
  const handleIndexSingleBook = useCallback(
    (
      bookId: string,
      options?: { forceReindex?: boolean; ocrScannedOnly?: boolean; forceOcrAllPages?: boolean }
    ) => indexing.handleIndexBookOffline(bookId, options),
    [indexing.handleIndexBookOffline]
  );
  const handleJumpToLibraryForRelink = useCallback(() => {
    workspace.setReaderState(null);
    setActiveTab('library');
  }, [workspace.setReaderState]);
  const handleSaveSmartClozeCard = useCallback(
    (card: {
      front: string;
      back: string;
      bookId: string;
      bookTitle: string;
      topicId: string;
      topicTitle: string;
      pageNumber: number;
    }) => {
      workspace.handleAddCard({
        bookId: card.bookId,
        bookTitle: card.bookTitle,
        topicId: card.topicId,
        topicTitle: card.topicTitle,
        pageNumber: card.pageNumber,
        front: card.front,
        back: card.back,
      });
      handleNotify({ tone: 'success', message: 'Flashcard saved to Spaced Recall.' });
    },
    [workspace.handleAddCard, handleNotify]
  );
  const handleCloseDeleteModal = useCallback(
    () => relink.setDeletingBookId(null),
    [relink.setDeletingBookId]
  );
  const handleSkipRemainingMetadata = useMemo(
    () => (relink.activeReviewItem ? () => relink.setMetadataReviewQueue([]) : undefined),
    [relink.activeReviewItem, relink.setMetadataReviewQueue]
  );
  const crossBookReturnEntry = useMemo(
    () =>
      workspace.crossBookReturnStack.length > 0
        ? workspace.crossBookReturnStack[workspace.crossBookReturnStack.length - 1]
        : null,
    [workspace.crossBookReturnStack]
  );

  const hasAutoIndexBar =
    !workspace.activeReaderBook &&
    !workspace.needsFirstRunSetup &&
    !indexing.autoIndexDismissed &&
    Boolean(indexing.autoIndexActiveBookId || indexing.autoIndexQueue.length > 0);
  function runShortcut() {
    switch (options.shortcut) {
      case 'search': return handleOpenGlobalSearch();
      case 'review': return handleOpenReviewTab();
      case 'note': {
        const openDaily = () => handleOpenStudyNote(workspace.handleOpenOrCreateDailyStudyNote().id);
        if (workspace.notesLoaded) return openDaily();
        void workspace.ensureNotesLoaded().then(openDaily, () => setActiveTab('notebook'));
        return;
      }
      case 'plan': setActiveTab('today'); setPlansOpen(true); return;
      case 'import': return handleTriggerImport();
      case 'resume': {
        const book = [...workspace.books].sort((a,b) => (b.lastOpenedAt ?? 0)-(a.lastOpenedAt ?? 0))[0];
        if (book) workspace.handleOpenBook(book.id, book.lastViewedPage ?? book.coreStartPage);
        else handleOpenLibraryTab();
      }
    }
  }
  const hideBottomChrome =
    Boolean(workspace.activeReaderBook) ||
    workspace.needsFirstRunSetup ||
    workspace.loading ||
    (activeTab === 'notebook' && notebookMobileFullScreen);

  return (
    <div
      data-display-theme={workspace.displayTheme}
      className="vade-md3-shell min-h-screen flex flex-col touch-manipulation bg-[var(--vade-surface-canvas)] text-[var(--vade-ink)] eink:bg-white eink:text-black eink-dark:bg-black eink-dark:text-white"
    >
      <a
        href="#main-content"
 className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2.5 focus:rounded-xl focus:bg-[var(--vade-accent)] focus:text-[var(--vade-on-accent)] focus:text-sm focus:font-semibold focus:shadow-lg"
      >
        Skip to main content
      </a>

      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {relink.importingStatus || indexing.indexingProgressLabel || libraryStatusMessage || ''}
      </div>

      <WorkspaceFilePickers relink={relink} onImportStart={() => setActiveTab('library')} />

      {!workspace.loading && !workspace.loadError && workspace.notesLoaded && <RecoveryReview books={workspace.books} notes={workspace.studyNotes}
        onBook={(book) => workspace.setBooks((prev) => prev.map((b) => b.id === book.id ? book : b))}
        onNote={(note) => workspace.setStudyNotes((prev) => [note,...prev])}/>}
      {workspace.loadError ? (
        <main id="main-content" className="flex-1 pt-safe flex items-center justify-center p-6">
          <div role="alert" className="max-w-md space-y-4">
            <h1 className="text-xl font-semibold">Couldn’t open the offline library</h1>
            <p>{workspace.loadError}</p>
            <p>Close other Vade tabs and check available storage. Clearing app data can erase your library.</p>
            <button type="button" className="rounded-xl border px-4 py-3" onClick={workspace.retryLoad}>
              Retry opening library
            </button>
          </div>
        </main>
      ) : workspace.loading ? (
        <main id="main-content" tabIndex={-1} className="flex-1 pt-safe touch-manipulation focus:outline-hidden">
          <WorkspaceBootstrapSkeleton />
        </main>
      ) : workspace.needsFirstRunSetup ? (
        <ScopedErrorBoundary
          scopeLabel="Workspace Setup"
          fullScreen
          resetKey="first-run-setup"
          exitLabel="Enter Workspace"
          onExit={() => handleCompleteFirstRunSetup('today')}
        >
          <Suspense fallback={<WorkspaceBootstrapSkeleton />}>
            <FirstRunSetupView
              displayTheme={workspace.displayTheme}
              onChangeDisplayTheme={workspace.handleChangeDisplayTheme}
              md3ColorPreset={workspace.md3ColorPreset}
              onChangeMd3ColorPreset={workspace.handleChangeMd3ColorPreset}
              nativeDynamicPalette={workspace.nativeDynamicPalette}
              isMobileOrTablet={workspace.isMobileOrTablet}
              books={workspace.books}
              annotations={workspace.allAnnotations}
              cards={workspace.cards}
              missingPdfBookIds={workspace.missingPdfBookIds}
              indexedCountsByBook={workspace.indexedCountsByBook}
              storageInfo={workspace.storageInfo}
              savedTextbookFolderName={relink.savedTextbookFolder?.folderName ?? null}
              autoBackupSettings={workspace.autoBackupSettings}
              importingStatus={relink.importingStatus}
              onGrantPersistentStorage={workspace.grantPersistentStorage}
              onGrantAndScanTextbookFolder={relink.handleGrantAndScanTextbookFolder}
              onImportFolderCandidates={relink.handleImportFolderCandidates}
              onImportIndividualFiles={handleSetupImportFiles}
              onNativeImportIndividual={handleSetupNativeImport}
              onAutoRelinkMissingPdfs={relink.handleAutoRelinkMissingPdfs}
              onRestoreBackup={handleRestoreBackupWithPrefs}
              onRestoreIndexBackup={relink.handleRestoreIndexBackup}
              onPickAutoBackupFolder={relink.handlePickAutoBackupFolder}
              onChangeAutoBackupSettings={workspace.handleChangeAutoBackupSettings}
              onCompleteSetup={handleCompleteFirstRunSetup}
            />
          </Suspense>
        </ScopedErrorBoundary>
      ) : (
        <div className="contents" inert={Boolean(workspace.activeReaderBook && workspace.readerState)}>
          <header
            className={`${
              activeTab === 'notebook' && notebookMobileFullScreen ? 'hidden lg:block ' : ''
            }vade-md3-topbar sticky top-0 z-30 pt-safe bg-[var(--vade-surface-bar)] eink:bg-white eink-dark:bg-black backdrop-blur-md rounded-b-2xl border-b border-[var(--vade-border-subtle)] eink:border-b-[1.5px] eink:border-black eink-dark:border-b-[1.5px] eink-dark:border-white overflow-hidden`}
          >
            <div className="mx-auto min-h-[56px] md:min-h-[60px] py-1.5 max-w-6xl px-3.5 sm:px-6 lg:px-8 flex items-center justify-between gap-2.5 sm:gap-6">
              <button
                type="button"
                onClick={() => setActiveTab('today')}
                className="flex items-center gap-2.5 min-h-[44px] text-left min-w-0 group rounded-xl px-1 -ml-1"
              >
                <img
                  src={getAppIconSrc(workspace.displayTheme)}
                  alt=""
                  aria-hidden="true"
                  data-testid="app-brand-icon"
                  className="w-8 h-8 md:w-9 md:h-9 rounded-xl shrink-0 object-cover shadow-xs ring-1 ring-black/10 dark:ring-white/15 eink:ring-0 eink:border-[1.5px] eink:border-black eink-dark:ring-0 eink-dark:border-[1.5px] eink-dark:border-white eink-monochrome-media"
                />
                <span className="font-display text-lg md:text-xl font-semibold tracking-tight text-[var(--vade-ink)] eink:text-black eink-dark:text-white leading-none">
                  Vade
                </span>
              </button>

              <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-2 text-sm font-medium">
                {(
                  [
                    { id: 'today', label: 'Explore' },
                    { id: 'library', label: 'Library' },
                    { id: 'notebook', label: 'Notebook' },
                    { id: 'review', label: `Review (${workspace.dueCards.length})` },
                  ] as const
                ).map((item) => {
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`min-h-[40px] px-4 py-2 rounded-xl border transition-colors whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'vade-md3-tab-active border-[var(--vade-accent-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-accent-soft)] eink:bg-black eink-dark:bg-white text-[var(--vade-accent-text)] dark:text-white eink:text-white eink-dark:text-black font-semibold'
                          : 'border-transparent text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 hover:bg-slate-100/80 dark:hover:bg-[#192029] hover:text-slate-900 dark:hover:text-slate-100'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </nav>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setGlobalSearchOpen(true)}
                  aria-label="Global search"
                  title="Search textbooks, highlights & flashcards (Ctrl+K)"
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] p-2.5 sm:px-4 sm:py-2 rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1A2129] text-xs font-medium transition-colors shrink-0"
                >
                  <Search className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="hidden sm:inline">Search</span>
                </button>
                <button
                  type="button"
                  data-testid="preferences-drawer-trigger"
                  onClick={() => setPrefsOpen(true)}
                  aria-label="Display and settings"
                  title="Display themes, ergonomics & backups"
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] p-2.5 sm:px-4 sm:py-2 rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1A2129] text-xs font-medium transition-colors shrink-0"
                >
                  <SlidersHorizontal
                    className="w-4 h-4 shrink-0 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white"
                    aria-hidden="true"
                  />
                  <span className="hidden sm:inline">Display</span>
                </button>
              </div>
            </div>
          </header>

          {!isOnline && (
            <div className="mx-3 sm:mx-6 mt-2 rounded-2xl border border-slate-700/60 dark:border-[#252E38] bg-slate-800 dark:bg-[#1B232C] eink:bg-white eink:text-black eink:border-[1.5px] eink:border-black eink-dark:bg-black eink-dark:text-white eink-dark:border-[1.5px] eink-dark:border-white text-slate-100 px-4 py-1.5 text-center text-xs flex items-center justify-center gap-2">
              <WifiOff className="w-3.5 h-3.5 text-[var(--vade-pacer-night-accent,#66BFAF)] eink:text-black eink-dark:text-white shrink-0" aria-hidden="true" />
              <span className="break-words">
                Offline Mode — All textbooks, highlights, and flashcards remain available locally.
              </span>
            </div>
          )}

          <main id="main-content" tabIndex={-1} className="flex-1 touch-manipulation focus:outline-hidden">
            {activeTab === 'today' && plansOpen &&
              <StudyPlans books={workspace.books} cards={workspace.cards} open={plansOpen}
                setOpen={setPlansOpen} onRead={workspace.handleOpenBook}/>}
            {!hideBottomChrome && options.shortcut !== 'off' && !plansOpen && (
              <button className="vade-btn-primary fixed z-30 rounded-full shadow-lg"
                style={{ [options.side]: '1rem', bottom: 'calc(5.5rem + env(safe-area-inset-bottom))' }}
                onClick={runShortcut} aria-label={shortcuts[options.shortcut]} title={shortcuts[options.shortcut]}>
                <Zap size={20} aria-hidden="true"/>
              </button>
            )}
            <div key={activeTab} className="vade-view-enter">
              {activeTab === 'today' ? (
                <ScopedErrorBoundary scopeLabel="Explore" resetKey={activeTab}>
                  <Suspense fallback={<TabPanelSkeleton label="Loading explore…" />}>
                    <ExploreView
                      onPlans={() => setPlansOpen(true)}
                      books={workspace.books}
                      dueCards={workspace.dueCards}
                      allCards={workspace.cards}
                      allAnnotations={workspace.allAnnotations}
                      studyNotes={workspace.studyNotes}
                      loadNotes={workspace.notesLoaded ? undefined : workspace.ensureNotesLoaded}
                      indexedPagesByBook={indexing.indexedPagesByBook}
                      onOpenBook={workspace.handleOpenBook}
                      onOpenStudyNote={handleOpenStudyNote}
                      onOpenReview={handleOpenReviewTab}
                      onOpenLibrary={handleOpenLibraryTab}
                      onImportPdf={handleTriggerImport}
                      onOpenSetup={workspace.reopenFirstRunSetup}
                      onRequestLoadIndexedPages={handleRequestLoadIndexedPages}
                      onToggleTopicComplete={handleToggleTopicComplete}
                      onMarkTopicUnread={workspace.markTopicUnreadCore}
                    />
                  </Suspense>
                </ScopedErrorBoundary>
              ) : activeTab === 'library' ? (
                <ScopedErrorBoundary
                  scopeLabel="Library"
                  resetKey={activeTab}
                  exitLabel="Back to Explore"
                  onExit={handleOpenExploreTab}
                >
                  <Suspense fallback={<TabPanelSkeleton label="Loading library…" />}>
                    <LibraryView
                      books={workspace.books}
                      importingStatus={relink.importingStatus}
                      storageInfo={workspace.storageInfo}
                      libraryStatusMessage={libraryStatusMessage}
                      missingPdfBookIds={workspace.missingPdfBookIds}
                      savedTextbookFolderName={relink.savedTextbookFolder?.folderName ?? null}
                      indexedCountsByBook={workspace.indexedCountsByBook}
                      indexingBookId={indexing.indexingBookId}
                      indexingProgressLabel={indexing.indexingProgressLabel}
                      onEditBookInfo={handleEditBookInfo}
                      onOpenTocEditor={handleOpenTocEditor}
                      onOpenBookAbbreviations={handleOpenBookAbbreviations}
                      onRelinkPdf={handleRelinkPdf}
                      onAutoRelinkMissingPdfs={handleAutoRelinkMissingPdfs}
                      onIndexBookOffline={handleIndexBookOffline}
                      onIndexRemainingBooks={indexing.handleIndexRemainingBooksOffline}
                      onCancelIndexing={indexing.handleCancelIndexing}
                      onImportFiles={handleImportFiles}
                      onNativeImport={handleNativeImportForLibrary}
                      onOpenBook={workspace.handleOpenBook}
                      onUpdateBook={workspace.handleUpdateBook}
                      onDeleteBook={relink.handleDeleteBook}
                      onOpenBackup={handleOpenBackupSync}
                      onOpenSetup={workspace.reopenFirstRunSetup}
                    />
                  </Suspense>
                </ScopedErrorBoundary>
              ) : activeTab === 'notebook' ? (
                <ScopedErrorBoundary
                  scopeLabel="Notebook"
                  resetKey={activeTab}
                  exitLabel="Back to Explore"
                  onExit={handleOpenExploreTab}
                >
                  {!workspace.notesLoaded ? (
                    <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
                      {workspace.notesLoadError ? (
                        <div role="alert" className="max-w-sm space-y-3">
                          <p className="text-sm font-medium text-[var(--vade-ink)]">
                            Couldn’t load your study notes
                          </p>
                          <p className="text-xs text-[var(--vade-ink-muted)]">
                            {workspace.notesLoadError}
                          </p>
                          <button
                            type="button"
                            className="vade-btn-secondary !min-h-[36px] !px-4 text-xs"
                            onClick={workspace.retryLoadNotes}
                          >
                            Retry loading notes
                          </button>
                        </div>
                      ) : (
                        <TabPanelSkeleton label="Loading clinical notebook…" />
                      )}
                    </div>
                  ) : (
                  <Suspense fallback={<TabPanelSkeleton label="Loading clinical notebook…" />}>
                    <NotebookView
                      books={workspace.books}
                      cards={workspace.cards}
                      annotations={workspace.allAnnotations}
                      studyNotebooks={workspace.studyNotebooks}
                      studyNoteFolders={workspace.studyNoteFolders}
                      studyNotes={workspace.studyNotes}
                      noteMediaMeta={workspace.noteMediaMeta}
                      displayTheme={workspace.displayTheme}
                      readerHandedness={workspace.readerHandedness}
                      speechPreferences={workspace.speechPreferences}
                      onUpdateSpeechPreferences={workspace.handleChangeSpeechPreferences}
                      onNoteSpeechDockActiveChange={setNotebookSpeechDockActive}
                      externalActiveNoteId={externalActiveNoteId}
                      onClearExternalActiveNoteId={handleClearExternalActiveNoteId}
                      onMobileFullScreenChange={setNotebookMobileFullScreen}
                      onSaveStudyNotebook={workspace.handleSaveStudyNotebook}
                      onDeleteStudyNotebook={workspace.handleDeleteStudyNotebook}
                      onSaveStudyNoteFolder={workspace.handleSaveStudyNoteFolder}
                      onDeleteStudyNoteFolder={workspace.handleDeleteStudyNoteFolder}
                      onSaveStudyNoteImmediate={workspace.handleSaveStudyNoteImmediate}
                      onScheduleStudyNoteAutosave={workspace.handleScheduleStudyNoteAutosave}
                      onDeleteStudyNote={workspace.handleDeleteStudyNote}
                      onSaveNoteMediaAsset={workspace.handleSaveNoteMediaAsset}
                      onImportMediaPdfToLibrary={handleImportMediaPdfToLibrary}
                      onOpenOrCreateDailyStudyNote={workspace.handleOpenOrCreateDailyStudyNote}
                      onImportStudyVault={workspace.handleImportStudyVaultBatch}
                      onCreateFlashcardFromNote={setSmartClozeSeed}
                      onSendEntryToStudyNote={handleSendEntryToStudyNote}
                      onOpenLocation={(bookId, pageNumber, topicId) => {
                        setReturnToNotebookLabel('Notebook');
                        workspace.handleOpenBook(bookId, pageNumber, topicId);
                      }}
                      onCreateCardFromEntry={workspace.handleCreateCardFromNotebookEntry}
                      onOpenSmartClozeFromEntry={handleOpenSmartClozeFromEntry}
                      onDeleteAnnotation={workspace.handleDeleteAnnotation}
                      onNotify={handleNotify}
                    />
                  </Suspense>
                  )}
                </ScopedErrorBoundary>
              ) : (
                <ScopedErrorBoundary
                  scopeLabel="Spaced Recall"
                  resetKey={activeTab}
                  exitLabel="Back to Explore"
                  onExit={handleOpenExploreTab}
                >
                  <Suspense fallback={<TabPanelSkeleton label="Loading review deck…" />}>
                    <ReviewView
                      cards={workspace.cards}
                      books={workspace.books}
                      nowMs={workspace.reviewClockNow}
                      canUndoGrade={workspace.canUndoGrade}
                      lastGradedRating={workspace.lastGradedRating}
                      onUndoGrade={workspace.handleUndoLastGrade}
                      onNotify={handleNotify}
                      speechPreferences={workspace.speechPreferences}
                      shortcutsDisabled={
                        Boolean(workspace.activeReaderBook) ||
                        globalSearchOpen ||
                        backupModalOpen ||
                        Boolean(resolvedClozeSeed) ||
                        Boolean(sendToNotePayload) ||
                        Boolean(relink.deletingBookId) ||
                        Boolean(relink.activeMetadataModalBook) ||
                        Boolean(abbreviationsBookId) ||
                        Boolean(tocEditorBookId) ||
                        prefsOpen ||
                        Boolean(jobAlert)
                      }
                      onGradeCard={workspace.handleGradeCard}
                      onUpdateCard={workspace.handleUpdateCard}
                      onDeleteCard={workspace.handleDeleteCard}
                      onJumpToSource={handleReviewJumpToSource}
                      onAddManualCard={workspace.handleAddManualCard}
                      onImportCards={workspace.handleAddCards}
                      onOpenSmartCloze={handleOpenSmartClozeManual}
                    />
                  </Suspense>
                </ScopedErrorBoundary>
              )}
            </div>
          </main>

          {!workspace.activeReaderBook && !(activeTab === 'notebook' && notebookMobileFullScreen) && (
            <nav
              aria-label="Mobile navigation"
              className="vade-md3-bottomnav md:hidden fixed bottom-0 left-0 right-0 z-30 rounded-t-2xl bg-[var(--vade-surface-bar)] eink:bg-white eink-dark:bg-black backdrop-blur-md border-t border-x border-[var(--vade-border-subtle)] eink:border-t-[1.5px] eink:border-x-[1.5px] eink:border-black eink-dark:border-t-[1.5px] eink-dark:border-x-[1.5px] eink-dark:border-white pb-safe overflow-hidden"
            >
              <div className="grid grid-cols-4 gap-1 px-1.5 py-1 h-[60px]">
                <button
                  type="button"
                  onClick={() => setActiveTab('today')}
                  aria-current={activeTab === 'today' ? 'page' : undefined}
                  className={`vade-md3-nav-btn min-w-0 rounded-2xl flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                    activeTab === 'today'
                      ? 'bg-[var(--vade-accent-soft)] eink:bg-black eink-dark:bg-white text-[var(--vade-accent-muted)] eink:text-white eink-dark:text-black font-semibold'
                      : 'text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-400'
                  }`}
                >
                  <span className="vade-nav-pill">
                    <Compass className="w-5 h-5 shrink-0" aria-hidden="true" />
                  </span>
                  <span className="truncate max-w-full px-1">Explore</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('library')}
                  aria-current={activeTab === 'library' ? 'page' : undefined}
                  className={`vade-md3-nav-btn min-w-0 rounded-2xl flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                    activeTab === 'library'
                      ? 'bg-[var(--vade-accent-soft)] eink:bg-black eink-dark:bg-white text-[var(--vade-accent-muted)] eink:text-white eink-dark:text-black font-semibold'
                      : 'text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-400'
                  }`}
                >
                  <span className="vade-nav-pill">
                    <Library className="w-5 h-5 shrink-0" aria-hidden="true" />
                  </span>
                  <span className="truncate max-w-full px-1">Library</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('notebook')}
                  aria-current={activeTab === 'notebook' ? 'page' : undefined}
                  className={`vade-md3-nav-btn min-w-0 rounded-2xl flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                    activeTab === 'notebook'
                      ? 'bg-[var(--vade-accent-soft)] eink:bg-black eink-dark:bg-white text-[var(--vade-accent-muted)] eink:text-white eink-dark:text-black font-semibold'
                      : 'text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-400'
                  }`}
                >
                  <span className="vade-nav-pill">
                    <NotebookPen className="w-5 h-5 shrink-0" aria-hidden="true" />
                  </span>
                  <span className="truncate max-w-full px-1">Notebook</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('review')}
                  aria-current={activeTab === 'review' ? 'page' : undefined}
                  className={`vade-md3-nav-btn min-w-0 rounded-2xl flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                    activeTab === 'review'
                      ? 'bg-[var(--vade-accent-soft)] eink:bg-black eink-dark:bg-white text-[var(--vade-accent-muted)] eink:text-white eink-dark:text-black font-semibold'
                      : 'text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-400'
                  }`}
                >
                  <span className="vade-nav-pill">
                    <Layers className="w-5 h-5 shrink-0" aria-hidden="true" />
                  </span>
                  <span className="truncate max-w-full px-1">
                    Review ({workspace.dueCards.length})
                  </span>
                </button>
              </div>
            </nav>
          )}
        </div>
      )}

      {workspace.activeReaderBook && workspace.readerState && (
        <ScopedErrorBoundary
          scopeLabel="PDF Reader"
          fullScreen
          resetKey={`${workspace.activeReaderBook.id}-${relink.relinkNonce}`}
          fallbackTitle="The PDF reader paused unexpectedly"
          fallbackDescription="Your highlights, reading progress, and flashcards are saved safely offline. Retry loading the reader or return to your library."
          exitLabel="Return to Library"
          onRetry={handleRetryActiveReader}
          onExit={workspace.handleCloseReader}
        >
          <Suspense fallback={<ReaderViewportSkeleton />}>
            <PdfReaderView
              onOpenSettings={()=>setPrefsOpen(true)}
              key={`${workspace.activeReaderBook.id}:${relink.relinkNonce}`}
              book={workspace.activeReaderBook}
              initialPage={workspace.readerState.pageNumber}
              initialReflowMode={workspace.readerState.initialReflowMode}
              initialScrollTop={workspace.readerState.initialScrollTop}
              initialZoom={workspace.readerState.initialZoom}
              activeTopicId={workspace.readerState.topicId}
              targetYFraction={workspace.readerState.targetYFraction}
              targetPassageLabel={workspace.readerState.targetPassageLabel}
              annotations={workspace.readerAnnotations}
              topicCards={workspace.activeTopicCards}
              allBooks={workspace.books}
              allAnnotations={workspace.allAnnotations}
              allCards={workspace.cards}
              loadNotes={workspace.notesLoaded ? undefined : workspace.ensureNotesLoaded}
              noteLinkStatus={workspace.notesLoaded ? 'ready' : 'deferred'}
              indexedPagesByBook={indexing.indexedPagesByBook}
              openTabs={workspace.openReaderTabs}
              crossBookReturnEntry={crossBookReturnEntry}
              returnToNotebookLabel={returnToNotebookLabel}
              onReturnToNotebook={() => {
                setReturnToNotebookLabel(null);
                workspace.handleCloseReader();
                setActiveTab('notebook');
              }}
              displayTheme={workspace.displayTheme}
              readerHandedness={workspace.readerHandedness}
              speechPreferences={workspace.speechPreferences}
              onChangeSpeechPreferences={workspace.handleChangeSpeechPreferences}
              onChangeDisplayTheme={workspace.handleChangeDisplayTheme}
              onBack={() => {
                setReturnToNotebookLabel(null);
                workspace.handleCloseReader();
              }}
              onSwitchTab={workspace.handleSwitchReaderTab}
              onAddTab={workspace.handleAddReaderTab}
              onCloseTab={workspace.handleCloseReaderTab}
              onPageChange={workspace.handleReaderPageChange}
              onAddAnnotation={workspace.handleAddAnnotation}
              onUpdateAnnotation={workspace.handleUpdateAnnotation}
              onDeleteAnnotation={workspace.handleDeleteAnnotation}
              onMarkAnnotationsSynced={workspace.handleMarkAnnotationsSynced}
              onUpdateBook={workspace.handleUpdateBook}
              onRelinkPdf={handleRelinkPdf}
              onAddCard={workspace.handleAddCard}
              onAddCards={workspace.handleAddCards}
              onCompleteTopic={handleCompleteTopic}
              onToggleTopicComplete={handleToggleTopicComplete}
              onMarkTopicUnread={workspace.markTopicUnreadCore}
              onExcludeTopic={workspace.handleExcludeTopic}
              onOpenGlobalSearch={handleOpenGlobalSearch}
              onCrossBookJump={workspace.handleCrossBookJump}
              onReturnToOriginBook={workspace.handleReturnToOriginBook}
              onRequestLoadIndexedPages={handleRequestLoadIndexedPages}
              onOpenIndexSettings={handleOpenIndexSettingsFromReader}
              onOpenBookAbbreviations={handleOpenBookAbbreviations}
              onGetPdfSource={workspace.getBookPdfSource}
              onPassivePageIndexed={workspace.handlePassivePageIndexed}
              onJobError={handleReaderJobError}
              onSendToStudyNote={setSendToNotePayload}
              onSaveNoteMediaAsset={workspace.handleSaveNoteMediaAsset}
              studyNotes={workspace.studyNotes}
              studyNotebooks={workspace.studyNotebooks}
              studyNoteFolders={workspace.studyNoteFolders}
              noteMediaMeta={workspace.noteMediaMeta}
              onSaveStudyNoteImmediate={workspace.handleSaveStudyNoteImmediate}
              onScheduleStudyNoteAutosave={workspace.handleScheduleStudyNoteAutosave}
              onOpenOrCreateDailyStudyNote={workspace.handleOpenOrCreateDailyStudyNote}
              onOpenStudyNote={handleOpenStudyNote}
            />
          </Suspense>
        </ScopedErrorBoundary>
      )}

      {globalSearchOpen && (
        <ScopedErrorBoundary
          scopeLabel="Global Search"
          resetKey={globalSearchOpen ? 'open' : 'closed'}
          exitLabel="Close Search"
          onExit={handleCloseGlobalSearch}
        >
          <Suspense fallback={<TabPanelSkeleton label="Loading search…" />}>
            <GlobalSearchModal
              open={globalSearchOpen}
              books={workspace.books}
              annotations={workspace.allAnnotations}
              cards={workspace.cards}
              studyNotes={workspace.studyNotes}
              notesLoaded={workspace.notesLoaded}
              studyNotebooks={workspace.studyNotebooks}
              indexedCountsByBook={workspace.indexedCountsByBook}
              indexingActive={Boolean(indexing.indexingBookId)}
              indexingProgressLabel={indexing.indexingProgressLabel}
              onRequestIndexRemaining={indexing.handleIndexRemainingBooksOffline}
              getBookPdfSource={workspace.getBookPdfSource}
              onClose={handleCloseGlobalSearch}
              onOpenLocation={handleSearchOpenLocation}
              onOpenReview={handleSearchOpenReview}
              onOpenStudyNote={handleOpenStudyNote}
            />
          </Suspense>
        </ScopedErrorBoundary>
      )}

      {backupModalOpen && (
        <ScopedErrorBoundary
          scopeLabel="Backup & Diagnostics"
          resetKey={backupModalOpen ? 'open' : 'closed'}
          exitLabel="Close Backup"
          onExit={handleCloseBackupModal}
        >
          <Suspense fallback={<TabPanelSkeleton label="Loading backup…" />}>
            <BackupRestoreModal
              open={backupModalOpen}
              initialTab={backupInitialTab}
              books={workspace.books}
              annotations={workspace.allAnnotations}
              cards={workspace.cards}
              logs={workspace.logs}
              studyNotebooks={workspace.studyNotebooks}
              studyNoteFolders={workspace.studyNoteFolders}
              studyNotes={workspace.studyNotes}
              notesLoaded={workspace.notesLoaded}
              ensureNotesLoaded={workspace.ensureNotesLoaded}
              noteMediaMeta={workspace.noteMediaMeta}
              onClose={handleCloseBackupModal}
              onRestoreBackup={handleRestoreBackupWithPrefs}
              onRestoreIndexBackup={relink.handleRestoreIndexBackup}
              autoBackupSettings={workspace.autoBackupSettings}
              onChangeAutoBackupSettings={workspace.handleChangeAutoBackupSettings}
              onPickAutoBackupFolder={relink.handlePickAutoBackupFolder}
              onRunAutoBackupNow={relink.handleRunAutoBackupNow}
              storageHealth={workspace.storageHealth}
              savedTextbookFolderName={relink.savedTextbookFolder?.folderName ?? null}
              indexingBusy={Boolean(indexing.indexingBookId)}
              indexingStatusLabel={indexing.indexingProgressLabel}
              vaultIndexing={indexing.vaultIndexing}
              onRefreshStorageHealth={workspace.refreshStorageDiagnostics}
              onPurgeOrphanedImages={workspace.handlePurgeOrphanedImages}
              onIndexAllBooksOffline={handleIndexAllBooksOffline}
              onIndexSingleBook={handleIndexSingleBook}
              onIndexStudyVault={indexing.handleIndexStudyVaultOffline}
              onCancelIndexing={indexing.handleCancelIndexing}
              onClearSearchIndex={indexing.handleClearSearchIndex}
              onAutoRelinkMissingPdfs={relink.handleAutoRelinkMissingPdfs}
              onJumpToLibraryForRelink={handleJumpToLibraryForRelink}
            />
          </Suspense>
        </ScopedErrorBoundary>
      )}

      {Boolean(resolvedClozeSeed) && (
        <ScopedErrorBoundary
          scopeLabel="Flashcard Composer"
          resetKey={resolvedClozeSeed?.bookId ?? 'cloze'}
          exitLabel="Close Composer"
          onExit={handleCloseSmartCloze}
        >
          <Suspense fallback={<TabPanelSkeleton label="Loading composer…" />}>
            <SmartClozeComposerModal
              open={Boolean(resolvedClozeSeed)}
              seed={resolvedClozeSeed}
              existingCards={workspace.cards}
              onClose={handleCloseSmartCloze}
              onSaveCard={handleSaveSmartClozeCard}
            />
          </Suspense>
        </ScopedErrorBoundary>
      )}

      {sendToNotePayload && !workspace.notesLoaded && workspace.notesLoadError && (
        <div role="alert" className="fixed inset-x-0 bottom-0 z-[200] bg-white p-4 text-black">
          Couldn’t load study notes. <button onClick={workspace.retryLoadNotes}>Retry</button>
          <button onClick={handleCloseSendToNote}>Cancel</button>
        </div>
      )}
      {Boolean(sendToNotePayload) && workspace.notesLoaded && (
        <ScopedErrorBoundary
          scopeLabel="Send to Study Note"
          resetKey={`${sendToNotePayload?.bookId ?? ''}-${sendToNotePayload?.pageNumber ?? 0}`}
          exitLabel="Close"
          onExit={handleCloseSendToNote}
        >
          <Suspense fallback={<TabPanelSkeleton label="Loading note picker…" />}>
            <SendToStudyNoteModal
              open={Boolean(sendToNotePayload)}
              payload={sendToNotePayload}
              notes={workspace.studyNotes}
              notebooks={workspace.studyNotebooks}
              onClose={handleCloseSendToNote}
              onCommit={handleCommitSendToNote}
            />
          </Suspense>
        </ScopedErrorBoundary>
      )}

      {Boolean(relink.deletingBookImpact) && (
        <Suspense fallback={<TabPanelSkeleton />}>
          <DeleteBookModal
            impact={relink.deletingBookImpact}
            onClose={handleCloseDeleteModal}
            onConfirm={relink.handleConfirmDeleteBook}
          />
        </Suspense>
      )}

      {Boolean(relink.activeMetadataModalBook) && (
        <ScopedErrorBoundary
          scopeLabel="Book Metadata"
          resetKey={relink.activeMetadataModalBook?.id ?? 'meta'}
          exitLabel="Close Editor"
          onExit={relink.handleCloseMetadataModal}
        >
          <Suspense fallback={<TabPanelSkeleton />}>
            <BookMetadataModal
              open={Boolean(relink.activeMetadataModalBook)}
              mode={relink.activeMetadataModalMode}
              book={relink.activeMetadataModalBook}
              embeddedMetadata={relink.activeReviewItem?.embeddedMetadata}
              queuePosition={
                relink.activeReviewItem
                  ? {
                      current: relink.activeReviewItem.queueIndex,
                      total: relink.activeReviewItem.queueTotal,
                    }
                  : undefined
              }
              onClose={relink.handleCloseMetadataModal}
              onSkipRemaining={handleSkipRemainingMetadata}
              onSave={relink.handleSaveBookMetadata}
              onExportFixedPdf={relink.handleExportFixedMetadataPdf}
            />
          </Suspense>
        </ScopedErrorBoundary>
      )}

      {Boolean(abbreviationsBook) && (
        <ScopedErrorBoundary
          scopeLabel="Book TTS Abbreviations"
          resetKey={abbreviationsBook?.id ?? 'abbr'}
          exitLabel="Close Abbreviations"
          onExit={handleCloseBookAbbreviations}
        >
          <Suspense fallback={<TabPanelSkeleton />}>
            <BookAbbreviationsModal
              open={Boolean(abbreviationsBook)}
              book={abbreviationsBook}
              isMissingPdf={
                abbreviationsBook ? workspace.missingPdfBookIds.has(abbreviationsBook.id) : false
              }
              getBookPdfSource={workspace.getBookPdfSource}
              onUpdateBook={workspace.handleUpdateBook}
              onNotify={handleNotify}
              onPauseBackgroundIndexing={indexing.pauseAutoIndexing}
              onClose={handleCloseBookAbbreviations}
            />
          </Suspense>
        </ScopedErrorBoundary>
      )}

      {Boolean(tocEditorBook) && (
        <ScopedErrorBoundary
          scopeLabel="TOC Editor"
          resetKey={tocEditorBook?.id ?? 'toc-edit'}
          exitLabel="Close TOC Editor"
          onExit={handleCloseTocEditor}
        >
          <Suspense fallback={<TabPanelSkeleton />}>
            <TocEditorModal
              open={Boolean(tocEditorBook)}
              book={tocEditorBook}
              onGetPdfSource={workspace.getBookPdfSource}
              onApplyBook={workspace.handleUpdateBook}
              onNotify={handleNotify}
              onClose={handleCloseTocEditor}
            />
          </Suspense>
        </ScopedErrorBoundary>
      )}

      {prefsOpen && (
        <Suspense fallback={<TabPanelSkeleton />}>
          <WorkspacePreferencesDrawer
            books={workspace.books}
            health={workspace.storageHealth}
            lastBackup={workspace.autoBackupSettings.lastAutoBackupAt}
            activeBookId={workspace.activeReaderBook?.id}
            open={prefsOpen}
            onClose={handleClosePrefs}
            displayTheme={workspace.displayTheme}
            onChangeDisplayTheme={workspace.handleChangeDisplayTheme}
            einkSmoothMotion={workspace.einkSmoothMotion}
            onChangeEinkSmoothMotion={workspace.handleChangeEinkSmoothMotion}
            md3ColorPreset={workspace.md3ColorPreset}
            onChangeMd3ColorPreset={workspace.handleChangeMd3ColorPreset}
            nativeDynamicPalette={workspace.nativeDynamicPalette}
            isMobileOrTablet={workspace.isMobileOrTablet}
            uiTextScale={workspace.uiTextScale}
            onChangeUiTextScale={workspace.handleChangeUiTextScale}
            readerHandedness={workspace.readerHandedness}
            onChangeReaderHandedness={workspace.handleChangeReaderHandedness}
            speechPreferences={workspace.speechPreferences}
            onChangeSpeechPreferences={workspace.handleChangeSpeechPreferences}
            autoBackupDue={
              workspace.autoBackupDue || Boolean(workspace.autoBackupSettings.lastAutoBackupError)
            }
            onOpenBackup={handleOpenBackupSync}
            onOpenStorageHealth={handleOpenStorageHealth}
            onOpenSetup={workspace.reopenFirstRunSetup}
          />
        </Suspense>
      )}

      {!workspace.activeReaderBook && !workspace.needsFirstRunSetup && globalSpeech.active && (
        <div
          data-testid="global-speech-mini-player"
          role="region"
          aria-label="Read aloud playback controls"
          className={`${
            activeTab === 'notebook' && (notebookMobileFullScreen || notebookSpeechDockActive)
              ? 'hidden'
              : 'flex'
          } fixed right-3 left-3 md:left-auto md:max-w-sm z-40 px-3 py-1.5 rounded-2xl bg-[var(--vade-surface-bar)] eink:bg-white eink-dark:bg-black backdrop-blur-md border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white shadow-lg items-center justify-between gap-2 vade-popover-in ${
            hasAutoIndexBar
              ? 'bottom-[calc(132px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] md:bottom-[76px]'
              : 'bottom-[calc(68px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] md:bottom-4'
          }`}
        >
          <div className="min-w-0 flex items-center gap-2.5">
            <span
              className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                globalSpeech.status === 'playing'
                  ? 'bg-[var(--vade-accent)] eink:bg-black eink-dark:bg-white text-white eink-dark:text-black'
                  : 'bg-[var(--vade-surface-elevated)] eink:bg-neutral-200 eink-dark:bg-neutral-800 text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white'
              }`}
            >
              <Volume2 className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white truncate">
                {globalSpeech.title || 'Read Aloud'}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate">
                {globalSpeech.status === 'paused' ? 'Paused' : 'Speaking'}
                {globalSpeech.subtitle ? ` · ${globalSpeech.subtitle}` : ''}
                {globalSpeech.pageNumber ? (
                  <span className="font-mono-num"> · p. {globalSpeech.pageNumber}</span>
                ) : null}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              data-testid="global-speech-toggle-btn"
              aria-label={globalSpeech.status === 'paused' ? 'Resume speech' : 'Pause speech'}
              onClick={globalSpeech.togglePause}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900"
            >
              {globalSpeech.status === 'paused' ? (
                <Play className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Pause className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              data-testid="global-speech-stop-btn"
              aria-label="Stop read aloud"
              onClick={globalSpeech.stop}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 eink:text-black eink-dark:text-white"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {hasAutoIndexBar && (
        <div
          data-testid="quiet-auto-index-bar"
          role="status"
          aria-live="polite"
          className={`${
            activeTab === 'notebook' && notebookMobileFullScreen ? 'hidden lg:flex' : 'flex'
          } fixed bottom-[calc(68px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] md:bottom-4 right-3 left-3 md:left-auto md:max-w-sm z-40 px-3.5 py-2.5 rounded-2xl bg-[var(--vade-surface-bar)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white shadow-lg items-center justify-between gap-2.5`}
        >
          <div className="min-w-0 flex items-center gap-2">
            {!indexing.autoIndexPaused && (
              <span className="h-3 w-3 rounded-full border-2 border-[var(--vade-accent)] eink:border-black eink-dark:border-white border-t-transparent animate-spin shrink-0" />
            )}
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white truncate">
                {indexing.autoIndexPaused
                  ? `Indexing paused (${indexing.autoIndexQueue.length} queued)`
                  : 'Indexing textbooks for search'}
              </p>
              {indexing.autoIndexProgressLabel && !indexing.autoIndexPaused && (
                <p className="text-[10px] font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate">
                  {indexing.autoIndexProgressLabel}
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              aria-label={indexing.autoIndexPaused ? 'Resume auto-indexing' : 'Pause auto-indexing'}
              onClick={indexing.togglePauseAutoIndexing}
              className="min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] flex items-center justify-center rounded-xl border border-[var(--vade-border)] eink:border eink:border-black eink-dark:border eink-dark:border-white text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)]"
            >
              {indexing.autoIndexPaused ? (
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Pause className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              aria-label="Dismiss background indexing indicator"
              onClick={indexing.dismissAutoIndexBanner}
              className="min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 eink:text-black eink-dark:text-white"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      <AutosaveWarning />
      {!workspace.activeReaderBook && (
        <ToastRegion
          toasts={toasts}
          onDismiss={handleDismissToast}
          hasBottomNav={!hideBottomChrome}
          hasAutoIndexBar={
            !hideBottomChrome && (globalSpeech.active || hasAutoIndexBar)
          }
        />
      )}

      {Boolean(jobAlert) && (
        <Suspense fallback={null}>
          <JobAlertModal
            alert={jobAlert}
            onDismiss={handleDismissJobAlert}
            onRetry={jobAlert?.onRetry}
          />
        </Suspense>
      )}
    </div>
  );
}

function AutosaveWarning() {
  const failed = React.useSyncExternalStore(subscribeToAutosaves, hasUnsavedChangesAfterError);
  if (!failed) return null;
  return (
    <div role="alert" className="fixed z-[200] top-[max(1rem,env(safe-area-inset-top))] left-1/2 -translate-x-1/2 flex items-center gap-3 w-[95%] max-w-md rounded-xl bg-amber-100 text-amber-950 p-3 text-sm shadow-lg">
      <span>Changes haven’t been saved. Keep Vade open and check your available storage.</span>
      <button type="button" className="shrink-0 font-semibold underline p-2"
        onClick={() => void flushAutosaves().catch(() => {})}>Retry save</button>
    </div>
  );
}
