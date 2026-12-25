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
  CURRENT_INDEX_VERSION,
  type IndexedPageTextEntry,
} from './searchIndexEngine';
import {
  buildStorageHealthSummary,
  findOrphanedCardImageIds,
  type BookIndexStorageStats,
  type StorageHealthSummary,
} from './storageHygiene';
import { collectReferencedNoteMediaIds } from './noteMedia';
import {
  buildPageTextEntryId,
} from './searchIndexEngine';
import {
  STUDY_VAULT_BOOK_ID,
  STUDY_VAULT_SLOTS_META_ID,
  type StudyVaultIndexPlan,
  type StudyVaultSlotMap,
} from './vaultSearchIndex';

export const VADE_DB_NAME = 'vade_offline_library_v1';
export const VADE_DB_VERSION = 6;

const DB_NAME = VADE_DB_NAME;
const DB_VERSION = VADE_DB_VERSION;

const STORE_BLOBS = 'pdf_blobs';
const STORE_BOOKS = 'books';
const STORE_ANNOTATIONS = 'annotations';
const STORE_CARDS = 'cards';
const STORE_LOGS = 'logs';
const STORE_CARD_IMAGES = 'card_images';
export const STORE_PAGE_TEXT = 'page_text_index';
export const STORE_INVERTED_POSTINGS = 'inverted_postings';
export const STORE_INDEX_META = 'index_meta';
export const STORE_CONCEPT_FACTS = 'concept_facts';
const STORE_STUDY_NOTEBOOKS = 'study_notebooks';
const STORE_STUDY_NOTE_FOLDERS = 'study_note_folders';
const STORE_STUDY_NOTES = 'study_notes';
const STORE_NOTE_MEDIA = 'note_media';
const STORE_NOTE_MEDIA_META = 'note_media_meta';

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_BLOBS)) {
        db.createObjectStore(STORE_BLOBS);
      }
      if (!db.objectStoreNames.contains(STORE_BOOKS)) {
        db.createObjectStore(STORE_BOOKS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_ANNOTATIONS)) {
        const annStore = db.createObjectStore(STORE_ANNOTATIONS, { keyPath: 'id' });
        annStore.createIndex('by_book', 'bookId', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORE_CARDS)) {
        db.createObjectStore(STORE_CARDS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_LOGS)) {
        db.createObjectStore(STORE_LOGS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_CARD_IMAGES)) {
        db.createObjectStore(STORE_CARD_IMAGES);
      }
      if (!db.objectStoreNames.contains(STORE_PAGE_TEXT)) {
        const idxStore = db.createObjectStore(STORE_PAGE_TEXT, { keyPath: 'id' });
        idxStore.createIndex('by_book', 'bookId', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORE_INVERTED_POSTINGS)) {
        db.createObjectStore(STORE_INVERTED_POSTINGS, { keyPath: 'token' });
      }
      if (!db.objectStoreNames.contains(STORE_INDEX_META)) {
        db.createObjectStore(STORE_INDEX_META, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_CONCEPT_FACTS)) {
        const factStore = db.createObjectStore(STORE_CONCEPT_FACTS, { keyPath: 'id' });
        factStore.createIndex('by_book', 'bookId', { unique: false });
        factStore.createIndex('by_concept', 'conceptIds', { unique: false, multiEntry: true });
      }
      if (!db.objectStoreNames.contains(STORE_STUDY_NOTEBOOKS)) {
        db.createObjectStore(STORE_STUDY_NOTEBOOKS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_STUDY_NOTE_FOLDERS)) {
        const folderStore = db.createObjectStore(STORE_STUDY_NOTE_FOLDERS, { keyPath: 'id' });
        folderStore.createIndex('by_notebook', 'notebookId', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORE_STUDY_NOTES)) {
        const noteStore = db.createObjectStore(STORE_STUDY_NOTES, { keyPath: 'id' });
        noteStore.createIndex('by_notebook', 'notebookId', { unique: false });
        noteStore.createIndex('by_folder', 'folderId', { unique: false });
        noteStore.createIndex('by_daily_date', 'dailyDateIso', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORE_NOTE_MEDIA)) {
        db.createObjectStore(STORE_NOTE_MEDIA);
      }
      if (!db.objectStoreNames.contains(STORE_NOTE_MEDIA_META)) {
        const mediaMetaStore = db.createObjectStore(STORE_NOTE_MEDIA_META, { keyPath: 'id' });
        mediaMetaStore.createIndex('by_fileName', 'fileName', { unique: false });
      }
    };
    req.onsuccess = () => {
      const db = req.result;
      db.onversionchange = () => {
        db.close();
        dbPromise = null;
      };
      db.onclose = () => {
        dbPromise = null;
      };
      resolve(db);
    };
    req.onerror = () => {
      dbPromise = null;
      reject(req.error ?? new Error('Failed to open offline IndexedDB database.'));
    };
    req.onblocked = () => {
      dbPromise = null;
      reject(new Error('Offline database upgrade is blocked by another open tab.'));
    };
  });
  return dbPromise;
}

