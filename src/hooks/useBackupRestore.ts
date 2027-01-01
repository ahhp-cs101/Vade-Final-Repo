import React, { useMemo, useRef, useState } from 'react';
import type {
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
  parseAndValidateVadeBackupInput,
  type RestoreMode,
  type VadeBackupPayload,
} from '../lib/backupRestore';
import { attachmentReport, previewRestore } from '../lib/restorePreview';
import { getAllDurableOcrCorrections, type DurableOcrCorrection } from '../lib/ocrCorrections';
import { isProtected, unlockBackup } from '../lib/protectedBackup';
import { type SyncMergeSummary } from '../lib/syncProvider';
import {
  isNativeAndroid,
  isUserCancelledSafError,
  pickBackupBytesViaNativeSaf,
} from '../lib/nativeSafBridge';

export interface RestoreBackupResult {
  studyRestoreFailed?: boolean;
  missingPdfCount: number;
  autoRelinkedCount: number;
  restoredIndexPagesCount?: number;
  restoredCorrectionsCount?: number;
}

interface BackupRestoreOptions {
  books: TextbookMeta[];
  annotations: PdfAnnotation[];
  cards: StudyCard[];
  logs: ReadingSessionLog[];
  studyNotes: StudyNote[];
  notesLoaded: boolean;
  ensureNotesLoaded?: () => Promise<StudyNote[]>;
  studyNoteFolders: StudyNoteFolder[];
  studyNotebooks: StudyNotebook[];
  noteMediaMeta: StudyNoteMediaMeta[];
  setErrorMsg: React.Dispatch<React.SetStateAction<string | null>>;
  setSuccessMsg: React.Dispatch<React.SetStateAction<string | null>>;
  setBusy: React.Dispatch<React.SetStateAction<boolean>>;
  setExportProgressLabel: React.Dispatch<React.SetStateAction<string | null>>;
  onRestoreBackup: (payload: VadeBackupPayload, mode: RestoreMode) => Promise<RestoreBackupResult>;
  setLastSyncSummary: React.Dispatch<React.SetStateAction<SyncMergeSummary | null>>;
  setLastSyncMergedPayload: React.Dispatch<React.SetStateAction<VadeBackupPayload | null>>;
}

