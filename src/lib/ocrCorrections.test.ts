import 'fake-indexeddb/auto';
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getAllDurableOcrCorrections,
  mergeOcrCorrections,
  restoreDurableOcrCorrections,
  validateOcrCorrections,
  type DurableOcrCorrection,
} from './ocrCorrections';
import {
  approveText,
  clearReport,
  previousText,
  readComparison,
  readReport,
  recordComparison,
} from './ocrReview';
import { deleteBookWithOptions } from './vadeStorage';
import {
  clearAllPageTextIndexes,
  deletePageTextIndexForBook,
  getIndexedPageEntry,
  savePageTextEntries,
} from './pageIndexStorage';
import {
  buildLightweightSyncPackage,
  mergeVadeBackup,
  parseAndValidateVadeBackupInput,
  streamSerializeVadeBackupToSink,
} from './backupRestore';
import { previewRestore } from './restorePreview';
import { sharedPageTextLruCache } from './searchIndexEngine';
import { STUDY_VAULT_BOOK_ID } from './vaultSearchIndex';

test('validateOcrCorrections rejects malformed records and deduplicates by id', () => {
  assert.throws(() => validateOcrCorrections('not-an-array'), /invalid OCR corrections/i);
  assert.throws(() => validateOcrCorrections([null]), /record/i);
  assert.throws(
    () => validateOcrCorrections([{ bookId: '__proto__', pageNumber: 1, text: 'x', correctedAt: 1 }]),
    /book ID/i,
  );
  assert.throws(
    () => validateOcrCorrections([{ bookId: 'b1', pageNumber: 0, text: 'x', correctedAt: 1 }]),
    /page number/i,
  );
  assert.throws(
    () => validateOcrCorrections([{ bookId: 'b1', pageNumber: 1, text: 42, correctedAt: 1 }]),
    /invalid text/i,
  );
  assert.throws(
    () => validateOcrCorrections([{ bookId: 'b1', pageNumber: 1, text: 'x', correctedAt: 0 }]),
    /timestamp/i,
  );
  assert.throws(
    () =>
      validateOcrCorrections([
        { id: 'wrong::9', bookId: 'b1', pageNumber: 1, text: 'x', correctedAt: 1 },
      ]),
    /mismatched ID/i,
  );

  const valid = validateOcrCorrections([
    { bookId: 'b1', pageNumber: 2, text: '0.5 mg', correctedAt: 100, previousText: '5 mg' },
    { id: 'b1::2', bookId: 'b1', pageNumber: 2, text: 'duplicate', correctedAt: 200 },
  ]);
  assert.equal(valid.length, 1);
  assert.equal(valid[0].id, 'b1::2');
  assert.equal(valid[0].text, '0.5 mg');
  assert.equal(valid[0].previousText, '5 mg');
});

test('mergeOcrCorrections uses LWW by correctedAt and preserves rollback snapshot', () => {
  const local: DurableOcrCorrection[] = [
    {
      id: 'book-a::1',
      bookId: 'book-a',
      pageNumber: 1,
      text: 'Administer 0.5 mg IV',
      correctedAt: 200,
      previousText: 'Administer 5 mg IV',
    },
    {
      id: 'book-a::2',
      bookId: 'book-a',
      pageNumber: 2,
      text: 'Do not give aspirin',
      correctedAt: 500,
      previousText: 'Give aspirin',
    },
  ];
  const incoming: DurableOcrCorrection[] = [
    {
      id: 'book-a::1',
      bookId: 'book-a',
      pageNumber: 1,
      text: 'Administer 0.5 mg IV slowly',
      correctedAt: 300,
      // omits previousText — must preserve local rollback snapshot
    },
    {
      id: 'book-a::2',
      bookId: 'book-a',
      pageNumber: 2,
      text: 'Older remote text',
      correctedAt: 100,
    },
    {
      id: 'book-b::1',
      bookId: 'book-b',
      pageNumber: 1,
      text: 'Verified dose 20 mg',
      correctedAt: 150,
      previousText: '200 mg',
    },
  ];

  const merged = mergeOcrCorrections(local, incoming);
  assert.equal(merged.length, 3);
  assert.equal(merged[0].text, 'Administer 0.5 mg IV slowly');
  assert.equal(merged[0].previousText, 'Administer 5 mg IV');
  assert.equal(merged[1].text, 'Do not give aspirin');
  assert.equal(merged[2].id, 'book-b::1');
});

