import {
  openDb,
  STORE_OCR_REVIEW,
  STORE_PAGE_TEXT,
  writeTransaction,
} from './workspaceDb';
import {
  buildPageTextEntryId,
  CURRENT_INDEX_VERSION,
  detectReferenceOrIndexPage,
  sharedPageTextLruCache,
  type IndexedPageTextEntry,
} from './searchIndexEngine';
import { STUDY_VAULT_BOOK_ID } from './vaultSearchIndex';

/**
 * User-approved OCR correction and its rollback snapshot.
 * Kept independently of the optional regenerable `searchIndex` so manual clinical
 * fixes (doses, units, negations) survive index clears, rebuilds, and compact backups.
 */
export interface DurableOcrCorrection {
  /** `${bookId}::${pageNumber}` */
  id: string;
  bookId: string;
  pageNumber: number;
  text: string;
  correctedAt: number;
  /** Prior text snapshot before the approved edit, stored under `[bookId, 'previous', pageNumber]`. */
  previousText?: string;
  /** Optional review decision timestamp stored under `[bookId, 'row', pageNumber]`. */
  reviewedAt?: number;
  /** Optional review reason message for the OCR quality report. */
  reviewReason?: string;
  /** Optional reference/index classification flag. */
  isReferencePage?: boolean;
}

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function isSafeId(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    value.length > 0 &&
    value.length <= 256 &&
    !FORBIDDEN_KEYS.has(value)
  );
}

/**
 * Validates and sanitizes an incoming `ocrCorrections` array from a backup or sync package.
 * Throws on malformed records so a corrupt row can never silently erase user corrections.
 */
export function validateOcrCorrections(raw: unknown): DurableOcrCorrection[] {
  if (!Array.isArray(raw)) {
    throw new Error('Backup contains invalid OCR corrections.');
  }
  const seen = new Set<string>();
  const out: DurableOcrCorrection[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      throw new Error('Backup contains an invalid OCR correction record.');
    }
    const rec = item as Record<string, unknown>;
    if (!isSafeId(rec.bookId)) {
      throw new Error('Backup contains an OCR correction with an invalid book ID.');
    }
    if (
      typeof rec.pageNumber !== 'number' ||
      !Number.isSafeInteger(rec.pageNumber) ||
      rec.pageNumber < 1
    ) {
      throw new Error('Backup contains an OCR correction with an invalid page number.');
    }
    if (typeof rec.text !== 'string') {
      throw new Error('Backup contains an OCR correction with invalid text.');
    }
    if (
      typeof rec.correctedAt !== 'number' ||
      !Number.isSafeInteger(rec.correctedAt) ||
      rec.correctedAt <= 0
    ) {
      throw new Error('Backup contains an OCR correction with an invalid timestamp.');
    }
    const expectedId = buildPageTextEntryId(rec.bookId, rec.pageNumber);
    if (rec.id !== undefined && rec.id !== expectedId) {
      throw new Error('Backup contains an OCR correction with a mismatched ID.');
    }
    if (rec.previousText !== undefined && typeof rec.previousText !== 'string') {
      throw new Error('Backup contains an OCR correction with invalid previous text.');
    }
    if (
      rec.reviewedAt !== undefined &&
      (typeof rec.reviewedAt !== 'number' ||
        !Number.isSafeInteger(rec.reviewedAt) ||
        rec.reviewedAt <= 0)
    ) {
      throw new Error('Backup contains an OCR correction with an invalid review timestamp.');
    }
    if (rec.reviewReason !== undefined && typeof rec.reviewReason !== 'string') {
      throw new Error('Backup contains an OCR correction with an invalid review reason.');
    }
    if (rec.isReferencePage !== undefined && typeof rec.isReferencePage !== 'boolean') {
      throw new Error('Backup contains an OCR correction with an invalid page flag.');
    }
    if (seen.has(expectedId)) continue;
    seen.add(expectedId);
    out.push({
      id: expectedId,
      bookId: rec.bookId,
      pageNumber: rec.pageNumber,
      text: rec.text,
      correctedAt: rec.correctedAt,
      ...(rec.previousText !== undefined ? { previousText: rec.previousText } : {}),
      ...(rec.reviewedAt !== undefined ? { reviewedAt: rec.reviewedAt } : {}),
      ...(rec.reviewReason !== undefined ? { reviewReason: rec.reviewReason } : {}),
      ...(rec.isReferencePage !== undefined ? { isReferencePage: rec.isReferencePage } : {}),
    });
  }
  return out;
}

