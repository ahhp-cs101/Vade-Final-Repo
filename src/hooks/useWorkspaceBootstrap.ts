import type { ReaderSessionState, StorageQuotaInfo } from './useStudyWorkspace';
import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  PdfAnnotation,
  ReadingSessionLog,
  StudyCard,
  StudyNote,
  StudyNoteFolder,
  StudyNoteMediaMeta,
  StudyNotebook,
  TextbookMeta,
} from '../types/vade';
import {
  getAllStudyNotes,
  hasAnyStudyNotes,
  requestPersistentStorage,
} from '../lib/vadeStorage';
import { readWorkspaceStartupCore } from '../lib/workspaceStartup';
import {
  createNotesCoordinator,
  shouldShowFirstRunWithNotes,
} from '../lib/notesReadiness';
import {
  loadFirstRunSetupCompleted,
  saveFirstRunSetupCompleted,
} from '../lib/firstRunSetup';

interface WorkspaceBootstrapOptions {
  setStorageInfo: React.Dispatch<React.SetStateAction<StorageQuotaInfo>>;
  setBooks: React.Dispatch<React.SetStateAction<TextbookMeta[]>>;
  setAllAnnotations: React.Dispatch<React.SetStateAction<PdfAnnotation[]>>;
  setCards: React.Dispatch<React.SetStateAction<StudyCard[]>>;
  setLogs: React.Dispatch<React.SetStateAction<ReadingSessionLog[]>>;
  setStudyNotebooks: React.Dispatch<React.SetStateAction<StudyNotebook[]>>;
  setStudyNoteFolders: React.Dispatch<React.SetStateAction<StudyNoteFolder[]>>;
  setStudyNotes: React.Dispatch<React.SetStateAction<StudyNote[]>>;
  setNoteMediaMeta: React.Dispatch<React.SetStateAction<StudyNoteMediaMeta[]>>;
  setReaderState: React.Dispatch<React.SetStateAction<ReaderSessionState | null>>;
}

