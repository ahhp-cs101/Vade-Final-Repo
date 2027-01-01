import type { ReaderSessionState, StorageQuotaInfo } from './useStudyWorkspace';
import { useCallback, useEffect, useState } from 'react';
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
import { requestPersistentStorage } from '../lib/vadeStorage';
import { readWorkspaceStartup } from '../lib/workspaceStartup';
import {
  loadFirstRunSetupCompleted,
  saveFirstRunSetupCompleted,
  shouldShowFirstRunSetup,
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
  const [loadAttempt, setLoadAttempt] = useState(0);
  const retryLoad = useCallback(() => {
    setLoadError(null);
    setLoadAttempt((attempt) => attempt + 1);
  }, []);
  const [needsFirstRunSetup, setNeedsFirstRunSetup] = useState(false);

  // Bootstrap offline IndexedDB library & evaluate first-run setup state
  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      try {
        const [workspace, storage] = await Promise.all([
          readWorkspaceStartup(),
          requestPersistentStorage(),
        ]);

        if (cancelled) return;
        setStorageInfo(storage);

        const setupCompletedFlag = loadFirstRunSetupCompleted();
        const hasExistingWorkspaceData =
          workspace.books.length > 0 ||
          workspace.cards.length > 0 ||
          workspace.annotations.length > 0 ||
          workspace.notes.length > 0;

        if (hasExistingWorkspaceData && !setupCompletedFlag) {
          saveFirstRunSetupCompleted(true);
        }

        const showSetup = shouldShowFirstRunSetup({
          existingBooksCount: workspace.books.length,
          existingCardsCount: workspace.cards.length,
          existingAnnotationsCount: workspace.annotations.length,
          setupCompletedFlag: setupCompletedFlag || hasExistingWorkspaceData,
        });

        setBooks(workspace.books);
        setAllAnnotations(workspace.annotations);
        setCards(workspace.cards);
        setLogs(workspace.logs);
        setStudyNotebooks(workspace.notebooks);
        setStudyNoteFolders(workspace.folders);
        setStudyNotes(workspace.notes);
        setNoteMediaMeta(workspace.mediaMeta);
        setNeedsFirstRunSetup(showSetup);
        setLoading(false);
      } catch (err) {
        // Leave loading true: startup jobs must never act on a false empty workspace.
        if (!cancelled)
          setLoadError(err instanceof Error ? err.message : 'Offline storage unavailable.');
      }
    }

    void bootstrap();
    return () => {
      cancelled = true;
    };
  }, [loadAttempt]);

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
    retryLoad,
    needsFirstRunSetup,
    completeFirstRunSetup,
    reopenFirstRunSetup,
    grantPersistentStorage,
  };
}
