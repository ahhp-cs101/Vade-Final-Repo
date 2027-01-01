import type { RestoreMode } from './backupRestore';
import { enqueueOcrCorrections, type DurableOcrCorrection } from './ocrCorrections';
import { sharedPageTextLruCache, type IndexedPageTextEntry } from './searchIndexEngine';
import { STUDY_VAULT_SLOTS_META_ID } from './vaultSearchIndex';
import type { ObsidianImportPlan } from './obsidianImporter';
import { createAutosaveQueue, settleWrites } from './autosaveQueue';
import { journal } from './recoveryJournal';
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
  buildStorageHealthSummary,
  findOrphanedCardImageIds,
  type StorageHealthSummary,
} from './storageHygiene';
import { collectReferencedNoteMediaIds } from './noteMedia';
import {
  openDb, txPromise, writeTransaction, STORE_BLOBS, STORE_BOOKS, STORE_ANNOTATIONS,
  STORE_CARDS, STORE_LOGS, STORE_CARD_IMAGES, STORE_PAGE_TEXT, STORE_CONCEPT_FACTS, STORE_OCR_REVIEW,
  STORE_STUDY_NOTEBOOKS, STORE_STUDY_NOTE_FOLDERS, STORE_STUDY_NOTES, STORE_STUDY_NOTE_SUMMARIES,
  STORE_NOTE_MEDIA, STORE_NOTE_MEDIA_META, STORE_INDEX_META, buildStudyNoteSummary,
  type StudyNoteSummary,
} from './workspaceDb';
import { getBookIndexStatsByBook, getAllIndexedPageCountsByBook } from './pageIndexStorage';

export * from './pageIndexStorage';
export {
  VADE_DB_NAME, VADE_DB_VERSION, STORE_PAGE_TEXT, STORE_INVERTED_POSTINGS,
  STORE_INDEX_META, STORE_CONCEPT_FACTS, STORE_STUDY_NOTE_SUMMARIES,
  buildStudyNoteSummary, type StudyNoteSummary,
} from './workspaceDb';

/**
 * Requests persistent browser storage quota so Android Chrome / OnePlus
 * does not evict large imported medical textbooks under storage pressure.
 */
export async function requestPersistentStorage(): Promise<{
  persisted: boolean;
  usageBytes?: number;
  quotaBytes?: number;
}> {
  try {
    let persisted = false;
    if (navigator.storage?.persisted) {
      persisted = await navigator.storage.persisted();
      if (!persisted && navigator.storage.persist) {
        persisted = await navigator.storage.persist();
      }
    }
    const estimate = navigator.storage?.estimate ? await navigator.storage.estimate() : undefined;
    return {
      persisted,
      usageBytes: estimate?.usage,
      quotaBytes: estimate?.quota,
    };
  } catch {
    return { persisted: false };
  }
}

export async function savePdfBlob(bookId: string, blob: Blob): Promise<void> {
  await txPromise(STORE_BLOBS, 'readwrite', (store) => store.put(blob, bookId));
}

export async function getPdfBlob(bookId: string): Promise<Blob | undefined> {
  return txPromise<Blob | undefined>(STORE_BLOBS, 'readonly', (store) => store.get(bookId));
}

export async function deletePdfBlob(bookId: string): Promise<void> {
  await txPromise(STORE_BLOBS, 'readwrite', (store) => store.delete(bookId));
}

export async function getExistingPdfBlobBookIds(): Promise<Set<string>> {
  const keys = await txPromise<IDBValidKey[]>(STORE_BLOBS, 'readonly', (store) =>
    store.getAllKeys()
  );
  const out = new Set<string>();
  for (const key of keys) {
    if (typeof key === 'string') out.add(key);
  }
  return out;
}

export async function getAllBooks(): Promise<TextbookMeta[]> {
  const list = await txPromise<TextbookMeta[]>(STORE_BOOKS, 'readonly', (store) => store.getAll());
  return list.sort((a, b) => b.addedAt - a.addedAt);
}

// A failed import must never leave a detached PDF or a retried book without its PDF.
export async function saveImportedBook(book: TextbookMeta, pdf?: Blob) {
  const db = await openDb();
  await writeTransaction(db, [STORE_BOOKS, STORE_BLOBS], (tx) => {
    tx.objectStore(STORE_BOOKS).add(book);
    if (pdf) tx.objectStore(STORE_BLOBS).add(pdf, book.id);
  });
}

const bookSaves = createAutosaveQueue<TextbookMeta>(async (book) => {
  await txPromise(STORE_BOOKS, 'readwrite', (store) => store.put(book));
}, journal('book'));
const noteSaves = createAutosaveQueue<StudyNote>(async (note) => {
  const db = await openDb();
  await writeTransaction(db, [STORE_STUDY_NOTES, STORE_STUDY_NOTE_SUMMARIES], (tx) => {
    tx.objectStore(STORE_STUDY_NOTES).put(note);
    tx.objectStore(STORE_STUDY_NOTE_SUMMARIES).put(buildStudyNoteSummary(note));
  });
}, journal('note'));

export function subscribeToAutosaves(listener: () => void) {
  const unsubscribeBooks = bookSaves.subscribe(listener);
  const unsubscribeNotes = noteSaves.subscribe(listener);
  return () => { unsubscribeBooks(); unsubscribeNotes(); };
}

export const hasUnsavedChangesAfterError = () => bookSaves.hasFailures() || noteSaves.hasFailures();
export const getNoteSaveStatus = noteSaves.status;
export const saveBookMeta = bookSaves.save;
export const cancelCoalescedBookSave = bookSaves.cancel;
export const flushCoalescedBookSaves = bookSaves.flush;
export const saveStudyNote = noteSaves.save;
export const cancelCoalescedStudyNoteSave = noteSaves.cancel;
export const flushCoalescedStudyNoteSaves = noteSaves.flush;