test('clearing or deleting regenerable search indexes preserves user corrections and rollback snapshots', async () => {
  await clearAllPageTextIndexes({ includeUserCorrections: true });

  const bookId = 'cardio-durability';
  const unreviewedBookId = 'disposable-book';

  // Seed regenerable index pages + study vault entry
  await savePageTextEntries([
    {
      id: `${bookId}::1`,
      bookId,
      pageNumber: 1,
      text: 'Initial scan: 5 mg daily',
      updatedAt: 10,
      indexVersion: 2,
      ocr: true,
    },
    {
      id: `${bookId}::2`,
      bookId,
      pageNumber: 2,
      text: 'Disposable unreviewed page text',
      updatedAt: 10,
      indexVersion: 2,
      ocr: false,
    },
    {
      id: `${unreviewedBookId}::1`,
      bookId: unreviewedBookId,
      pageNumber: 1,
      text: 'Disposable book page',
      updatedAt: 10,
      indexVersion: 2,
      ocr: false,
    },
    {
      id: `${STUDY_VAULT_BOOK_ID}::1`,
      bookId: STUDY_VAULT_BOOK_ID,
      pageNumber: 1,
      text: 'Vault index chunk',
      updatedAt: 10,
      indexVersion: 2,
      ocr: false,
    },
  ]);

  // Flag discrepancy on page 1, approve dosage fix, and leave unreviewed comparison on page 2
  await recordComparison(bookId, 1, 'Initial scan: 5 mg daily', 'Verify: 0.5 mg daily');
  await recordComparison(bookId, 2, 'Disposable unreviewed page text', 'Changed candidate');
  const initialEntry = await getIndexedPageEntry(bookId, 1);
  const approved = await approveText(
    bookId,
    1,
    'Approved clinical dose: 0.5 mg daily',
    initialEntry,
    '',
  );

  // Per-book index deletion (e.g. index rebuild / overwrite) must preserve user fix & rollback
  await deletePageTextIndexForBook(bookId);
  assert.equal((await getIndexedPageEntry(bookId, 1))?.text, approved.text);
  assert.equal(await getIndexedPageEntry(bookId, 2), undefined);
  assert.equal((await previousText(bookId, 1))?.text, 'Initial scan: 5 mg daily');
  assert.equal((await readReport(bookId)).find((r) => r.page === 1)?.status, 'reviewed');
  assert.equal(await readComparison(bookId, 2), undefined);
  assert.equal(sharedPageTextLruCache.get(bookId, 1), approved.text);

  // Attempting to overwrite the corrected page with a regenerable index entry must fail
  await savePageTextEntries([
    {
      id: `${bookId}::1`,
      bookId,
      pageNumber: 1,
      text: 'Stale re-indexed text: 5 mg daily',
      updatedAt: Date.now() + 10_000,
      indexVersion: 2,
      ocr: false,
    },
  ]);
  assert.equal((await getIndexedPageEntry(bookId, 1))?.text, approved.text);

  // Global search-index clear must also preserve user corrections and rollback snapshots
  await savePageTextEntries([
    {
      id: `${bookId}::3`,
      bookId,
      pageNumber: 3,
      text: 'Another disposable page',
      updatedAt: 20,
      indexVersion: 2,
      ocr: false,
    },
  ]);
  await clearAllPageTextIndexes();
  assert.equal((await getIndexedPageEntry(bookId, 1))?.text, approved.text);
  assert.equal((await previousText(bookId, 1))?.text, 'Initial scan: 5 mg daily');
  assert.equal(await getIndexedPageEntry(bookId, 3), undefined);
  assert.equal(await getIndexedPageEntry(unreviewedBookId, 1), undefined);
  assert.equal(await getIndexedPageEntry(STUDY_VAULT_BOOK_ID, 1), undefined);
  assert.equal((await readReport(bookId)).find((r) => r.page === 1)?.status, 'reviewed');
});