export function useBackupRestore({
  books,
  annotations,
  cards,
  logs,
  studyNotes,
  notesLoaded,
  ensureNotesLoaded,
  studyNoteFolders,
  studyNotebooks,
  noteMediaMeta,
  setErrorMsg,
  setSuccessMsg,
  setBusy,
  setExportProgressLabel,
  onRestoreBackup,
  setLastSyncSummary,
  setLastSyncMergedPayload,
}: BackupRestoreOptions) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [unlock, setUnlock] = useState('');

  const [restorePreferences, setRestorePreferences] = useState(false);

  const [pendingPayload, setPendingPayload] = useState<VadeBackupPayload | null>(null);
  const [currentOcrCorrections, setCurrentOcrCorrections] = useState<DurableOcrCorrection[]>([]);
  const [pendingFileName, setPendingFileName] = useState('');
  const [restoreMode, setRestoreMode] = useState<RestoreMode>('merge');
  const [replaceConfirm, setReplaceConfirm] = useState(false);
  const preview = useMemo(
    () =>
      pendingPayload &&
      previewRestore(
        {
          books,
          annotations,
          cards,
          logs,
          studyNotes,
          studyNoteFolders,
          studyNotebooks,
          noteMediaMeta,
          ocrCorrections: currentOcrCorrections,
        },
        pendingPayload,
        restoreMode,
      ),
    [
      pendingPayload,
      restoreMode,
      books,
      annotations,
      cards,
      logs,
      studyNotes,
      studyNoteFolders,
      studyNotebooks,
      noteMediaMeta,
      currentOcrCorrections,
    ],
  );
  const attachments = useMemo(
    () => pendingPayload && attachmentReport(pendingPayload),
    [pendingPayload],
  );

  const handleLoadBackupInput = async (
    input: string | Uint8Array | ArrayBuffer,
    fileName: string,
  ) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const bytes =
        typeof input === 'string'
          ? undefined
          : input instanceof Uint8Array
            ? input
            : new Uint8Array(input);
      const payload = await parseAndValidateVadeBackupInput(
        bytes && isProtected(bytes) ? await unlockBackup(bytes, unlock) : input,
      );
      // Never show a removal count based on an unloaded local collection.
      if (!notesLoaded) {
        if (!ensureNotesLoaded) throw new Error('Load study notes before previewing a restore.');
        await ensureNotesLoaded();
      }
      const existingCorrections = await getAllDurableOcrCorrections();
      setUnlock('');
      setCurrentOcrCorrections(existingCorrections);
      setPendingPayload(payload);
      setRestorePreferences(false);
      setPendingFileName(fileName);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Invalid Vade backup file.');
      setCurrentOcrCorrections([]);
      setPendingPayload(null);
    }
  };

  const handlePickRestoreFile = async () => {
    if (isNativeAndroid()) {
      setBusy(true);
      setErrorMsg(null);
      setSuccessMsg(null);
      try {
        const picked = await pickBackupBytesViaNativeSaf((pct) =>
          setExportProgressLabel(`Reading backup (${pct}%)…`),
        );
        await handleLoadBackupInput(picked.bytes, picked.fileName);
      } catch (err) {
        if (!isUserCancelledSafError(err)) {
          setErrorMsg(err instanceof Error ? err.message : 'Could not open backup file.');
        }
      } finally {
        setBusy(false);
        setExportProgressLabel(null);
      }
      return;
    }
    fileInputRef.current?.click();
  };

  const handleConfirmRestore = async () => {
    if (!pendingPayload) return;
    setBusy(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const payload =
        !restorePreferences && pendingPayload.studyPreferences?.settings
          ? {
              ...pendingPayload,
              studyPreferences: { ...pendingPayload.studyPreferences, settings: undefined },
            }
          : pendingPayload;
      const res = await onRestoreBackup(payload, restoreMode);
      setLastSyncSummary(null);
      setLastSyncMergedPayload(null);
      const notes: string[] = [
        res.studyRestoreFailed
          ? 'Workspace restored, but study plans and annotation settings could not be saved. Free local storage and retry.'
          : 'Workspace restored cleanly.',
      ];
      if (res.restoredCorrectionsCount && res.restoredCorrectionsCount > 0) {
        notes.push(
          `Restored ${res.restoredCorrectionsCount} OCR fix${res.restoredCorrectionsCount === 1 ? '' : 'es'}.`,
        );
      }
      if (res.restoredIndexPagesCount && res.restoredIndexPagesCount > 0) {
        notes.push(
          `Restored ${res.restoredIndexPagesCount.toLocaleString()} indexed search page${res.restoredIndexPagesCount === 1 ? '' : 's'}.`,
        );
      }
      if (res.autoRelinkedCount > 0) {
        notes.push(`Auto-relinked ${res.autoRelinkedCount} PDF(s).`);
      }
      if (res.missingPdfCount > 0) {
        notes.push(`${res.missingPdfCount} textbook(s) need local PDF relinking.`);
      }
      setSuccessMsg(notes.join(' '));
      setCurrentOcrCorrections([]);
      setPendingPayload(null);
      setPendingFileName('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Restore failed.');
    } finally {
      setBusy(false);
    }
  };

  return {
    cancelRestore() {
      setCurrentOcrCorrections([]);
      setPendingPayload(null);
      setPendingFileName('');
      setReplaceConfirm(false);
    },
    setRestoreMode,
    setUnlock,
    setReplaceConfirm,
    setRestorePreferences,
    pendingPayload,
    fileInputRef,
    handleLoadBackupInput,
    unlock,
    handlePickRestoreFile,
    pendingFileName,
    attachments,
    restoreMode,
    restorePreferences,
    preview,
    replaceConfirm,
    handleConfirmRestore,
  };
}
