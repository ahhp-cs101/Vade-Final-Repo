import { openDb, txPromise, writeTransaction, STORE_PAGE_TEXT, STORE_INDEX_META, STORE_OCR_REVIEW } from './workspaceDb';
import { buildPageTextEntryId, CURRENT_INDEX_VERSION, sharedPageTextLruCache, type IndexedPageTextEntry } from './searchIndexEngine';
import type { BookIndexStorageStats } from './storageHygiene';
import {
  STUDY_VAULT_BOOK_ID,
  STUDY_VAULT_SLOTS_META_ID,
  type StudyVaultIndexPlan,
  type StudyVaultSlotMap,
} from './vaultSearchIndex';

export async function savePageTextEntries(entries: IndexedPageTextEntry[]): Promise<void> {
  if (entries.length === 0) return;
  const db = await openDb();
  const committed = new Map<string,IndexedPageTextEntry>();
  await writeTransaction(db, STORE_PAGE_TEXT, (tx) => {
    const store = tx.objectStore(STORE_PAGE_TEXT);
    for (const entry of entries) {
      // Re-indexing, passive extraction and late OCR jobs cannot erase a manual fix.
      const existing=store.get(entry.id);
      existing.onsuccess=()=>{
        const previous=existing.result as IndexedPageTextEntry|undefined;
        const current=committed.get(entry.id)??previous;
        const preserve=current && (current.correctedAt
          ? (entry.correctedAt??0)<=current.correctedAt
          : !entry.correctedAt && (current.ocr || (entry.ocr && current.text.trim()) || (!entry.text.trim() && current.text.trim())));
        if (!preserve) store.put(entry);
        committed.set(entry.id,preserve ? current! : entry);
      };
    }
  });
  for(const row of committed.values())sharedPageTextLruCache.set(row.bookId,row.pageNumber,row.text);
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
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_PAGE_TEXT, 'readonly');
    const store = tx.objectStore(STORE_PAGE_TEXT);
    const req = store.get(id);
    req.onsuccess = () => {
      if (req.result) {
        resolve(req.result as IndexedPageTextEntry);
        return;
      }
      if (!store.indexNames.contains('by_book_page')) {
        resolve(undefined);
        return;
      }
      const idxReq = store.index('by_book_page').get([bookId, pageNumber]);
      idxReq.onsuccess = () => resolve(idxReq.result as IndexedPageTextEntry | undefined);
      idxReq.onerror = () => reject(idxReq.error);
    };
    req.onerror = () => reject(req.error);
    tx.onabort = () => reject(tx.error ?? new Error('Indexed page entry lookup aborted'));
  });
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
      keyReq.onerror = () => reject(keyReq.error);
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

export async function deletePageTextIndexForBook(
  bookId: string,
  options?: { includeUserCorrections?: boolean }
): Promise<void> {
  const includeUserCorrections = options?.includeUserCorrections === true;
  const db = await openDb();
  const preserved: IndexedPageTextEntry[] = [];
  await writeTransaction(db, [STORE_PAGE_TEXT, STORE_OCR_REVIEW], (tx) => {
    const reviewStore = tx.objectStore(STORE_OCR_REVIEW);
    if (includeUserCorrections) {
      reviewStore.delete(IDBKeyRange.bound([bookId], [bookId, []]));
    } else {
      const reviewReq = reviewStore.openCursor(IDBKeyRange.bound([bookId], [bookId, []]));
      reviewReq.onsuccess = () => {
        const cursor = reviewReq.result;
        if (!cursor) return;
        const rec = cursor.value as { id?: unknown[]; status?: string } | undefined;
        const kind = Array.isArray(rec?.id) ? rec!.id[1] : undefined;
        // Preserve user rollback snapshots (`previous`) and completed review decisions (`reviewed`).
        const keep = kind === 'previous' || (kind === 'row' && rec?.status === 'reviewed');
        if (!keep) cursor.delete();
        cursor.continue();
      };
    }

    const idx = tx.objectStore(STORE_PAGE_TEXT).index('by_book');
    const req = idx.openCursor(IDBKeyRange.only(bookId));
    req.onsuccess = () => {
      const cursor = req.result;
      if (cursor) {
        const entry = cursor.value as IndexedPageTextEntry | undefined;
        if (includeUserCorrections || !entry?.correctedAt) {
          cursor.delete();
        } else {
          preserved.push(entry);
        }
        cursor.continue();
      }
    };
  });
  sharedPageTextLruCache.deleteBook(bookId);
  for (const row of preserved) {
    sharedPageTextLruCache.set(row.bookId, row.pageNumber, row.text);
  }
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
  await writeTransaction(db, [STORE_PAGE_TEXT, STORE_INDEX_META], (tx) => {
    const pageStore = tx.objectStore(STORE_PAGE_TEXT);
    const metaStore = tx.objectStore(STORE_INDEX_META);

    for (const entry of plan.changedEntries) {
      pageStore.put(entry);
    }
    for (const slotPage of plan.deletedSlotPages) {
      pageStore.delete(buildPageTextEntryId(STUDY_VAULT_BOOK_ID, slotPage));
    }
    metaStore.put(plan.nextMap);
  });
}

export async function clearAllPageTextIndexes(
  options?: { includeUserCorrections?: boolean }
): Promise<void> {
  const includeUserCorrections = options?.includeUserCorrections === true;
  const db = await openDb();
  const preserved: IndexedPageTextEntry[] = [];
  await writeTransaction(db, [STORE_PAGE_TEXT, STORE_INDEX_META, STORE_OCR_REVIEW], (tx) => {
    const reviewStore = tx.objectStore(STORE_OCR_REVIEW);
    const pageStore = tx.objectStore(STORE_PAGE_TEXT);
    if (includeUserCorrections) {
      reviewStore.clear();
      pageStore.clear();
    } else {
      const reviewReq = reviewStore.openCursor();
      reviewReq.onsuccess = () => {
        const cursor = reviewReq.result;
        if (!cursor) return;
        const rec = cursor.value as { id?: unknown[]; status?: string } | undefined;
        const kind = Array.isArray(rec?.id) ? rec!.id[1] : undefined;
        // Preserve user rollback snapshots (`previous`) and completed review decisions (`reviewed`).
        const keep = kind === 'previous' || (kind === 'row' && rec?.status === 'reviewed');
        if (!keep) cursor.delete();
        cursor.continue();
      };
      const pageReq = pageStore.openCursor();
      pageReq.onsuccess = () => {
        const cursor = pageReq.result;
        if (!cursor) return;
        const entry = cursor.value as IndexedPageTextEntry | undefined;
        const isUserCorrection =
          Boolean(entry?.correctedAt) && entry?.bookId !== STUDY_VAULT_BOOK_ID;
        if (isUserCorrection && entry) {
          preserved.push(entry);
        } else {
          cursor.delete();
        }
        cursor.continue();
      };
    }
    tx.objectStore(STORE_INDEX_META).delete(STUDY_VAULT_SLOTS_META_ID);
  });
  sharedPageTextLruCache.clear();
  for (const row of preserved) {
    sharedPageTextLruCache.set(row.bookId, row.pageNumber, row.text);
  }
}