function txPromise<T>(
  storeName: string,
  mode: IDBTransactionMode,
  fn: (store: IDBObjectStore) => IDBRequest<T>
): Promise<T> {
  return openDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        let settled = false;
        let hasResult = false;
        let result!: T;
        const fail = (err: unknown) => {
          if (settled) return;
          settled = true;
          reject(err ?? new Error(`IndexedDB transaction failed on ${storeName}`));
        };
        const tx = db.transaction(storeName, mode);
        const store = tx.objectStore(storeName);
        const req = fn(store);
        req.onsuccess = () => {
          hasResult = true;
          result = req.result;
          if (mode === 'readonly' && !settled) {
            settled = true;
            resolve(result);
          }
        };
        req.onerror = () => fail(req.error);
        tx.oncomplete = () => {
          if (!settled) {
            settled = true;
            resolve(hasResult ? result : (undefined as T));
          }
        };
        tx.onerror = () => fail(tx.error);
        tx.onabort = () => fail(tx.error ?? new Error(`IndexedDB transaction aborted on ${storeName}`));
      })
  );
}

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

export async function saveBookMeta(book: TextbookMeta): Promise<void> {
  pendingBookMetaWrites.delete(book.id);
  const timer = pendingBookMetaTimers.get(book.id);
  if (timer !== undefined) {
    clearTimeout(timer);
    pendingBookMetaTimers.delete(book.id);
  }
  await txPromise(STORE_BOOKS, 'readwrite', (store) => store.put(book));
}

const pendingBookMetaWrites = new Map<string, TextbookMeta>();
const pendingBookMetaTimers = new Map<string, ReturnType<typeof setTimeout>>();

/**
 * Coalesces rapid `TextbookMeta` writes (e.g. visited-page turns while skimming)
 * into a single IndexedDB transaction per `book.id`.
 */
export function scheduleCoalescedBookSave(book: TextbookMeta, delayMs = 600): void {
  pendingBookMetaWrites.set(book.id, book);
  const existingTimer = pendingBookMetaTimers.get(book.id);
  if (existingTimer !== undefined) {
    clearTimeout(existingTimer);
  }
  const timer = setTimeout(() => {
    pendingBookMetaTimers.delete(book.id);
    const latest = pendingBookMetaWrites.get(book.id);
    if (!latest) return;
    pendingBookMetaWrites.delete(book.id);
    void txPromise(STORE_BOOKS, 'readwrite', (store) => store.put(latest)).catch(() => {
      // Non-fatal background flush failure
    });
  }, Math.max(0, delayMs));
  pendingBookMetaTimers.set(book.id, timer);
}

export function cancelCoalescedBookSave(bookId: string): void {
  pendingBookMetaWrites.delete(bookId);
  const timer = pendingBookMetaTimers.get(bookId);
  if (timer !== undefined) {
    clearTimeout(timer);
    pendingBookMetaTimers.delete(bookId);
  }
}

export async function flushCoalescedBookSaves(bookId?: string): Promise<void> {
  const entries: TextbookMeta[] = [];
  if (bookId) {
    const timer = pendingBookMetaTimers.get(bookId);
    if (timer !== undefined) {
      clearTimeout(timer);
      pendingBookMetaTimers.delete(bookId);
    }
    const pending = pendingBookMetaWrites.get(bookId);
    if (pending) {
      pendingBookMetaWrites.delete(bookId);
      entries.push(pending);
    }
  } else {
    for (const timer of pendingBookMetaTimers.values()) {
      clearTimeout(timer);
    }
    pendingBookMetaTimers.clear();
    for (const pending of pendingBookMetaWrites.values()) {
      entries.push(pending);
    }
    pendingBookMetaWrites.clear();
  }

  if (entries.length === 0) return;
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_BOOKS, 'readwrite');
    const store = tx.objectStore(STORE_BOOKS);
    for (const book of entries) {
      store.put(book);
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error('Coalesced book save flush aborted'));
  });
}