export async function flushAutosaves() {
  await settleWrites([bookSaves.flush(), noteSaves.flush()]);
}

export async function relinkStoredBook(book: TextbookMeta, pdf?: Blob) {
  if (!pdf && !book.nativeSafUri) throw new Error('Missing PDF source.');
  await bookSaves.flush(book.id);
  const db = await openDb();
  const stores = [STORE_BOOKS, STORE_BLOBS, STORE_PAGE_TEXT, STORE_CONCEPT_FACTS, STORE_OCR_REVIEW];
  await writeTransaction(db, stores, (tx) => {
    tx.objectStore(STORE_BOOKS).put(book);
    if (pdf) tx.objectStore(STORE_BLOBS).put(pdf, book.id);
    for (const name of [STORE_PAGE_TEXT, STORE_CONCEPT_FACTS, STORE_OCR_REVIEW]) {
      const req = tx.objectStore(name).index('by_book').openCursor(IDBKeyRange.only(book.id));
      req.onsuccess = () => {
        const cursor = req.result;
        if (!cursor) return;
        cursor.delete();
        cursor.continue();
      };
    }
  });
}

export async function commitStudyVaultImport(plan: Pick<ObsidianImportPlan,
  'notebooksToCreate' | 'foldersToCreate' | 'notesToCreate' | 'notesToUpdate' | 'mediaToSave'
>) {
  await noteSaves.flush();
  const db = await openDb();
  const stores = [
    STORE_STUDY_NOTEBOOKS,
    STORE_STUDY_NOTE_FOLDERS,
    STORE_STUDY_NOTES,
    STORE_STUDY_NOTE_SUMMARIES,
    STORE_NOTE_MEDIA_META,
    STORE_NOTE_MEDIA,
  ];
  await writeTransaction(db, stores, (tx) => {
    const noteStore = tx.objectStore(STORE_STUDY_NOTES);
    const summaryStore = tx.objectStore(STORE_STUDY_NOTE_SUMMARIES);
    for (const notebook of plan.notebooksToCreate) tx.objectStore(STORE_STUDY_NOTEBOOKS).add(notebook);
    for (const folder of plan.foldersToCreate) tx.objectStore(STORE_STUDY_NOTE_FOLDERS).add(folder);
    for (const note of plan.notesToCreate) {
      noteStore.add(note);
      summaryStore.add(buildStudyNoteSummary(note));
    }
    for (const note of plan.notesToUpdate) {
      noteStore.put(note);
      summaryStore.put(buildStudyNoteSummary(note));
    }
    for (const { meta, blob } of plan.mediaToSave ?? []) {
      tx.objectStore(STORE_NOTE_MEDIA_META).put(meta);
      tx.objectStore(STORE_NOTE_MEDIA).put(blob, meta.id);
    }
  });
}

/**
 * Coalesces rapid `TextbookMeta` writes (e.g. visited-page turns while skimming)
 * into a single IndexedDB transaction per `book.id`.
 */
export function scheduleCoalescedBookSave(book: TextbookMeta, delayMs = 600): void {
  bookSaves.schedule(book, delayMs);
}

export async function deleteBookWithOptions(
  bookId: string,
  options: { deleteLinkedCards: boolean }
): Promise<{ deletedAnnotationIds: string[]; deletedCardIds: string[]; deletedImageIds: string[] }> {
  cancelCoalescedBookSave(bookId);
  const db = await openDb();
  const deletedCardIds: string[] = [];
  const deletedAnnotationIds: string[] = [];
  const deletedImageIds: string[] = [];

  const stores = options.deleteLinkedCards
    ? [
        STORE_BOOKS,
        STORE_BLOBS,
        STORE_ANNOTATIONS,
        STORE_PAGE_TEXT,
        STORE_CONCEPT_FACTS,
        STORE_CARDS,
        STORE_CARD_IMAGES,
      ]
    : [STORE_BOOKS, STORE_BLOBS, STORE_ANNOTATIONS, STORE_PAGE_TEXT, STORE_CONCEPT_FACTS];

  await writeTransaction(db, [...stores, STORE_OCR_REVIEW], (tx) => {
    tx.objectStore(STORE_OCR_REVIEW).delete(IDBKeyRange.bound([bookId], [bookId, []]));
    tx.objectStore(STORE_BOOKS).delete(bookId);
    tx.objectStore(STORE_BLOBS).delete(bookId);

    const annIdx = tx.objectStore(STORE_ANNOTATIONS).index('by_book');
    const annCursorReq = annIdx.openCursor(IDBKeyRange.only(bookId));
    annCursorReq.onsuccess = () => {
      const cursor = annCursorReq.result;
      if (cursor) {
        deletedAnnotationIds.push(String(cursor.primaryKey));
        cursor.delete();
        cursor.continue();
      }
    };

    const pageIdx = tx.objectStore(STORE_PAGE_TEXT).index('by_book');
    const pageCursorReq = pageIdx.openCursor(IDBKeyRange.only(bookId));
    pageCursorReq.onsuccess = () => {
      const cursor = pageCursorReq.result;
      if (cursor) {
        cursor.delete();
        cursor.continue();
      }
    };

    if (db.objectStoreNames.contains(STORE_CONCEPT_FACTS)) {
      const factIdx = tx.objectStore(STORE_CONCEPT_FACTS).index('by_book');
      const factCursorReq = factIdx.openCursor(IDBKeyRange.only(bookId));
      factCursorReq.onsuccess = () => {
        const cursor = factCursorReq.result;
        if (cursor) {
          cursor.delete();
          cursor.continue();
        }
      };
    }

    if (options.deleteLinkedCards) {
      const cardStore = tx.objectStore(STORE_CARDS);
      const imgStore = tx.objectStore(STORE_CARD_IMAGES);
      const byBookReq = cardStore.index('by_book').getAll(IDBKeyRange.only(bookId));
      byBookReq.onsuccess = () => {
        const bookCards = (byBookReq.result as StudyCard[]) ?? [];
        const deletedIdsSet = new Set<string>();
        const candidateImageIds = new Set<string>();

        for (const card of bookCards) {
          cardStore.delete(card.id);
          deletedCardIds.push(card.id);
          deletedIdsSet.add(card.id);
          if (card.imageBlobId) {
            candidateImageIds.add(card.imageBlobId);
          }
        }

        // Only scan remaining cards when at least one deleted card references an image blob.
        if (candidateImageIds.size === 0) return;

        const cursorReq = cardStore.openCursor();
        cursorReq.onsuccess = () => {
          const cursor = cursorReq.result;
          if (!cursor) {
            for (const imgId of candidateImageIds) {
              imgStore.delete(imgId);
              deletedImageIds.push(imgId);
            }
            return;
          }
          const card = cursor.value as StudyCard;
          if (!deletedIdsSet.has(card.id) && card.imageBlobId) {
            candidateImageIds.delete(card.imageBlobId);
            if (candidateImageIds.size === 0) return;
          }
          cursor.continue();
        };
      };
    }
  });

  return { deletedAnnotationIds, deletedCardIds, deletedImageIds };
}