/**
 * Merges two sets of durable OCR corrections using last-write-wins by `correctedAt`.
 * Preserves any existing `previousText` rollback snapshot when the incoming newer record omits it.
 */
export function mergeOcrCorrections(
  current: DurableOcrCorrection[],
  incoming: DurableOcrCorrection[]
): DurableOcrCorrection[] {
  const map = new Map<string, DurableOcrCorrection>();
  for (const item of current) {
    map.set(item.id, item);
  }
  for (const inc of incoming) {
    const existing = map.get(inc.id);
    if (!existing) {
      map.set(inc.id, inc);
      continue;
    }
    if (inc.correctedAt > existing.correctedAt) {
      map.set(inc.id, {
        ...inc,
        ...(inc.previousText === undefined && existing.previousText !== undefined
          ? { previousText: existing.previousText }
          : {}),
      });
    } else if (
      inc.correctedAt === existing.correctedAt &&
      existing.previousText === undefined &&
      inc.previousText !== undefined
    ) {
      map.set(inc.id, { ...existing, previousText: inc.previousText });
    }
  }
  return Array.from(map.values()).sort(
    (a, b) => a.bookId.localeCompare(b.bookId) || a.pageNumber - b.pageNumber
  );
}

/**
 * Reads every user-approved OCR correction (`entry.correctedAt > 0`) together with its
 * rollback snapshot (`previous`) and reviewed status row in one consistent read transaction.
 */
export async function getAllDurableOcrCorrections(): Promise<DurableOcrCorrection[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const corrections: DurableOcrCorrection[] = [];
    const tx = db.transaction([STORE_PAGE_TEXT, STORE_OCR_REVIEW], 'readonly');
    const pageStore = tx.objectStore(STORE_PAGE_TEXT);
    const reviewStore = tx.objectStore(STORE_OCR_REVIEW);

    const cursorReq = pageStore.openCursor();
    cursorReq.onsuccess = () => {
      const cursor = cursorReq.result;
      if (!cursor) return;
      const entry = cursor.value as IndexedPageTextEntry | undefined;
      if (
        entry &&
        entry.bookId &&
        entry.bookId !== STUDY_VAULT_BOOK_ID &&
        typeof entry.correctedAt === 'number' &&
        Number.isSafeInteger(entry.correctedAt) &&
        entry.correctedAt > 0 &&
        Number.isSafeInteger(entry.pageNumber) &&
        entry.pageNumber >= 1
      ) {
        const record: DurableOcrCorrection = {
          id: buildPageTextEntryId(entry.bookId, entry.pageNumber),
          bookId: entry.bookId,
          pageNumber: entry.pageNumber,
          text: entry.text ?? '',
          correctedAt: entry.correctedAt,
          ...(entry.isReferencePage ? { isReferencePage: true } : {}),
        };
        corrections.push(record);

        const prevReq = reviewStore.get([entry.bookId, 'previous', entry.pageNumber]);
        prevReq.onsuccess = () => {
          const prev = prevReq.result as { text?: unknown } | undefined;
          if (typeof prev?.text === 'string') {
            record.previousText = prev.text;
          }
        };

        const rowReq = reviewStore.get([entry.bookId, 'row', entry.pageNumber]);
        rowReq.onsuccess = () => {
          const row = rowReq.result as { status?: string; at?: number; reason?: string } | undefined;
          if (row && row.status === 'reviewed') {
            if (typeof row.at === 'number' && Number.isSafeInteger(row.at) && row.at > 0) {
              record.reviewedAt = row.at;
            }
            if (typeof row.reason === 'string') {
              record.reviewReason = row.reason;
            }
          }
        };
      }
      cursor.continue();
    };

    tx.oncomplete = () => {
      corrections.sort(
        (a, b) => a.bookId.localeCompare(b.bookId) || a.pageNumber - b.pageNumber
      );
      resolve(corrections);
    };
    tx.onerror = () => reject(tx.error ?? new Error('Failed to read OCR corrections.'));
    tx.onabort = () => reject(tx.error ?? new Error('OCR corrections read aborted.'));
  });
}

