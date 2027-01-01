import { useCallback } from 'react';
import type { StudyNote, StudyNoteFolder, StudyNoteMediaMeta, StudyNotebook } from '../types/vade';
import { getSettings } from '../lib/settings';
import { recordSyncTombstone } from '../lib/syncTombstones';
import {
  deleteStudyNote,
  deleteStudyNotebook,
  deleteStudyNoteFoldersBatch,
  purgeOrphanedNoteMediaAssets,
  saveNoteMediaAsset,
  commitStudyVaultImport,
  saveStudyNote,
  saveStudyNoteFolder,
  saveStudyNoteFoldersBatch,
  saveStudyNotebook,
  saveStudyNotesBatch,
  scheduleCoalescedStudyNoteSave,
} from '../lib/vadeStorage';
import { ensureDailyStudyLogNote, getDescendantFolderIds } from '../lib/studyNotesVault';
import {
  classifyNoteMediaFile,
  collectReferencedNoteMediaIds,
  createNoteMediaId,
  sanitizeNoteMediaFileName,
} from '../lib/noteMedia';
import { evictNoteMediaUrl } from '../lib/noteMediaCache';
import type { ObsidianImportPlan } from '../lib/obsidianImporter';

interface NotebookPersistenceOptions {
  setStudyNotebooks: React.Dispatch<React.SetStateAction<StudyNotebook[]>>;
  studyNotebooksRef: React.RefObject<StudyNotebook[]>;
  setStudyNoteFolders: React.Dispatch<React.SetStateAction<StudyNoteFolder[]>>;
  studyNoteFoldersRef: React.RefObject<StudyNoteFolder[]>;
  setStudyNotes: React.Dispatch<React.SetStateAction<StudyNote[]>>;
  studyNotesRef: React.RefObject<StudyNote[]>;
  onNoteUpsert?: (note: StudyNote) => void;
  onNoteDelete?: (noteId: string) => void;
  setNoteMediaMeta: React.Dispatch<React.SetStateAction<StudyNoteMediaMeta[]>>;
  noteMediaMetaRef: React.RefObject<StudyNoteMediaMeta[]>;
}