export async function deleteBookCompletely(bookId: string): Promise<void> {
  await deleteBookWithOptions(bookId, { deleteLinkedCards: false });
}

export async function getAnnotationsForBook(bookId: string): Promise<PdfAnnotation[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_ANNOTATIONS, 'readonly');
    const idx = tx.objectStore(STORE_ANNOTATIONS).index('by_book');
    const req = idx.getAll(IDBKeyRange.only(bookId));
    req.onsuccess = () => resolve(req.result as PdfAnnotation[]);
    req.onerror = () => reject(req.error);
    tx.onabort = () => reject(tx.error ?? new Error('Annotation read aborted'));
  });
}

export async function saveAnnotation(annotation: PdfAnnotation): Promise<void> {
  await txPromise(STORE_ANNOTATIONS, 'readwrite', (store) => store.put(annotation));
}

/** For SAF the provider has already committed the file. For web, include the blob in this write. */
export async function commitAnnotatedPdf(source: TextbookMeta, output: Blob | number, embedded: PdfAnnotation[]) {
  await bookSaves.flush(source.id);
  const db = await openDb();
  const snapshots = new Map(embedded.map((a) => [a.id, JSON.stringify(a)]));
  const synced = new Set<string>();
  const fileSizeBytes = typeof output === 'number' ? output : output.size;
  const lastPdfSavedAt = Date.now();
  let changed = false;
  const stores = [STORE_BOOKS, STORE_ANNOTATIONS];
  if (typeof output !== 'number') stores.push(STORE_BLOBS);
  await writeTransaction(db, stores, (tx) => {
    const books = tx.objectStore(STORE_BOOKS);
    const request = books.get(source.id);
    request.onsuccess = () => {
      const current = request.result as TextbookMeta | undefined;
      if (!current || current.nativeSafUri !== source.nativeSafUri ||
          current.fileSizeBytes !== source.fileSizeBytes || current.lastPdfSavedAt !== source.lastPdfSavedAt ||
          current.fileName !== source.fileName) {
        changed = true;
        return;
      }
      if (typeof output !== 'number') tx.objectStore(STORE_BLOBS).put(output, source.id);
      const annotations = tx.objectStore(STORE_ANNOTATIONS);
      const list = annotations.index('by_book').getAll(source.id);
      list.onsuccess = () => {
        let unsavedAnnotationCount = 0;
        for (const a of list.result as PdfAnnotation[]) {
          if (a.source !== 'vade' || a.syncedToPdf) continue;
          if (snapshots.get(a.id) === JSON.stringify(a)) {
            annotations.put({ ...a, syncedToPdf: true });
            synced.add(a.id);
          } else {
            unsavedAnnotationCount++;
          }
        }
        books.put({ ...current, lastPdfSavedAt, fileSizeBytes, unsavedAnnotationCount });
      };
    };
  });
  if (changed) throw new Error('The textbook changed during export. Reopen it before saving.');
  return {
    fileSizeBytes, lastPdfSavedAt,
    markSynced: (a: PdfAnnotation) => synced.has(a.id) && snapshots.get(a.id) === JSON.stringify(a)
      ? { ...a, syncedToPdf: true } : a,
  };
}

export async function saveAnnotationsBatch(annotations: PdfAnnotation[]): Promise<void> {
  if (annotations.length === 0) return;
  const db = await openDb();
  await writeTransaction(db, STORE_ANNOTATIONS, (tx) => {
    const store = tx.objectStore(STORE_ANNOTATIONS);
    for (const ann of annotations) {
      store.put(ann);
    }
  });
}

export async function deleteAnnotation(id: string): Promise<void> {
  await txPromise(STORE_ANNOTATIONS, 'readwrite', (store) => store.delete(id));
}

export async function saveCardImageBlob(imageBlobId: string, blob: Blob): Promise<void> {
  await txPromise(STORE_CARD_IMAGES, 'readwrite', (store) => store.put(blob, imageBlobId));
}

export async function getCardImageBlob(imageBlobId: string): Promise<Blob | undefined> {
  return txPromise<Blob | undefined>(STORE_CARD_IMAGES, 'readonly', (store) =>
    store.get(imageBlobId)
  );
}