export async function deleteBookWithOptions(
  bookId: string,
  options: { deleteLinkedCards: boolean }
): Promise<{ deletedCardIds: string[]; deletedImageIds: string[] }> {
  cancelCoalescedBookSave(bookId);
  const db = await openDb();
  const deletedCardIds: string[] = [];
  const deletedImageIds: string[] = [];

  await new Promise<void>((resolve, reject) => {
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

    const tx = db.transaction(stores, 'readwrite');
    tx.objectStore(STORE_BOOKS).delete(bookId);
    tx.objectStore(STORE_BLOBS).delete(bookId);

    const annIdx = tx.objectStore(STORE_ANNOTATIONS).index('by_book');
    const annCursorReq = annIdx.openCursor(IDBKeyRange.only(bookId));
    annCursorReq.onsuccess = () => {
      const cursor = annCursorReq.result;
      if (cursor) {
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
      const getAllReq = cardStore.getAll();
      getAllReq.onsuccess = () => {
        const allCards = (getAllReq.result as StudyCard[]) ?? [];
        const remainingCards = allCards.filter((c) => c.bookId !== bookId);
        const stillReferencedImages = new Set(
          remainingCards
            .map((c) => c.imageBlobId)
            .filter((id): id is string => Boolean(id))
        );
        const candidateImageIds = new Set<string>();

        for (const card of allCards) {
          if (card.bookId !== bookId) continue;
          cardStore.delete(card.id);
          deletedCardIds.push(card.id);
          if (card.imageBlobId && !stillReferencedImages.has(card.imageBlobId)) {
            candidateImageIds.add(card.imageBlobId);
          }
        }

        for (const imgId of candidateImageIds) {
          imgStore.delete(imgId);
          deletedImageIds.push(imgId);
        }
      };
    }

    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error('Book deletion transaction aborted'));
  });

  return { deletedCardIds, deletedImageIds };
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

export async function saveAnnotationsBatch(annotations: PdfAnnotation[]): Promise<void> {
  if (annotations.length === 0) return;
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_ANNOTATIONS, 'readwrite');
    const store = tx.objectStore(STORE_ANNOTATIONS);
    for (const ann of annotations) {
      store.put(ann);
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error('Annotation batch save aborted'));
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

export async function saveCard(card: StudyCard): Promise<void> {
  await txPromise(STORE_CARDS, 'readwrite', (store) => store.put(card));
}

export async function saveCardsBatch(cards: StudyCard[]): Promise<void> {
  if (cards.length === 0) return;
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_CARDS, 'readwrite');
    const store = tx.objectStore(STORE_CARDS);
    for (const card of cards) {
      store.put(card);
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error('Card batch save aborted'));
  });
}

/**
 * Deletes a StudyCard and removes its orphaned WebP diagram Blob from `card_images`
 * only if no other card shares the same `imageBlobId` (safe for multi-card image occlusion).
 */
export async function deleteCard(id: string): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction([STORE_CARDS, STORE_CARD_IMAGES], 'readwrite');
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

    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error('Card deletion aborted'));
  });
}

