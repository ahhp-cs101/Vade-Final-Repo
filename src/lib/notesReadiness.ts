import type { StudyNote } from '../types/vade';
import { shouldShowFirstRunSetup } from './firstRunSetup';

export type NotesLoadStatus = 'unloaded' | 'loading' | 'loaded' | 'error';

export interface NotesReadinessSnapshot {
  status: NotesLoadStatus;
  notes: StudyNote[];
  error: string | null;
}

export interface NotesCoordinator {
  getSnapshot: () => NotesReadinessSnapshot;
  load: () => Promise<StudyNote[]>;
  retry: () => Promise<StudyNote[]>;
  recordUpsert: (note: StudyNote) => void;
  recordDelete: (noteId: string) => void;
  replaceAll: (notes: StudyNote[]) => void;
}

/**
 * Pure guard: background vault indexing must never prune indexed notes
 * while the full `studyNotes` collection is still unloaded or failed.
 */
export function canSyncStudyVault(status: NotesLoadStatus): boolean {
  return status === 'loaded';
}

/**
 * Pure guard: backup / sync exports must never treat an unloaded collection
 * as an empty library.
 */
export function canExportStudyNotes(status: NotesLoadStatus): boolean {
  return status === 'loaded';
}

/**
 * First-run setup gate that accounts for note-only workspaces (no PDFs/cards/highlights yet).
 */
export function shouldShowFirstRunWithNotes(input: {
  existingBooksCount: number;
  existingCardsCount: number;
  existingAnnotationsCount: number;
  existingNotesCount: number;
  setupCompletedFlag: boolean;
}): boolean {
  const hasNotes = input.existingNotesCount > 0;
  return shouldShowFirstRunSetup({
    existingBooksCount: input.existingBooksCount,
    existingCardsCount: input.existingCardsCount,
    existingAnnotationsCount: input.existingAnnotationsCount,
    setupCompletedFlag: input.setupCompletedFlag || hasNotes,
  });
}

function sortNotesByUpdatedDesc(notes: StudyNote[]): StudyNote[] {
  return [...notes].sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0));
}

function mergePendingEdits(
  loaded: StudyNote[],
  pendingUpserts: Map<string, StudyNote>,
  pendingDeletes: Set<string>,
): StudyNote[] {
  const byId = new Map<string, StudyNote>();
  for (const note of loaded) {
    if (!pendingDeletes.has(note.id)) {
      byId.set(note.id, note);
    }
  }
  for (const [id, edited] of pendingUpserts.entries()) {
    if (pendingDeletes.has(id)) continue;
    const existing = byId.get(id);
    if (!existing || (edited.updatedAt ?? 0) >= (existing.updatedAt ?? 0)) {
      byId.set(id, edited);
    }
  }
  return sortNotesByUpdatedDesc(Array.from(byId.values()));
}

/**
 * Coordinates single-flight loading of `studyNotes`, tracks explicit readiness
 * (`unloaded` / `loading` / `loaded` / `error`), and preserves concurrent edits
 * and deletes made while a read is in flight.
 */
export function createNotesCoordinator(
  loadNotes: () => Promise<StudyNote[]>,
): NotesCoordinator {
  let status: NotesLoadStatus = 'unloaded';
  let notes: StudyNote[] = [];
  let error: string | null = null;
  let inFlight: Promise<StudyNote[]> | null = null;
  let generation = 0;

  const pendingUpserts = new Map<string, StudyNote>();
  const pendingDeletes = new Set<string>();

  const load = (): Promise<StudyNote[]> => {
    if (status === 'loaded') {
      return Promise.resolve(notes);
    }
    if (inFlight) {
      return inFlight;
    }

    const runGen = ++generation;
    status = 'loading';
    error = null;

    const promise = (async () => {
      try {
        const fetched = await loadNotes();
        if (runGen !== generation) {
          // Superseded by replaceAll() or a newer retry.
          return notes;
        }
        notes = mergePendingEdits(fetched, pendingUpserts, pendingDeletes);
        pendingUpserts.clear();
        pendingDeletes.clear();
        status = 'loaded';
        error = null;
        return notes;
      } catch (err) {
        if (runGen === generation) {
          status = 'error';
          error = err instanceof Error ? err.message : 'Failed to load study notes.';
        }
        throw err;
      } finally {
        if (runGen === generation) {
          inFlight = null;
        }
      }
    })();

    inFlight = promise;
    return promise;
  };

  const retry = (): Promise<StudyNote[]> => {
    if (status === 'error' || status === 'unloaded') {
      error = null;
    }
    return load();
  };

  const recordUpsert = (note: StudyNote): void => {
    if (status === 'loading') {
      pendingDeletes.delete(note.id);
      const prevPending = pendingUpserts.get(note.id);
      if (!prevPending || (note.updatedAt ?? 0) >= (prevPending.updatedAt ?? 0)) {
        pendingUpserts.set(note.id, note);
      }
    }
    const exists = notes.some((n) => n.id === note.id);
    notes = sortNotesByUpdatedDesc(
      exists ? notes.map((n) => (n.id === note.id ? note : n)) : [note, ...notes],
    );
  };

  const recordDelete = (noteId: string): void => {
    if (status === 'loading') {
      pendingUpserts.delete(noteId);
      pendingDeletes.add(noteId);
    }
    notes = notes.filter((n) => n.id !== noteId);
  };

  const replaceAll = (nextNotes: StudyNote[]): void => {
    generation++;
    inFlight = null;
    pendingUpserts.clear();
    pendingDeletes.clear();
    notes = sortNotesByUpdatedDesc(nextNotes);
    status = 'loaded';
    error = null;
  };

  return {
    getSnapshot: () => ({ status, notes, error }),
    load,
    retry,
    recordUpsert,
    recordDelete,
    replaceAll,
  };
}