export async function deleteCardImageBlob(imageBlobId: string): Promise<void> {
  await txPromise(STORE_CARD_IMAGES, 'readwrite', (store) => store.delete(imageBlobId));
}

export async function getAllCardImageBlobs(): Promise<Record<string, Blob>> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const out: Record<string, Blob> = {};
    const tx = db.transaction(STORE_CARD_IMAGES, 'readonly');
    const req = tx.objectStore(STORE_CARD_IMAGES).openCursor();
    req.onsuccess = () => {
      const cursor = req.result;
      if (cursor) {
        if (typeof cursor.key === 'string' && cursor.value instanceof Blob) {
          out[cursor.key] = cursor.value;
        }
        cursor.continue();
      }
    };
    tx.oncomplete = () => resolve(out);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error('Card image cursor aborted'));
  });
}

/**
 * Key-only scan of `card_images` so routine startup/lifecycle diagnostics can count
 * diagram blobs and detect orphans without deserializing multi-megabyte WebP blobs.
 */
export async function getAllCardImageKeys(): Promise<string[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const keys: string[] = [];
    const tx = db.transaction(STORE_CARD_IMAGES, 'readonly');
    const req = tx.objectStore(STORE_CARD_IMAGES).openKeyCursor();
    req.onsuccess = () => {
      const cursor = req.result;
      if (cursor) {
        keys.push(String(cursor.key));
        cursor.continue();
      }
    };
    tx.oncomplete = () => resolve(keys);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error('Card image key scan aborted'));
  });
}

export async function getAllCards(): Promise<StudyCard[]> {
  const list = await txPromise<StudyCard[]>(STORE_CARDS, 'readonly', (store) => store.getAll());
  return list.sort((a, b) => a.dueAt - b.dueAt);
}

/** Indexed lookup of cards belonging to a single textbook (DB v9 `by_book` index). */
export async function getCardsForBook(bookId: string): Promise<StudyCard[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_CARDS, 'readonly');
    const req = tx.objectStore(STORE_CARDS).index('by_book').getAll(IDBKeyRange.only(bookId));
    req.onsuccess = () => {
      const list = (req.result as StudyCard[]) ?? [];
      resolve(list.sort((a, b) => a.dueAt - b.dueAt));
    };
    req.onerror = () => reject(req.error);
    tx.onabort = () => reject(tx.error ?? new Error('Book card lookup aborted'));
  });
}

/** Indexed lookup of cards due at or before `nowMs` (DB v9 `by_dueAt` index). */
export async function getDueCards(nowMs = Date.now()): Promise<StudyCard[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_CARDS, 'readonly');
    const req = tx.objectStore(STORE_CARDS).index('by_dueAt').getAll(IDBKeyRange.upperBound(nowMs));
    req.onsuccess = () => resolve((req.result as StudyCard[]) ?? []);
    req.onerror = () => reject(req.error);
    tx.onabort = () => reject(tx.error ?? new Error('Due cards lookup aborted'));
  });
}

export async function saveCard(card: StudyCard): Promise<void> {
  await txPromise(STORE_CARDS, 'readwrite', (store) => store.put(card));
}

export async function saveCardsBatch(cards: StudyCard[]): Promise<void> {
  if (cards.length === 0) return;
  const db = await openDb();
  await writeTransaction(db, STORE_CARDS, (tx) => {
    const store = tx.objectStore(STORE_CARDS);
    for (const card of cards) {
      store.put(card);
    }
  });
}

/**
 * Deletes a StudyCard and removes its orphaned WebP diagram Blob from `card_images`
 * only if no other card shares the same `imageBlobId` (safe for multi-card image occlusion).
 */
export async function deleteCard(id: string): Promise<void> {
  const db = await openDb();
  await writeTransaction(db, [STORE_CARDS, STORE_CARD_IMAGES], (tx) => {
    const cardStore = tx.objectStore(STORE_CARDS);
    const imgStore = tx.objectStore(STORE_CARD_IMAGES);
    const getAllReq = cardStore.getAll();

    getAllReq.onsuccess = () => {
      const allCards = (getAllReq.result as StudyCard[]) ?? [];
      const target = allCards.find((c) => c.id === id);
      cardStore.delete(id);

      if (target?.imageBlobId) {
        const stillReferenced = allCards.some(
          (c) => c.id !== id && c.imageBlobId === target.imageBlobId
        );
        if (!stillReferenced) {
          imgStore.delete(target.imageBlobId);
        }
      }
    };
  });
}

export async function getAllLogs(): Promise<ReadingSessionLog[]> {
  const list = await txPromise<ReadingSessionLog[]>(STORE_LOGS, 'readonly', (store) => store.getAll());
  return list.sort((a, b) => b.completedAt - a.completedAt);
}

/** Indexed lookup of reading logs for a single textbook (DB v9 `by_book` index). */
export async function getLogsForBook(bookId: string): Promise<ReadingSessionLog[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_LOGS, 'readonly');
    const req = tx.objectStore(STORE_LOGS).index('by_book').getAll(IDBKeyRange.only(bookId));
    req.onsuccess = () => {
      const list = (req.result as ReadingSessionLog[]) ?? [];
      resolve(list.sort((a, b) => b.completedAt - a.completedAt));
    };
    req.onerror = () => reject(req.error);
    tx.onabort = () => reject(tx.error ?? new Error('Book log lookup aborted'));
  });
}

export async function saveLog(log: ReadingSessionLog): Promise<void> {
  await txPromise(STORE_LOGS, 'readwrite', (store) => store.put(log));
}