test('backup and lightweight sync recover approved OCR corrections with searchIndex omitted', async () => {
  await clearAllPageTextIndexes({ includeUserCorrections: true });

  const bookId = 'pharma-1';
  await savePageTextEntries([
    {
      id: `${bookId}::12`,
      bookId,
      pageNumber: 12,
      text: 'Original bad OCR: digoxin 5 mg',
      updatedAt: 100,
      indexVersion: 2,
      ocr: true,
    },
  ]);
  await recordComparison(bookId, 12, 'Original bad OCR: digoxin 5 mg', 'digoxin 0.5 mg');
  const expected = await getIndexedPageEntry(bookId, 12);
  const approved = await approveText(bookId, 12, 'Verified: digoxin 0.5 mg', expected, '');

  const corrections = await getAllDurableOcrCorrections();
  assert.equal(corrections.length, 1);
  assert.equal(corrections[0].bookId, bookId);
  assert.equal(corrections[0].pageNumber, 12);
  assert.equal(corrections[0].text, 'Verified: digoxin 0.5 mg');
  assert.equal(corrections[0].previousText, 'Original bad OCR: digoxin 5 mg');
  assert.ok(corrections[0].reviewedAt && corrections[0].reviewedAt > 0);

  // Stream compact backup WITHOUT loadBookPages (no optional searchIndex)
  const chunks: Uint8Array[] = [];
  await streamSerializeVadeBackupToSink(
    {
      books: [],
      annotations: [],
      cards: [],
      logs: [],
      ocrCorrections: corrections,
    },
    (chunk) => {
      chunks.push(chunk.slice());
    },
    { nowMs: 123456 },
  );
  const rawJson = new TextDecoder().decode(
    chunks.reduce((acc, c) => {
      const merged = new Uint8Array(acc.length + c.length);
      merged.set(acc);
      merged.set(c, acc.length);
      return merged;
    }, new Uint8Array()),
  );
  const parsed = await parseAndValidateVadeBackupInput(rawJson);
  assert.equal(parsed.searchIndex, undefined);
  assert.equal(parsed.ocrCorrections?.length, 1);

  // Verify lightweight sync package also carries ocrCorrections without searchIndex
  const syncPkg = buildLightweightSyncPackage({
    books: [],
    annotations: [],
    cards: [],
    logs: [],
    ocrCorrections: corrections,
  }, 123456);
  assert.equal(syncPkg.searchIndex, undefined);
  assert.equal(syncPkg.ocrCorrections?.length, 1);

  // Verify restore preview counts OCR Fixes accurately
  const replacePreview = previewRestore(
    { books: [], annotations: [], cards: [], logs: [], ocrCorrections: [] },
    parsed,
    'replace',
  );
  assert.deepEqual(
    replacePreview.find((r) => r.name === 'OCR Fixes'),
    { name: 'OCR Fixes', added: 1, changed: 0, removed: 0 },
  );

  // Simulate total DB wipe and recover strictly from the compact backup
  await clearAllPageTextIndexes({ includeUserCorrections: true });
  assert.equal(await getIndexedPageEntry(bookId, 12), undefined);
  assert.equal(await previousText(bookId, 12), undefined);

  const merged = mergeVadeBackup(
    { books: [], annotations: [], cards: [], logs: [], ocrCorrections: [] },
    parsed,
    'replace',
  );
  const restoredCount = await restoreDurableOcrCorrections(merged.ocrCorrections ?? [], 'replace');
  assert.equal(restoredCount, 1);

  assert.equal((await getIndexedPageEntry(bookId, 12))?.text, approved.text);
  assert.equal((await getIndexedPageEntry(bookId, 12))?.correctedAt, approved.correctedAt);
  assert.equal((await previousText(bookId, 12))?.text, 'Original bad OCR: digoxin 5 mg');
  assert.equal((await readReport(bookId)).find((r) => r.page === 12)?.status, 'reviewed');
  assert.equal(sharedPageTextLruCache.get(bookId, 12), approved.text);
});

test('merge restore preserves newer local OCR correction while backfilling missing rollback text', async () => {
  await clearAllPageTextIndexes({ includeUserCorrections: true });

  const bookId = 'renal-2';
  const newerTs = Date.now() + 50_000;
  await restoreDurableOcrCorrections(
    [
      {
        id: `${bookId}::5`,
        bookId,
        pageNumber: 5,
        text: 'Newer local dosage: 2.5 mg',
        correctedAt: newerTs,
        // intentionally no previousText locally
      },
    ],
    'replace',
  );

  const committed = await restoreDurableOcrCorrections(
    [
      {
        id: `${bookId}::5`,
        bookId,
        pageNumber: 5,
        text: 'Older backup dosage: 5 mg',
        correctedAt: newerTs - 10_000,
        previousText: 'Initial scan: 25 mg',
      },
    ],
    'merge',
  );

  assert.equal(committed, 0);
  assert.equal((await getIndexedPageEntry(bookId, 5))?.text, 'Newer local dosage: 2.5 mg');
  assert.equal((await previousText(bookId, 5))?.text, 'Initial scan: 25 mg');
});