export async function getAllLogs(): Promise<ReadingSessionLog[]> {
  const list = await txPromise<ReadingSessionLog[]>(STORE_LOGS, 'readonly', (store) => store.getAll());
  return list.sort((a, b) => b.completedAt - a.completedAt);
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
 * standalone study notebooks/folders/notes, and optional card image WebP blobs) into IndexedDB
 * without touching local PDF binary blobs.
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
  replaceCardImages?: boolean;
  noteMediaMeta?: StudyNoteMediaMeta[];
  noteMediaBlobs?: Record<string, Blob>;
  replaceNoteMedia?: boolean;
}): Promise<void> {
  pendingStudyNoteWrites.clear();
  for (const timer of pendingStudyNoteTimers.values()) {
    clearTimeout(timer);
  }
  pendingStudyNoteTimers.clear();

  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const storeNames = [
      STORE_BOOKS,
      STORE_ANNOTATIONS,
      STORE_CARDS,
      STORE_LOGS,
      STORE_CARD_IMAGES,
      STORE_STUDY_NOTEBOOKS,
      STORE_STUDY_NOTE_FOLDERS,
      STORE_STUDY_NOTES,
      STORE_NOTE_MEDIA_META,
      STORE_NOTE_MEDIA,
    ];
    const tx = db.transaction(storeNames, 'readwrite');

    const bookStore = tx.objectStore(STORE_BOOKS);
    bookStore.clear();
    for (const book of snapshot.books) {
      bookStore.put(book);
    }

    const annStore = tx.objectStore(STORE_ANNOTATIONS);
    annStore.clear();
    for (const ann of snapshot.annotations) {
      annStore.put(ann);
    }

    const cardStore = tx.objectStore(STORE_CARDS);
    cardStore.clear();
    for (const card of snapshot.cards) {
      cardStore.put(card);
    }

    const logStore = tx.objectStore(STORE_LOGS);
    logStore.clear();
    for (const log of snapshot.logs) {
      logStore.put(log);
    }

    const notebookStore = tx.objectStore(STORE_STUDY_NOTEBOOKS);
    notebookStore.clear();
    for (const nb of snapshot.studyNotebooks ?? []) {
      notebookStore.put(nb);
    }

    const folderStore = tx.objectStore(STORE_STUDY_NOTE_FOLDERS);
    folderStore.clear();
    for (const folder of snapshot.studyNoteFolders ?? []) {
      folderStore.put(folder);
    }

    const noteStore = tx.objectStore(STORE_STUDY_NOTES);
    noteStore.clear();
    for (const note of snapshot.studyNotes ?? []) {
      noteStore.put(note);
    }

    const imgStore = tx.objectStore(STORE_CARD_IMAGES);
    if (snapshot.replaceCardImages) {
      imgStore.clear();
    }
    if (snapshot.cardImageBlobs) {
      for (const [id, blob] of Object.entries(snapshot.cardImageBlobs)) {
        imgStore.put(blob, id);
      }
    }

    const mediaMetaStore = tx.objectStore(STORE_NOTE_MEDIA_META);
    const mediaBlobStore = tx.objectStore(STORE_NOTE_MEDIA);
    if (snapshot.replaceNoteMedia) {
      mediaMetaStore.clear();
      mediaBlobStore.clear();
    }
    if (snapshot.noteMediaMeta) {
      for (const meta of snapshot.noteMediaMeta) {
        mediaMetaStore.put(meta);
      }
    }
    if (snapshot.noteMediaBlobs) {
      for (const [id, blob] of Object.entries(snapshot.noteMediaBlobs)) {
        mediaBlobStore.put(blob, id);
      }
    }

    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error('Workspace restore aborted'));
  });
}

// ============================================================================
// Standalone Study Notebooks, Nested Folders & Study Notes (Obsidian Vault)
// ============================================================================

const pendingStudyNoteWrites = new Map<string, StudyNote>();
const pendingStudyNoteTimers = new Map<string, ReturnType<typeof setTimeout>>();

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
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_STUDY_NOTEBOOKS, 'readwrite');
    const store = tx.objectStore(STORE_STUDY_NOTEBOOKS);
    for (const notebook of notebooks) {
      store.put(notebook);
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error('Study notebooks batch save aborted'));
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
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_STUDY_NOTE_FOLDERS, 'readwrite');
    const store = tx.objectStore(STORE_STUDY_NOTE_FOLDERS);
    for (const folder of folders) {
      store.put(folder);
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error('Folder batch save aborted'));
  });
}

export async function deleteStudyNoteFoldersBatch(folderIds: string[]): Promise<void> {
  if (folderIds.length === 0) return;
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_STUDY_NOTE_FOLDERS, 'readwrite');
    const store = tx.objectStore(STORE_STUDY_NOTE_FOLDERS);
    for (const id of folderIds) {
      store.delete(id);
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error('Folder batch delete aborted'));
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

export async function saveStudyNote(note: StudyNote): Promise<void> {
  pendingStudyNoteWrites.delete(note.id);
  const timer = pendingStudyNoteTimers.get(note.id);
  if (timer !== undefined) {
    clearTimeout(timer);
    pendingStudyNoteTimers.delete(note.id);
  }
  await txPromise(STORE_STUDY_NOTES, 'readwrite', (store) => store.put(note));
}

export async function saveStudyNotesBatch(notes: StudyNote[]): Promise<void> {
  if (notes.length === 0) return;
  for (const n of notes) {
    pendingStudyNoteWrites.delete(n.id);
    const timer = pendingStudyNoteTimers.get(n.id);
    if (timer !== undefined) {
      clearTimeout(timer);
      pendingStudyNoteTimers.delete(n.id);
    }
  }
  const db = await openDb();
  const CHUNK_SIZE = 75;
  for (let start = 0; start < notes.length; start += CHUNK_SIZE) {
    const chunk = notes.slice(start, start + CHUNK_SIZE);
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_STUDY_NOTES, 'readwrite');
      const store = tx.objectStore(STORE_STUDY_NOTES);
      for (const note of chunk) {
        store.put(note);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error ?? new Error('Study notes batch save aborted'));
    });
    if (start + CHUNK_SIZE < notes.length) {
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
  }
}