export function useWorkspaceBootstrap({
  setStorageInfo,
  setBooks,
  setAllAnnotations,
  setCards,
  setLogs,
  setStudyNotebooks,
  setStudyNoteFolders,
  setStudyNotes,
  setNoteMediaMeta,
  setReaderState,
}: WorkspaceBootstrapOptions) {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [notesLoaded, setNotesLoaded] = useState(false);
  const [notesLoadError, setNotesLoadError] = useState<string | null>(null);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [needsFirstRunSetup, setNeedsFirstRunSetup] = useState(false);

  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const coordinatorRef = useRef(createNotesCoordinator(getAllStudyNotes));

  const syncNotesSnapshot = useCallback(() => {
    if (!mountedRef.current) return;
    const snap = coordinatorRef.current.getSnapshot();
    setStudyNotes(snap.notes);
    setNotesLoaded(snap.status === 'loaded');
    setNotesLoadError(snap.error);
  }, [setStudyNotes]);

  const ensureNotesLoaded = useCallback(async (): Promise<StudyNote[]> => {
    const coordinator = coordinatorRef.current;
    try {
      const notes = await coordinator.load();
      syncNotesSnapshot();
      return notes;
    } catch (err) {
      syncNotesSnapshot();
      throw err;
    }
  }, [syncNotesSnapshot]);

  const retryLoadNotes = useCallback(() => {
    setNotesLoadError(null);
    void coordinatorRef.current
      .retry()
      .then(() => syncNotesSnapshot())
      .catch(() => syncNotesSnapshot());
  }, [syncNotesSnapshot]);

  const recordNoteUpsert = useCallback((note: StudyNote) => {
    coordinatorRef.current.recordUpsert(note);
  }, []);

  const recordNoteDelete = useCallback((noteId: string) => {
    coordinatorRef.current.recordDelete(noteId);
  }, []);

  const replaceAllNotes = useCallback((notes: StudyNote[]) => {
    coordinatorRef.current.replaceAll(notes);
    if (mountedRef.current) {
      setNotesLoaded(true);
      setNotesLoadError(null);
    }
  }, []);

  const retryLoad = useCallback(() => {
    setLoadError(null);
    setNotesLoadError(null);
    coordinatorRef.current = createNotesCoordinator(getAllStudyNotes);
    setNotesLoaded(false);
    setLoadAttempt((attempt) => attempt + 1);
  }, []);

  // Bootstrap lightweight offline IndexedDB collections first so Library is interactive
  // immediately, then hydrate full studyNotes bodies behind the explicit notesLoaded state.
  useEffect(() => {
    let cancelled = false;
    let deferredTimer: number | null = null;
    let deferredRaf1: number | null = null;
    let deferredRaf2: number | null = null;

    async function bootstrap() {
      try {
        const [core, storage] = await Promise.all([
          readWorkspaceStartupCore(),
          requestPersistentStorage(),
        ]);

        if (cancelled) return;
        setStorageInfo(storage);

        const setupCompletedFlag = loadFirstRunSetupCompleted();
        const hasCoreData =
          core.books.length > 0 || core.cards.length > 0 || core.annotations.length > 0;
        // Stop at the first cursor record instead of reading full note bodies for setup detection.
        const hasNotes = !hasCoreData && !setupCompletedFlag ? await hasAnyStudyNotes() : false;
        if (cancelled) return;

        const hasExistingWorkspaceData = hasCoreData || hasNotes;
        if (hasExistingWorkspaceData && !setupCompletedFlag) {
          saveFirstRunSetupCompleted(true);
        }

        const showSetup = shouldShowFirstRunWithNotes({
          existingBooksCount: core.books.length,
          existingCardsCount: core.cards.length,
          existingAnnotationsCount: core.annotations.length,
          existingNotesCount: hasNotes ? 1 : 0,
          setupCompletedFlag: setupCompletedFlag || hasExistingWorkspaceData,
        });

        setBooks(core.books);
        setAllAnnotations(core.annotations);
        setCards(core.cards);
        setLogs(core.logs);
        setStudyNotebooks(core.notebooks);
        setStudyNoteFolders(core.folders);
        setNoteMediaMeta(core.mediaMeta);
        setNeedsFirstRunSetup(showSetup);
        setLoading(false);

        // Defer background studyNotes hydration until after Library renders and becomes interactive
        // so note-body reads never contend with initial frame rendering or startup peak heap.
        // Opening Notebook, Backup, or Sync invokes ensureNotesLoaded() immediately on demand.
        deferredRaf1 = window.requestAnimationFrame(() => {
          deferredRaf2 = window.requestAnimationFrame(() => {
            deferredTimer = window.setTimeout(() => {
              if (cancelled) return;
              void ensureNotesLoaded().catch(() => {
                // Kept explicit via notesLoaded === false and notesLoadError for retry UI.
              });
            }, 150);
          });
        });
      } catch (err) {
        // Leave loading true and notesLoaded false: startup jobs must never act on a false empty workspace.
        if (!cancelled) {
          const msg = err instanceof Error ? err.message : 'Offline storage unavailable.';
          setNotesLoaded(false);
          setNotesLoadError(msg);
          setLoadError(msg);
        }
      }
    }

    void bootstrap();
    return () => {
      cancelled = true;
      if (deferredRaf1 !== null) window.cancelAnimationFrame(deferredRaf1);
      if (deferredRaf2 !== null) window.cancelAnimationFrame(deferredRaf2);
      if (deferredTimer !== null) {
        window.clearTimeout(deferredTimer);
      }
    };
  }, [ensureNotesLoaded, loadAttempt]);

  const completeFirstRunSetup = useCallback(() => {
    saveFirstRunSetupCompleted(true);
    setNeedsFirstRunSetup(false);
  }, []);

  const reopenFirstRunSetup = useCallback(() => {
    setReaderState(null);
    setNeedsFirstRunSetup(true);
  }, []);

  const grantPersistentStorage = useCallback(async (): Promise<StorageQuotaInfo> => {
    const info = await requestPersistentStorage();
    setStorageInfo(info);
    return info;
  }, []);

  return {
    loading,
    loadError,
    notesLoaded,
    notesLoadError,
    retryLoad,
    retryLoadNotes,
    ensureNotesLoaded,
    recordNoteUpsert,
    recordNoteDelete,
    replaceAllNotes,
    needsFirstRunSetup,
    completeFirstRunSetup,
    reopenFirstRunSetup,
    grantPersistentStorage,
  };
}