test('clearReport clears disposable comparisons while preserving reviewed decisions and rollbacks', async () => {
  await clearAllPageTextIndexes({ includeUserCorrections: true });

  const bookId = 'critical-care-1';
  await savePageTextEntries([
    {
      id: `${bookId}::1`,
      bookId,
      pageNumber: 1,
      text: 'Original scan: norepinephrine 5 mg',
      updatedAt: 10,
      indexVersion: 2,
      ocr: true,
    },
    {
      id: `${bookId}::2`,
      bookId,
      pageNumber: 2,
      text: 'Unreviewed scan text',
      updatedAt: 10,
      indexVersion: 2,
      ocr: false,
    },
  ]);

  await recordComparison(bookId, 1, 'Original scan: norepinephrine 5 mg', 'norepinephrine 0.5 mg');
  await recordComparison(bookId, 2, 'Unreviewed scan text', 'Different candidate text');
  const entry = await getIndexedPageEntry(bookId, 1);
  const approved = await approveText(
    bookId,
    1,
    'Approved: norepinephrine 0.5 mg',
    entry,
    '',
  );

  await clearReport(bookId);

  const report = await readReport(bookId);
  assert.deepEqual(report.map((r) => [r.page, r.status]), [[1, 'reviewed']]);
  assert.equal(await readComparison(bookId, 1), undefined);
  assert.equal(await readComparison(bookId, 2), undefined);
  assert.equal((await previousText(bookId, 1))?.text, 'Original scan: norepinephrine 5 mg');
  assert.equal((await getIndexedPageEntry(bookId, 1))?.text, approved.text);
});

test('deleting one book isolates durable OCR corrections in other books and corrupt backups fail cleanly', async () => {
  await clearAllPageTextIndexes({ includeUserCorrections: true });

  const doomedBookId = 'book-remove-me';
  const keptBookId = 'book-keep-me';

  await savePageTextEntries([
    {
      id: `${doomedBookId}::1`,
      bookId: doomedBookId,
      pageNumber: 1,
      text: 'Old dose: 10 mg',
      updatedAt: 10,
      indexVersion: 2,
      ocr: true,
    },
    {
      id: `${keptBookId}::3`,
      bookId: keptBookId,
      pageNumber: 3,
      text: 'Old dose: 5 mg',
      updatedAt: 10,
      indexVersion: 2,
      ocr: true,
    },
  ]);

  await recordComparison(doomedBookId, 1, 'Old dose: 10 mg', '1 mg');
  await recordComparison(keptBookId, 3, 'Old dose: 5 mg', '0.5 mg');
  const doomedEntry = await getIndexedPageEntry(doomedBookId, 1);
  const keptEntry = await getIndexedPageEntry(keptBookId, 3);
  await approveText(doomedBookId, 1, 'Approved: 1 mg', doomedEntry, '');
  const keptApproved = await approveText(keptBookId, 3, 'Approved: 0.5 mg', keptEntry, '');

  // Explicit deletion removes only the target book's index and review records
  await deleteBookWithOptions(doomedBookId, { deleteLinkedCards: false });
  assert.equal(await getIndexedPageEntry(doomedBookId, 1), undefined);
  assert.equal(await previousText(doomedBookId, 1), undefined);
  assert.equal((await readReport(doomedBookId)).length, 0);

  // Other book's durable fix, rollback snapshot, and reviewed status remain untouched
  assert.equal((await getIndexedPageEntry(keptBookId, 3))?.text, keptApproved.text);
  assert.equal((await previousText(keptBookId, 3))?.text, 'Old dose: 5 mg');
  assert.equal((await readReport(keptBookId))[0]?.status, 'reviewed');

  // Corrupt ocrCorrections payload in a backup archive is rejected without touching local data
  const corruptBackup = JSON.stringify({
    app: 'vade',
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    books: [],
    annotations: [],
    cards: [],
    logs: [],
    ocrCorrections: [{ id: 'bad::99', bookId: keptBookId, pageNumber: 3, text: 'bad', correctedAt: 5 }],
  });
  await assert.rejects(parseAndValidateVadeBackupInput(corruptBackup), /mismatched ID/i);
  assert.equal((await getIndexedPageEntry(keptBookId, 3))?.text, keptApproved.text);
  assert.equal((await previousText(keptBookId, 3))?.text, 'Old dose: 5 mg');

  // Clear index + re-index never drops or overwrites the kept manual dosage correction
  await clearAllPageTextIndexes();
  await savePageTextEntries([
    {
      id: `${keptBookId}::3`,
      bookId: keptBookId,
      pageNumber: 3,
      text: 'Re-indexed OCR: 5 mg',
      updatedAt: Date.now() + 20_000,
      indexVersion: 2,
      ocr: false,
    },
  ]);
  assert.equal((await getIndexedPageEntry(keptBookId, 3))?.text, keptApproved.text);
});