export function useNotebookPersistence({
  setStudyNotebooks,
  studyNotebooksRef,
  setStudyNoteFolders,
  studyNoteFoldersRef,
  setStudyNotes,
  studyNotesRef,
  onNoteUpsert,
  onNoteDelete,
  setNoteMediaMeta,
  noteMediaMetaRef,
}: NotebookPersistenceOptions) {
  const handleSaveStudyNotebook = useCallback((notebook: StudyNotebook) => {
    setStudyNotebooks((prev) => {
      const idx = prev.findIndex((n) => n.id === notebook.id);
      const next =
        idx >= 0 ? prev.map((n) => (n.id === notebook.id ? notebook : n)) : [...prev, notebook];
      studyNotebooksRef.current = next;
      return next;
    });
    void saveStudyNotebook(notebook);
  }, []);

  const handleDeleteStudyNotebook = useCallback((notebookId: string) => {
    setStudyNotebooks((prev) => {
      const next = prev.filter((n) => n.id !== notebookId);
      studyNotebooksRef.current = next;
      return next;
    });
    recordSyncTombstone('notebook', notebookId);
    void deleteStudyNotebook(notebookId);

    const updatedFolders: StudyNoteFolder[] = [];
    setStudyNoteFolders((prev) => {
      const next = prev.map((f) => {
        if (f.notebookId !== notebookId) return f;
        const cleared = { ...f, notebookId: undefined, updatedAt: Date.now() };
        updatedFolders.push(cleared);
        return cleared;
      });
      studyNoteFoldersRef.current = next;
      return next;
    });
    if (updatedFolders.length > 0) {
      void saveStudyNoteFoldersBatch(updatedFolders);
    }

    const updatedNotes: StudyNote[] = [];
    setStudyNotes((prev) => {
      const next = prev.map((n) => {
        if (n.notebookId !== notebookId) return n;
        const cleared = { ...n, notebookId: undefined, updatedAt: Date.now() };
        updatedNotes.push(cleared);
        return cleared;
      });
      studyNotesRef.current = next;
      return next;
    });
    if (updatedNotes.length > 0) {
      updatedNotes.forEach((n) => onNoteUpsert?.(n));
      void saveStudyNotesBatch(updatedNotes);
    }
  }, [onNoteUpsert]);

  const handleSaveStudyNoteFolder = useCallback((folder: StudyNoteFolder) => {
    setStudyNoteFolders((prev) => {
      const idx = prev.findIndex((f) => f.id === folder.id);
      const next =
        idx >= 0 ? prev.map((f) => (f.id === folder.id ? folder : f)) : [...prev, folder];
      studyNoteFoldersRef.current = next;
      return next;
    });
    void saveStudyNoteFolder(folder);
  }, []);

  const handleDeleteStudyNoteFolder = useCallback((folderId: string) => {
    const idsToDelete = getDescendantFolderIds(folderId, studyNoteFoldersRef.current);
    setStudyNoteFolders((prev) => {
      const next = prev.filter((f) => !idsToDelete.has(f.id));
      studyNoteFoldersRef.current = next;
      return next;
    });
    for (const fid of idsToDelete) {
      recordSyncTombstone('folder', fid);
    }
    void deleteStudyNoteFoldersBatch(Array.from(idsToDelete));

    const updatedNotes: StudyNote[] = [];
    setStudyNotes((prev) => {
      const next = prev.map((n) => {
        if (!n.folderId || !idsToDelete.has(n.folderId)) return n;
        const cleared = { ...n, folderId: undefined, updatedAt: Date.now() };
        updatedNotes.push(cleared);
        return cleared;
      });
      studyNotesRef.current = next;
      return next;
    });
    if (updatedNotes.length > 0) {
      updatedNotes.forEach((n) => onNoteUpsert?.(n));
      void saveStudyNotesBatch(updatedNotes);
    }
  }, [onNoteUpsert]);

  const handleSaveStudyNoteImmediate = useCallback((note: StudyNote) => {
    onNoteUpsert?.(note);
    setStudyNotes((prev) => {
      const exists = prev.some((n) => n.id === note.id);
      const next = exists ? prev.map((n) => (n.id === note.id ? note : n)) : [note, ...prev];
      studyNotesRef.current = next;
      return next;
    });
    void saveStudyNote(note);
  }, [onNoteUpsert]);

  const handleScheduleStudyNoteAutosave = useCallback((note: StudyNote) => {
    onNoteUpsert?.(note);
    setStudyNotes((prev) => {
      const exists = prev.some((n) => n.id === note.id);
      const next = exists ? prev.map((n) => (n.id === note.id ? note : n)) : [note, ...prev];
      studyNotesRef.current = next;
      return next;
    });
    scheduleCoalescedStudyNoteSave(note, getSettings().values.autosave);
  }, [onNoteUpsert]);

  const handleSaveNoteMediaAsset = useCallback(
    async (
      blob: Blob,
      options?: {
        id?: string;
        fileName?: string;
        vaultPath?: string;
        mimeType?: string;
      },
    ): Promise<StudyNoteMediaMeta> => {
      const rawName =
        options?.fileName || (blob instanceof File ? blob.name : undefined) || 'attachment';
      const classified = classifyNoteMediaFile(rawName, options?.mimeType || blob.type);
      const kind = classified?.kind ?? 'image';
      const mimeType =
        classified?.mimeType || options?.mimeType || blob.type || 'application/octet-stream';
      const fileName = sanitizeNoteMediaFileName(rawName, kind, mimeType);
      const meta: StudyNoteMediaMeta = {
        id: options?.id || createNoteMediaId(),
        kind,
        fileName,
        ...(options?.vaultPath ? { vaultPath: options.vaultPath } : {}),
        mimeType,
        sizeBytes: blob.size,
        createdAt: Date.now(),
      };
      await saveNoteMediaAsset(meta, blob);
      evictNoteMediaUrl(meta.id);
      setNoteMediaMeta((prev) => {
        const filtered = prev.filter((m) => m.id !== meta.id);
        const next = [meta, ...filtered];
        noteMediaMetaRef.current = next;
        return next;
      });
      return meta;
    },
    [],
  );

  const handleDeleteStudyNote = useCallback((noteId: string) => {
    onNoteDelete?.(noteId);
    setStudyNotes((prev) => {
      const next = prev.filter((n) => n.id !== noteId);
      studyNotesRef.current = next;
      return next;
    });
    recordSyncTombstone('note', noteId);
    void deleteStudyNote(noteId).then(async () => {
      const keptIds = collectReferencedNoteMediaIds(
        studyNotesRef.current.filter((n) => n.id !== noteId),
        noteMediaMetaRef.current,
      );
      const { purgedCount } = await purgeOrphanedNoteMediaAssets(keptIds);
      if (purgedCount > 0) {
        for (const old of noteMediaMetaRef.current) {
          if (!keptIds.has(old.id)) evictNoteMediaUrl(old.id);
        }
        setNoteMediaMeta((prev) => {
          const next = prev.filter((m) => keptIds.has(m.id));
          noteMediaMetaRef.current = next;
          return next;
        });
      }
    });
  }, [onNoteDelete]);

  const handleOpenOrCreateDailyStudyNote = useCallback((): StudyNote => {
    const res = ensureDailyStudyLogNote({
      notes: studyNotesRef.current,
      notebooks: studyNotebooksRef.current,
    });
    if (res.createdNotebook) {
      const nb = res.createdNotebook;
      setStudyNotebooks((prev) => {
        const next = [...prev, nb];
        studyNotebooksRef.current = next;
        return next;
      });
      void saveStudyNotebook(nb);
    }
    if (res.createdNote) {
      const note = res.note;
      onNoteUpsert?.(note);
      setStudyNotes((prev) => {
        const next = [note, ...prev];
        studyNotesRef.current = next;
        return next;
      });
      void saveStudyNote(note);
    }
    return res.note;
  }, [onNoteUpsert]);

  const handleImportStudyVaultBatch = useCallback(async (plan: ObsidianImportPlan) => {
    await commitStudyVaultImport(plan);
    if (plan.mediaToSave && plan.mediaToSave.length > 0) {
      for (const item of plan.mediaToSave) {
        evictNoteMediaUrl(item.meta.id);
      }
      const incomingById = new Map(plan.mediaToSave.map((item) => [item.meta.id, item.meta]));
      setNoteMediaMeta((prev) => {
        const filtered = prev.filter((m) => !incomingById.has(m.id));
        const next = [...plan.mediaToSave!.map((item) => item.meta), ...filtered];
        noteMediaMetaRef.current = next;
        return next;
      });
    }

    if (plan.notebooksToCreate.length > 0) {
      setStudyNotebooks((prev) => {
        const next = [...prev, ...plan.notebooksToCreate];
        studyNotebooksRef.current = next;
        return next;
      });
    }

    if (plan.foldersToCreate.length > 0) {
      setStudyNoteFolders((prev) => {
        const next = [...prev, ...plan.foldersToCreate];
        studyNoteFoldersRef.current = next;
        return next;
      });
    }

    const updatedById = new Map(plan.notesToUpdate.map((n) => [n.id, n]));
    if (plan.notesToCreate.length || plan.notesToUpdate.length) {
      plan.notesToCreate.forEach((n) => onNoteUpsert?.(n));
      plan.notesToUpdate.forEach((n) => onNoteUpsert?.(n));
      setStudyNotes((prev) => {
        const replaced = prev.map((n) => updatedById.get(n.id) ?? n);
        const next = [...plan.notesToCreate, ...replaced].sort((a, b) => b.updatedAt - a.updatedAt);
        studyNotesRef.current = next;
        return next;
      });
    }
  }, [onNoteUpsert]);

  return {
    handleOpenOrCreateDailyStudyNote,
    handleSaveStudyNotebook,
    handleDeleteStudyNotebook,
    handleSaveStudyNoteFolder,
    handleDeleteStudyNoteFolder,
    handleSaveStudyNoteImmediate,
    handleScheduleStudyNoteAutosave,
    handleDeleteStudyNote,
    handleSaveNoteMediaAsset,
    handleImportStudyVaultBatch,
  };
}