export async function getAllAnnotations(): Promise<PdfAnnotation[]> {
  const list = await txPromise<PdfAnnotation[]>(STORE_ANNOTATIONS, 'readonly', (store) =>
    store.getAll()
  );
  return list.sort((a, b) => b.createdAt - a.createdAt);
}

/**
 * Atomically writes a merged or replaced workspace snapshot (books, annotations, cards, logs,
 * notebooks/folders/notes, attachments and OCR corrections) into IndexedDB without touching
 * local PDF binary blobs. Returns the number of incoming corrections applied.
 */
export async function restoreWorkspaceSnapshot(snapshot: {
  books: TextbookMeta[];
  annotations: PdfAnnotation[];
  cards: StudyCard[];
  logs: ReadingSessionLog[];
  studyNotebooks?: StudyNotebook[];
  studyNoteFolders?: StudyNoteFolder[];
  studyNotes?: StudyNote[];
  cardImageBlobs?: Record<string, Blob>;
  mode: RestoreMode;
  noteMediaMeta?: StudyNoteMediaMeta[];
  noteMediaBlobs?: Record<string, Blob>;
  ocrCorrections?: DurableOcrCorrection[];
}): Promise<number> {
  await flushAutosaves();

  const db = await openDb();
  const storeNames = [
    STORE_BOOKS,
    STORE_ANNOTATIONS,
    STORE_CARDS,
    STORE_LOGS,
    STORE_CARD_IMAGES,
    STORE_STUDY_NOTEBOOKS,
    STORE_STUDY_NOTE_FOLDERS,
    STORE_STUDY_NOTES,
    STORE_STUDY_NOTE_SUMMARIES,
    STORE_NOTE_MEDIA_META,
    STORE_NOTE_MEDIA,
  ];
  const replacing = snapshot.mode === 'replace';
  // Merge snapshots can be partial (deferred reads or another writer).
  // Only replacement and sync carry an authoritative set of record IDs.
  const authoritative = snapshot.mode !== 'merge';
  const corrections = snapshot.ocrCorrections ?? [];
  if (replacing || corrections.length) storeNames.push(STORE_PAGE_TEXT, STORE_OCR_REVIEW);
  if (replacing) storeNames.push(STORE_INDEX_META);
  let restored: IndexedPageTextEntry[] = [];
  await writeTransaction(db, storeNames, (tx) => {
    const bookStore = tx.objectStore(STORE_BOOKS);
    if (authoritative) bookStore.clear();
    for (const book of snapshot.books) {
      bookStore.put(book);
    }

    const annStore = tx.objectStore(STORE_ANNOTATIONS);
    if (authoritative) annStore.clear();
    for (const ann of snapshot.annotations) {
      annStore.put(ann);
    }

    const cardStore = tx.objectStore(STORE_CARDS);
    if (authoritative) cardStore.clear();
    for (const card of snapshot.cards) {
      cardStore.put(card);
    }

    const logStore = tx.objectStore(STORE_LOGS);
    if (authoritative) logStore.clear();
    for (const log of snapshot.logs) {
      logStore.put(log);
    }

    const notebookStore = tx.objectStore(STORE_STUDY_NOTEBOOKS);
    if (authoritative) notebookStore.clear();
    for (const nb of snapshot.studyNotebooks ?? []) {
      notebookStore.put(nb);
    }

    const folderStore = tx.objectStore(STORE_STUDY_NOTE_FOLDERS);
    if (authoritative) folderStore.clear();
    for (const folder of snapshot.studyNoteFolders ?? []) {
      folderStore.put(folder);
    }

    const noteStore = tx.objectStore(STORE_STUDY_NOTES);
    const summaryStore = tx.objectStore(STORE_STUDY_NOTE_SUMMARIES);
    if (authoritative) {
      noteStore.clear();
      summaryStore.clear();
    }
    for (const note of snapshot.studyNotes ?? []) {
      noteStore.put(note);
      summaryStore.put(buildStudyNoteSummary(note));
    }

    const imgStore = tx.objectStore(STORE_CARD_IMAGES);
    if (snapshot.mode === 'replace') {
      imgStore.clear();
    }
    if (snapshot.mode !== 'sync' && snapshot.cardImageBlobs) {
      for (const [id, blob] of Object.entries(snapshot.cardImageBlobs)) {
        imgStore.put(blob, id);
      }
    }

    const mediaMetaStore = tx.objectStore(STORE_NOTE_MEDIA_META);
    const mediaBlobStore = tx.objectStore(STORE_NOTE_MEDIA);
    if (snapshot.mode === 'replace') {
      mediaMetaStore.clear();
      mediaBlobStore.clear();
    }
    if (snapshot.noteMediaMeta) {
      for (const meta of snapshot.noteMediaMeta) {
        mediaMetaStore.put(meta);
      }
    }
    if (snapshot.mode !== 'sync' && snapshot.noteMediaBlobs) {
      for (const [id, blob] of Object.entries(snapshot.noteMediaBlobs)) {
        mediaBlobStore.put(blob, id);
      }
    }

    // A failed OCR write must also roll back the workspace and any index clears.
    if (replacing) {
      tx.objectStore(STORE_PAGE_TEXT).clear();
      tx.objectStore(STORE_OCR_REVIEW).clear();
      tx.objectStore(STORE_INDEX_META).delete(STUDY_VAULT_SLOTS_META_ID);
      tx.addEventListener('complete', () => sharedPageTextLruCache.clear(), { once: true });
    }
    if (corrections.length) {
      restored = enqueueOcrCorrections(tx, corrections, replacing ? 'replace' : 'merge');
    }
  });
  return restored.length;
}

// ============================================================================
// Standalone Study Notebooks, Nested Folders & Study Notes (Obsidian Vault)
// ============================================================================