/**
 * Atomically restores durable OCR corrections and their rollback snapshots without requiring
 * the optional search-index archive. In `merge` mode, newer local corrections are preserved.
 */
export async function restoreDurableOcrCorrections(
  corrections: DurableOcrCorrection[],
  mode: 'merge' | 'replace'
): Promise<number> {
  if (corrections.length === 0) return 0;
  const db = await openDb();
  let committed: IndexedPageTextEntry[] = [];
  await writeTransaction(db, [STORE_PAGE_TEXT, STORE_OCR_REVIEW], (tx) => {
    committed = enqueueOcrCorrections(tx, corrections, mode);
  });
  return committed.length;
}

/** Join the caller's transaction. Only inspect the returned rows after commit. */
export function enqueueOcrCorrections(
  tx: IDBTransaction,
  corrections: DurableOcrCorrection[],
  mode: 'merge' | 'replace'
): IndexedPageTextEntry[] {
  const committed: IndexedPageTextEntry[] = [];
  tx.addEventListener(
    'complete',
    () => {
      for (const row of committed) {
        sharedPageTextLruCache.set(row.bookId, row.pageNumber, row.text);
      }
    },
    { once: true }
  );
  const pageStore = tx.objectStore(STORE_PAGE_TEXT);
  const reviewStore = tx.objectStore(STORE_OCR_REVIEW);

  for (const item of corrections) {
    const entry: IndexedPageTextEntry = {
      id: buildPageTextEntryId(item.bookId, item.pageNumber),
      bookId: item.bookId,
      pageNumber: item.pageNumber,
      text: item.text,
      ocr: true,
      correctedAt: item.correctedAt,
      updatedAt: item.correctedAt,
      indexVersion: CURRENT_INDEX_VERSION,
      isReferencePage: item.isReferencePage ?? detectReferenceOrIndexPage(item.text),
    };

    const applyReview = () => {
      if (item.previousText !== undefined) {
        reviewStore.put({
          id: [item.bookId, 'previous', item.pageNumber],
          bookId: item.bookId,
          text: item.previousText,
        });
      }
      const rowReq = reviewStore.get([item.bookId, 'row', item.pageNumber]);
      rowReq.onsuccess = () => {
        const existingRow = rowReq.result as { at?: number; similarity?: number } | undefined;
        const reviewedAt = item.reviewedAt ?? item.correctedAt;
        if (!existingRow || (existingRow.at ?? 0) <= reviewedAt) {
          reviewStore.put({
            id: [item.bookId, 'row', item.pageNumber],
            bookId: item.bookId,
            page: item.pageNumber,
            status: 'reviewed',
            reason: item.reviewReason ?? 'Reviewed and saved locally.',
            similarity: existingRow?.similarity ?? 1,
            at: reviewedAt,
          });
        }
      };
    };

    if (mode === 'replace') {
      pageStore.put(entry);
      committed.push(entry);
      applyReview();
    } else {
      const existingReq = pageStore.get(entry.id);
      existingReq.onsuccess = () => {
        const existing = existingReq.result as IndexedPageTextEntry | undefined;
        if (existing?.correctedAt && existing.correctedAt > item.correctedAt) {
          // Preserve newer local manual correction; still backfill missing rollback text.
          if (item.previousText !== undefined) {
            const prevReq = reviewStore.get([item.bookId, 'previous', item.pageNumber]);
            prevReq.onsuccess = () => {
              if (!prevReq.result) {
                reviewStore.put({
                  id: [item.bookId, 'previous', item.pageNumber],
                  bookId: item.bookId,
                  text: item.previousText,
                });
              }
            };
          }
          return;
        }
        pageStore.put(entry);
        committed.push(entry);
        applyReview();
      };
    }
  }
  return committed;
}