export function scheduleCoalescedStudyNoteSave(note: StudyNote, delayMs = 450): void {
  pendingStudyNoteWrites.set(note.id, note);
  const existingTimer = pendingStudyNoteTimers.get(note.id);
  if (existingTimer !== undefined) {
    clearTimeout(existingTimer);
  }
  const timer = setTimeout(() => {
    pendingStudyNoteTimers.delete(note.id);
    const latest = pendingStudyNoteWrites.get(note.id);
    if (!latest) return;
    pendingStudyNoteWrites.delete(note.id);
    void txPromise(STORE_STUDY_NOTES, 'readwrite', (store) => store.put(latest)).catch(() => {
      // Non-fatal background flush failure
    });
  }, Math.max(0, delayMs));
  pendingStudyNoteTimers.set(note.id, timer);
}

export function cancelCoalescedStudyNoteSave(noteId: string): void {
  pendingStudyNoteWrites.delete(noteId);
  const timer = pendingStudyNoteTimers.get(noteId);
  if (timer !== undefined) {
    clearTimeout(timer);
    pendingStudyNoteTimers.delete(noteId);
  }
}

export async function flushCoalescedStudyNoteSaves(noteId?: string): Promise<void> {
  const entries: StudyNote[] = [];
  if (noteId) {
    const timer = pendingStudyNoteTimers.get(noteId);
    if (timer !== undefined) {
      clearTimeout(timer);
      pendingStudyNoteTimers.delete(noteId);
    }
    const pending = pendingStudyNoteWrites.get(noteId);
    if (pending) {
      pendingStudyNoteWrites.delete(noteId);
      entries.push(pending);
    }
  } else {
    for (const timer of pendingStudyNoteTimers.values()) {
      clearTimeout(timer);
    }
    pendingStudyNoteTimers.clear();
    for (const pending of pendingStudyNoteWrites.values()) {
      entries.push(pending);
    }
    pendingStudyNoteWrites.clear();
  }

  if (entries.length === 0) return;
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_STUDY_NOTES, 'readwrite');
    const store = tx.objectStore(STORE_STUDY_NOTES);
    for (const note of entries) {
      store.put(note);
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error('Coalesced study note save flush aborted'));
  });
}

export async function deleteStudyNote(id: string): Promise<void> {
  cancelCoalescedStudyNoteSave(id);
  await txPromise(STORE_STUDY_NOTES, 'readwrite', (store) => store.delete(id));
}

export async function saveNoteMediaAsset(meta: StudyNoteMediaMeta, blob: Blob): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction([STORE_NOTE_MEDIA_META, STORE_NOTE_MEDIA], 'readwrite');
    tx.objectStore(STORE_NOTE_MEDIA_META).put(meta);
    tx.objectStore(STORE_NOTE_MEDIA).put(blob, meta.id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error('Note media asset save aborted'));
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
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction([STORE_NOTE_MEDIA_META, STORE_NOTE_MEDIA], 'readwrite');
      const metaStore = tx.objectStore(STORE_NOTE_MEDIA_META);
      const blobStore = tx.objectStore(STORE_NOTE_MEDIA);
      for (const item of chunk) {
        metaStore.put(item.meta);
        blobStore.put(item.blob, item.meta.id);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error ?? new Error('Note media batch save aborted'));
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
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction([STORE_NOTE_MEDIA_META, STORE_NOTE_MEDIA], 'readwrite');
    tx.objectStore(STORE_NOTE_MEDIA_META).delete(mediaId);
    tx.objectStore(STORE_NOTE_MEDIA).delete(mediaId);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error('Note media delete aborted'));
  });
}

export async function clearAllNoteMediaAssets(): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction([STORE_NOTE_MEDIA_META, STORE_NOTE_MEDIA], 'readwrite');
    tx.objectStore(STORE_NOTE_MEDIA_META).clear();
    tx.objectStore(STORE_NOTE_MEDIA).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error('Note media clear aborted'));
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
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction([STORE_NOTE_MEDIA_META, STORE_NOTE_MEDIA], 'readwrite');
    const metaStore = tx.objectStore(STORE_NOTE_MEDIA_META);
    const blobStore = tx.objectStore(STORE_NOTE_MEDIA);
    for (const o of orphans) {
      metaStore.delete(o.id);
      blobStore.delete(o.id);
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error('Orphaned note media purge aborted'));
  });
  return { purgedCount: orphans.length, freedBytes };
}