export async function getAllStudyNotebooks(): Promise<StudyNotebook[]> {
  const list = await txPromise<StudyNotebook[]>(STORE_STUDY_NOTEBOOKS, 'readonly', (store) =>
    store.getAll()
  );
  return list.sort((a, b) => a.createdAt - b.createdAt);
}

export async function saveStudyNotebook(notebook: StudyNotebook): Promise<void> {
  await txPromise(STORE_STUDY_NOTEBOOKS, 'readwrite', (store) => store.put(notebook));
}

export async function saveStudyNotebooksBatch(notebooks: StudyNotebook[]): Promise<void> {
  if (notebooks.length === 0) return;
  const db = await openDb();
  await writeTransaction(db, STORE_STUDY_NOTEBOOKS, (tx) => {
    const store = tx.objectStore(STORE_STUDY_NOTEBOOKS);
    for (const notebook of notebooks) {
      store.put(notebook);
    }
  });
}

export async function deleteStudyNotebook(id: string): Promise<void> {
  await txPromise(STORE_STUDY_NOTEBOOKS, 'readwrite', (store) => store.delete(id));
}

export async function getAllStudyNoteFolders(): Promise<StudyNoteFolder[]> {
  const list = await txPromise<StudyNoteFolder[]>(STORE_STUDY_NOTE_FOLDERS, 'readonly', (store) =>
    store.getAll()
  );
  return list.sort((a, b) => a.name.localeCompare(b.name));
}

export async function saveStudyNoteFolder(folder: StudyNoteFolder): Promise<void> {
  await txPromise(STORE_STUDY_NOTE_FOLDERS, 'readwrite', (store) => store.put(folder));
}

export async function saveStudyNoteFoldersBatch(folders: StudyNoteFolder[]): Promise<void> {
  if (folders.length === 0) return;
  const db = await openDb();
  await writeTransaction(db, STORE_STUDY_NOTE_FOLDERS, (tx) => {
    const store = tx.objectStore(STORE_STUDY_NOTE_FOLDERS);
    for (const folder of folders) {
      store.put(folder);
    }
  });
}

export async function deleteStudyNoteFoldersBatch(folderIds: string[]): Promise<void> {
  if (folderIds.length === 0) return;
  const db = await openDb();
  await writeTransaction(db, STORE_STUDY_NOTE_FOLDERS, (tx) => {
    const store = tx.objectStore(STORE_STUDY_NOTE_FOLDERS);
    for (const id of folderIds) {
      store.delete(id);
    }
  });
}

export async function getAllStudyNotes(): Promise<StudyNote[]> {
  const list = await txPromise<StudyNote[]>(STORE_STUDY_NOTES, 'readonly', (store) =>
    store.getAll()
  );
  return list
    .map((note) => ({
      ...note,
      tags: Array.isArray(note.tags) ? note.tags : [],
      bookCitations: Array.isArray(note.bookCitations) ? note.bookCitations : [],
    }))
    .sort((a, b) => b.updatedAt - a.updatedAt);
}

/** Fast existence check stopping at the first cursor key without reading the full vault. */
export async function hasAnyStudyNotes(): Promise<boolean> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_STUDY_NOTES, 'readonly');
    const req = tx.objectStore(STORE_STUDY_NOTES).openCursor();
    req.onsuccess = () => resolve(Boolean(req.result));
    req.onerror = () => reject(req.error ?? new Error('Failed to check study notes.'));
    tx.onabort = () => reject(tx.error ?? new Error('Study notes check aborted.'));
  });
}

/**
 * Lightweight hot-path listing omitting note bodies (`study_note_summaries`, DB v9).
 * Falls back to deriving summaries from `study_notes` if summaries are empty while notes exist.
 */
export async function getAllStudyNoteSummaries(): Promise<StudyNoteSummary[]> {
  const list = await txPromise<StudyNoteSummary[]>(STORE_STUDY_NOTE_SUMMARIES, 'readonly', (store) =>
    store.getAll()
  );
  if (list.length === 0 && (await hasAnyStudyNotes())) {
    const notes = await getAllStudyNotes();
    return notes.map(buildStudyNoteSummary);
  }
  return list
    .map((s) => ({
      ...s,
      tags: Array.isArray(s.tags) ? s.tags : [],
      bookCitations: Array.isArray(s.bookCitations) ? s.bookCitations : [],
      citedBookIds: Array.isArray(s.citedBookIds) ? s.citedBookIds : [],
    }))
    .sort((a, b) => b.updatedAt - a.updatedAt);
}

/** Indexed reverse lookup of note summaries citing a textbook (DB v9 `by_cited_book` index). */
export async function getStudyNoteSummariesForBook(bookId: string): Promise<StudyNoteSummary[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_STUDY_NOTE_SUMMARIES, 'readonly');
    const req = tx
      .objectStore(STORE_STUDY_NOTE_SUMMARIES)
      .index('by_cited_book')
      .getAll(IDBKeyRange.only(bookId));
    req.onsuccess = () => {
      const list = (req.result as StudyNoteSummary[]) ?? [];
      resolve(list.sort((a, b) => b.updatedAt - a.updatedAt));
    };
    req.onerror = () => reject(req.error);
    tx.onabort = () => reject(tx.error ?? new Error('Note citation summary lookup aborted'));
  });
}

