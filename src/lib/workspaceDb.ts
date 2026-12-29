export const VADE_DB_NAME = 'vade_offline_library_v1';
// v6 databases opened first by the search worker may lack all note stores.
export const VADE_DB_VERSION = 8;
export const STORE_OCR_REVIEW = 'ocr_review';

export const STORE_BLOBS = 'pdf_blobs';
export const STORE_BOOKS = 'books';
export const STORE_ANNOTATIONS = 'annotations';
export const STORE_CARDS = 'cards';
export const STORE_LOGS = 'logs';
export const STORE_CARD_IMAGES = 'card_images';
export const STORE_PAGE_TEXT = 'page_text_index';
export const STORE_INVERTED_POSTINGS = 'inverted_postings';
export const STORE_INDEX_META = 'index_meta';
export const STORE_CONCEPT_FACTS = 'concept_facts';
export const STORE_STUDY_NOTEBOOKS = 'study_notebooks';
export const STORE_STUDY_NOTE_FOLDERS = 'study_note_folders';
export const STORE_STUDY_NOTES = 'study_notes';
export const STORE_NOTE_MEDIA = 'note_media';
export const STORE_NOTE_MEDIA_META = 'note_media_meta';

function upgrade(db: IDBDatabase, tx: IDBTransaction) {
  function store(name: string, keyPath: string | null = 'id') {
    return db.objectStoreNames.contains(name)
      ? tx.objectStore(name)
      : db.createObjectStore(name, { keyPath });
  }
  function index(s: IDBObjectStore, name: string, key: string, multiEntry = false) {
    if (!s.indexNames.contains(name)) s.createIndex(name, key, { multiEntry });
  }
  store(STORE_BLOBS, null);
  store(STORE_BOOKS);
  index(store(STORE_ANNOTATIONS), 'by_book', 'bookId');
  store(STORE_CARDS);
  store(STORE_LOGS);
  store(STORE_CARD_IMAGES, null);
  index(store(STORE_PAGE_TEXT), 'by_book', 'bookId');
  index(store(STORE_OCR_REVIEW), 'by_book', 'bookId');
  store(STORE_INVERTED_POSTINGS, 'token');
  store(STORE_INDEX_META);
  const facts = store(STORE_CONCEPT_FACTS);
  index(facts, 'by_book', 'bookId');
  index(facts, 'by_concept', 'conceptIds', true);
  store(STORE_STUDY_NOTEBOOKS);
  index(store(STORE_STUDY_NOTE_FOLDERS), 'by_notebook', 'notebookId');
  const notes = store(STORE_STUDY_NOTES);
  index(notes, 'by_notebook', 'notebookId');
  index(notes, 'by_folder', 'folderId');
  index(notes, 'by_daily_date', 'dailyDateIso');
  store(STORE_NOTE_MEDIA, null);
  index(store(STORE_NOTE_MEDIA_META), 'by_fileName', 'fileName');
}

let cached: Promise<IDBDatabase> | undefined;

/** One connection per JS context. A late success must never replace a retry. */
export function openDb(): Promise<IDBDatabase> {
  if (cached) return cached;
  const pending = new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open(VADE_DB_NAME, VADE_DB_VERSION);
    const reset = () => {
      if (cached === pending) cached = undefined;
    };
    const fail = (error: unknown) => {
      clearTimeout(timer);
      reset();
      reject(error);
    };
    const timer = setTimeout(() => fail(new Error('Timed out opening Vade offline database.')), 12_000);
    req.onupgradeneeded = () => upgrade(req.result, req.transaction!);
    req.onerror = () => fail(req.error ?? new Error('Failed to open offline database.'));
    req.onblocked = () => fail(new Error('Offline database upgrade blocked. Close other Vade tabs and retry.'));
    req.onsuccess = () => {
      clearTimeout(timer);
      const db = req.result;
      if (cached !== pending) return db.close();
      db.onversionchange = () => {
        reset();
        db.close();
      };
      db.onclose = reset;
      resolve(db);
    };
  });
  cached = pending;
  // indexedDB.open can also throw synchronously, e.g. in restricted WebViews.
  void pending.catch(() => {
    if (cached === pending) cached = undefined;
  });
  return pending;
}

/** Queue all requests synchronously. A thrown put() does not itself abort prior clears. */
export function writeTransaction(
  db: IDBDatabase, stores: string | string[], enqueue: (tx: IDBTransaction) => void
): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(stores, 'readwrite');
    let cause: unknown;
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(cause ?? tx.error ?? new Error(`Write aborted on ${stores}`));
    try {
      enqueue(tx);
    } catch (err) {
      cause = err;
      tx.abort();
    }
  });
}

export async function txPromise<T>(
  name: string, mode: IDBTransactionMode, enqueue: (store: IDBObjectStore) => IDBRequest<T>
): Promise<T> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(name, mode);
    tx.onabort = () => reject(tx.error ?? new Error(`Transaction aborted on ${name}`));
    const request = enqueue(tx.objectStore(name));
    tx.oncomplete = () => resolve(request.result);
  });
}