export async function savePageTextEntries(entries: IndexedPageTextEntry[]): Promise<void> {
  if (entries.length === 0) return;
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_PAGE_TEXT, 'readwrite');
    const store = tx.objectStore(STORE_PAGE_TEXT);
    for (const entry of entries) {
      store.put(entry);
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error('Page text index save aborted'));
  });
}

export async function savePageTextEntriesChunked(
  entries: IndexedPageTextEntry[],
  chunkSize = 400,
  onProgress?: (saved: number, total: number) => void
): Promise<void> {
  if (entries.length === 0) return;
  const step = Math.max(50, chunkSize);
  let saved = 0;
  for (let i = 0; i < entries.length; i += step) {
    const slice = entries.slice(i, i + step);
    await savePageTextEntries(slice);
    saved += slice.length;
    onProgress?.(saved, entries.length);
    if (i + step < entries.length) {
      await new Promise((r) => setTimeout(r, 0));
    }
  }
}

export async function getIndexedPageEntry(
  bookId: string,
  pageNumber: number
): Promise<IndexedPageTextEntry | undefined> {
  const id = `${bookId}::${pageNumber}`;
  return txPromise<IndexedPageTextEntry | undefined>(STORE_PAGE_TEXT, 'readonly', (store) =>
    store.get(id)
  );
}

export async function getIndexedPagesForBook(bookId: string): Promise<IndexedPageTextEntry[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_PAGE_TEXT, 'readonly');
    const store = tx.objectStore(STORE_PAGE_TEXT);
    const idx = store.index('by_book');
    const req = idx.getAll(IDBKeyRange.only(bookId));
    req.onsuccess = () => {
      const byIndex = (req.result as IndexedPageTextEntry[]) ?? [];
      if (byIndex.length > 0) {
        resolve(byIndex);
        return;
      }
      const keyReq = store.getAll(IDBKeyRange.bound(`${bookId}::`, `${bookId}::\uffff`));
      keyReq.onsuccess = () => resolve((keyReq.result as IndexedPageTextEntry[]) ?? []);
      keyReq.onerror = () => resolve([]);
    };
    req.onerror = () => reject(req.error);
    tx.onabort = () => reject(tx.error ?? new Error('Page text index read aborted'));
  });
}

/**
 * Lightweight streaming cursor lookup returning only `{ pageNumber -> indexVersion }`
 * for a textbook without holding megabytes of full-text strings in RAM simultaneously.
 */
export async function getIndexedPageVersionsForBook(
  bookId: string
): Promise<Map<number, number>> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const versions = new Map<number, number>();
    const tx = db.transaction(STORE_PAGE_TEXT, 'readonly');
    const store = tx.objectStore(STORE_PAGE_TEXT);
    const idx = store.index('by_book');

    const scanFallbackRange = () => {
      const fallbackReq = store.openCursor(IDBKeyRange.bound(`${bookId}::`, `${bookId}::\uffff`));
      fallbackReq.onsuccess = () => {
        const cursor = fallbackReq.result;
        if (!cursor) return;
        const entry = cursor.value as IndexedPageTextEntry | undefined;
        if (entry && typeof entry.pageNumber === 'number') {
          versions.set(entry.pageNumber, entry.indexVersion ?? 1);
        }
        cursor.continue();
      };
      fallbackReq.onerror = () => {
        // Leave partial map; transaction error handler handles fatal failures
      };
    };

    const req = idx.openCursor(IDBKeyRange.only(bookId));
    req.onsuccess = () => {
      const cursor = req.result;
      if (cursor) {
        const entry = cursor.value as IndexedPageTextEntry | undefined;
        if (entry && typeof entry.pageNumber === 'number') {
          versions.set(entry.pageNumber, entry.indexVersion ?? 1);
        }
        cursor.continue();
      } else if (versions.size === 0) {
        scanFallbackRange();
      }
    };
    req.onerror = () => reject(req.error);
    tx.oncomplete = () => resolve(versions);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error('Page version index scan aborted'));
  });
}