/** Indexed lookup of full study notes carrying `tag` (DB v9 `by_tag` multiEntry index). */
export async function getStudyNotesByTag(tag: string): Promise<StudyNote[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_STUDY_NOTES, 'readonly');
    const req = tx.objectStore(STORE_STUDY_NOTES).index('by_tag').getAll(IDBKeyRange.only(tag));
    req.onsuccess = () => {
      const list = (req.result as StudyNote[]) ?? [];
      resolve(
        list
          .map((note) => ({
            ...note,
            tags: Array.isArray(note.tags) ? note.tags : [],
            bookCitations: Array.isArray(note.bookCitations) ? note.bookCitations : [],
          }))
          .sort((a, b) => b.updatedAt - a.updatedAt)
      );
    };
    req.onerror = () => reject(req.error);
    tx.onabort = () => reject(tx.error ?? new Error('Tag note lookup aborted'));
  });
}

export async function saveStudyNotesBatch(notes: StudyNote[]): Promise<void> {
  if (notes.length === 0) return;
  await noteSaves.flush();
  const db = await openDb();
  const CHUNK_SIZE = 75;
  for (let start = 0; start < notes.length; start += CHUNK_SIZE) {
    const chunk = notes.slice(start, start + CHUNK_SIZE);
    await writeTransaction(db, [STORE_STUDY_NOTES, STORE_STUDY_NOTE_SUMMARIES], (tx) => {
      const store = tx.objectStore(STORE_STUDY_NOTES);
      const summaryStore = tx.objectStore(STORE_STUDY_NOTE_SUMMARIES);
      for (const note of chunk) {
        store.put(note);
        summaryStore.put(buildStudyNoteSummary(note));
      }
    });
    if (start + CHUNK_SIZE < notes.length) {
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
  }
}

export function scheduleCoalescedStudyNoteSave(note: StudyNote, delayMs = 450): void {
  noteSaves.schedule(note, delayMs);
}

export async function deleteStudyNote(id: string): Promise<void> {
  cancelCoalescedStudyNoteSave(id);
  const db = await openDb();
  await writeTransaction(db, [STORE_STUDY_NOTES, STORE_STUDY_NOTE_SUMMARIES], (tx) => {
    tx.objectStore(STORE_STUDY_NOTES).delete(id);
    tx.objectStore(STORE_STUDY_NOTE_SUMMARIES).delete(id);
  });
}

export async function saveNoteMediaAsset(meta: StudyNoteMediaMeta, blob: Blob): Promise<void> {
  const db = await openDb();
  await writeTransaction(db, [STORE_NOTE_MEDIA_META, STORE_NOTE_MEDIA], (tx) => {
    tx.objectStore(STORE_NOTE_MEDIA_META).put(meta);
    tx.objectStore(STORE_NOTE_MEDIA).put(blob, meta.id);
  });
}

export async function saveNoteMediaAssetsBatch(
  items: Array<{ meta: StudyNoteMediaMeta; blob: Blob }>
): Promise<void> {
  if (items.length === 0) return;
  const db = await openDb();
  const CHUNK_SIZE = 20;
  for (let start = 0; start < items.length; start += CHUNK_SIZE) {
    const chunk = items.slice(start, start + CHUNK_SIZE);
    await writeTransaction(db, [STORE_NOTE_MEDIA_META, STORE_NOTE_MEDIA], (tx) => {
      const metaStore = tx.objectStore(STORE_NOTE_MEDIA_META);
      const blobStore = tx.objectStore(STORE_NOTE_MEDIA);
      for (const item of chunk) {
        metaStore.put(item.meta);
        blobStore.put(item.blob, item.meta.id);
      }
    });
    if (start + CHUNK_SIZE < items.length) {
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
  }
}

export async function getAllNoteMediaMeta(): Promise<StudyNoteMediaMeta[]> {
  const list = await txPromise<StudyNoteMediaMeta[]>(STORE_NOTE_MEDIA_META, 'readonly', (store) =>
    store.getAll()
  );
  return list.sort((a, b) => b.createdAt - a.createdAt);
}

export async function getNoteMediaBlob(mediaId: string): Promise<Blob | undefined> {
  return txPromise<Blob | undefined>(STORE_NOTE_MEDIA, 'readonly', (store) =>
    store.get(mediaId)
  );
}

export async function getNoteMediaBlobsByIds(
  mediaIds: ReadonlyArray<string>
): Promise<Record<string, Blob>> {
  if (mediaIds.length === 0) return {};
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const out: Record<string, Blob> = {};
    const tx = db.transaction(STORE_NOTE_MEDIA, 'readonly');
    const store = tx.objectStore(STORE_NOTE_MEDIA);
    for (const id of mediaIds) {
      const req = store.get(id);
      req.onsuccess = () => {
        if (req.result instanceof Blob) {
          out[id] = req.result;
        }
      };
    }
    tx.oncomplete = () => resolve(out);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error('Note media targeted read aborted'));
  });
}

export async function getAllNoteMediaBlobs(): Promise<Record<string, Blob>> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const out: Record<string, Blob> = {};
    const tx = db.transaction(STORE_NOTE_MEDIA, 'readonly');
    const req = tx.objectStore(STORE_NOTE_MEDIA).openCursor();
    req.onsuccess = () => {
      const cursor = req.result;
      if (cursor) {
        if (typeof cursor.key === 'string' && cursor.value instanceof Blob) {
          out[cursor.key] = cursor.value;
        }
        cursor.continue();
      }
    };
    tx.oncomplete = () => resolve(out);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error('Note media cursor read aborted'));
  });
}

export async function deleteNoteMediaAsset(mediaId: string): Promise<void> {
  const db = await openDb();
  await writeTransaction(db, [STORE_NOTE_MEDIA_META, STORE_NOTE_MEDIA], (tx) => {
    tx.objectStore(STORE_NOTE_MEDIA_META).delete(mediaId);
    tx.objectStore(STORE_NOTE_MEDIA).delete(mediaId);
  });
}

export async function clearAllNoteMediaAssets(): Promise<void> {
  const db = await openDb();
  await writeTransaction(db, [STORE_NOTE_MEDIA_META, STORE_NOTE_MEDIA], (tx) => {
    tx.objectStore(STORE_NOTE_MEDIA_META).clear();
    tx.objectStore(STORE_NOTE_MEDIA).clear();
  });
}

export async function purgeOrphanedNoteMediaAssets(
  keptIdsOverride?: Set<string>
): Promise<{
  purgedCount: number;
  freedBytes: number;
}> {
  const mediaMeta = await getAllNoteMediaMeta();
  let referenced = keptIdsOverride;
  if (!referenced) {
    const notes = await getAllStudyNotes();
    referenced = collectReferencedNoteMediaIds(notes, mediaMeta);
  }
  const orphans = mediaMeta.filter((m) => !referenced.has(m.id));
  if (orphans.length === 0) {
    return { purgedCount: 0, freedBytes: 0 };
  }
  const freedBytes = orphans.reduce((sum, m) => sum + (m.sizeBytes || 0), 0);
  const db = await openDb();
  await writeTransaction(db, [STORE_NOTE_MEDIA_META, STORE_NOTE_MEDIA], (tx) => {
    const metaStore = tx.objectStore(STORE_NOTE_MEDIA_META);
    const blobStore = tx.objectStore(STORE_NOTE_MEDIA);
    for (const o of orphans) {
      metaStore.delete(o.id);
      blobStore.delete(o.id);
    }
  });
  return { purgedCount: orphans.length, freedBytes };
}

/**
 * Deletes any diagram image blobs in `card_images` that are no longer referenced by any StudyCard.
 */
export async function purgeOrphanedCardImages(): Promise<{
  purgedCount: number;
  freedBytes: number;
}> {
  const [cards, imageKeys] = await Promise.all([getAllCards(), getAllCardImageKeys()]);
  const orphanIds = findOrphanedCardImageIds(imageKeys, cards);
  if (orphanIds.length === 0) {
    return { purgedCount: 0, freedBytes: 0 };
  }

  let freedBytes = 0;
  const db = await openDb();
  await writeTransaction(db, STORE_CARD_IMAGES, (tx) => {
    const store = tx.objectStore(STORE_CARD_IMAGES);
    for (const id of orphanIds) {
      const getReq = store.get(id);
      getReq.onsuccess = () => {
        const val = getReq.result;
        if (val instanceof Blob) {
          freedBytes += val.size;
        }
        store.delete(id);
      };
    }
  });

  return { purgedCount: orphanIds.length, freedBytes };
}

/**
 * Computes offline Storage Health & Hygiene diagnostics.
 * - Default (`deep: false`): key-only IndexedDB cursors (`getAllIndexedPageCountsByBook`,
 *   `getAllCardImageKeys`) so startup, imports, indexing batches, and live scans never
 *   deserialize tens of megabytes of stored page text or diagram image blobs.
 * - Deep (`deep: true`): reserved for the Storage Health tab inside BackupRestoreModal,
 *   computing exact v2/legacy page counts, raw index byte size, and orphaned diagram blob bytes.
 */
export async function getStorageHealthDiagnostics(
  accessibleSafUris?: Set<string>,
  options?: {
    deep?: boolean;
    preloaded?: {
      books?: TextbookMeta[];
      annotations?: PdfAnnotation[];
      cards?: StudyCard[];
      storage?: { persisted: boolean; usageBytes?: number; quotaBytes?: number };
    };
  }
): Promise<StorageHealthSummary> {
  const deep = Boolean(options?.deep);
  const preloaded = options?.preloaded;

  if (!deep) {
    const [
      storage,
      books,
      existingBlobBookIds,
      annotations,
      cards,
      imageKeys,
      indexedCounts,
    ] = await Promise.all([
      preloaded?.storage ? Promise.resolve(preloaded.storage) : requestPersistentStorage(),
      preloaded?.books ? Promise.resolve(preloaded.books) : getAllBooks(),
      getExistingPdfBlobBookIds(),
      preloaded?.annotations ? Promise.resolve(preloaded.annotations) : getAllAnnotations(),
      preloaded?.cards ? Promise.resolve(preloaded.cards) : getAllCards(),
      getAllCardImageKeys(),
      getAllIndexedPageCountsByBook(),
    ]);

    const storedCardImages = imageKeys.map((id) => ({ id, sizeBytes: 0 }));

    return buildStorageHealthSummary({
      persisted: storage.persisted,
      usageBytes: storage.usageBytes,
      quotaBytes: storage.quotaBytes,
      books,
      existingBlobBookIds,
      accessibleSafUris,
      annotations,
      cards,
      storedCardImages,
      indexedPageCountsByBook: indexedCounts,
      hasDeepStats: false,
    });
  }

  const [
    storage,
    books,
    existingBlobBookIds,
    annotations,
    cards,
    blobsMap,
    indexedCounts,
    indexStatsByBook,
  ] = await Promise.all([
    requestPersistentStorage(),
    getAllBooks(),
    getExistingPdfBlobBookIds(),
    getAllAnnotations(),
    getAllCards(),
    getAllCardImageBlobs(),
    getAllIndexedPageCountsByBook(),
    getBookIndexStatsByBook(),
  ]);

  const storedCardImages = Object.entries(blobsMap).map(([id, blob]) => ({
    id,
    sizeBytes: blob.size,
  }));

  return buildStorageHealthSummary({
    persisted: storage.persisted,
    usageBytes: storage.usageBytes,
    quotaBytes: storage.quotaBytes,
    books,
    existingBlobBookIds,
    accessibleSafUris,
    annotations,
    cards,
    storedCardImages,
    indexedPageCountsByBook: indexedCounts,
    indexStatsByBook,
    hasDeepStats: true,
  });
}