/**
 * Lightweight streaming cursor lookup returning `{ versions, lowTextPages }`
 * so Re-OCR scans can target only image-only / low-text pages without
 * deserializing an entire textbook into memory.
 */
export async function getIndexedPageTextStatsForBook(
  bookId: string,
  lowTextMaxChars = 24
): Promise<{ versions: Map<number, number>; lowTextPages: Set<number> }> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const versions = new Map<number, number>();
    const lowTextPages = new Set<number>();
    const tx = db.transaction(STORE_PAGE_TEXT, 'readonly');
    const store = tx.objectStore(STORE_PAGE_TEXT);
    const idx = store.index('by_book');

    const recordEntry = (entry: IndexedPageTextEntry | undefined) => {
      if (!entry || typeof entry.pageNumber !== 'number') return;
      versions.set(entry.pageNumber, entry.indexVersion ?? 1);
      const compactLen = (entry.text ?? '').replace(/\s+/g, '').length;
      if (compactLen < lowTextMaxChars) {
        lowTextPages.add(entry.pageNumber);
      }
    };

    const scanFallbackRange = () => {
      const fallbackReq = store.openCursor(IDBKeyRange.bound(`${bookId}::`, `${bookId}::\uffff`));
      fallbackReq.onsuccess = () => {
        const cursor = fallbackReq.result;
        if (!cursor) return;
        recordEntry(cursor.value as IndexedPageTextEntry | undefined);
        cursor.continue();
      };
      fallbackReq.onerror = () => {
        // Leave partial map; transaction error handler handles fatal failures
      };
    };

    const req = idx.openCursor(IDBKeyRange.only(bookId));
    req.onsuccess = () => {
      const cursor = req.result;
      if (cursor) {
        recordEntry(cursor.value as IndexedPageTextEntry | undefined);
        cursor.continue();
      } else if (versions.size === 0) {
        scanFallbackRange();
      }
    };
    req.onerror = () => reject(req.error);
    tx.oncomplete = () => resolve({ versions, lowTextPages });
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error('Page text stats index scan aborted'));
  });
}

/**
 * Targeted O(K) fetch of specific `${bookId}::${pageNumber}` entries after BM25 inverted ranking.
 * Reads only the top-K matching pages instead of loading 28,000+ pages into memory.
 */
export async function getIndexedPagesByIds(
  ids: string[]
): Promise<Record<string, IndexedPageTextEntry>> {
  if (ids.length === 0) return {};
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const out: Record<string, IndexedPageTextEntry> = {};
    const tx = db.transaction(STORE_PAGE_TEXT, 'readonly');
    const store = tx.objectStore(STORE_PAGE_TEXT);
    for (const id of ids) {
      const req = store.get(id);
      req.onsuccess = () => {
        if (req.result) {
          out[id] = req.result as IndexedPageTextEntry;
        }
      };
    }
    tx.oncomplete = () => resolve(out);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error('Targeted page lookup aborted'));
  });
}

export async function getAllIndexedPagesByBook(): Promise<Record<string, IndexedPageTextEntry[]>> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const byBook: Record<string, IndexedPageTextEntry[]> = {};
    const tx = db.transaction(STORE_PAGE_TEXT, 'readonly');
    const req = tx.objectStore(STORE_PAGE_TEXT).openCursor();
    req.onsuccess = () => {
      const cursor = req.result;
      if (cursor) {
        const entry = cursor.value as IndexedPageTextEntry;
        if (entry && entry.bookId) {
          if (!byBook[entry.bookId]) byBook[entry.bookId] = [];
          byBook[entry.bookId].push(entry);
        }
        cursor.continue();
      }
    };
    tx.oncomplete = () => resolve(byBook);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error('Full page text index export read aborted'));
  });
}

export async function getBookIndexStatsByBook(): Promise<Record<string, BookIndexStorageStats>> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const stats: Record<string, BookIndexStorageStats> = {};
    const tx = db.transaction(STORE_PAGE_TEXT, 'readonly');
    const req = tx.objectStore(STORE_PAGE_TEXT).openCursor();
    req.onsuccess = () => {
      const cursor = req.result;
      if (cursor) {
        const entry = cursor.value as IndexedPageTextEntry;
        if (entry && entry.bookId) {
          const cur = stats[entry.bookId] ?? { total: 0, v2: 0, legacy: 0, bytes: 0 };
          cur.total += 1;
          if ((entry.indexVersion ?? 1) >= CURRENT_INDEX_VERSION) {
            cur.v2 += 1;
          } else {
            cur.legacy += 1;
          }
          cur.bytes += (entry.text?.length ?? 0) + 28;
          stats[entry.bookId] = cur;
        }
        cursor.continue();
      }
    };
    tx.oncomplete = () => resolve(stats);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error('Page text stats scan aborted'));
  });
}

export async function getAllIndexedPageCountsByBook(): Promise<Record<string, number>> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const counts: Record<string, number> = {};
    const tx = db.transaction(STORE_PAGE_TEXT, 'readonly');
    const idx = tx.objectStore(STORE_PAGE_TEXT).index('by_book');
    const req = idx.openKeyCursor();
    req.onsuccess = () => {
      const cursor = req.result;
      if (cursor) {
        const bookId = String(cursor.key);
        counts[bookId] = (counts[bookId] ?? 0) + 1;
        cursor.continue();
      }
    };
    tx.oncomplete = () => resolve(counts);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error('Page text count aborted'));
  });
}

/**
 * Scans ONLY primary keys (`${bookId}::${pageNumber}`) via openKeyCursor() without
 * reading any page text strings into memory — safe for 30,000+ indexed pages on mobile.
 */
export async function getIndexedPageNumbersByBook(): Promise<Record<string, Set<number>>> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const byBook: Record<string, Set<number>> = {};
    const tx = db.transaction(STORE_PAGE_TEXT, 'readonly');
    const req = tx.objectStore(STORE_PAGE_TEXT).openKeyCursor();
    req.onsuccess = () => {
      const cursor = req.result;
      if (cursor) {
        const key = String(cursor.key);
        const sepIdx = key.lastIndexOf('::');
        if (sepIdx > 0) {
          const bookId = key.slice(0, sepIdx);
          const pageNum = Number(key.slice(sepIdx + 2));
          if (Number.isInteger(pageNum) && pageNum >= 1) {
            let set = byBook[bookId];
            if (!set) {
              set = new Set<number>();
              byBook[bookId] = set;
            }
            set.add(pageNum);
          }
        }
        cursor.continue();
      }
    };
    tx.oncomplete = () => resolve(byBook);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error('Indexed page number scan aborted'));
  });
}

export async function deletePageTextIndexForBook(bookId: string): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_PAGE_TEXT, 'readwrite');
    const idx = tx.objectStore(STORE_PAGE_TEXT).index('by_book');
    const req = idx.openCursor(IDBKeyRange.only(bookId));
    req.onsuccess = () => {
      const cursor = req.result;
      if (cursor) {
        cursor.delete();
        cursor.continue();
      }
    };
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error('Page text index deletion aborted'));
  });
}

export async function getStudyVaultSlotMap(): Promise<StudyVaultSlotMap | null> {
  const res = await txPromise<StudyVaultSlotMap | undefined>(STORE_INDEX_META, 'readonly', (store) =>
    store.get(STUDY_VAULT_SLOTS_META_ID)
  );
  return res ?? null;
}

export async function saveStudyVaultSlotMap(slotMap: StudyVaultSlotMap): Promise<void> {
  await txPromise(STORE_INDEX_META, 'readwrite', (store) => store.put(slotMap));
}

export async function deleteStudyVaultSlotMap(): Promise<void> {
  await txPromise(STORE_INDEX_META, 'readwrite', (store) => store.delete(STUDY_VAULT_SLOTS_META_ID));
}

export async function applyStudyVaultIndexEntries(plan: StudyVaultIndexPlan): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction([STORE_PAGE_TEXT, STORE_INDEX_META], 'readwrite');
    const pageStore = tx.objectStore(STORE_PAGE_TEXT);
    const metaStore = tx.objectStore(STORE_INDEX_META);

    for (const entry of plan.changedEntries) {
      pageStore.put(entry);
    }
    for (const slotPage of plan.deletedSlotPages) {
      pageStore.delete(buildPageTextEntryId(STUDY_VAULT_BOOK_ID, slotPage));
    }
    metaStore.put(plan.nextMap);

    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error('Study vault index transaction aborted'));
  });
}

export async function clearAllPageTextIndexes(): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction([STORE_PAGE_TEXT, STORE_INDEX_META], 'readwrite');
    tx.objectStore(STORE_PAGE_TEXT).clear();
    tx.objectStore(STORE_INDEX_META).delete(STUDY_VAULT_SLOTS_META_ID);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error('Clear search index aborted'));
  });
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
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_CARD_IMAGES, 'readwrite');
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
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error('Orphaned image cleanup aborted'));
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

